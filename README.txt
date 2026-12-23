Uni Path LK - editable source code

Open this folder in VS Code. Save a file, then refresh the browser (Ctrl+F5).
Keep a copy of the folder before you change things.

I want to change...            File
Site name, heading, notice     settings.js
Colours                        style.css  (first lines, --brand and --gold)
Boxes, buttons, new sections   index.html
How filtering works            script.js
A Z-score or a course          data.js  (search for the course name)

Add a new year
 1. data.js: copy a whole year block, rename it (e.g. "2026/2027"), edit the z values.
 2. Put pdf/cutoffs-2026-2027.pdf in the pdf folder.
 3. settings.js: add the year to PDF_YEARS and set SHOW_YEAR.

Publish: upload everything in this folder to your GitHub repo (Add file >
Upload files), then Commit changes.

Note: the admin panel in UniPathLK-admin does not read or change these files.
Choose one way of editing. If you export from the admin panel and upload it,
it replaces your index.html.

2024/2025 and earlier values and the stream mapping come from
github.com/madukamalruk/sri-lanka-ugc-cutoffs-dataset (MIT, see LICENSE-data.txt).
