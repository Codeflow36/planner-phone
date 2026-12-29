# Planner phone view

A small web page that shows a planner file from Google Drive on an Android phone. View only.
This repository holds only design and code. **Never add planner data here: the page is public.**

| File | What it does |
|---|---|
| `js/config.js` | Google settings and the file name to read |
| `js/auth.js` | Google sign-in (short pass, memory only) |
| `js/picker.js` | Google's file chooser |
| `js/drive.js` | Reads from Drive; has no write functions on purpose |
| `js/store.js` | Small things remembered on the phone (file ID, email, reading times) |
| `js/app.js` | Joins the parts together |

Each file has 1 job, so a change to one part (for example the look) can't break the sign-in.
