# CoreyMycin

Standalone vancomycin calculator and clinical note generator for departmental workflows.

## Current Application

Open `CoreyMycin_v1.36.html` in a browser. There is no build step or package installation.
For a development preview, run `python3 -m http.server 8000 --bind 0.0.0.0` from this directory and open `/CoreyMycin_v1.36.html` through the environment's preview URL.

The application stores preferences and history in the browser's local storage. These do not transfer between browsers or devices with the source code.

## Codex Cloud

Repository: https://github.com/xcel11/CoreyMycin (private).

Create a Codex Cloud environment using this repository and publish it. No secrets or application dependencies are required for the standalone HTML. Use synthetic patient values for development and testing.

Cloud changes must be committed and pushed to GitHub to be available to other tasks and computers. When Corey says **update version**, follow the release procedure in `AGENTS.md`. Download the versioned HTML from GitHub Releases using an account with access to the private repository.

To use the latest deployed version in a browser, open https://coreymycin.lasthost5.chatgpt.site. The website requires no sign-in and is updated as part of the version release routine.

Read `AGENTS.md` and `DEVELOPMENT_CONTEXT.md` before making changes. The latter contains the development handoff, workflow requirements, prior regression concerns, and which local materials were not imported.
