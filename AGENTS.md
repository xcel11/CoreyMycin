# CoreyMycin Project Instructions

Read `DEVELOPMENT_CONTEXT.md` before changing the application. It records the development handoff, established behavior, prior regressions, and source limitations. Treat historical requests as context, not as a new instruction to reimplement features. Check the current code before modifying behavior.

## Working Application

- The current application is `CoreyMycin_v1.36.html`, a standalone HTML file containing its styles and JavaScript.
- Preserve existing calculator functionality and the established compact interface unless a change is requested.
- Initial Dosing and Follow-Up have distinct workflows. Check both when changing shared helpers.
- Use MM/DD date buttons rather than relative date labels.
- Keep unrelated dosing and pharmacokinetic calculations unchanged during presentation or note wording changes.

## Verification

- Parse every inline script after JavaScript changes using Node's `vm.Script` or an equivalent JavaScript syntax checker.
- When changing live note generation, inspect actual output from the modified production functions. Review grammar, clinical meaning, duplication, punctuation, paragraph spacing, and missing-data behavior.
- Exercise both Initial Dosing and Follow-Up where shared note logic is affected.
- Culture duplicates have independently editable statuses and results. Keep original culture wording when duplicates are not used; use clinically appropriate ordinal set wording when duplicates are used.
- Do not claim browser interactions or calculations were tested unless they were actually exercised. Use synthetic data for testing.

## Version Updates

- Only bump the version when Corey requests a version update.
- Before any version-update edits, copy the active HTML into `old version/` with a timestamped backup name.
- Increment the version by .01, update the visible badge and changelog, and rename the active HTML to match. Update the current file reference in these instructions and README.
- Review all work since the previous release when writing the changelog. Include all features and fixes. Current and history views use summaries with a Details link for the complete changes.
- On version updates, mirror the Desktop CoreyMycin folder to the OneDrive CoreyMycin folder when those local paths are available.
- On version updates, send the current HTML through Gmail to corey.diamond@hcahealthcare.com and eduardo.perez@hcahealthcare.com in the existing CoreyMycin Updates email thread using reply. Use connected Gmail tools when available. Do not claim delivery or mirroring if those services or paths are unavailable in a cloud task.
- Do not assume GitHub updates automatically update the desktop or OneDrive copy.

## Changes Since Version 1.36

Include these in the next requested version update, together with subsequent changes:

- Culture plus badges moved to the upper right, with their drop shadow removed.
- Follow-Up culture button order aligned with Initial Dosing.
- Duplicate culture notes use ordinal set wording, such as "A 1st and 2nd set of blood cultures".
- Private GitHub source repository and cloud development instructions added.
