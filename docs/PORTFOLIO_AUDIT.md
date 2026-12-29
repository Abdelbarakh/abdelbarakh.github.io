# Zellij Studio portfolio audit — 29 December 2026

Scope: nine public portfolio projects plus the studio website. Private repositories were not changed. The assessment is a point-in-time technical review, not a penetration test or a claim of production readiness.

## Before and after

| Area | Before | Implemented / verified |
|---|---|---|
| Project integration | ZellijDesk last in grid, external case link, absent from status | First in grid alongside Gate, Process and RepoCity; own case page, screenshot, source and architecture links; status checks added for Desk and its overview |
| Recruiter navigation | Source link mostly on project detail pages | Direct GitHub button on project cards, skills and contact path; existing brand retained |
| Status | Service health wording could imply backend monitoring | Explicit static HTTP availability only; AbdOps guide marked separately |
| Localization | Known API key, policy, historical-run, latency and query count errors | Curated fixes across ten non-English dictionaries, protected technical tokens, exact ms, English fallback for uncertain factual claims; 10 dictionary regressions passed |
| Responsive | No regression for every language at 320 px | New regression detected German horizontal overflow; wrapping/min-width CSS fixed, second CI passed |
| Case studies | Eight portfolio case pages | Nine: Desk added with genuine existing project capture, deployment boundary and evidence |
| Engineering evidence | Failing dependency audits with JSON artifact but no package ID in log | Diagnostics emit package/version/advisory/fix versions without suppressing the failing gate; each of eight writable project repos updated README and case study |
| Public demos | Prior demo smoke evidence | Live browser interaction review below; deployed automation and screenshot capture added |

## Changed files

Studio: `index.html`, `case-studies/zellijdesk/index.html`, `status/index.html`, `sitemap.xml`, `scripts/check_status.py`, `scripts/portfolio-smoke.mjs`, `scripts/test_locales.py`, `scripts/live-smoke.mjs`, `.github/workflows/pages.yml`, `docs/LOCALIZATION.md`, `docs/PORTFOLIO_AUDIT.md`, all ten `lab/i18n/*.json` locale dictionaries.
Eight other public repositories: README.md, docs/CASE_STUDY.md; five also changed .github/workflows/engineering-quality.yml to print dependency audit findings. ZellijDesk repository connector rejected write access (403), so its existing repository documentation was not changed in this pass; its portfolio page was added and local project tests rerun.

## Studio CI

- [Initial revision](https://github.com/Abdelbarakh/abdelbarakh.github.io/commit/887c706c5579788b3b28ceffd4357df4c9d8c516), [run 36](https://github.com/Abdelbarakh/abdelbarakh.github.io/actions/runs/52572885314): locale regressions passed; Playwright desktop 1440 and mobile 390 passed; 320 px German homepage overflow failed, deployment correctly skipped.
- [CSS fix](https://github.com/Abdelbarakh/abdelbarakh.github.io/commit/fad7fabd9c67754855ef3189d4ae49d749f77ab1), [run 37](https://github.com/Abdelbarakh/abdelbarakh.github.io/actions/runs/52573410974): completed successfully, including desktop/mobile browser checks and Pages deployment.
- [Run 38](https://github.com/Abdelbarakh/abdelbarakh.github.io/actions/runs/52573947559) at [audit and live test revision](https://github.com/Abdelbarakh/abdelbarakh.github.io/commit/69ae5df76e3a943345a144064abd54cbe074247d): **success**. All ten dictionary checks, 1440/390/320 px portfolio checks, Pages deployment, all eight public demo interactions, AbdOps guide and deployed mobile locale persistence passed. [Screenshot artifact](https://github.com/Abdelbarakh/abdelbarakh.github.io/actions/runs/52573947559/artifacts/18167111656) contains six captured screens. Published status snapshot observed 12/12 endpoints returning HTTP 200; no backend availability is inferred.

## Project CI evidence after documentation commits

| Repository | Revision | Workflow results observed |
|---|---|---|
| zellijgate | [daa7c916a34f](https://github.com/Abdelbarakh/zellijgate/commit/daa7c916a34f9605a6ca92b928fe0c0f1231acf1) | [Tests](https://github.com/Abdelbarakh/zellijgate/actions/runs/52573062107): success; [Engineering quality](https://github.com/Abdelbarakh/zellijgate/actions/runs/52573062084): failure |
| ZellijProcess | [86412428b642](https://github.com/Abdelbarakh/ZellijProcess/commit/86412428b642829cee54deced3557c242aabf16b) | [Engineering quality](https://github.com/Abdelbarakh/ZellijProcess/actions/runs/52573097999): success; [Tests and browser screenshots](https://github.com/Abdelbarakh/ZellijProcess/actions/runs/52573098008): success |
| RepoCity | [afc9218467fb](https://github.com/Abdelbarakh/RepoCity/commit/afc9218467fb761bc53cbcb8c0aad832e38ecab1) | [Deploy RepoCity to Pages](https://github.com/Abdelbarakh/RepoCity/actions/runs/52573113903): success; [Engineering quality](https://github.com/Abdelbarakh/RepoCity/actions/runs/52573113750): success; [CI](https://github.com/Abdelbarakh/RepoCity/actions/runs/52573113709): success |
| ZellijKnowledge | [6d2c646b6335](https://github.com/Abdelbarakh/ZellijKnowledge/commit/6d2c646b63357ac6490760f97e726c2d5bffd7e5) | [Demo browser screenshots](https://github.com/Abdelbarakh/ZellijKnowledge/actions/runs/52573138610): in_progress; [Engineering quality](https://github.com/Abdelbarakh/ZellijKnowledge/actions/runs/52573138540): failure; [Tests](https://github.com/Abdelbarakh/ZellijKnowledge/actions/runs/52573138550): success |
| ZellijMemory | [4ee9b03bcd0b](https://github.com/Abdelbarakh/ZellijMemory/commit/4ee9b03bcd0b5e715d1f63f9d6a05fa9015f9a87) | [Engineering quality](https://github.com/Abdelbarakh/ZellijMemory/actions/runs/52573148577): failure; [Tests](https://github.com/Abdelbarakh/ZellijMemory/actions/runs/52573148679): success; [Browser smoke tests](https://github.com/Abdelbarakh/ZellijMemory/actions/runs/52573148677): success |
| ZellijGraph | [1595efd341ad](https://github.com/Abdelbarakh/ZellijGraph/commit/1595efd341adc4b0a4f97dafe182480a727f7d1c) | [Engineering quality](https://github.com/Abdelbarakh/ZellijGraph/actions/runs/52573113686): failure; [Tests](https://github.com/Abdelbarakh/ZellijGraph/actions/runs/52573113620): success; [Browser previews](https://github.com/Abdelbarakh/ZellijGraph/actions/runs/52573113680): success |
| ZellijMonitor | [15c7c0352d44](https://github.com/Abdelbarakh/ZellijMonitor/commit/15c7c0352d44e64f563f3218593389ba89b3c257) | [Browser smoke tests](https://github.com/Abdelbarakh/ZellijMonitor/actions/runs/52573136866): in_progress; [Tests](https://github.com/Abdelbarakh/ZellijMonitor/actions/runs/52573136850): success; [Engineering quality](https://github.com/Abdelbarakh/ZellijMonitor/actions/runs/52573136852): failure |
| AbdOps-Core | [e0b55ef98596](https://github.com/Abdelbarakh/AbdOps-Core/commit/e0b55ef9859642ce30116ae177a6c11e456a1f88) | [Engineering quality](https://github.com/Abdelbarakh/AbdOps-Core/actions/runs/52573133963): success; [Deploy project documentation](https://github.com/Abdelbarakh/AbdOps-Core/actions/runs/52573133819): success |
| ZellijDesk | [1aea0cc1dadf](https://github.com/Abdelbarakh/ZellijDesk/commit/1aea0cc1dadf657783edd2b46549b0c22fd99840) | Existing CI and Pages passed; fresh local 7 tests, TypeScript/Vite build and synthetic 30-query evaluation passed |

### Dependency vulnerability — unresolved upstream

All five Python audit jobs identify Pillow 13.0.0, CVE-2026-137940 / GHSA-rr9w-vmjp-9cg9. The audit returned no fixed versions. The [published advisory](https://github.com/advisories/GHSA-rr9w-vmjp-9cg9) and [PyPI release](https://pypi.org/project/pillow/) confirm the issue and the absence of a published fixed release at review time. Do not ignore the vulnerability, use these prototypes with untrusted image inputs, or label them production-ready. Retest on a released fix. Coverage, application tests and the synthetic benchmark jobs are separate from this failing security gate.

## Live browser review

Each result was observed against the deployed URL using a real browser and synthetic examples, not just HTTP probes.

| Project | Observed interaction | Result |
|---|---|---|
| [RepoCity](https://abdelbarakh.github.io/RepoCity/) | Search for unmatched file then reset | 0 files, restored 18; 3D unavailable on cloud browser, list fallback worked |
| [ZellijProcess](https://abdelbarakh.github.io/ZellijProcess/) | Quality department filter | 1,240 cases reduced to 413 |
| [ZellijGate](https://abdelbarakh.github.io/zellijgate/app/) | Suspicious instruction and mock email | DENY and REVIEW, respectively; no real actions |
| [ZellijKnowledge](https://abdelbarakh.github.io/ZellijKnowledge/app/) | Unmatched query then multifactor authentication | 0 then 1 source passage, with page reference |
| [ZellijMemory](https://abdelbarakh.github.io/ZellijMemory/app/) | Save synthetic memory and retrieve | Saved and returned one matching record |
| [ZellijGraph](https://abdelbarakh.github.io/ZellijGraph/app/) | Empty submission then synthetic triple with source | Native validation prevented empty submission; new relationship and source displayed |
| [ZellijMonitor](https://abdelbarakh.github.io/ZellijMonitor/app/) | Failed outcomes filter, clear | 5 failures, then 0 events |
| [ZellijDesk](https://abdelbarakh.github.io/ZellijDesk/) | Approve VPN draft; open suspicious email; unmatched search | Approved count 1; high-risk approval disabled; 0 matching tickets; local demo only |
| [AbdOps Core](https://abdelbarakh.github.io/AbdOps-Core/) | Open setup guide | Guide and self-hosted architecture visible; no live bot to test |

## Screenshots and limitations

Existing source screenshot: [ZellijDesk browser capture](https://abdelbarakh.github.io/ZellijDesk/about/preview-dark.jpg). The new live smoke workflow captures desktop light/dark, Desk case/demo and mobile Arabic/German in its `portfolio-live-qa-screenshots` artifact; see [run 38 screenshot artifact](https://github.com/Abdelbarakh/abdelbarakh.github.io/actions/runs/52573947559/artifacts/18167111656). A before/after visual capture of the portfolio itself was not archived in this pass.

The dictionaries are partly machine-translated and some high-risk strings deliberately retain English. Full native-speaker review, RTL across every demo, all locale/file combinations, screen-reader and WCAG conformance audits, secret scanning of complete Git histories, full Docker integration, real LLM evaluation, performance profiling and production load testing remain incomplete. Local Chromium launch failed (browser executable missing); GitHub Actions Chromium provided the successful source browser verification. These limitations are not evidence of failure of untested features, nor a pass.

## Independent reviewer ratings

Subjective portfolio assessment based on observed scope, not a real recruiter interview or a certification; 10 requires comprehensive verified quality.

| Dimension | German HR before → after | Senior engineer before → after |
|---|---:|---:|
| Usability | 7 → 8.5 | 7 → 8 |
| Technical depth | 7.5 → 8 | 7.5 → 8 |
| Reliability | 6.5 → 7.5 | 5.5 → 6.5 |
| Accessibility | 6 → 6.5 | 6 → 6.5 |
| Localization | 5 → 7 | 5 → 6.5 |
| Credibility | 7 → 8 | 6.5 → 7.5 |
| Equal-weight overall | 6.5 → 7.6 | 6.25 → 7.2 |

Main remaining priorities: full localization review, upstream vulnerability upgrade, reproducible Docker-backed integration and a full accessibility audit. Do not award 10/10 until evidence supports it.
