# model y performance · 2026

[launch the interactive viewer](https://tink3rtanner.github.io/model-y-explorer/) or download and open [model-y.html](https://github.com/tink3rtanner/model-y-explorer/raw/main/model-y.html) in a browser with webgl 2. everything needed for the viewer is embedded. the links under the info button open external references.

drag to orbit, right-drag to pan, and scroll or pinch to zoom. the slider first opens the outer panels, then separates whole assemblies, then their components. space plays the sequence. dashed guides connect parts to their mounting locations. **fit view** frames both ends of the motion. the orthographic camera holds scale steady as the slider moves. drag the edge of the inspector or the top of the mobile sheet to resize it.

select a part in the scene or search **parts**. use **see how they fit** for a short assembly sequence with related parts. choose **isolate** to see the selected part alone. a layers icon marks assemblies. zooming only moves the camera. click the highlighted part again or use its explore button to reveal components in place. the rest of the car fades and the slider moves just those components. click a component to inspect it. step back with escape or the breadcrumb trail.

**x-ray** fades covers without moving parts. **assembled** and **exploded** act on the current level. the winding and crystal illustrations have their own magnification. open them explicitly with **wound electrodes** or a material link. the scale bar switches to nanometres in a crystal and is hidden for the exaggerated electrode stack.

## paths to try

- search **parts** for **steering wheel** or **dashboard** and select **explore components**. the first third of the slider turns the steering wheel relative to the fixed stalk, or opens the glovebox and moves the pedals. the rest separates the parts. travel and hinge positions are illustrative.

- **parts → sport seat** opens a 15-piece study. scrub the first third to move the thigh cushion and carriage together. **parts → rear seats** lowers the centre armrest and reveals two lined cupholders. the stroke, hinge geometry and passenger-side hardware are reconstructions.
- **parts → console** opens the two bins. scrub through the first third to move the lid and armrest, then continue to separate all nine components.
- search for **cooling fan**, open its component view and choose **spin fan**. the housing, motor supports and supply lead stay fixed. the blade profile and speed are illustrative.
- **parts → motor → spin rotor** animates the rotor inside the stator at demonstration speed. explore the rotor to pull the conductors or magnets out of the slotted core.
- **parts → search** accepts catalogue numbers such as `2188229`. expand **design references** for sources, variant differences and estimated features.
- choose an assembled side, front or rear view for dimensions. use the studio toggle for a dark background.

- **parts → battery → module → group → cell → wound electrodes**. choose a negative coating to see lithium in graphite. the copper and aluminium foils lead to their crystal lattices.
- **parts → gears → run drive**. the input, intermediate and output shafts rotate at relative speeds of 9, −3 and 1. tesla lists a [9∶1 fixed ratio](https://www.tesla.com/ownersmanual/modely/en_us/GUID-E414862C-CFA1-4A0B-9548-BE21C32CAA58.html). the two helical stages, centre distances and tooth counts are illustrative.
- **parts → motor → rotor**. compare the rear permanent magnet motor with the front induction motor. **parts → brake → spin hub** turns the vented disc, flange and studs together. the cage and rolling elements orbit at an estimated speed. the model omits individual ball spin. select a rear caliper to explore the parking brake actuator.
- choose **only parts with a deeper view** for the sport seats, dashboard, steering wheel, fascia, door hardware, body structure, wheel inserts, dampers, springs, half-shafts, inverters and cooling system.

## fidelity

the scene uses metres and places the origin on the ground. x increases towards the right side of the car, y upwards and z towards the rear. the model depicts the us left-hand-drive variant. the 148 vehicle-level items include both parts and assemblies. nested components use local coordinates transformed to the mounting position in the same scene. fasteners, wiring and many internal details are simplified or omitted. the component paths are for inspection. they can intersect and do not describe service sequences.

the scale checks in `verify.mjs` cover length, both widths, height, wheelbase, track, tyre widths, brake disc diameters and the pack's ground clearance. additional checks cover nested cell alignment and electrode spacing. the dimensional checks compare mesh extents to nominal values within 2.5 mm. that tolerance applies only to these overall measurements. the pb00 appearance, lights, tread pattern, upholstery, emblem and trim are approximations. the mechanical shapes and internal positions are illustrative.

the [inl teardown, p. 36](https://www.nhtsa.gov/sites/nhtsa.gov/files/2024-02/16180-NSR-231214-003_SAE_Teardown%20Analysis%20of%20Flood-damaged%20Evs-tag.pdf#page=36) documents an earlier model 3/y pack. 23 + 25 + 25 + 23 groups of 46 cells give 4,416 cells. the 2026 performance pack layout and supplier remain unverified. the rows, group boundaries and wire paths are schematic. numbers are local to the viewer. [sandia’s 21700 scans](https://ecn.sandia.gov/battery-safety/21700-m50lt/) and a [tomography study](https://iopscience.iop.org/article/10.1149/1945-7111/acf412) illustrate cylindrical cell construction. [lithium in graphite](https://pmc.ncbi.nlm.nih.gov/articles/PMC3475991/) and pure-metal lattices illustrate ideal materials. the viewer makes no claim about the exact composition of a production battery or alloy.

## evidence and limits

the [parts ledger](./research/parts.csv) and [source index](./research/sources.csv) were imported from the research branch at `314d703`. the [correction list](./research/corrections.md) describes the earlier model. the [open questions](./research/gaps.md) document missing evidence. each item in the viewer has a design note. a surface model citation identifies a visual starting point. it cannot validate internal profiles or dimensions.

the model uses the 48 mm rear offset from the service table and catalogue. the owner manual gives 52 mm. the model uses the owner manual track widths of 1,636 and 1,622 mm. the alignment table lists 1,646 and 1,630 mm. the suspension, cable bends, internal optics, trimming and fastening locations remain illustrative.

## references and licensing

the [original performance mesh by bloxbloger](https://sketchfab.com/3d-models/2026-tesla-model-y-performance-8a0bc252f9da4015a02a7bd99efd4847) came from [james almeida’s panel split](https://github.com/jamesalmeida/Tesla-Infotainment). the adapted model is for noncommercial use under [cc by-nc 4.0](https://creativecommons.org/licenses/by-nc/4.0/). modifications include further mesh separation, dimensional adjustments, materials and added mechanical assemblies. this is an independent study. software and font licence notices are embedded in the html.

the viewer's info panel includes tesla's sources for [vehicle dimensions](https://www.tesla.com/ownersmanual/modely/en_us/GUID-1E76B638-7B12-4D9A-8767-94B7F1E92A0E.html), [subsystems](https://www.tesla.com/ownersmanual/modely/en_us/GUID-E414862C-CFA1-4A0B-9548-BE21C32CAA58.html), [wheel fitments](https://www.tesla.com/ownersmanual/modely/en_us/GUID-FDDB10EF-FFA9-46EB-B8CC-03614AE92B6B.html), [performance features](https://www.tesla.com/en_gb/blog/introducing-new-model-y-performance), [paint](https://service.tesla.com/docs/ModelY/ServiceManual/2025/en-us/GUID-769C9625-76EE-467B-B756-C9032AC2B99A.html) and component layouts.

## checking clearances

run `npm run scan` to list pairs of assembled parts whose triangle surfaces cross. each line gives the two part ids, one intersection point in vehicle coordinates (mm) and the section names where available. start with [the research brief](./research-prompt.md) to look for better fit evidence.

`node verify.mjs` tests selected wheel, steering, cooling and undertray clearances and checks all 10,878 vehicle-level pairs against [known crossings](./checks/known-crossings.txt). an added crossing fails the test. after resolving a crossing, remove the corresponding line and rerun the tests. the list includes mating hardware and unresolved intersections in illustrative geometry. a listed pair can still develop a second interference.

the scan uses bounding boxes to skip separated parts, then triangle intersection tests on the assembled surfaces. it ignores coplanar contacts, tangencies and intersection segments under 0.05 mm. it cannot detect fully enclosed solids without crossing surfaces. internal meshes within one part, magnified detail views, suspension travel and animation paths are outside this check.

### close-up checks

- [wiper checks](checks/wipers.mjs) measure the curved wiping edges against [tesla’s blade sizes](https://service.tesla.com/docs/Public/diy/modely/en_us/GUID-949BFDA4-8D73-43A6-AAA5-98AE1129AC25.html). samples at each station and midpoint must stay within 0.45 mm of the glass without penetrating it. the parked assembly is checked against adjacent panels and between sections. arm shapes and adapter details are illustrative. sweep travel is unverified.
- [cockpit checks](checks/cockpit.mjs) probe both screens, scroll axles, column mounting pads, pedal faces and the glovebox latch. triangle checks cover all pairs of distinct sections within the dashboard and steering wheel in the assembled pose. additional samples cover steering, glovebox and pedal motion. the [wheel overview](https://www.tesla.com/ownersmanual/modely/en_us/GUID-DEB259CC-ABAC-4BFC-8D10-B7B1BBCFCB1F.html) identifies the controls. the [storage guide](https://www.tesla.com/ownersmanual/modely/en_us/GUID-9132FB9A-EB20-4C5A-91B8-9FC754CB813D.html) describes the glovebox light. component profiles, display graphics, duct routes and the demonstration travel are estimates.
- [brake checks](checks/brakes.mjs) compare the installed meshes and transforms with all sixteen entry points into the four brake studies. probes check the caliper seats, plate bores, stud passages and contact between flange, disc hat and wheel. sampled rotation checks cover the bearing races and cage. the bearing profile, thread pitch, caliper casting and actuator position are reconstructions. [tesla’s brake data](https://service.tesla.com/docs/ModelY/ServiceManual/2025/en-us/GUID-A9A8A1B4-68EA-4593-A77A-56CB4769F93A.html) lists disc and lining dimensions. the [rear plate procedure](https://service.tesla.com/docs/ModelY/ServiceManual/2025/en-us/GUID-1137648C-7A58-4326-85D0-DAD0D43A34A6.html) shows one fastener.
- [steering checks](checks/steering.mjs) probe the pivot sleeves, pinch bolts, tower pads, steering studs and rack supports. they sample both ends of each gaiter at 16 angles. the [upper arm](https://service.tesla.com/docs/ModelY/ServiceManual/2025/en-us/GUID-2919190A-2EA3-48F8-914D-282019299FBA.html), [tie rod](https://service.tesla.com/docs/ModelY/ServiceManual/2025/en-us/GUID-BEAE1630-8310-43F3-83A0-78AF09AE08F8.html) and [steering gear](https://service.tesla.com/docs/ModelY/ServiceManual/2025/en-us/GUID-B853D624-DB89-41F6-8B07-09CDA404229F.html) references establish the joint types and hardware counts. the mounting coordinates, gussets and cast profiles are estimates. the tests cover the installed position only.
- [front link checks](checks/suspension.mjs) follow the [lateral arm](https://service.tesla.com/docs/ModelY/ServiceManual/2025/en-us/GUID-6E90B7CC-790F-43AD-A126-68AF6AEED924.html) and [compliance arm](https://service.tesla.com/docs/ModelY/ServiceManual/2025/en-us/GUID-407F065C-4730-4911-87E0-58B7303BB806.html) service photos. they probe the inner mounts, fork sleeve, lower knuckle bores and nut seats on both sides. radial checks sample 32 angles at three depths in each lateral bushing. the checks cover the installed position. profiles and hard points are estimates.
- [suspension checks](checks/suspension.mjs) test the upper and lower seats of each spring, coil self-intersections, damper clearances and attachment to the subframes. the front stabiliser tube measures 31 × 4.7 mm. the rear uses the 24.2 × 4.2 mm option pending confirmation of the performance variant. pitch, spring lengths and mounting profiles are reconstructed.
- [cooling checks](checks/cooling.mjs) test the radiator against the fan, grille shutter and subframe. they probe both ends of six shutter blade rows and sample impeller clearance every 10° through one revolution. a collision between samples can still escape detection.
- [seat checks](checks/seats.mjs) test rail contact, fastener clearance, cushion topology, perforation boundaries and extension travel. [console checks](checks/consoleTravel.mjs) sample 13 positions of the sliding cover and armrests against selected neighbours and probe the socket and cupholder recesses. these are sampled tests of the use positions, excluding subsequent exploded views.
- [skin checks](checks/skins.mjs) compare concealed meshes with the actual outer triangles. the bonnet reinforcement follows the sampled surface. checks require 1 mm clearance at sampled vertices and reject crossings. the hatch has an intentional opening.
- [exterior checks](checks/exterior.mjs) cast rays through selected painted and glazed regions from five directions on a 4–5 mm grid. they can miss narrow defects between samples and outside those regions.
- [optics checks](checks/optics.mjs) probe curved transparent faces, centring and cavity depth in both projector banks and check six camera apertures. the projector internals are a reconstruction. their layout and optical performance are unverified.
- [part checks](checks/matches.mjs) measure the assembled meshes during the build. 123 dimensions and counts cover 55 of the 148 assemblies. open design references to compare dimensions and hardware counts. nominal tyre diameters are calculated from tyre sizes. the wheel offsets follow the service table. matching these features does not establish fitment, casting shape or manufacturing tolerances.

## development

run `npm ci` and `npm run build` to regenerate the html. `npm start` serves only the built page at http://127.0.0.1:4176. run `npx playwright install chromium` once, then `npm test` for the geometry and browser checks. set the environment variable `BROWSER` to use an existing chromium executable instead.


run `npm run atlas` to render forty-two full-size studies and five labelled sheets into `dist/review/index.html`. the sheets fit each part separately. run `node preview.mjs console openConsole hood rearMotor openBrake spinHub steer dashboardStudy` after building to capture the actual inspector in the same directory.
