# Thermodrain Task Tracker

A web task tracker for Thermodrain with two sections, **Office** and **Factory**, and three login roles.

## Roles

| Role | What they can do |
|------|------------------|
| **Admin** (3 accounts only) | Sees every task in both sections. Creates, edits, reassigns, deletes and updates any task, for managers and employees. Adds, edits, deactivates users and resets their passwords. |
| **Manager** | Assigns tasks to employees in **their own section and department**. Sees every task in their own section and department, plus tasks assigned to them. Picks the person for tasks an admin sent to their department. Edits or deletes only the tasks they created. Sees their team list. |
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
- **Department tasks**: an admin can give a task to *a department* instead of a person. It shows as
  **Needs a person** until that department's manager taps **Assign** and types who should do it.
- **Type a name** to choose who does a task. Matching people appear as you type; use the arrow keys and Enter, or click.
- **Download progress** as a PDF or a Google Sheets file (.xlsx). Employees get their own report,
  managers their own or their team's, and admins everyone's, with section, department, person and time-period filters.
  To open the .xlsx in Google Sheets: sheets.google.com → Blank → File → Import → Upload.
- **Requests**: anyone can raise a request to another department (for example Store or Purchase) and chat about it.
  Only the person who raised it, the managers of that department, and the three admins can see it.
  Admins see every request under **All requests** and can reply or resolve.
- **Notifications** (bell): admins are told when someone logs in for the first time or from a new device,
  and about every new request.
  Request senders and department managers are told about new requests and replies.
- The layout adapts to phones, with a bottom tab bar. Uses the Inter font (bundled, works offline) and the Thermodrain logo.

## Run it

Requires Node.js 22.5 or newer. There are no packages to install.

```bash
npm start
```

Open http://localhost:3000. Set `PORT` to use a different port, and `DATA_DIR` to change where the database is kept (default `./data`).

## Put it online (Render)

The repository includes a [`render.yaml`](render.yaml) that sets everything up:
- a web service in the Singapore region, using Node 22;
- a 1 GB saved disk for the database;
- HTTPS settings and the real visitor IP;
- an encryption key, generated automatically.

1. Sign in at [render.com](https://render.com) with GitHub, and allow Render to see the `TTFac` repository.
2. Click **New → Blueprint** and pick the `TTFac` repository. Render reads `render.yaml`. Click **Apply**.
3. Wait for the deploy to finish, then open the `https://thermodrain-task-tracker.onrender.com` address Render shows.
4. Log in as Miten, Atul and Dhruv with `Admin@123` and change the passwords straight away.

Cost: the *Starter* plan (about $7/month) plus the 1 GB disk (about $0.25/month). The free plan can't keep a disk,
so all data would be lost on every restart.
To use your own address (for example `tasks.frpmanholecover.com`), open the service, go to **Settings → Custom Domains**,
add the address, and create the DNS record Render shows.
Back up the data from the service's **Disks** page, or copy `/var/data/tracker.db` from the **Shell** tab.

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

### Login rules

- Managers and employees log in with a **company email ending in `@frpmanholecover.com`**. No other email can be used.
- Managers and employees can log in **only from a computer**. Phones and tablets are refused.
  Only the three admins can log in from a phone.
- Older accounts with plain usernames show **Needs company email** on the People page.
  Open them with the edit button and type their company email, and then they can log in again.

Note: the phone check uses the browser's device information. It stops normal phone use, but a determined person
can make a phone browser pretend to be a computer, so treat it as a rule, not a hard lock.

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
