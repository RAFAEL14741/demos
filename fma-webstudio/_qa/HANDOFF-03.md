# Handoff 03 — FMA site: after build v1 + premium pass (Dec 8 2026, night)
Model: Opus for build loops (Sonnet chat + Opus helper fine for small fixes) · Mode: FULL POWER · Path: FULL (web-studio web-director), gate 8–9

## Your role
Claude finishing FMA Constructions' one-page site (Rafael's dad's custom-cabinet company, Philadelphia). Rafael = owner of the work, high bar (Framer / 21st.dev), short casual answers, show images every round, honest MATCHED / NOT MATCHED, "Potential used: ~X%" with every visual result.

## Where things live
- Code + assets: RAFAEL14741/demos branch `fma-webstudio`, folder `fma-webstudio/` (NOT main = not public). Only 2 of 48 builder photos in git; all 48 are in the preview artifact.
- Preview artifact (owner-only): slug 8b45be65-3a29-4f1b-9f6d-8accb3668871 (claude.ai/artifact/JCUvExFke8Tm16DGSar4Dv). Republish with publish_files (patch) + base_version from get_artifact.
- Job files (brief, picks, design-system, bench, gaps): web-studio `jobs/2026-12-fma-site/` (that repo blocks new job writes — CLEAN RULE; RAFAEL14741/work does not exist yet).
- QA scripts: `fma-webstudio/_qa/qa.py` (section shots 1440/390, error listeners) + `qa2.py` (builder clicks). Serve: `python3 -m http.server 8765 -d fma-webstudio`.
- Odd-space Flow originals: `_qa/flow/originals/`. Flow script on the PC: `C:\Users\rafae\flow-bridge\fma-odd.mjs` (generate empty → Edit button → edit → 2K download; guards for usage limit).
- Logo kit: RAFAEL14741/fma-ad `public/brand/door-m/` (never redraw).

## WHAT THIS CHAT DID
- Built the whole page (hero A approved f1 + line-draw on load; Kitchen Builder shape/door/color → photo swap → sms prefilled; sizes row; "Where stock can't go"; How it works with measured line drawing; oak offer; door-close ending).
- Rafael's idea: cabinets in odd places → 9 cards (fridge top + 9″ pull-out, attic knee wall, doorway bridge in white oak, under stairs navy, radiator window seat, chimney built-ins, laundry over washer, sage window seat, basement soffit). Empty room → built cabinets crossfade from the same camera. 4 from design-brain archive "Try buying this" ad, 5 new from Flow NB 2.1 (free). Desktop = sideways row with arrows + "1–4 of 9"; phone = swipe row.
- Rafael removed the measure lines on the odd cards ("makes no sense").
- Premium pass (Rafael: sticky bar + buttons not premium; fresh Opus judge listed 18 fixes): sticky bottom bar removed → slim phone TOP bar (logo · "Text us a photo" · call icon) that hides on scroll down, returns on scroll up; ink/bone buttons with → arrow, one label "Text us a photo" everywhere, call = text link "or call 267 367 3388"; chapter chips → quiet left label + hairline; builder legends "Shape — L-shape", lighter tiles with tape underline for the pick; offer = headline + bone card; ending = real shaker doors close, oak FMA wordmark + "Kitchen cabinetry · Philadelphia" below, big "267 367 3388"; 3-column footer with the one design-idea disclosure; type locked to 13/17/21.
- Rejected/kept: judge suggested replacing the giant "Custom" headline → kept (Rafael approved hero A). Ending: wordmark ON the doors was rejected (panel lines cross it) → wordmark below the doors.

## Status
- MATCHED? Not yet judged after the premium pass. Last judge (pre-pass) 6.5/10.
- Potential used ~80%. Biggest gap: the 48 builder photos look like listing photos (flat light, stock appliances) next to the hero.

## Next
1. Rafael's reaction to the premium pass → fix what he names.
2. Builder photos: remake in Flow — 4 base kitchens (one per shape) in the hero's bright rowhouse look, then 12 edits each from the SAME base (shaker/slab × black/gray/navy/oak/sage/white). Reuse fma-odd.mjs pattern.
3. Hero + How-it-works measure lines: ask Rafael if they stay (he removed them on the cards).
4. Dad must confirm: odd-space builds (attic, stairs, chimney, window seat, fridge, doorway, radiator, laundry, soffit) + the first-customer discount. Lighthouse not run.
5. Gate 9: only after Rafael says — push to RAFAEL14741/FMA-Construction (Netlify publish is manual).

## Hard rules (copied)
- No push to FMA-Construction until Rafael says. Nothing public without his OK (demos main = GitHub Pages).
- Facts only: no reviews/stars/warranty/prices/hours; "Philadelphia" never "Northeast Philly"; AI photos = design ideas; never say AI for the photo preview; "licensed & insured" unconfirmed → don't use.
- Ask before ANY paid generation; Flow is free (check flow-bridge lock.txt first; one job at a time).
- Look at every section full size 1440 + 390 before "done"; fresh Opus agent for done verdicts; 2 failed rounds = change method.
- Every fixed bug → why + rule line in memory rules-sites / rules-browser.
