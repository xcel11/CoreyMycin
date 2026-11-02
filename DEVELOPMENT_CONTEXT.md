# CoreyMycin Development Handoff

## Purpose And Scope

Corey is developing a department-specific vancomycin calculator and clinical note generator to reduce repetitive typing. Favor direct input, compact selectable buttons, autocomplete tokens, automatic timing, and immediate live note updates. Preserve the existing visual design. The macOS redesign mockup was shelved.

This is a curated handoff from the development conversation, not a verbatim transcript or an independent clinical validation. The current HTML is the executable source of truth. Later requests supersede older requests. Read current implementations and their in-app changelog before changing behavior described here.

## Source And Working Locations

- Private repository: `https://github.com/xcel11/CoreyMycin`, default branch `main`.
- Current imported application: `CoreyMycin_v1.36.html`, with inline CSS and JavaScript. No framework, package dependencies, backend, or build step is required.
- Desktop source folder: `C:\Users\Corey\Desktop\CoreyMycin`.
- Desktop backups: `C:\Users\Corey\Desktop\CoreyMycin\old version`.
- OneDrive mirror: `C:\Users\Corey\OneDrive\CoreyMycin`.
- The original desktop chat's working directory is `C:\Users\Corey\Documents\New project`; this is not the actual application folder.
- The initial cloud import included the active HTML and project documentation. Historical HTML backups, mockups, downloaded reference archives, browser preferences, and the full conversation were not imported.
- Browser local storage holds preferences/history; committing source does not transfer these values to another device.
- Cloud workspaces, GitHub, Desktop, and OneDrive are separate copies. Preserve uncommitted changes when updating a checkout. Commit and push completed cloud work; do not claim that a desktop mirror, email, or published environment was updated without verifying that action.

## Interface And Shared Patient Data

- Main workflows are Initial Dosing, Follow-Up (Corey calls it FU), Supplemental, and Settings. Monitoring Calculators and Special Populations are under the click-to-expand Work in Progress menu.
- Preserve tab state during switching. Required patient data includes an explicitly selected gender; do not silently assume male. Missing required fields use yellow highlighting rather than a warning banner. Amputation is optional.
- Inputs must accept decimal numbers without moving the cursor. Numeric increment controls and arrow keys are intentional; free-text comments must not force capitalization.
- Patient data clear/test must disarm the automatic patient-change clearing behavior. That behavior arms only after a complete calculation; initial field entry must not erase other entries. History back/forward must work even when the current fields are blank, and only complete calculated patient sets should be saved.
- Existing Cockcroft-Gault weight handling includes actual weight when below ideal. Below five feet, the requested ideal-weight adjustment subtracts 2.3 kg per inch below five feet. Preserve current amputation adjustments and note wording.
- S. aureus MIC and IDMS controls were hidden while retaining their existing defaults; do not change defaults as part of a UI edit.

## Calculation Methods

- Initial Dosing has an iOS-style switch between VancoPK and NF Protocol. VancoPK is the original/default method. Internal NF identifiers may still contain `traditional`.
- The method switch is Initial Dosing only. Do not change FU or HD/CRRT calculations when editing it.
- NF non-obese equations requested: `Ke = 0.00083 * CrCl + 0.0044`; `Vd = 0.7 * TBW`; `CL = Ke * Vd`; target daily dose `CL * 500`. Obesity threshold is BMI >= 30.
- NF obese equations requested: `Vd = 0.6 * TBW`; `CL = 9.656 - 0.078 * age - 2.009 * SCr + 1.09 * maleFlag + 0.04 * TBW^0.75`; `Ke = CL / Vd`; half-life `0.693 / Ke`.
- NF uses CoreyMycin's existing CrCl input and weight/IDMS/amputation handling. Later institutional guardrail request: obese patients with SCr >= 3 mg/dL or CrCl < 30 mL/min cannot use this calculator; consider dosing by levels if applicable. Inspect existing handling before changes.
- NF regimen selection was changed to share VancoPK's selection logic. User preferences prioritize approximately 15 mg/kg and intervals longer than half-life, with exposure-aware selection to avoid clearly excessive/insufficient AUC or trough predictions. Read the current selector rather than restoring the earlier simple closest-daily-dose approach.
- A setting disables automatic regimen selection. Manually chosen dose/interval must survive calculation-method switching.
- The comparison table shows formulas and substituted values distinctly, indicates obesity effects, and has a shared CrCl cell. Do not add method-identification sentences to live notes.
- Previously used kinetics reference: `https://vancopk.com/vanco-kinetics-review/`. Fetch and review the source when investigating methodology; this document does not substitute for it.
- Original NF reference downloads were `rerevigicalcinfo.zip` and an HCA dosing-calculator HTML in Downloads; these are not in the repository.

## Initial Dosing And Timing

- Goal choices: 10-15, 15-20, AUC, 15-20 HD, 15-25 CRRT. The live note says "Please select goal" until a goal is selected.
- Loading dose supports already-given date/time, with time initially blank and focused. Date controls match other date buttons and support yesterday/custom dates. Dates are displayed MM/DD, times in 24-hour format.
- Maintenance start derives from an entered given-dose time plus interval and rounds to a 30-minute boundary. Date rollover at midnight must carry into the following day. Changes must immediately recalculate all dependent level draws and note text, including when defaults are populated programmatically.
- Plus/minus maintenance-start adjustments operate on maintenance start, not the time the dose was given. Buttons under already-given were hidden; equivalent buttons beside maintenance start remain. Preserve automatic date badges when adjusting time; manually selecting a date removes automatic yellow styling.
- Long-press loading-dose buttons open a wheel for future timing in 30-minute increments. Wheel and badge display actual times, no duplicate next-30-minute options, and must handle midnight. Settings persist the user's default lead time.
- Added loading doses include 500 mg and 2250 mg. Requested infusion durations: 2250 mg over 2.5 hours and 2500 mg over 3 hours. If the selected initial dose is below 20 mg/kg, note wording says "dose" rather than "loading dose".
- Predicted post-loading-dose levels and the level at maintenance start must agree for the same elapsed time and PK. The start-level badge can append the prediction in parentheses to the maintenance-start plan line; it automatically enables when starting earlier than the selected interval.
- Initial pulse mode hides maintenance-start controls, calls the next level random, and can predict the level at that draw from the initial dose. Avoid stale maintenance-start predictions when no maintenance regimen is planned.
- The add-peak option for 10-15/15-20 reuses AUC draw scheduling with Peak/Trough labels and an assessment explanation about estimating Ke. Dose-reference wording includes relevant dose times; user-overridden draw times remain editable.
- Therapy-ending toggle suppresses subsequent level orders and adds the existing "No vancomycin levels...unless therapy is extended" language.

## Follow-Up Workflows

- No goal is preselected on entering FU; day of therapy defaults blank. Keep workflow panes visible, while note generation waits for a goal.
- 10-15/15-20 use the single-level steady-state calculator; AUC uses measured peak/trough and their dates/times. Input defaults must activate calculation without extra date clicks. Do not auto-guess measured TIMING inputs.
- New order controls appear via Change regimen. Without it, use the continuation pathway. Collapsing the new order clears its dose/interval. New PK derived from measured levels must feed projections, start-level badges, and live notes, including Vd/kg and synced SCr/CrCl.
- AUC assessment reports measured levels and hours after dose, true trough as its own sentence, AUC, and whether it is below/within/above 400-600. PK parameters belong at the bottom of vigi, not in assessment/plan.
- Approximate trough goal range is allowed only for a usable two-level AUC in range. Bounds are `true trough * 400 / measured AUC` and `true trough * 600 / measured AUC`. Suppress for out-of-range or single-level fallback AUC.
- Inaccurate peak / not utilized buttons disable the peak and use single-level estimation with matching note language, including before the form is complete. Repeat peak/trough sampling is still required if the estimated AUC is in range.
- In fallback continuation, a current-regimen schedule supplies draw timing approximately two days out; hide that schedule when changing regimen. Use MM/DD dates defaulting to current day. Continuation plans reference dose times, not 2nd/3rd/4th dose numbers. Trough dose time is draw time plus 30 minutes; peak references the relevant infusion.
- Next peak/trough dates and times update vigi and plan, but must remain manually overridable. Dose sequence buttons are synchronized. Interval cycling must continue updating timing after repeated selections.
- Dragging between FU goals records a clinical goal transition with a persistent visual indication and concise assessment/vigi language. Vigi says "Goal:" with any transition explanation in parentheses.
- Pulse supports continuation and change pathways, random terminology, time-to-measured-level calculation when timing is provided, and cycling wording between poor predicted clearance and dynamic renal function with distinct colors. Dynamic renal wording includes beginning a regimen when function stabilizes. AUC disallows pulse with explanatory hover text.

## Renal Replacement Therapy

- HD/CRRT have dedicated Initial and FU note modes; do not reuse normal renal-clearance text unconditionally.
- HD schedules include MWF, TuThSa, PRN per nephrology, and Not scheduled. Scheduled HD uses post-HD dosing and random levels before the second relevant HD session; initial maintenance defaults to 1800 on the next session. PRN/unscheduled pathways pulse dose and order levels as needed.
- HD FU hides last-dose and new-regimen first-dose timing and the 3rd/4th/5th controls. Its measured random does not include "was a __ hour level". An optional last-HD calendar entry adds an assessment sentence.
- CRRT uses q12h only, with 3rd/4th/5th draw options and default 4th. Note says patient is on CRRT without a dialysis schedule.
- RRT renal-status UI uses "Patient is on HD/CRRT" and an optional comment. Vigi CrCl, urine output, and estimated PK report HD/CRRT. Preserve existing goal-specific hiding of irrelevant predictions while keeping Vd where applicable.
- Both modes honor therapy ending; only generate maintenance-dose plan lines when a maintenance dose is actually selected.

## Notes, Microbiology, And Optional Details

- Vigi means the note content above Assessment and Plan. Use "Goal:" in both main tabs, mg rather than grams for vancomycin, consistent spacing, and no copied placeholder underline characters. Copy A/P includes consult closing, extension *34170, and signature when present. Settings signature changes update live notes immediately.
- Manual note editing was explicitly locked. Older requests about preserving manual edits are history; do not unlock it unless requested. Settings allow hiding chosen generated note elements, with the existing full template as the default.
- Assessment separates patient/clinical context from the paragraph about measured levels and exposure. Other antibiotics text appears only when supplied. FU can include patient age/gender when entered. Restart and outpatient contexts are supported.
- Initial vigi micro appears below PK; all FU goals include vigi microbiology. Vigi separates cultures with commas and source/result with a colon; do not consolidate these entries or add "+ repeat".
- Pending cultures are "ordered and pending"; None says no cultures have been ordered at this time. Assessment can consolidate cultures with matching statuses when no duplicates are used. Preserve the prior nonduplicate grammar.
- Persistent upper-right plus badges allow multiple independent duplicates, including MRSA swabs. Double-click duplication was removed. Duplicate entries display in ascending order downward and support separate pending/NGTD/result statuses. Ordinal set wording should avoid "The" and "another"; review actual subject/verb agreement in every modified combination.
- Culture results support free-text tokens, organism/morphology autocomplete, acronyms such as GPC/GNR, common species abbreviations, and indeterminate results. Suggestions prioritize common organisms without forcing selection or preventing free comments.
- Antibiotics and nephrotoxins use autocomplete tokens too. Other-antibiotic choices include levofloxacin/ciprofloxacin rather than the replaced ceftaroline/daptomycin buttons.
- Centesis long-press selects a specific procedure; pneumonia long-press selects hospital-acquired, community-acquired, or aspiration pneumonia. Release must commit selection. Assessment expands clinical names rather than abbreviating them.
- Indication buttons include endocarditis and sepsis cycling to red septic shock. SSTI expands to skin and soft tissue infection in assessment but can abbreviate in vigi. SSTI plus osteomyelitis can enable the compact FU MRI option, mentioning initial imaging not suggestive of osteomyelitis per radiology.
- De-escalation recommendations are opt-in controls near the culture popup heading. MRSA nares-negative recommendation requires pneumonia as the sole indication and uses "without another documented indication" wording. Preserve current organism-based eligibility checks.
- Renal status allows AKI plus trajectory selections; combinations must form grammatical sentences. Overestimated button expands serum creatinine in the note. Urine output is beside renal status, not in Other details.
- Other details contains nephrotoxicity yes/no controls and optional VIR history/management. VIR management has visibly selected premedication, half-rate, both, or monitor-only options. Plan documents management and communication to the team; half-rate must propagate to infusion-dependent draw timing.

## Supplemental And Regression Checks

- Supplemental calculators calculate as inputs become complete, have compact per-calculator clear controls, and show available PK from other tabs as clickable fill controls.
- Time math total is hours and can populate the Clow calculator. Its solved field is yellow, read-only, and does not show an insertion cursor. IV bolus does not require Ke. IV infusion tooltip: "Accounts for drug elimination while the dose is infusing."
- For timing changes, test default population, repeated selections, manual overrides, and midnight rollover. For shared UI changes, test tab switching and clear/test reset behavior.
- For note changes, execute production note helpers and inspect actual text, including mixed duplicate culture statuses, no duplicates, missing data, and relevant goal branches. Passing JavaScript syntax alone does not establish functional correctness.
- No active clinical calculation change is requested by this handoff. No version bump or email is triggered by maintaining these documents.
