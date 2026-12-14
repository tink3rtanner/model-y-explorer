# PK — HV battery pack, US LHD 2026 Model Y Performance

## Bottom line
- **The 96S46P layout with 4,416 cells is still the best-supported model, but nobody has publicly verified it on a 2026 MYP.** The only public physical teardown is INL/NHTSA (PK-S08, p.36). It covers MY2022 Model Y and 2018/2020 Model 3 packs: 4 modules, M1/M4 = 23S, M2/M3 = 25S, 96S46P, 2170 cells, penthouse on the pack's top rear. No public teardown or label photo of a 2026 US MYP pack was found.
- **US MY2026 EPA filing (PK-S09):** test group TTSLV00.0L2Y has one battery entry for all five carlines, including "Performance" and "Performance-B": 358 V, "223" (Ah implied), specific energy 175. 358/96 = 3.73 V/cell and 223/46 = 4.85 Ah/cell, which fits 96S46P of high-nickel 2170 cells. This is an arithmetic check, not proof.
- **Usable DC energy from the EPA multi-cycle test** (sum of the 8 integrated DC kWh phases, my arithmetic):

  | Carline | Usable DC energy | Test date |
  |---|---|---|
  | Performance | 81.5 kWh | 2025-09-03 |
  | LR AWD | 79.2 kWh | — |
  | Performance-B | 82.5 kWh | — |
  | LR AWD-B ("for Canada") | 82.1 kWh | — |

  - The US MYP has about 2.3 kWh more than the US LR AWD. That fits Tesla's "high-density battery cells" wording (PK-S13, PK-S14) at the same voltage class.
  - The "-B" carlines are almost certainly Berlin-built cars for Canada. Forums say Berlin uses LG 5M (PK-S19, PK-S20). The PK-S09 filing itself only says "-B" is "for Canada".
- **Cell supplier for the US MYP is unresolved.** Candidates:
  - (a) A new Panasonic 2170 ("21VB", Kansas). Source: forum only (PK-S17, PK-S18).
  - (b) LG 2170 5M, the Berlin/EU MYP cell. US MYP and Performance-B show different EPA energy, which hints that the US car does not use the Berlin pack.
  - (c) 4680. No evidence for it on the MYP.
- **40P packs are implausible for the MYP.** The US catalog lists an "E3 40P" pack family (PK-S06). For 40P to deliver 81.5 kWh usable at about 358 V, each cell would need about 5.7 Ah, which is beyond current 2170 cells. That points to 46P (inference).
- **The service manual's pack photos are generic.** The penthouse-seal photo (FF4D1BB2) carries a label for a China-made Model 3 RWD 3PH pack, 1666969-RC-A ("E14"). Do not treat SM imagery as MYP geometry.

## Plant separation
- **Fremont (VIN pos11 F) / Austin (A):** US MYP. EPA carline "Performance". Supplier unverified.
- **Berlin (B):** EU and Canadian cars ("-B" carlines in the EPA filing). LG 5M per forum; EU CoC variant YS5MD vs YS5LD (forum). Tesla's EU blog says "new cells" (PK-S13).
- **Shanghai (C):** not researched. The SM label photo shows a China-built Model 3 RWD pack.

## Discrepancies vs viewer (viewer_bboxes_mm.txt; mechanics.js)
1. **Perimeter bolts match.** SM photos show 8 per side, 13 mm, 35 Nm, accessed after removing the rocker carrier and butyl patch. The viewer has 8 per side at z -1044..+1014.
2. **Ski fasteners: viewer has 6, SM says 4.** The viewer spaces 6 evenly along the full ski (`for j<6`, z -1000..+905). SM: "Central bolts (X4)", 34 Nm, Torx Plus EP14. Photo 59A3CD3A shows 4 on the centreline over roughly the front or middle 60% of the length; the photo's orientation is unknown.
   - Correction: 4 fasteners.
   - Test: count ski fastener rods == 4.
3. **Missing mounts.** The viewer has none of the 6 cabin-side inner bolts: front pair 136 Nm, middle and rear pairs 66 Nm, at the front-carpet, under-front-seat and rear-carpet positions. It also has no LH/RH front support brackets (4 bolts each, 110 Nm).
   - Test: the pack has >= 6 vertical inner fasteners and 2 front brackets.
4. **Ancillary bay cover: viewer has 20 bolts, SM says 18 (or 11).** The viewer draws 10 per side (5+3+2). SM: 18 bolts at 8 Nm, E10, or 11 bolts at 10.5 Nm on later builds, plus 3 bolts to the HVC. The text reads "x18 or x29".
   - Test: cover bolt count is in {18, 11}.
   - Two cover part numbers exist: standard 1494171 and "flat penthouse" 2073748. The MYP fitment is unknown.
5. **Coolant ports are at the corners, not on full-length side lines.** The viewer runs 2 lines per side front to rear. The SM puts the pack's coolant connections at the four corners:
   - FL: return + chiller-to-battery front manifold.
   - FR: powertrain supply and FDU return.
   - RL: LH hose + RDU inverter inlet.
   - RR: outlet to rear return.
   - The rear hoses clip to the subframe shear plates. "Battery return tube" hoses exist, so some along-pack tubing is real, but its routing is unverified. Keep the "approximate" label.
6. **Pack min y = 151 matches** the MYP unladen ground clearance of 151 mm (owner's manual, PK-S11). Wheelbase 2890 also matches the axle z positions.
7. **Width, length and height are unverified.** Viewer: x ±794 = 1588 width; z -1190..1080 = 2270 length; height 242 (y 151..393). No public dimension was found. The sills sit at |x| 805..932 and the bolts are reached through the rockers, so the flange-under-rocker layout is qualitatively right.
8. **Cell model:** the 23/25/25/23 × 46 groups match the legacy teardown and the EPA 358 V / 223 Ah arithmetic. Keep the README caveat. Do not add a supplier.

## What would settle the US MYP configuration
- A photo of the HV battery label on a US MYP (penthouse label: part number, "ASY HVBAT …", V/Ah) or the EPC VIN-fitment lookup on parts.tesla.com. The latter needs a VIN, so it was not done.
- The Toolbox/Service Mode battery info screen ("Battery: …" type string, nominal full pack).
- The fueleconomy.gov battery kWh field. It was blocked here (PK-S16).
- A Munro or A2Mac1 MY2026 MYP teardown. Paywalled; not accessed.
- Note: VIN pos7 only separates ternary from LFP, so it cannot identify the supplier.

## Gaps
- No pack dimensions.
- Only a coarse view of the catalog's exploded diagram; callout positions were not mapped.
- PCS2 vs PCS2 Lite fitment for the MYP is unknown.
- The Fremont MY2026 Part 565 filing was not found; the Austin one lists only D/E motor codes.

## Rejected / downgraded sources
- TMC forum posts: claims only, used as competing hypotheses.
- evspecifications.com / ev-database figures: aggregators with no sourcing.
- EPA FOIA PDF www3.epa.gov …E41_AWD-B: redirected, not retrieved.

## Search log
- SM 2025 section 16 TOC came from the AWD page nav: 1601 / 1610 / 1620 / 1630 / add-on procedures.
- Read: AWD R&I and R&R, ancillary bay cover, PCS, VIN pages.
- Images viewed: 9A60B1BA, D25A5FE0, 59A3CD3A, B45DD90A, 57CBF84C, FF4D1BB2 (label read at 3x).
- parts.tesla.com, US Feb 2025 catalog, groups 1601 and 1630 (Ancillary Bay). Only two MY catalogs exist.
- INL PDF p.36; EPA dis.epa.gov docid 64884 and 56771; owner's manual dimensions; 2025 MY ERG; Tesla EU blog; Notebookcheck; ENERGY STAR 50253; fueleconomy.gov (blocked).
