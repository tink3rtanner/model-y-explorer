# gaps — 2026 model y performance research

## biggest holes (honest version)
- **no third-party underside imagery of a verified us 2026 perf.** six independent search passes (front, rear, perf, pack, drive, body) found only sm images, catalog diagrams, press exterior galleries and aftermarket renders. everything spatial rests on tesla's own generic sm photos + isometric catalog art with no scale.
- **no published dimensions** for: aero shields, diffuser, valance, cooling module rake, beam/module clearance, pack l×w×h, du envelopes, hvac module, compressor, seats, lv battery, frunk tub. anything metric in corrections.md for these is a labelled estimate.
- **2025+ collision/body-dimension manual** returned 404 for the front pass [FR-S31]. that's the single doc most likely to give metric underbody datums.

## unresolved questions → next specific artefact
| question | competing answers | what settles it |
|---|---|---|
| us perf pack cell/supplier | 96s46p 2170 (fits epa 358 v / 223 ah, 81.5 kwh usable) — panasonic "21vb" (forum) vs lg 5m (berlin, forum) vs 4680 (no evidence) | penthouse label photo on a us perf ("asy hvbat…", pn, v/ah); epc vin-fitment lookup; service-mode battery screen; fueleconomy.gov battery field (blocked here) |
| us perf pack part number | catalog lists no perf-labelled pack; "e3 40p" family implausible at 81.5 kwh | same as above |
| perf rear 4du suffix | 1663000-TL-C / 1666000-T1-E / reman 1901998-S8-A / 1901998-L8-L ("uncorked") | vin-filtered epc; salvage du label photo |
| 4du gear ratio | unknown; 3du = 81/31 × 83/24 = 9.036 | tooth-count teardown of a 4du (ingineerix/munro) |
| per-axle motor kw | epa file unreachable; 510 hp total (edmunds, secondary) | epa cert summary pdf / fueleconomy.gov |
| front shield real size + orientation | aspect ~1.2:1; which edge carries the stud nuts unknown | photo of shield-off underside with tape, or collision manual dimension sheet |
| valance attachment | sm valance page (my read): 3×10 mm bolts valance→fascia. front pass read: 3 bolts valance→aero shield w/ loctite 222 | re-read GUID-4EFCA66A torque table + bolt photo GUID-FB81C217 |
| `brace` identity | frunk reinforcement beam (slim bar on fan shroud top-rear, 2034101/2132440) vs 1521274-00-K "shock tower brace – high performance – thermal beam" over shock towers | open catalog diagram for 1521274 + sm supermanifold page photo; likely both exist |
| rear toe link fore/aft order | viewer: toe link behind lower aft link; sm access steps suggest forward | catalog rear suspension diagram zoom or rear-subframe photo |
| adaptive dampers | catalog + perf blog: yes. us om subsystems page: "6-seater only" | om text lag likely; damper connector photo would close it |
| track width | om 1636/1622 vs sm alignment table 1646/1630 (21") | ask which datum each uses; tesla's own numbers conflict |
| rear wheel offset | om et52 vs sm table + catalog title et48 | wheel stamp photo on 2188229-00-B |
| oil cooler side on du casting | unknown | du photo from rdu r&r sm images |
| springs / rear stab bar per trim | several pns, no trim label | vin-filtered epc |
| plant split | fremont vs austin vs berlin vs shanghai castings & packs unverified for refresh | part 565 filings (fremont 2026 not found), vin pos 11 on label photos |
| body: front casting? | us catalog + brm show stamped hss front, cast rear underbody 2884200 | already fairly strong for us; berlin/shanghai unchecked |

## rejected / downgraded sources
- aftermarket aero pages (unplugged performance diffuser extension etc.): no oem geometry, no dims.
- press galleries (motor1, carexpert, notebookcheck): exterior only.
- tmc / forum posts: used only as hypotheses (cell supplier, berlin cyc variants).
- evspecifications / ev-database: unsourced aggregators.
- fellten 3.54:1 gearsets: aftermarket conversion parts.
- sm diffuser photo GUID-E6D79A62: fascia lacks splitter → probably non-perf car; used for topology only.
- sm penthouse-seal photo FF4D1BB2: label shows china-built model 3 rwd pack 1666969-RC-A → not myp geometry.
- 2021 musk casting quote: pre-refresh, legacy only.
- search snippets: never used as evidence.

## unavailable / paywalled
- a2mac1, munro juniper teardown reports (paywalled, not accessed).
- fueleconomy.gov battery field, epa foia pdf www3.epa.gov …E41_AWD-B (blocked/redirect).
- collision repair body dimensions 2025+ (404).
- teardown videos (ingineerix WNNhWYogBe4 = base austin rear unit; munro) — not watched, so no timestamps. this is the next cheap win.

## search log (enough to continue)
- **sm 2025+**: WebFetch on `service.tesla.com/docs/ModelY/ServiceManual/2025/en-us/GUID-*.html` gives stored copies (bash curl is proxy-blocked here). better: built-in browser tab on service.tesla.com + in-page `fetch()` + DOMParser for full text and `[...document.images]` for image urls; images open directly at full res. toc anchors (~1729) enumerate every procedure + guid.
- **parts catalog**: parts.tesla.com → us → model y → "Model Y Feb 2025" (catalog 71faf230-35bb-4d6b-b030-2a0c69aa706f; legacy 207e39de-1289-4baa-83e5-c77ba9d53194). json api from a parts.tesla.com tab: `epcapi.tesla.com/api/catalogs/<cat>/categories` and `/systemgroups/<uuid>`. diagrams are transparent pngs at epc.tesla.com/resources/images/ModelY/Opal/US/… (view on white). keyword scan PERF|SPORT|CARBON|ARACHNID|21"|RED over all 206 groups done.
- **websearch queries tried (no new primary source)**: "2026 Model Y Performance underside lift aero shield removed radiator photo"; "Model Y Juniper front end teardown cooling module radiator angle bumper beam Munro"; "2026 Model Y Performance underside rear diffuser lift photos"; "Model Y Juniper Performance undercarriage video rear aero shield subframe"; "\"Model Y Performance\" 2026 on a lift underbody walkaround youtube"; pack/cell supplier queries; body repair dimensions.
- **not yet tried**: german ("model y performance unterboden ausgebaut", "kühlmodul"), chinese ("model y 高性能版 底盘 拆解", "焕新版 前护板"), dismantler inventories (copart/iaai listings w/ underside photos — check variant via badge + caliper + 21" wheel pns), weber state / weberauto youtube, ev west, the car care nut lift videos.
