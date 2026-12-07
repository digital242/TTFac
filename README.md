# Thermodrain Task Tracker

A web task tracker for Thermodrain with two sections, **Office** and **Factory**, and three login roles.

## Roles

| Role | What they can do |
|------|------------------|
| **Admin** (3 accounts only) | Sees every task in both sections. Creates, edits, reassigns, deletes and updates any task, for managers and employees. Adds, edits, deactivates users and resets their passwords. |
| **Manager** | Assigns tasks to employees in **their own section and department**. Sees the tasks they assigned and any tasks assigned to them. Edits or deletes only the tasks they assigned. Sees their team list. |
| **Employee** | Sees **only their own tasks**. Updates status (Pending / In Progress / On Hold / Completed) and adds comments. |

Departments: HR, Store, Purchase, Export, Account, Finance, Production, Marketing, Digital Marketing, Operation.
Each manager and employee belongs to one section (Office or Factory) and one department.

## What it looks like

- **Home** page for each role: greeting, today's numbers, what needs attention, and progress.
  Admins also see Office vs Factory and every department; managers see their team's workload.
- **Tasks** as a **Board** (drag cards between To do / In Progress / On Hold / Completed) or a **List**.
  One-tap **Start** and **Done** buttons. Friendly due dates such as "Due tomorrow" and "2 days late".
- Tap any task to open its panel: change status, read and post updates.
- **People** (admin): add people with an auto-filled username and a generated starting password,
  then copy the login details to share.
- Works on phones, with a bottom tab bar. Uses the Inter font (bundled, works offline) and the Thermodrain logo.

## Run it

Requires Node.js 22.5 or newer. There are no packages to install.

```bash
npm start
```

Open http://localhost:3000. Set `PORT` to use a different port, and `DATA_DIR` to change where the database is kept (default `./data`).

## First login

Only these three people can ever log in as **admin**:

- Miten: `miten@frpmanholecover.com`
- Atul: `atul@frpmanholecover.com`
- Dhruv: `dhruv@frpmanholecover.com`

On first start each gets the temporary password `Admin@123` and must choose a new one at first login.
On the login screen they can tap their name under **Admin login** so they don't have to type the email.
The server enforces this list: no other account can be made admin, and any other admin account is switched off.
To change the admin list, edit `ADMIN_ACCOUNTS` at the top of `server.js` and restart.

Admins then add managers and employees from the **People** page. New users also choose their own password at first login.

## Data

Everything is stored in a SQLite file at `data/tracker.db`. Back up that file to back up the tracker.
