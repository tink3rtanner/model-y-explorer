# research brief for a teardown and parts researcher

act as an automotive teardown researcher working with a 3d modeller. find the strongest public evidence you can for the us left-hand-drive 2026 tesla model y performance, the refreshed vehicle commonly called juniper. turn it into actionable corrections for https://github.com/tink3rtanner/model-y-explorer. work independently, follow links and citations several levels deep, and return research files. leave the viewer code untouched.

## what we actually need

start with the repo readme, src/references.js and the part ids in src/car.js, src/mechanics.js, src/structure.js, src/thermal.js and src/runningGear.js. inspect the assembled viewer from below and compare it with real vehicles. treat the current geometry as a set of hypotheses. catalogue existing references first so i can see what you added.

prioritise these questions in order

1. what goes above the front aero shield? reconstruct the order, tilt, contours, ducting, brackets, fasteners and clearances of the splitter, fascia, grille shutter, radiator, fan, shroud, motor, harness, crash beam, subframe and frunk. look for paired views of the same car before and after shield removal. do the same at the rear around the diffuser, drive unit, suspension and pack.
2. what distinguishes performance from standard refresh? find front and rear bumper profiles, carbon spoiler, lamp cross sections, wheel arch lips and liners, rocker mouldings, staggered 21-inch arachnid wheels, aero insert patterns, offsets, brakes, dampers, springs, knuckles, control arms and bushings. look for straight-on front, side, rear and underside images and unmounted parts with readable labels.
3. map the pack case and mount points, connectors, service covers, extrusions, cooling paths, busbars, modules, cell format and grouping. can a specific 2026 us performance pack code be tied to a physical teardown? the current 4,416-cell layout comes from an older pack. test that assumption. identify competing configurations and what would disambiguate them.
4. find cross sections and teardown sequences for front and rear drive units, stators, rotors, inverters, reduction gears, differentials and half-shafts. follow with body castings, doors, frameless glass, seals, sport seats, dashboard, hvac and wiring.

## where to dig

- follow the diagrams and cross references in tesla's us parts catalog at epc.tesla.com, 2025+ service and collision manuals at service.tesla.com, owner manuals, official performance releases, emergency response guides, parts bulletins and supersession notices. capture part numbers with suffixes, diagram callout numbers, orientation and applicability dates.
- search for genuine physical teardowns, lift walkarounds, independent collision repairs and dismantler inventories. try munro live, the car care nut, weberauto, ingineerix, weber state university, ev west, ev recyclers and specialist tesla repair shops as leads. verify each source actually covers the part and variant. follow credits to the original footage. give exact timestamps and describe what is visible in each frame.
- search nhtsa filings and manufacturer communications, epa certification records, ncap technical documentation, doe, inl, sandia, academic ct studies, supplier catalogues and public homologation records. distinguish engineering drawings from generic patent examples. search quoted part numbers with and without dashes, then check label photographs and nearby revisions. use german, chinese and other local-language searches for missing views. separate berlin, shanghai, austin and fremont evidence.
- combine model, part number and synonyms with terms such as undertray removed, aerodynamic shield, cooling module, salvage, disassembled, exploded view, section drawing, casting, reverse side and dimensional inspection. a 2026 upload date or a performance badge alone does not establish model year or trim.
- access public pages only. respect robots rules, rate limits and licences. record paywalled leads as unavailable. never infer content from a search snippet. link to copyrighted imagery and distinguish viewing rights from redistribution rights. omit personal information and full vins.

## how to measure and rank evidence

keep each factual claim tied to a direct working url, source title, author or organisation, date, exact page, figure, catalog callout or timestamp, and a short description of the evidence. identify whether it is a published dimension, direct measurement, visual observation, calibrated estimate or inference. grade variant match separately from measurement quality. prefer trim-specific documentation plus independent physical confirmation. report conflicting evidence side by side.

use millimetres. the viewer has x toward vehicle right, y up from the road, z rearward. front and rear axle centre planes are at z = -1503 and +1387 mm. confirm scale using documented features in the same plane. record reference lengths, alignment assumptions, perspective correction and uncertainty. a 21-inch rim label describes bead-seat diameter. avoid treating the outer flange as the reference. never measure a schematic as if drawn to scale. when metric scale is unavailable, give relative positions, counts and silhouette landmarks.

## return these files

- sources.csv with one row per source, stable id, direct url, title, publisher, date, locator, evidence of variant, access status, reuse terms and what the source uniquely adds.
- parts.csv with one row per claim, viewer id, part number and revision, applicability, neighbours, feature, value, units, uncertainty, evidence type, confidence, source ids and exact locators.
- corrections.md with the ten best-supported fixes ranked by visible impact and confidence. for each, give the current assumption, observed discrepancy, proposed geometry or assembly change, supporting evidence and a test that would fail today. distinguish intended mating surfaces from interference. include recommended camera angles for before-and-after comparisons.
- gaps.md listing unresolved questions, rejected mismatched sources, conflicting revisions, and the next specific document, part label or photo needed. include a short search log so another researcher can continue.

start by delivering the best evidence for the front underbody as a worked example. then continue through the remaining systems. follow each promising lead until the next search yields duplicates or no verifiable information. prioritise new geometry and traceable evidence over link count. never fill gaps with invented precision.
