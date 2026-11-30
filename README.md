# Atelier Academy — four graduate courses

ARH 601 Art History · HIS 610 World History · DEN 620 Data Engineering · FRE 500 French for Reading Knowledge.
Twelve weeks each: lectures, key terms, debates, primary sources, readings, graded exams, SQL problem sets,
French exercises, essay rubrics, midterm/final and a gradebook.

## World Atlas
All 195 countries with continent map quizzes (Find it, Name it, Capitals), memory tips, facts and histories.
Country text lives in c/atlas-*.js; the maps (c/atlas-maps.js) are generated from Natural Earth public-domain data.

## Install as an app (iPhone / iPad / Android)

The site is a Progressive Web App: `manifest.webmanifest`, `sw.js` (offline cache), `pwa.js` and `icons/`.

1. Host it on GitHub Pages (below). It must be served over https.
2. iPhone/iPad: open the link in **Safari** → tap **Share** → **Add to Home Screen** → Add.
   Android: open in Chrome → menu ⋮ → **Install app**.
3. Open it once while online; after that the courses, atlas, SQL lab and flashcards work offline.

Progress is saved per device. To move it, open **Gradebook → Move progress between devices**,
copy the code on one device and paste it on the other.
Sound Salon audio follows the iPhone silent switch — flip it off to hear music.
When you change files, bump `VERSION` in `sw.js` so installed copies refresh.

## Host on GitHub Pages
1. Create a repository and upload index.html, app.js, atlas.js and the c/ folder (keep the folder structure).
2. Settings → Pages → Deploy from a branch → main → / (root).
3. Visit https://<username>.github.io/<repository>/

Hosted on the open web, the gilt frames load public-domain paintings from The Met Collection API and
videos (the Zoomcamp playlist and any video you pin) play embedded.

## Editing
Each week lives in c/wNN.js; the lab database and course descriptions are in c/core.js.
Grades are stored in the browser's localStorage.
