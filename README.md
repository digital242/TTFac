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

## Run it

Requires Node.js 22.5 or newer. There are no packages to install.

```bash
npm start
```

Open http://localhost:3000. Set `PORT` to use a different port, and `DATA_DIR` to change where the database is kept (default `./data`).

## First login

On first start, the three admin accounts are created:

- `admin1`, `admin2`, `admin3`, all with password `Admin@123`

Each admin must set a new password at first login. No more admin accounts can be created.
Admins then add managers and employees from the **Users** page. New users also choose their own password at first login.

## Data

Everything is stored in a SQLite file at `data/tracker.db`. Back up that file to back up the tracker.
