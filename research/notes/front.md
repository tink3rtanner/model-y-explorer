# FR - front underbody: notes (2026 Model Y Performance, Juniper)

## Strongest findings
1. **The cooling stack is strongly raked, close to horizontal: this supports the viewer's ~104 deg rotation.** Evidence:
   - The catalog diagram TI-8959 draws the radiator stacked *above* the fan and shroud (FR-S04).
   - The AGS header render shows the shutter as a broad, nearly flat panel low in the nose (FR-S12).
   - A top-down photo with the frunk tub removed shows the frunk beam, then the shutter top face, then the front end carrier (FR-S26 GUID-0E0817BC). The radiator core is also visible from above (FR-S25 GUID-0FF2C634).
   - The SM text says "flush the upper face of radiator" and "raise the edge of the radiator at an angle" (FR-S25/26).
   - The radiator (1494175-00-B) and fan+shroud (1494179-00-B) part numbers are **unchanged from the 2020-24 Model Y**. So legacy photos and dimensions of the module apply directly.
   - No exact angle is published. The photos suggest roughly 15-35 deg from horizontal (calibrated_estimate, medium confidence).
2. **How the module is supported:** the front-lower LH/RH corners bolt to the **ankle catcher** (2x 6 Nm). The rear-upper edge hangs from the **frunk reinforcement beam** through 4 isolation brackets (4x 6 Nm). The underhood-storage reinforcement bracket also bolts to the module (2x EP14 46.5 Nm). The module comes out **downward** on a transmission jack once the valance is off (FR-S13/14/15).
3. **Front-to-rear order at module height:**
   - fascia/grille (camera on the Perf grille)
   - bumper foam with pressure tubes
   - bumper beam on its crush cans (higher); the ankle catcher sits below and slightly behind the beam, with brackets bolted up to the beam and tabs into the front end carrier (FEC)
   - shutter inlet lip, with 6 bottom tabs just behind the lower fascia edge
   - radiator, sloping up and rearward
   - fan underneath the radiator, directly above the front of the subframe (SM: put towels on the subframe front to protect the fan)
   - frunk reinforcement beam at the module's rear-top edge, under the front of the frunk tub
   - the steering rack, behind and below the module (removing the rack requires releasing the module bolts, FR-S28).
4. **Bumper beam vs radiator/shutter interference:** the real beam sits **ahead of and above** the module's front-lower edge, because the module's front corners hang on the ankle catcher, which is below the beam. Wherever the beam and module overlap in z, the module must be below the beam's lower face. The viewer bboxes overlap in z over -2161..-1937 (224 mm) and in y over 401..459 (radiator) / 401..527 (shutter). An AABB overlap alone proves nothing for a raked plate and a swept beam; it has to be checked at mesh level. No real clearance value is published.
5. **Frunk reinforcement "brace":** in the photos it is a slim, straight, bright aluminium bar (looks like an extrusion) lying along the top-rear edge of the fan shroud. The viewer `brace` box is 1274 x 191 x 219 mm (x, y, z), which looks too tall and too deep for a slim bar. Its width is not published. In the photos it reaches close to the rails, with end bolts near the body sides, so the 1274 width may be about right.
6. **Front shield:** 1499151-00-C/-F, the same part number as legacy. The catalog plan drawing shows a near-rectangular panel with aspect about 1.2:1, 7 M6 bolts and 2 M10 stud nuts at the corners of one edge. The valance is a **separate** full-width curved panel ahead of it (3 bolts into the aero shield with Loctite 222; speaker grille at the LH end). The viewer `frontShield` is 1560 x 1193 mm starting at z -2299. That probably merges the valance zone and is wider than the real shield, whose real extent is unpublished (see gaps).
7. **Perf-specific numbers:**
   - upper fascia 2013450-S0-D
   - lower fascia **with splitter** 2145037-00-A (the splitter has no separate part number; 10 clips + 3 datums)
   - decors 2005818/2005819-00-D
   - upper ducts 2044970/2044971-00-C
   - grille 2044975-TT-D
   - tow hook cover 2005817-00-C
   - possibly 1521274-00-K "SHOCK TOWER BRACE - HIGH PERFORMANCE - THERMAL BEAM" (applicability unclear).

## Supersession (Feb 2025 vs legacy 207e39de)
- Changed: bumper beam (1487601/1687601 -> 1991448-00-D), beam foam (1487605 -> 1997925/2191876), ankle catcher (1505433 -> 1949866-00-C), AGS (1494159 -> 1982489/1982490), FEC (1495245 -> 1974875-00-C), frunk support beam (1518495/1636605 -> 2034101/2132440), frunk tub (1492606 -> 1930436/2193055), valance (1493774/1613579 -> 2025661).
- Same: radiator 1494175-00-B, fan+shroud 1494179-00-B, crush cans 1487461/1487462-00-E, subframe crush can 1109193-00-C, subframe 1044531-00-C, aero shield 1499151-00-C.

## Candidate corrections and failing-test ideas
- T1 beam/module clearance: for every z slice where the `beam` mesh and the `radiator` or `shutter` mesh overlap in z and x, assert min(beam.y) - max(module.y) >= 10 mm. Alternatively assert that module vertices with y > beam.minY have z > beam.maxZ + 10. Expected to FAIL on the current bboxes unless the meshes already clear each other.
- T2 module supports: the module's front-lower corners must lie within about 30 mm of the ankle catcher (not modelled; suggest adding it under `beam`, below the beam, about full width). The module's top-rear edge must lie within about 30 mm of the bottom of `brace`.
- T3 fan above subframe: max(frontSub.y in the front cross-tube region) < min(fan.y) with clearance >= 5 mm; fan.z range should overlap frontSub.minZ (fan directly above the front of the subframe).
- T4 brace section: `brace` height (y extent) <= 120 mm and depth (z extent) <= 120 mm (slim bar). Low-confidence threshold: no published section.
- T5 shield: `frontShield.minZ` should be behind the valance/fascia lower edge (i.e. > splitter.maxZ - overlap). Consider splitting out a `valance` part.
- T6 rack behind module: rack.minZ > fan.maxZ - small overlap, rack below the brace. Viewer rack z -1778..-1611 vs fan maxZ -1737 is plausible.

## Gaps
- No published angle, gap, or panel outline dimensions anywhere in the SM. The 2025+ collision repair manual (body dimensions) is unavailable (FR-S31).
- I found no genuine Juniper Performance underside photo or video from a third party. Web searches returned only SM duplicates and aftermarket aero product pages (rejected: aftermarket renders, not OEM underside). I stopped this lead because the results were duplicates.
- Catalog diagrams are isometric with no scale. Shield aspect and part proportions are approximate.
- FDU R&R (GUID-17E465FB) torque table was not parsed in detail (empty slice). Mount part numbers come from the catalog only.

## Search log
- parts.tesla.com: discovered the JSON API epcapi.tesla.com/api/catalogs/<cat>/categories and /systemgroups/<externalReference>, fetched from the page context (fast and complete). Diagrams are transparent PNGs at epc.tesla.com/resources/images/ModelY/Opal/US/... and must be viewed on a white background.
- SM pages fetched in the browser tab via same-origin fetch + DOMParser (gives full text and image lists; WebFetch truncates the TOC). Sibling GUIDs were collected from the TOC anchors.
- WebSearch: "2026 Model Y Performance underside lift aero shield removed radiator photo"; "Model Y Juniper front end teardown cooling module radiator angle bumper beam Munro"; "Model Y 2025 Juniper front bumper removed radiator horizontal shutter photo forum"; body repair dimensions. None of them gave a new primary source.
