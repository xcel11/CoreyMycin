# CoreyMycin website development

Use the latest `gh-pages` as the source for future CoreyMycin changes. The active application is `index.html`, a standalone HTML file deployed by GitHub Pages. Start new work from the current website branch so it includes changes already deployed there.

Match the surrounding interface when adding features. Reuse existing button styles and prefer visible, side-by-side buttons for short choices. Avoid dropdowns unless the workflow genuinely needs one.

Keep changes scoped to the requested workflow. Parse inline JavaScript after edits and use synthetic patient data to verify affected calculations, timing, and generated notes. Exercise Initial Dosing and Follow-Up when a shared helper changes. Only change the visible version when Corey requests a version update.

For a requested version update, copy the current `index.html` to a timestamped HTML backup in `old version/` before editing. Increment the version by .01, update the badge and the Current and History changelog entries, and commit the updated site and backup directly to `gh-pages`. GitHub is the release archive. Skip release emails and OneDrive backups.
