# Dev's Life

One password-protected site for every class site, assignment and banking site.

Live at https://hellomate2.github.io/devs-life/ (GitHub Pages, served from the docs folder).

This repo holds only the built output. Every HTML page in docs is encrypted with StatiCrypt, so the page text cannot be read without the password. PDFs, images, CSS and JS are not encrypted.

The sources live on Dev's laptop in ~/Downloads/devs-life (hub pages, assets, tools) and are never pushed. To rebuild: run `python3 tools/sync_bcourses.py` to refresh assignments, then `tools/build.sh --push`.

The Calendar page is planned by `tools/build_schedule.py` from a snapshot of the personal Google Calendar in data/gcal-events.json plus assets/upcoming.js; refresh the snapshot, then rebuild.

To add a new site, add its repo name to REPOS in tools/build.sh, then add one object to the SITES array in assets/sites.js, and rebuild.
