---
name: port-pdfmake-upstream
description: Port new upstream pdfmake changes (layout fixes, defaults, new document-definition properties, changed examples) to pdfmake-html-renderer. Pulls the pdfmake/ checkout, collects everything since the last ported commit, triages it against the renderer's limitations, and after confirmation implements, tests and records the new sync point. Use whenever the user wants to sync with, catch up on, check or port pdfmake upstream / master / a new pdfmake release, asks "what's new in pdfmake" for the renderer, or wants a specific upstream pdfmake commit or feature carried over.
---

# Port upstream pdfmake changes

The renderer mirrors pdfmake's output as HTML, so upstream behavior changes need to be carried over. Upstream is a PDF layout engine with pagination; the renderer is a single-page CSS layout. A large share of upstream changes therefore does not apply, and the main value of this workflow is a careful **triage** before any code is touched.

The workflow has two phases with a hard stop between them: **collect + triage → user confirms → implement + verify**.

## Phase 1: Collect

1. **Read the sync marker.** `.pdfmake-upstream-commit` at the repo root holds the full hash of the last upstream commit that has been ported (or deliberately triaged). If it is missing, ask the user for a starting point instead of guessing.

2. **Update the checkout** to the current master, as AGENTS.md requires:

   ```bash
   git -C pdfmake fetch origin
   git -C pdfmake checkout master
   git -C pdfmake pull --ff-only
   ```

   Note the new HEAD hash — that is the target the marker will move to.

3. **List what changed** between marker and HEAD:

   ```bash
   git -C pdfmake log --reverse --format='%h %s' <marker>..HEAD
   git -C pdfmake diff <marker>..HEAD -- CHANGELOG.md
   git -C pdfmake diff --stat <marker>..HEAD -- src docs examples
   ```

   The upstream CHANGELOG diff is the best index of user-visible changes; the commit list catches things the changelog omits. For each candidate, read the actual source diff (`git -C pdfmake show <hash> -- src`) — changelog wording is often vague about _what_ changed numerically (spacing, defaults, rounding).

   Commits touching only tests, CI, build tooling, dependencies, release bumps or the 3rd-party / PDF-writing layer can usually be dismissed after a glance at the stat — but list them in the "not applicable" group so the triage is complete.

## Phase 2: Triage

For every user-visible upstream change, decide on one of these, and check the renderer source (`src/`) before deciding — don't assume. Rendering one scratch document with all candidates through `scripts/preview.mjs` is the quickest check. Include a control case without the triggering condition (e.g. the same table without the `colSpan`): if the renderer looks wrong in both, the symptom comes from an existing limitation rather than the bug upstream fixed, and porting the fix won't change anything.

- **Port** — affects something the renderer shows: a new or changed document-definition property, a default value, measurement or spacing rules (margins, list markers, column widths, line height, alignment), style inheritance, canvas/SVG/image/QR geometry, table borders/fills that are visible without page breaks.
- **Already matches** — the renderer already behaves like the fixed upstream (common: upstream bugs in its own layout algorithm that CSS never had). Say briefly why, ideally after a quick check with `scripts/preview.mjs`.
- **Not applicable** — tied to something the renderer doesn't do. Map it to the README "Limitations" section where possible: pagination / page breaks / `pageBreakBefore` / unbreakable blocks / repeated headers across pages / `dontBreakRows`, PDF output details (file size, image dedup, hyperlink encoding inside the PDF, fonts embedding, attachments), Node-only APIs (URL resource fetching, caching, protocol handlers), text shaping and line breaking (done by the browser), tests/build/deps.
- **Needs decision** — partly applicable, expensive, or would introduce a new limitation (e.g. a feature that only works partially in CSS). Describe the options.

Also note:

- **Changed upstream examples** (`pdfmake/examples/*.js`): the renderer copies them in `playground/examples/*.ts` and `playwright-tests/pdfmake-examples/*.test.ts` (each test links its upstream source). Content changes there should be synced so the screenshots keep matching upstream's examples.
- **Types**: if a new property isn't in `@types/pdfmake` yet, it goes into `pdfmake-types.d.ts` as a module augmentation. After bumping `@types/pdfmake`, drop augmentations that it now ships itself.

**Present the triage to the user and stop.** Use a compact table per group (upstream hash, one-line summary, reason / planned renderer change). Wait for confirmation or edits before implementing anything. The user may move items between groups.

## Phase 3: Implement

**First, bump the `pdfmake` devDependency** to the latest released version, so the playground, the types and the "compare against real pdfmake" checks use the same release the port targets:

```bash
yarn npm info pdfmake --fields version,time --json   # latest version + publish dates
yarn up pdfmake@^<version>
```

Also bump `@types/pdfmake` if a newer version exists. `.yarnrc.yml` sets `npmMinimalAgeGate` (a supply-chain safeguard), so a release younger than that gate cannot be installed yet. Don't work around the gate; take the newest version that passes it and say in the report that the newest release is still waiting on the gate. The bump goes in the CHANGELOG only if it changes something for users (it is a dev dependency).

Then work through the confirmed "Port" items. For each:

1. Find the renderer counterpart (`src/styling/*` for computed styles and geometry, `src/logic/*` for content processing, `src/components/*` for markup). Port the _semantics_ of the upstream change, not its code — upstream computes absolute positions, the renderer usually expresses the same result in CSS.
2. Iterate with `scripts/preview.mjs` on a scratch document outside the repo (see AGENTS.md) until the result looks like pdfmake. When in doubt about pdfmake's real output, generate the PDF from the `pdfmake/` checkout and compare.
3. Cover it in a visual test. **Extend an existing test** (`playwright-tests/custom-visual-regression/` or the matching `pdfmake-examples/` file) rather than adding a new one — each new test adds screenshots. For a new feature, also add it to the matching `playground/examples/` file so it shows up in the playground.
4. Add a line to the renderer's `CHANGELOG.md`. Use an `## Unreleased` section at the top (create it if the top section is a released version). Follow the existing style: "Added support for …" / "Fixed … being …", with property names in backticks.
5. If a change leaves part of a feature unsupported, add it to README "Limitations".

## Phase 4: Verify

1. `yarn lint`
2. `yarn test:update` (builds and runs the Docker screenshot tests).
3. **Look at every changed and added screenshot** in `playwright-tests/__screenshots__/` (`git status`, then view the images, old vs. new where useful via `git show HEAD:<path>`). Each change must be explained by a ported item; anything else is a regression to fix, not noise.
4. Update `.pdfmake-upstream-commit` to the upstream HEAD hash from Phase 1 — also when every item was "not applicable", so the next run starts from there. If the user deferred some items, mention them in the final report so they aren't silently lost (they are behind the marker now).

Don't commit unless the user asks.

## Final report

Summarize: upstream range (`<old>..<new>`), what was ported (with the files touched), what was skipped and why (grouped), deferred items, screenshots that changed and why, and the results of lint and tests.
