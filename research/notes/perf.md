# PF — Performance vs standard refresh: what differs (US LHD 2026 Model Y Performance)

Scope: US owner manual, 2025+ service manual (SM), US parts catalog "Model Y Feb 2025" (EPC API, read 2026-12-13), Tesla UK launch blog, 2 press articles. All Tesla sources are region-agnostic or US unless noted. UK owner manual dimensions are the same as the US ones. Press: AU/China cars run Pirelli tyres; the US catalog lists Hankook iON evo A/S for 21" (PF-S33, PF-S50). No VIN, label or plant evidence was gathered, so nothing here is tied to Fremont, Austin, Berlin or Shanghai.

## Viewer checks (viewer_bboxes_mm.txt, car.js)
| check | viewer | source value | verdict |
|---|---|---|---|
| tyre width F/R | tyrefl x 255; tyrerl x 274 | 255/35R21, 275/35R21 (PF-S01, PF-S33) | OK (rear 1 mm under nominal, fine) |
| tyre OD F/R | 712 / 726 (y extent) | nominal 711.9 / 725.9 | OK |
| disc dia F/R | rotorfl y 179–533 = 354; rotorrl 196–530 = 334 | 355 / 335 (PF-S02, PF-S11); one PN per axle for all trims | OK (−1 mm each) |
| disc thickness | bbox x 40 F / 32 R (includes hat) | 25 / 20 new | can't check from bbox; test the friction-ring mesh |
| track F/R | tyre centres ±818.5 → 1637; ±811 → 1622 | OM 1636/1622 (PF-S03). **SM alignment, 21" wheels: 1646/1630** (PF-S10) | Matches OM. Tesla's own two sources disagree by ~10/8 mm |
| wheelbase | 1503+1387 = 2890 | 2890 (OM, SM) | OK |
| height | roof max y 1613 | 1611 | +2 mm (minor) |
| length | splitter −2398 … rear/spoiler +2398 = 4796; overhangs 895/1011 | 4796; 895/1011 | OK |
| width | body/rear ±960 = 1920; flDoor ±1065 = 2130 | 1920 excl mirrors; 2129 mirrors **unfolded**; 1982 folded | OK. Viewer mirrors are unfolded, not folded |
| ground clearance | pack/ski min y 151 | 151 unladen (OM) | OK |
| rear wheel offset | car.js:364 says "offset 52 mm" | OM 52, but **SM Wheels 48 and catalog PN 2188229-00-B title "21X10.5J ET48"** | Candidate correction: ET48 |
| rim diameter | rimfl y 77–635 = 558; rimrl 79–648 = 569 | Both rims are 21" (bead seat 533.4). Flange OD should be about 533.4 + 2×~17.5 ≈ 568 | **Front rim ~10 mm too small** vs rear (calibrated estimate) |
| rim width | rimfl 276, rimrl 296 (Δ20) | 9.5J vs 10.5J → Δ25.4 mm between flanges | Δ is 5 mm short. Low confidence (aero insert/spoke face may set bbox) |
| caliper type text | driveline.js: front "Fixed", rear "Sliding" | Front DM/Sport caliper bolts straight to the knuckle (94 Nm), no slide bracket; RWD front is bracket-mounted. Rear caliper sits on a caliper bracket | Consistent (inference, piston counts not published) |
| aero inserts | aerofl: flat disc bbox Ø544 × 19 | SM: 10 separate gloss-black inserts per wheel in the spoke windows (5 small + 5 large, 4 clips each) | Shape check needed: should be window fillers, not a full face disc |

### Failing-test ideas
1. `car.js` rear wheel text must contain "offset 48 mm" (source: SM GUID-D08EBD3B + catalog 2188229-00-B). Keep the OM 52 value as a noted conflict.
2. `abs((rimfl.maxy−rimfl.miny) − (rimrl.maxy−rimrl.miny)) < 3` (same 21" diameter). Currently fails: 558 vs 569.
3. `(rimrl width − rimfl width)` within 25.4 ± 4. Currently 20.
4. Aero insert: the mesh should have 10 disjoint pieces per wheel, or its area fraction should be < 0.6 of the rim disc.
5. Optional: alternative track 1646/1630 under an "SM alignment" flag. Default is OM 1636/1622.

## Parts that are Performance-only (US catalog titles, PF-S48 scan of all 206 groups)
Wheels 2188228-00-A / 2188229-00-B, cap 2188233-00-A, aero insert set 2288282-99-A. Tyres 2188269/70-00-A. Front caliper "SPORT" 8008361/2-01-A. Rear caliper "PERFORMANCE" 8008311/2-01-A, logo plate kit 8008287-00-A, Perf EPB harness 2188785/6-00-B. Perf wheel-speed sensors F 1344763/4-00-F, R 2188773/4-00-B. Front knuckle 2188313/8-00-A, rear knuckle 2188413/8-00-C. Front dampers 2188364-00/01-C, rear dampers 2188463-00/01-C. Front stabilizer bar 31×4.7 mm 2188381-20-A. Front fascia set, rear fascia set, grille, tow covers (see parts.csv PF-C32/33). CF spoiler 1983844-S0-A + attachment 2044555-00-B. Badge 1943657-00-B. Perf front seats (1304/1307). Perf door trims and projection (puddle) lights 2025109/10-YP-A. Perf brake pedal 2188692-01-B and cap 1420694-00-A. Perf harnesses.
**Not** Perf-specific (no Perf label anywhere): rotors (one PN per axle), control arms/links, rocker covers/carriers, wheel arch liners, head and tail lamps. Springs and rear stabilizer bars have several PNs with no trim label, so the mapping is unresolved.

## Other Performance deltas (SM)
- Ride height at battery point (75 mm inboard of ski hole): Perf 157 laden / 167 F, 166 R unladen. Std/Prem 172 / 184, 182 → Perf about 15–17 mm lower.
- Camber with ballast: Perf F −0.80°, R −1.32° (Std −0.50 / −1.00).
- Perf-titled SM procedures (2025 SM TOC, PF-S30): Front Fascia (Perf) R&R/R&I, Lower Front Fascia, Grille, Splitter–Front Fascia, Duct–Upper Front Fascia LH/RH, Rear Lower Fascia, Rear Upper Fascia LH, Splitter–Rear Fascia, Side Insert–Rear Fascia LH, Tow Hitch Cover / Lower Tow Hitch Cover, Spoiler–Carbon Fiber, Badge–Performance, Brake Caliper Logo Plate–Rear (Performance Brakes), Clean Brake Calipers (DM incl. Performance Brakes), Wheel Trim Set (Performance), plus seat cushion/side-shield items "(Model YL / Model Y Performance)". Rear rotor R&R is titled "(Base Brakes)".

## Gaps
- No SM procedure for adaptive dampers (no damper connector or valve step). The US OM Subsystems page says adjustable damping is "6-Seater only", which contradicts the Perf blog and catalog (PF-S02 vs PF-S05). Likely an OM text lag.
- Caliper piston counts and supplier are not published. The inset in SM image 353569BD shows cast text, but it is illegible.
- EPA/NHTSA certification data and tyre-placard photos were not retrieved.
- 18" wheel offset conflict (SM ET38, catalog ET32.5, OM ET35.5) is outside the Perf scope but shows the SM and OM tables are not fully reliable.
- No region or plant evidence beyond the US catalog/OM and AU press.

## Rejected / not used
KBB, Carscoops, autoguide (search results only, not read). Search snippets were not used as evidence.

## Search log
OM pages via WebFetch (stored copies). SM pages via WebFetch, then via in-page fetch() + DOMParser on service.tesla.com (main#main-content). TOC enumerated with JS over the 1729 nav links. Parts: epcapi.tesla.com/api/catalogs/71faf230…/categories and /systemgroups/<uuid> fetched from a parts.tesla.com tab (credentials:'include'). Keyword scan PERF|SPORT|CARBON|ARACHNID|21"|RED over all 206 groups, 0 failures.
