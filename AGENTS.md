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

When Corey says **update version**, carry out the release from start to finish. Ordinary code changes keep the current version.

1. Check the active HTML version, the GitHub release history, and the work intended for this release. Preserve unrelated edits. Review every feature and fix since the last release, including the pending entries below.
2. Increment the version by .01 (for example, 1.36 to 1.37). Rename the active HTML, update its visible badge and changelog, and update active application references in this file, README, and the development context. Keep the changelog's current and history summaries with Details links.
3. Verify that the filename, badge, and changelog agree. Parse all inline scripts and run the checks relevant to the included changes. Clear the pending entries below once they are in the changelog and update its version heading.
4. Commit the release changes and push through the repository's normal branch and merge process. Publish a GitHub Release in the private `xcel11/CoreyMycin` repository with the matching `v<version>` tag on the verified release commit, the user-facing changelog, and the versioned HTML as a downloadable asset. If a tag or release already exists, check its commit and asset before continuing. Preserve existing tags and releases.
5. Verify the published tag and asset, then deploy that same HTML file to the existing CoreyMycin Site using the Sites skill. The Site URL is https://coreymycin.lasthost5.chatgpt.site and its project ID is `appgprj_6b1ccca641e881918a0d3bc9129ff580`. Open the Site's current source checkout and copy the tagged HTML verbatim to `dist/index.html`. Keep its static hosting manifest and public, no-sign-in audience. Save and deploy the new Site version, then verify successful publication at the same URL.
6. Report the version, GitHub Release link, and site link. Report any blocked publishing step and the local commit if only the local steps succeeded.

Git history and GitHub Releases replace the timestamped local backup, OneDrive mirroring, and Gmail distribution steps.

## Changes Since Version 1.36

Include these in the next requested version update, together with subsequent changes:

- Culture plus badges moved to the upper right, with their drop shadow removed.
- Follow-Up culture button order aligned with Initial Dosing.
- Duplicate culture notes use ordinal set wording, such as "A 1st and 2nd set of blood cultures".
- Private GitHub source repository and cloud development instructions added.
- CRRT Follow-Up can record the pre-CRRT vancomycin dose and interval and include the prior regimen in the Assessment.
