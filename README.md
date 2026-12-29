# Life Planner on the phone

A small web page that shows the Life Planner file from Google Drive on an Android phone. **View only.**
This repository holds only design and code. **Never add planner data here: the page is public.**

## How it works
1. The laptop planner saves its file to Google Drive. That folder is shared, as Viewer, with the phone's Google account.
2. This page signs in with that account and reads the 1 file chosen in Google's file picker.
3. It works on a copy in memory. Nothing is written back, and the plan is not stored on the phone.

## Files
| Folder or file | What it does |
|---|---|
| `js/config.js` | Google settings and the file name |
| `js/google/` | Sign-in, file chooser, reading from Drive (no write functions on purpose) |
| `js/reader.js` | Finds the file and reads it |
| `js/plan.js` | Prepares the copy the pages show (moves unfinished tasks to today, like the laptop does) |
| `js/rules/` | The planner's rules: tasks, targets, dates, habits, time, money, notes |
| `js/pages/` | What each page shows |
| `js/mountain.js` | The Summit picture |
| `js/app.js` | Start-up, taps, drawing |
| `css/` | `base.css` = shared look, `pages.css` = parts of 1 page |

Rules and pages are kept apart so the look can change without changing a number.
If a rule changes in the laptop planner, change the matching file in `js/rules/` too.
