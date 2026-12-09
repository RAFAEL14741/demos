# FMA site — build v1 (Dec 8 2026) · branch fma-webstudio (NOT on main = not public)

Preview (owner-only): claude.ai artifact 8b45be65-3a29-4f1b-9f6d-8accb3668871 — has all 48 builder photos.
This folder has only 2 of the 48 builder photos (img/cfg); the rest are in the artifact (copied from the Nov 23 artifact 6d2856be…, img/cfg/<shape>-<door>-<color>-1200.webp).
Job files (brief, picks, design system, bench) stay in web-studio jobs/2026-12-fma-site until a RAFAEL14741/work repo exists.

## Sections
1 Hero (approved f1 + line-draw on load) · 2 Kitchen Builder (shape → door → color, photo swap, sms prefilled) · 3 Small/medium/big + "Where stock can't go" (attic, stairs, chimney, window seat: measure line draws, then the built photo fills the empty one) · 4 How it works (measured line drawing + 4 real steps) · 5 Oak offer (first-customer deal + free photo preview) · 6 Door-close ending on the full door-M lockup.

## QA
http server, error listeners clean, no overflow 320–1920, every builder control clicked (desktop + phone), tap targets ≥44 px, fresh Opus judge round 1 (6.5/10, NOT MATCHED) → all its fixable points fixed. Shots in shots/. Run: `python3 -m http.server 8765 -d .. & python3 qa.py http://localhost:8765/ shots`.

## Open
- Builder photos (48) look listing-grade next to the hero → regenerate in Flow at hero quality.
- Dad confirms: odd-space builds (attic/stairs/chimney/window seat), first-customer discount.
- Lighthouse not run.
