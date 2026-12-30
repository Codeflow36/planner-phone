# Life Planner on the phone

A small web page that shows the Life Planner file from Google Drive on an Android phone. It can also add tasks, notes and deadlines and tick things off.
This repository holds only design and code. **Never add planner data here: the page is public.**

## How it works
1. The laptop planner saves its file to Google Drive. That folder is shared, as Viewer, with the phone's Google account.
2. This page signs in with that account and reads the 1 file chosen in Google's file picker.
3. It works on a copy in memory. The planner's file is never written to, and the plan is not stored on the phone.
4. What is added or ticked goes into a 2nd small file, `phone-changes.json`, shared as Editor. The laptop planner brings each change in once and lists it in `phoneApplied`. Until then the phone keeps it too, so nothing is lost.

## Files
| Folder or file | What it does |
|---|---|
| `js/config.js` | Google settings and the 2 file names |
| `js/google/` | Sign-in, file chooser, reading from Drive, and writing the phone's file (it refuses any other file) |
| `js/reader.js` | Finds the 2 files and reads the plan |
| `js/outbox.js` | Keeps, sends and forgets the changes made on this phone |
| `js/plan.js` | Prepares the copy the pages show (moves unfinished tasks to today, like the laptop does) |
| `js/rules/` | The planner's rules: tasks, targets, dates, habits, time, money, notes. `changes.js` = what each change does, the same as the laptop's `js/state-phone.js` |
| `js/pages/` | What each page shows |
| `js/picture/` | The picture: `clouds.js` draws it at dawn, day, sunset and night, `clock.js` picks the time, `scene.js` puts it on the page and moves the hiker |
| `js/app.js` | Start-up, taps, drawing |
| `css/` | `base.css` = shared look, `pages.css` = parts of 1 page |

Rules and pages are kept apart so the look can change without changing a number.
If a rule changes in the laptop planner, change the matching file in `js/rules/` too.
