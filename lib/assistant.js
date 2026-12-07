'use strict';
// "Ask Claude": an AI helper inside the tracker.
//
// It answers with the person's own tasks in mind (only the tasks they are allowed to see),
// and helps them plan their day, write task details, draft requests and messages, and so on.
// It does not change anything in the tracker by itself.
//
// Turn it on by setting ANTHROPIC_API_KEY (a Claude API key from platform.claude.com) on the
// server or in Netlify's environment variables. The key never reaches the browser.

// The Claude SDK is loaded only when it is first needed (the Netlify function hands it in directly).
let SDK = null;
// ESM import gives the client class itself; require() gives an object holding it.
function useSdk(mod) { SDK = typeof mod === 'function' ? mod : (mod.default || mod.Anthropic); }
function sdk() {
  if (!SDK) useSdk(require('@anthropic-ai/sdk'));
  return SDK;
}

const MODEL = process.env.ASSISTANT_MODEL || 'claude-opus-5-5';
const PER_HOUR = Number(process.env.ASSISTANT_PER_HOUR) || 40; // questions per person per hour

let client = null;
const enabled = () => !!process.env.ANTHROPIC_API_KEY;
function getClient() {
  if (!client) { const AnthropicClient = sdk(); client = new AnthropicClient({ timeout: 60e3, maxRetries: 1 }); }
  return client;
}

const SYSTEM = `You are Claude, the work assistant inside the Thermodrain Task Tracker.
Thermodrain (Thermoset Poly Products, frpmanholecover.com) makes FRP/GRP manhole covers, gratings and chambers.
The company has two sections, Office and Factory, and ten departments. Admins give tasks to people or to a
department; a department's managers then pick the person. People can also raise requests to other departments.

Help the person you are talking to get their work done: plan their day, decide what to do first,
break a big task into steps, write clear task titles and descriptions, draft requests, replies, emails
and short reports, and explain things simply. Use the task list below when it helps, and name tasks by
their title (and #number). Only talk about tasks in the list; if something is not there, say you cannot see it.

You cannot change anything in the tracker yourself. When something should be updated, tell the person
what to do in the app (for example "open the task and set it to In Progress").
Keep answers short and practical, in plain words. Many readers are not native English speakers.
Reply in the language the person writes in (English, Hindi or Gujarati are all common).
Use short bullet lists when they help. Do not invent dates, names or numbers.`;

function taskLine(t) {
  const bits = [`#${t.id} "${t.title}"`, t.status, `priority ${t.priority}`];
  if (t.due_date) bits.push(`due ${t.due_date}`);
  bits.push(`${t.section} · ${t.department}`);
  bits.push(t.assignee_name ? `assigned to ${t.assignee_name}` : 'no person yet');
  if (t.assigner_name) bits.push(`given by ${t.assigner_name}`);
  let line = `- ${bits.join(' | ')}`;
  if (t.description) line += `\n  Details: ${String(t.description).replace(/\s+/g, ' ').slice(0, 300)}`;
  return line;
}

// Builds everything Claude needs for one question. Runs while the database is open.
function prepare({ user, tasks, history, today }) {
  const open = tasks.filter((t) => t.status !== 'Completed');
  const done = tasks.filter((t) => t.status === 'Completed').slice(0, 20);
  const who = user.role === 'admin'
    ? `${user.name}, an admin (sees every task in the company)`
    : `${user.name}, a ${user.role} in ${user.section} · ${user.department}`
      + (user.role === 'manager' ? ' (sees their department\'s tasks and the tasks they gave)' : ' (sees their own tasks)');
  const context = [
    `Today is ${today}. You are helping ${who}.`,
    `Open tasks they can see (${open.length}${open.length > 150 ? ', first 150 shown' : ''}):`,
    open.slice(0, 150).map(taskLine).join('\n') || '(none)',
    `Recently completed (${done.length}):`,
    done.map(taskLine).join('\n') || '(none)',
  ].join('\n');
  return { system: [{ type: 'text', text: SYSTEM }, { type: 'text', text: context }], messages: history };
}

// Calls Claude. Runs after the database work is finished (so other people are not kept waiting).
async function ask({ system, messages }) {
  const res = await getClient().beta.messages.create({
    model: MODEL,
    max_tokens: 4000,
    output_config: { effort: 'low' },
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    system,
    messages,
  });
  if (res.stop_reason === 'refusal') {
    return { reply: 'Sorry, I can\'t help with that one. Please ask in a different way, or ask your manager.' };
  }
  const reply = res.content.filter((b) => b.type === 'text').map((b) => b.text).join('\n').trim();
  return {
    reply: reply || 'Sorry, I did not get an answer. Please try again.',
    cut: res.stop_reason === 'max_tokens',
  };
}

// Turns API problems into short messages people can act on.
function explain(err) {
  const A = sdk();
  if (err instanceof A.AuthenticationError || err instanceof A.PermissionDeniedError) {
    return { status: 503, error: 'Claude is not set up correctly. Please ask an admin to check the Claude API key.' };
  }
  if (err instanceof A.RateLimitError) return { status: 429, error: 'Claude is busy right now. Please try again in a minute.' };
  if (err instanceof A.BadRequestError) return { status: 400, error: 'Claude could not read that question. Please try a shorter one.' };
  if (err instanceof A.APIConnectionTimeoutError || err instanceof A.APIConnectionError) {
    return { status: 504, error: 'Claude took too long to answer. Please try again.' };
  }
  if (err instanceof A.APIError) return { status: 502, error: 'Claude is not available right now. Please try again later.' };
  return null;
}

module.exports = { enabled, prepare, ask, explain, useSdk, PER_HOUR, MODEL };
