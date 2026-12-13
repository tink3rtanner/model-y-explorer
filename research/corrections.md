# corrections — 2026 model y performance (us lhd, "juniper")

ranked by visible impact × confidence. ids in `[]` → sources.csv / parts.csv. coords mm, x right, y up, z rear; front axle z −1503, rear +1387. viewer numbers from `work/viewer_bboxes_mm.txt` (world aabb dumped via `VERBOSE=1 node verify.mjs` at c924a86).

existing references the viewer already had: owner manual dims/specs/wheels, uk perf blog, sm 2025 pages for fdu, rdu, oil coolers, regulators, speaker, front+rear aero shield, awd battery, ancillary bay, pcs, frunk, hepa, lv, heat pump, fan module, wheel trim, suspension, rear links, body repair materials, inl teardown p36, a2mac1 module pdf, sandia ct, tomography, webelements, lic6. everything else below is new.

caveat up front: almost all geometry evidence is tesla service manual (sm 2025+, generic unless titled "performance") + the us "model y feb 2025" parts catalog. no third-party underside photo/video of a verified 2026 us perf was found by any of six search passes. treat positions from isometric diagrams as relative, not metric.

---

## 1. rear aero shield runs under the diffuser — it shouldn't
- **current**: `rearShield` z 1034..2152, 1472 wide, stepped outline; overlaps `diffuser` (z 1952..2283) by ~200 mm.
- **observed**: sm "aero shield - rear" removes the *mid aero shield panel* (11 bolts 5 nm, 2 tabs, 2 liner push clips). catalog callout 2 (1983849-00-C/-D, 2048675-00-B) sits forward of the diffuser, between lh/rh rear suspension aero covers 1983853/1983854-00-D; diffuser bolts to it with 2 bolts at a shared edge. [RR-S01, RR-C01..C07]
- **proposed**: shorten shield to roughly z ≈ 800 → 1500–1650 (±250, low-conf estimate from a perspective header image); it should cover the pack rear edge/skid plate (pack max z 1080) and subframe front bushings (rearSub min z 960). move `diffuser` front edge forward to ≈ 1550–1750 so its arch cut-outs flank the rear tyres [RR-C09, RR-C10]. add lap joint, not overlap.
- **mating vs interference**: 2-bolt edge joint = intended mating; current 200 mm overlap = interference.
- **failing test**: `rearShield.maxZ <= diffuser.minZ + 50` and `diffuser.minZ < tyrerl.maxZ` (today: 2152 vs 1952; 1952 vs 1750).
- **camera**: underside ortho, looking up, framed rear axle → bumper; then 3/4 rear-low at ~15° elevation.

## 2. wheel aero inserts are a full disc; real ones are 10 window fillers
- **current**: `aero*` flat disc ø544 × 19 per wheel (verify.mjs already expects 10 children, 5 "Large" — so mesh is split but bbox reads as a full face).
- **observed**: sm wheel trim (performance): 10 separate gloss-black inserts per wheel, 5 small + 5 large, 4 clips each; set pn 2288282-99-A. [PF-C14, PF-S15]
- **proposed**: inserts fill spoke windows only; spokes stay visible between them.
- **failing test**: insert projected area / rim face disc area < 0.6.
- **camera**: straight-on side elevation at hub height, ortho; zoom to fl wheel.

## 3. front aero shield too wide, wrong outline, wrong fastener count; valance missing as a part
- **current**: `frontShield` 1560 × 1193 mm, z −2299..−1106, stepped 9-point outline, 14 fastener rods.
- **observed**: pn 1499151-00-C/-F (unchanged from 2020–24). sm: 7× m6 bolts (sems m6×18 adh 1484170-00-A, u-nuts 1812312-00-B) 5 nm + 2× m10 nuts (1454548-00-A) on studs, 8 nm since 2026-05-27. unmounted photo (sm img GUID-4934C313): near-rectangular panel, diamond-grid emboss, x-ribs from the two stud-nut bosses (one edge's corners) to a central boss, 2 bolts on the stud edge, 4 on the opposite edge, 1 central. catalog plan aspect ≈ 1.2:1. valance (2025661-00-C/-D) is a separate full-width curved panel ahead of it carrying the pedestrian-warning speaker (3 screws). [OR-C01..C04, FR-C17, FR-S08, OR-S01..S03, OR-S07]
- **proposed**: split a `valance` part off the front of the shield; make the shield a near-rectangle (~1.2:1 w:l, real size unpublished — scale from neighbouring subframe width, don't invent); 9 fasteners in the 2+4+1+2-stud pattern.
- **conflict**: front agent reads "3 bolts into the aero shield w/ loctite 222" for the valance; my read of the same sm page lists 3× 10 mm bolts valance→fascia. unresolved, see gaps.
- **failing test**: shield fastener count == 9; `frontShield.minZ > splitter.maxZ` (shield starts behind valance).
- **camera**: underside ortho, front axle → nose.

## 4. drive-unit gearcase centred, overlapping the motor
- **current**: `frontGear`/`rearGear` x ±149; motors x 20..372 → 129 mm x-overlap.
- **observed**: sm "drive unit number" top-view cad: lh→rh inverter/gear cover → gearcase → motor; gear section ≈ 60% of unit width on lh. inverter on lh confirmed (supports viewer for rear; front implied). [DU-S05, DU-C07, DU-C08]
- **proposed**: gear x ≈ −300..+50, motor x ≈ +50..+370 (pixel-ratio estimate, no scale).
- **failing test**: `gear.maxX <= motor.minX + 10` for both axles.
- **camera**: top ortho of each du with body x-rayed.

## 5. front rim ~10 mm smaller than rear
- **current**: `rimfl` y extent 558, `rimrl` 569; width delta 20 mm.
- **observed**: both 21" (bead seat 533.4); f 21×9.5j et40 2188228-00-A, r 21×10.5j et48 2188229-00-B. same flange height → same od; width delta should be ~25.4. [PF-C01, PF-C02]
- **failing test**: `|span(rimfl,y) − span(rimrl,y)| < 3`; `span(rimrl,x) − span(rimfl,x)` within 25.4 ± 4.
- **camera**: side ortho, both wheels in frame.

## 6. rear wheel offset text says 52; sm + catalog say 48
- **current**: car.js:364 "offset 52 mm".
- **observed**: owner manual 52 vs sm wheels table 48 vs catalog title "21X10.5J ET48". 2 of 3 tesla sources → 48. [PF-C03, PF-S01]
- **failing test**: rear wheel description contains "48". note conflict in-ui.
- **visible impact**: low (text) unless offset drives wheel x — check tyrerl centre.

## 7. compressor bbox absurdly large, buried in heat pump
- **current**: `compressor` 848 × 330 × 290, mostly inside `thermal`.
- **observed**: 41 cc electric compressor 1501256-98-M. no dims published; 848 mm wide is implausible (inference). [BD-C32]
- **failing test**: `span(compressor,x) < 400 && overlap(compressor,thermal)/vol(compressor) < 0.5`.
- **camera**: frunk-removed top view.

## 8. hv pack fasteners: ski 6→4, cover 20→18 (or 11), missing inner mounts
- **observed**: sm awd battery: ski central bolts ×4 (34 nm ep14); 8 side bolts/side 35 nm (viewer ✓); 6 cabin-side vertical bolts (front pair 136 nm, mid/rear 66 nm) + lh/rh front support brackets (4 bolts each, 110 nm) absent in viewer; ancillary bay cover 18 bolts (8 nm) or 11 on later builds. coolant ports are at the four pack corners, not full-length side lines. [PK-C12..C15, PK-C20, PK-S01, PK-S02]
- **failing tests**: ski fastener count == 4; cover bolts ∈ {18, 11}; ≥6 vertical inner fasteners.
- **camera**: underside ortho of pack; top view with cabin x-rayed for inner bolts.

## 9. cooling module supports + beam clearance (stack tilt itself is ~right)
- **current**: radiator/fan/shutter rotated ~104°, nearly flat; `beam` aabb overlaps radiator/shutter aabb (z −2161..−1937, y 401..459/527). no ankle catcher.
- **observed**: radiator 1494175-00-B + fan/shroud 1494179-00-B (unchanged from 2020–24) form one module with shutter clipped on (14 tabs). front-lower corners bolt to lh/rh ankle catcher (1949866-00-C, 6 nm) which sits below/behind the beam; rear-upper edge hangs from the frunk reinforcement beam via 4 isolation brackets (6 nm); underhood-storage reinforcement bracket bolts to module (2× 46.5 nm ep14). module drops out downward. catalog ti-8959 draws radiator above fan; sm "upper face of radiator". fan sits just above subframe front. rake estimated 15–35° from horizontal (unpublished). [FR-C13, FR-C15, FR-C30, FR-S04, FR-S13, FR-S14, FR-S16]
- **proposed**: keep tilt; add ankle catcher under beam; ensure mesh-level beam/module clearance.
- **failing test**: per z-slice where beam and module overlap, `min(beam.y) − max(module.y) >= 10`.
- **camera**: side section at x = 0, nose region, body x-rayed.

## 10. `brace` identity/size ambiguous
- **current**: `brace` 1274 × 191 × 219 at z −1987..−1768.
- **observed, side by side**: (a) front agent: photos show the frunk reinforcement beam as a slim straight alu bar along the fan shroud's top-rear edge → section too big, width plausible [FR-C16, FR-C28]. (b) body agent: catalog 1521274-00-K "shock tower brace – high performance – thermal beam" spans the shock towers and carries the supermanifold → if that's what `brace` means it's ~300–400 mm too far forward [BD-C30/31]. likely these are two different parts and the viewer has only one.
- **failing test**: `span(brace,y) <= 120 && span(brace,z) <= 120` (frunk beam reading).
- **camera**: frunk-removed top view.

---
not ranked (lower confidence, see gaps.md): rear toe-link fore/aft order; missing rear skid plate, shear plates, subframe brace; oil cooler side; flDoor length (likely includes mirror); filter/frunk overlap; front underbody is stamped hss not cast (single `frame` id can't be tested).
