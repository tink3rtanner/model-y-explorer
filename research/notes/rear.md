# RR rear underbody – notes (2026 Model Y Performance, US LHD)

Viewer coords: mm, x right, y up, z rearward; rear axle z=+1387.

## Key findings
- **Rear aero shield = "mid aero shield panel"** (catalog callout 2: 1983849-00-C/-D, 2048675-00-B). It has 11 bolts (5 Nm), 2 tabs, and 2 push clips at the wheelhouse liners. The diffuser attaches to it with 2 bolts. In the catalog exploded view (RR-S01) it sits **forward of the diffuser**, between and ahead of the LH/RH rear suspension aero covers (1983853/1983854-00-D). It does not run under the diffuser.
- **What sits above the shield** (from which procedures need the shield removed): the rear skid plate (bolted to the HV battery rear edge), the LH/RH subframe shear plates (subframe front bushings, also bolted to the HV battery), the stabiliser bar's 4 subframe bolts, and the inboard bolts of the toe link and lower fore link. These do not need it removed: the upper fore/aft links, the lower aft link (needs 2 diffuser front bolts out instead), and the subframe brace (needs the diffuser off).
- **Diffuser** (1932675-00-C / 2249437-00-B): 5 centre bolts plus 2 outer bolts to the body, 2 T30 bolts and 9 tabs to the fascia, and 6 liner clips. Concave wheel-arch cut-outs at both ends wrap behind the rear tyres (SM photo GUID-E6D79A62 shows the tyres at its front corners). Its front edge reaches the inboard pivot of the lower aft link.
- **Perf rear fascia**: lower fascia 2044111-TT-C; upper fascia LH/RH 2013447/2013448-S0-C; side inserts 2044553/2044554-00-C (3 clips each); splitter is 3 pieces (LH 2117471-00-C + RH 2117472-00-C, 13 clips, plus centre hitch-cover splitter 2117473-00-C); tow hook cover 2044548-00-D.
- **Rear beam** 2074095-00-G (steel or alu): 6 nuts at 60 Nm on M10 studs, shared with the trailer hitch. The beam has integrated box ends with flanges, and there is no separate crush can. The fog lamp connectors sit close to the beam.
- **Rear subframe** 1344580: 4 M14 body bolts. The front two go through the shear plates (125 Nm), which also bolt 2× to the HV battery (64 Nm). A flat lateral brace 2188575-00-A runs between the two rear bushings.
- **4DU mounts**: 3 bolts to the subframe at 80 Nm (LH mount bracket 1683073-00-A, RH rear bushing 1659889-00-C, gearcase rear bushing 1660559-00-B). 4DU heat exchanger is 1631640-00-B.

## Discrepancies vs viewer (viewer_bboxes_mm.txt)
1. **rearShield z 1034..2152 overlaps diffuser z 1952..2283 by 200 mm and extends past the rear axle to the fascia.** The real panel sits forward of the diffuser and joins it with 2 bolts at a shared edge; it is not under it. My estimate (RR-C07, low confidence) is front ≈ 800, rear ≈ 1500–1650. The shield should also reach forward over the pack rear edge and skid plate (pack max z 1080) and the subframe front bushings (rearSub min z 960).
   - *Test idea:* `rearShield.maxZ <= diffuser.minZ + 50` (no overlap beyond a lap joint). `rearShield.minZ < rearSub.minZ` (it covers the shear plates).
2. **diffuser minZ 1952 is probably too far rearward.** The real front edge flanks the rear tyres (tyrerl maxZ 1750) and covers the lower aft link inboard bolt (linksrl maxZ 1590). Likely front ≈ 1550–1750 (RR-C09/C10).
   - *Test:* `diffuser.minZ < tyrerl.maxZ`.
3. **Toe link position (low confidence).** The viewer puts toerl at z 1457..1661, behind linksrl (1371..1590). SM access steps put the toe link inboard bolt under the mid shield and the lower aft link inboard bolt under the diffuser, so the toe link's inboard pivot is probably forward of the lower aft link's. Treat this as a hypothesis to check against a photo before changing anything.
4. **No rear skid plate or shear plates in the viewer.** Candidate new ids: rearSkid (bolted to the pack rear edge, under the shield) and shear plates at the rearSub front corners.
5. **antir z 1439..1747**: the SM says the stab bar's subframe bolts are reached by removing the mid shield. If the shield is shortened (point 1), keep antir's subframe mounts within the shield's footprint.
   - *Test:* the antir mount z range overlaps the rearShield z range.
6. **Rear subframe brace missing.** It is a flat lateral bar under the rear bushings, reached by removing the diffuser.
7. **Ride height check.** SM says 428 mm from the quarter panel bottom to the rear axle centre. The hubrl centre is y ≈ 363, so the arch lip should be at y ≈ 791 (generic, not Perf-specific).

## Gaps
- No public photo or video of the underside of a verified Juniper Performance was found. Searches returned only press articles and aftermarket pages. The SM diffuser photo looks like a fascia without a splitter, so it is probably not Perf.
- The catalog does not split diffuser or shield part numbers by trim, so which part numbers fit Perf is unknown.
- I did not open the stabiliser, knuckle, or coil spring catalog groups, and did not open the rear subframe 3B9E13A8 images.
- The 4DU heat exchanger's position on the housing (top vs bottom) could not be confirmed.

## Rejected / low-value sources
- The Unplugged Performance diffuser-extension page has no dimensions (kept as RR-S27, low value).
- Press galleries (motor1, carexpert, notebookcheck) show only exterior shots, not the underside. Not used.

## Search log
- WebSearch: "2026 Model Y Performance underside rear diffuser lift photos"; "Model Y Juniper Performance undercarriage video rear aero shield subframe"; "\"Model Y Performance\" 2026 on a lift underbody walkaround youtube". No usable underside imagery.
- SM WebFetch (stored copies) for 21 procedures. Section TOCs were pulled with the browser from the 4DU page (sibling GUIDs for 1203, 3001, 3103, 40).
- Parts catalog (Feb 2025, US) groups read through the browser; exploded SVG diagrams were re-rendered full-screen to read callouts.
