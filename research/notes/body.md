# BD: body structure, closures, interior, HVAC (2026 Model Y Performance, US LHD)

Variant basis: US "Model Y Feb 2025" parts catalog (generation Opal, start 202502) with Performance Trim groups; Tesla Body Repair Manual and Service Manual for Model Y 2025+ (generic, with Performance/YL splits only where noted); Owner's Manual dimensions page with a Performance column. All raw catalog data was read from the public JSON at epcapi.tesla.com (943 lines). Prices are left out.

## Viewer checks that pass (C01-C05, C27)
- Length 4796, width 1920 (2129 with mirrors), wheelbase 2890 and overhangs 895/1011 all match the viewer extents exactly. Height 1611 vs viewer roof max y 1613 (+2 mm, OK).
- The viewer's lowest body parts (pack miny 151, shields 153) match the unladen ground clearance of 151.
- Frameless glass: fgl/rgl maxy (1538/1537) sit above flDoor/rlDoor maxy (1276/1443), which fits frameless doors with a header seal (C22).
- LV battery under the HEPA filter (C33/C34). SM: the HEPA assembly comes out before the LV battery. Viewer lv maxy 872 vs filter miny 868 is a 4 mm overlap; acceptable.

## Discrepancies and candidate corrections
1. **compressor** AABB is 848 x 330 x 290 mm (x -396..452) and almost fully overlaps **thermal**. The part is a 41 cc electric compressor, 1501256-98-M (C32). No external size is published, but 848 mm is far larger than any 41 cc e-compressor (inference). Either the id groups compressor + lines + supermanifold, or the mesh is the wrong size. Failing-test idea: `bbox(compressor).sizeX < 400 && overlapVolume(compressor, thermal)/vol(compressor) < 0.5`.
2. **brace** (z -1987..-1768) vs catalog 1521274-00-K "SHOCK TOWER BRACE - HIGH PERFORMANCE - THERMAL BEAM". It spans the shock towers and carries the supermanifold (SM: 2 bolts brace, 4 bolts shock-tower beam) (C30/C31). Front dampers are at z -1562..-1346. If "brace" means this part, it sits about 300-400 mm too far forward. If it means the frunk reinforcement beam, the viewer has no thermal beam yet. Test: a part tagged thermal-beam has a z-centre within ±150 mm of the damper-top z-centre, and `thermal` touches it.
3. **No HVAC module** id: module 1931359 sits in the cabin, bolted to the cross-car beam with 5 bolts at 5.5 Nm (C28/C29). Check whether `dash` (z -1120..-544) is meant to contain it. If not, add an id behind the IP that is fed from the underhood HEPA duct.
4. **filter vs frunk**: SM says the HEPA assembly's forward edge sits under the underhood storage unit. In the viewer, filter minz -1420 vs frunk maxz -1431 leaves an 11 mm gap with no z-overlap (filter bottom y 868 < frunk top y 905). Minor. Test: `filter.minz < frunk.maxz`.
5. **flDoor length**: z span 1292. The front door aperture at the sill, scaled from BRM Fig 2, is about 1140 ±60 mm (C15, low confidence). The door outer skin is longer than the aperture, but 150 mm extra looks large. The cause may be the mirror being included in flDoor (x reaches 1065 = mirror width). Check before changing.
6. **Front underbody**: The US Feb 2025 catalog and 2025 BRM show a stamped HSS front structure: rail inner/outer, shotgun, shock tower caps, plus sectioning procedures. They show a one-piece cast aluminium rear underbody with separately replaceable cast rear-rail sections (C08/C09). If the viewer models a front mega-casting, that does not match US parts data. `frame` is a single id, so this cannot be checked from the bboxes.

## Material map (C10)
Legend colours were sampled from the BRM table swatches: 5xxx = green, 6xxx = grey, extruded = light blue, cast = white, mild steel = dark blue, HSS = yellow, UHSS = red.
- UHSS: door rings, A/B pillars, roof bows, tunnel, seat crossmembers.
- Mild steel: body side outer.
- HSS: floor pan and the whole front structure.
- Cast Al: rear underbody.
- Extruded Al: crush cans and the side sill insert.
- 6xxx: closure skins.
The colour-to-part matching is done by eye.

## Plants / castings (gap)
- 2021 Musk statement (BD-S18, legacy): Fremont has a cast rear but no cast front; Austin and Berlin were planned with front and rear castings.
- For the 2025+ refresh, the US catalog lists no front casting. Its notes mention both Fremont and Austin builds (windshield chin-frit 11/2025).
- Shanghai and Berlin are not checked.
- The -ST- vs -S0- suffix meaning is unknown.
- Munro Juniper teardown: not accessed, so no evidence either way.

## Other facts
- LV battery: 16V Li-ion. The SM technical data lists 6.9 Ah/16V and 12 Ah/14.4V; there is a CATL variant (C33).
- Frunk: 116 L.
- Perf seats: separate assemblies with a power thigh extender (C26).
- Liftgate: 1895730-ED-I, Premium/Perf only.
- Spoiler: CF Performance spoiler.

## Gaps
- No published external dimensions for the seats, HVAC module, compressor, LV battery or frunk tub.
- No Euro NCAP/IIHS/NHTSA documents fetched.
- No Munro or collision-repair video was reviewed.
- Pairing each LV battery PN with its voltage rating: not done.
- Cross-car beam material is not stated.

## Search log / rejected
- WebFetch: BRM materials, dimensional specs, cast RUB; SM pages for LV, supermanifold, CCB, HEPA, both regulators, frunk, rocker carrier; OM dimensions; SM 2025 technical data; zh-cn 16V Li-ion page.
- Browser: catalog JSON; BRM images (materials, Fig 2/3/5).
- Rejected: the 2020-24 SM LV data as the main source (legacy, used only for history). Search snippets were not used as evidence.
