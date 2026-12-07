# Thermodrain Task Tracker

A web task tracker for Thermodrain with three sections, **Office**, **Factory** and **Marketing**, and three login roles.

## Roles

| Role | What they can do |
|------|------------------|
| **Admin** (3 accounts only) | Sees every task in both sections. Creates, edits, reassigns, deletes and updates any task, for managers and employees. The **Departments** page shows every department's pending tasks at once. Adds, edits, deactivates users, approves new sign-ups and resets passwords. |
| **Manager** | Assigns tasks to employees in **their own section and department**. Sees every task in their own section and department, plus tasks assigned to them. Picks the person for tasks an admin sent to their department. Can also put a task on their own list. Edits or deletes only the tasks they created. Sees their team list. |
| **Employee** | Sees **only their own tasks**. Creates tasks for themselves (**Create task**), updates status (Pending / In Progress / On Hold / Completed) and adds comments. |

Departments (Office and Factory): HR, Store, Purchase, Account, Finance, Production, Marketing, Digital Marketing, Coordination, Drawing, Quality Check, Logistic & Billing, Consumption, Filing. People or tasks left in a department that was removed show as “(removed)” until an admin moves them.
Each manager and employee belongs to one section and one department. Office and Factory use the fourteen fixed
departments. **Marketing is split by region**: admins open **Departments → Marketing regions**, type a region
and save it, then add its manager right there (a region can have several managers). Regions can be renamed
(people and tasks move with the new name) and removed once nobody and nothing is in them.

Admins can make as many managers as they want: **People → Make manager** (or **Make employee** to undo).
When giving a task to a department or region, an admin can also pick the employee in it directly
("Who in it should do it?"), or leave it for the manager to choose.

## What it looks like

- **Home** page for each role: greeting, today's numbers, what needs attention, and progress.
  Admins also see Office vs Factory and every department; managers see their team's workload.
- **Tasks** as a **Board** (drag cards between To do / In Progress / On Hold / Completed) or a **List**.
  One-tap **Start** and **Done** buttons. Friendly due dates such as "Due tomorrow" and "2 days late".
- Tap any task to open its panel: change status, read and post updates.
- **People** (admin): add people with an auto-filled username and a generated starting password,
  then copy the login details to share.
- **Department tasks**: an admin can give a task to *a department* instead of a person. It shows as
  **Needs a person** until that department's manager taps **Assign** and types who should do it.
- **Type a name** to choose who does a task. Matching people appear as you type; use the arrow keys and Enter, or click.
- **Download progress** as a PDF or a Google Sheets file (.xlsx). Employees get their own report,
  managers their own or their team's, and admins everyone's, with section, department, person and time-period filters (all time, this month, last month, last 7 or 30 days, or **custom dates**).
  To open the .xlsx in Google Sheets: sheets.google.com → Blank → File → Import → Upload.
- **Requests**: anyone can raise a request to another department (for example Store or Purchase) and chat about it.
  Only the person who raised it, the managers of that department, and the three admins can see it.
  Admins see every request under **All requests** and can reply or resolve.
- **Notifications** (bell): admins are told when someone logs in for the first time or from a new device,
  and about every new request.
  Request senders and department managers are told about new requests and replies.
- The layout adapts to phones, with a bottom tab bar. Uses the Inter font (bundled, works offline) and the Thermodrain logo.

## Run it

Requires Node.js 22.5 or newer. The normal server needs no packages; `npm install` is only needed for the Netlify function.

```bash
npm start
```

Open http://localhost:3000. Set `PORT` to use a different port, and `DATA_DIR` to change where the database is kept (default `./data`).

## Put it online on Netlify

The tracker runs on Netlify as is. The files [`netlify.toml`](netlify.toml) and
[`netlify/functions/api.mjs`](netlify/functions/api.mjs) set it up:

- The pages in `public/` are served by Netlify with the same security headers as the normal server.
- Every `/api/...` request runs one Netlify Function, using exactly the same code as the normal server (`lib/app.js`).
- The data (one SQLite database) is kept in **Netlify Blobs**, Netlify's built-in storage.
  It survives deploys and restarts, and no other account is needed.
  If two people save at the same moment, each save is checked against the latest copy and retried, so nothing is lost.

To deploy from GitHub:

1. In Netlify, click **Add new site → Import an existing project → GitHub** and pick `TTFac`.
2. Choose the `claude/ecstatic-newton-rvrlhw` branch. Leave the build settings as they are, because they come from `netlify.toml`.
3. Click **Deploy**, then open the `https://….netlify.app` address and log in as Miten, Atul and Dhruv (`Admin@123`).
   Change those passwords straight away.

Optional settings go under **Site configuration → Environment variables**:
- `APP_SECRET`: a long random text used as the encryption key for starting passwords.
  Without it, a key is generated and kept with the data.
- `GOOGLE_SHEET_WEBHOOK` and `GOOGLE_SHEET_SECRET`: turn on the live Google Sheet (see below).
- `ALLOWED_IPS`: only let these addresses open the site.

Good to know on Netlify:
- The per-IP request limit counts per Netlify machine, and Netlify's own network protection covers floods.
  The login lockout (5 wrong tries) is kept with the data, so it works fully.
- The security log is kept in the database (last 5000 events) instead of `data/security.log`.
- The first request after a quiet spell takes a moment longer while the data is loaded.

It can still run as a normal Node server anywhere: `npm start`.
For a normal server with a saved disk, [`render.yaml`](render.yaml) sets it up on Render.

## First login

Only these three people can ever log in as **admin**:

- Miten: `miten@frpmanholecover.com`
- Atul: `atul@frpmanholecover.com`
- Dhruv: `dhruv@frpmanholecover.com`

On first start each gets the temporary password `Admin@123` and must choose a new one at first login.
The server enforces this list: no other account can be made admin, and any other admin account is switched off.
To change the admin list, edit `ADMIN_ACCOUNTS` near the top of `lib/app.js` and deploy again.

Admins then add managers and employees from the **People** page. New users also choose their own password at first login.

### Create an account (self sign-up)

Anyone with an `@frpmanholecover.com` email can click **Create an account** on the login page.
They type their name, email, section, department and a password. The new account is an **Employee** and stays
locked until an admin approves it: admins get a notification, and the person shows at the top of the **People**
page with **Waiting for approval**, an **Approve** button and a ✕ to turn it down. An admin can make them a manager from the edit button.
At most 5 accounts can be created per hour from one network.

### Login rules

- Managers and employees log in with a **company email ending in `@frpmanholecover.com`**. No other email can be used.
- Managers and employees can log in **only from a computer**. Phones and tablets are refused.
  Only the three admins can log in from a phone.
- Older accounts with plain usernames show **Needs company email** on the People page.
  Open them with the edit button and type their company email, and then they can log in again.

Note: the phone check uses the browser's device information. It stops normal phone use, but a determined person
can make a phone browser pretend to be a computer, so treat it as a rule, not a hard lock.

## Files on tasks

Open any task and use **Files → Attach a file** (or attach files while creating the task) to share drawings,
photos, PDFs or sheets — up to 4 MB each, 25 per task. Everyone who can see the task can download them from the
task; nobody else can. The person who shared a file, the task's creator and the admins can remove it. When a file is
shared, the other people on the task get a notification. Files are stored next to the database: in
`data/files/` on your own server, or in the `thermodrain-files` Netlify Blobs store online. Deleting a task deletes
its files.

## Work pending too long is flagged

If a task is still not completed **more than 3 working days** after its due date (or after it was
given, when it has no due date), the tracker flags it once:

- the department's (or region's) managers and the admins get a notification, and
- the task shows a red **Flagged** tag until it is completed or given a new due date.

Working days are Monday to Saturday (Sunday off), counted in India time. Set `WORK_TIMEZONE`
to use another time zone.

## Broadcast (admins only)

**Broadcast** is in the sidebar, right below Notifications (on a phone: tap **Me**). Everyone can
read the broadcasts there, but only the 3 admins and the **HR** department can send one.

Choose who gets it: **All**, **Office**, **Factory** or **Marketing**. A section's broadcast reaches only
the people in that section; the admins always get a copy. Those people get a notification straight
away, and the message shows at the top of their Home page for 14 days (each person can close it).
Admins can remove any broadcast; HR can remove their own.

## Admin names

The admins are Miten Shah, Dhruv Shah and Atul Shah. Everywhere in the tracker (tasks, People,
notifications, broadcasts, downloads) they are shown as **Miten Sir**, **Dhruv Sir** and
**Atul Sir**, to everyone. Only each admin's own account card shows their full name.

## Login list in Google Sheets (admins only)

On **People → Login list**, admins can download every account's name, login email, role, section, department,
account status, last login and **starting password** as a file for Google Sheets.

- The **starting password** an admin sets is kept encrypted (AES-256-GCM, key in `data/secret.key`, or set `APP_SECRET`)
  and shown until the person logs in and picks their own.
- Passwords people choose themselves are stored as one-way hashes. Nobody can read them, not even the server,
  so the list says *Changed by them*. If someone forgets theirs, reset it and the new starting password shows up in the list.

### Keep a Google Sheet updated by itself

1. Make a new Google Sheet and share it **only** with Miten, Atul and Dhruv.
2. In the sheet open **Extensions → Apps Script**, paste [`docs/google-sheet-sync.gs`](docs/google-sheet-sync.gs) and change `SECRET` to a long random text.
3. **Deploy → New deployment → Web app**. Set *Execute as: Me* and *Who has access: Anyone*, then copy the web-app URL.
4. Start the tracker with:

   ```bash
   GOOGLE_SHEET_WEBHOOK="https://script.google.com/macros/s/…/exec" GOOGLE_SHEET_SECRET="the same long secret" npm start
   ```

The **Logins** tab is then rewritten whenever someone is added, changed, resets a password or logs in.
People → Login list shows whether the last update worked and has an **Update sheet now** button.

## Security

What the server does:

- **Firewall**
  - Each IP address is limited to 300 requests a minute.
  - After 5 wrong passwords, a login is locked for 15 minutes. After 20 wrong passwords from one IP, that IP is locked.
  - Slow or stalled connections are dropped.
  - Only `GET`, `POST`, `PUT` and `DELETE` requests are accepted.
- **IP allow-list** (optional): set `ALLOWED_IPS`, for example `ALLOWED_IPS=203.0.113.10,192.168.1.0/24`,
  and only those addresses can open the site.
- **Browser protection headers**
  - A strict Content-Security-Policy: only the site's own scripts can run.
  - The site cannot be put inside another site's frame, and browsers may not guess file types.
  - No referrer is sent.
- **Logins**
  - Passwords are hashed with scrypt.
  - Session cookies are `HttpOnly` and `SameSite=Strict`.
  - Requests that change data must be JSON from the same site.
  - Passwords need 8+ characters with letters and numbers, and common passwords are refused.
  - Changing a password signs out the account's other devices.
- **Database:** all queries are parameterised, which prevents SQL injection.
- **Files:** there are no file uploads. Only files from `public/` are served, and only known file types.
- **Log:** logins, failed logins, lockouts, blocked requests and downloads are written to `data/security.log`.

When you put it online:

- **Use HTTPS.** Run it behind a reverse proxy such as Nginx or Caddy that provides HTTPS.
  Then set `HTTPS=1` to send secure-only cookies and HSTS, and `TRUST_PROXY=1` so the real visitor IP is used.
- Open only ports 80/443 on the server's firewall (for example `ufw allow 443`).
  Keep port 3000 private, and keep the OS and Node.js updated.
- Back up the `data/` folder regularly.

No website can honestly be promised to be 100% hack-proof. These layers block the common attacks:
password guessing, injection, cross-site scripting, clickjacking, request forgery and floods.
The app has no file uploads and no third-party scripts, so there is no path for a virus to get in through it.

## Data

Everything is stored in a SQLite file at `data/tracker.db`. Back up that file to back up the tracker.
