// Curated readings of research/parts.csv. The source IDs travel with
// each observation so the standalone viewer needs no live catalogue query.
export const records = new Map()
function record(ids, title, note, refs, number = '') {
  for (const id of ids.split(' ')) {
    if (!records.has(id)) records.set(id, [])
    records.get(id).push({ title, note, refs: refs.split(' '), number })
  }
}
record(
  'frame',
  '4,796 mm overall',
  '895 mm ahead of the front axle, 2,890 mm between centres and 1,011 mm behind the rear axle.',
  'PF-S03',
)
record(
  'frame',
  'Two drive isolators',
  'Three fasteners attach each front drive isolator to its rail. The triangular window follows the left-hand service photographs. The right bracket is mirrored.',
  'DU-S03 DU-S12 DU-S01',
)
record(
  'frame',
  'Mixed construction',
  'Stamped steel front structure and a one-piece cast aluminium rear underbody. The rib pattern is illustrative.',
  'BD-S01 BD-S05',
)
record(
  'roof',
  '1,611 mm high',
  'The fixed glass spans steel headers. The height is the whole vehicle, measured from the road.',
  'PF-S03 BD-S17',
)
record(
  'flDoorl flDoorr rlDoorl rlDoorr',
  'Aluminium closures',
  'A separate carrier supports the regulator. The right-hand mechanisms here mirror the left.',
  'BD-S02 BD-S17',
)
record(
  'fgl fgr rgl rgr',
  'Glass variants',
  'The catalogue lists laminated and tempered variants. The exact glazing stack on this car is unverified.',
  'BD-S17',
)
record(
  'spoiler',
  'Carbon fibre',
  'Four bolts and five tabs locate the spoiler on its outer panel. The weave shown is illustrative.',
  'PF-S06 PF-S05',
  '1983844-S0-A',
)
record(
  'splitter',
  'Lower fascia assembly',
  'The parts catalogue groups the splitter with the lower fascia. The service illustration separates them.',
  'FR-S22 PF-S45',
  '2145037-00-A',
)
record(
  'bumper',
  'Performance fascia',
  'The upper assembly, ducts and lower grille have Performance listings.',
  'PF-S45',
  '2013450-S0-D',
)
record(
  'rear',
  'Performance lower fascia',
  'The side inserts are separate from the lower fascia. The viewer combines small trim pieces.',
  'PF-S48 RR-S19',
  '2044111-TT-C',
)
record(
  'diffuser',
  'Two-bolt joint',
  'Wheel cutouts flank the leading corners. The forward extension is estimated from the joint with the mid panel.',
  'RR-S19 RR-S01',
)
record(
  'rearShield',
  '11 bolts · 2 tabs',
  'The diagram places this shield ahead of the diffuser. Its station along the car is estimated.',
  'RR-S18 RR-S01',
)
record(
  'frontShield',
  '7 bolts · 2 stud nuts',
  'The embossing follows the service photo. The panel dimensions and orientation are estimates.',
  'OR-S01 OR-S02',
  '1499151-00-C / -F',
)
record(
  'valance',
  'Separate apron',
  'The warning speaker mounts with three screws. The catalogue lists multiple apron revisions.',
  'OR-S03',
  '2025661-00-C / -D',
)
record(
  'frunk',
  '116 L front storage',
  'Published cargo volume. The tub and its four mounting points are reconstructed.',
  'BD-S16 FR-S29',
)
record(
  'fan',
  'Three tabs and three bolts',
  'The service procedure gives the mounting counts. Blade sweep, pitch, hub details and animation speed are illustrative.',
  'FR-S04 FR-S32 FR-S13 FR-S14',
)
record(
  'brace',
  'Four isolators',
  'The fan module hangs from the tub reinforcement. The mounting spans are estimated.',
  'FR-S13 FR-S14',
)
record(
  'lines',
  'Refrigerant lines',
  'Routes and end fittings are schematic. The compressor is listed separately.',
  'BD-S09',
)
record(
  'compressor',
  '41 cm³ displacement',
  'The catalogue separates the compressor, blanket and bracket. No case dimensions are published.',
  'BD-S17 BD-S09',
  '1501256-98-M',
)
record(
  'thermal bottle',
  'Coolant distribution',
  'Two pumps, a chiller and a multi-port valve share the manifold. Several revisions exist.',
  'BD-S09 BD-S17',
)
record(
  'lv',
  'Two battery variants',
  'Service data lists 16 V and 14.4 V batteries. The build-specific variant is unknown.',
  'BD-S06 BD-S07',
)
record(
  'filter',
  'Underhood cassette',
  'The filter meets a duct on the right side above the low-voltage battery.',
  'BD-S11 BD-S17',
  '1495167-94-C',
)
record(
  'pack',
  '16 outer · 6 inner',
  'The AWD procedure shows eight attachment points on each sill and three pairs beneath the cabin. Locations are estimated.',
  'PK-S01',
)
record(
  'pack',
  'Earlier teardown',
  'The cell study reconstructs 96 groups of 46. A 2026 Performance teardown has yet to confirm the internal layout.',
  'PK-S08',
)
record(
  'cover',
  '18 or 11 fasteners',
  'The study shows the 18-bolt cover. Tesla also documents a later configuration.',
  'PK-S03',
)
record(
  'ski',
  '4 centre bolts and 2 short end bolts',
  'The battery procedure identifies the four centre fixings. The harness procedure also shows two short end bolts. Spacing is estimated.',
  'PK-S01 PK-S22',
)
record(
  'frontMotor frontGear rearMotor rearGear',
  'Across the axle',
  'From vehicle left to right, the inverter, gearcase and motor share a common axis at the input. Widths are estimates from an unscaled drawing.',
  'DU-S05',
)
record(
  'rearMotor rearGear',
  '4DU rear drive',
  'Tesla identifies the rear unit family. The precise tooth counts and motor revision remain unverified.',
  'PF-S05 DU-S15',
)
record(
  'frontInverter',
  '12 flange bolts',
  'The front 3DU uses twelve fasteners at the gearbox joint. Their pattern here is estimated.',
  'DU-S03 DU-S16',
)
record(
  'rearInverter',
  '9 flange bolts',
  'The rear 4DU uses nine at the same interface. The separate end-cover pattern is illustrative.',
  'DU-S04',
)
record(
  'shaftfl shaftfr',
  'Ø25 × 565 mm',
  'Catalogue size for the bar alone. Splines and joint lengths are estimates.',
  'DU-S16',
  '1188119-00-B',
)
record(
  'shaftrl shaftrr',
  'Ø28 × 580 mm',
  'One listed rear bar option. The catalogue also lists 25 mm shafts without a definitive trim match.',
  'DU-S15',
  '1188165-00-A / -B',
)
record(
  'rimfl rimfr',
  '21 × 9.5 J · ET40',
  'A 533.4 mm bead seat. The visible flange extends beyond the seat.',
  'PF-S09 PF-S32',
  '2188228-00-A',
)
record(
  'rimrl rimrr',
  '21 × 10.5 J · ET48',
  'The service table and catalogue agree on 48 mm. The owner manual gives 52 mm.',
  'PF-S09 PF-S32 PF-S01',
  '2188229-00-B',
)
record(
  'aerofl aerofr aerorl aerorr',
  '10 inserts per wheel',
  'Five large and five small gloss-black pieces clip into the spoke windows. Each uses four clips.',
  'PF-S15 PF-S32',
  '2288282-99-A',
)
record(
  'tyrefl tyrefr',
  'Ø711.9 mm nominal',
  '533.4 mm bead seat plus two 89.25 mm sidewalls. Calculated before loading.',
  'PF-S01',
)
record(
  'tyrerl tyrerr',
  'Ø725.9 mm nominal',
  'The 35% aspect ratio makes each rear sidewall 7 mm taller than the front.',
  'PF-S01',
)
record(
  'tyrefl tyrefr tyrerl tyrerr',
  'Track references differ',
  'The model uses 1,636 / 1,622 mm front / rear from the owner manual. The 21-inch alignment table lists 1,646 / 1,630 mm.',
  'PF-S03 PF-S10',
)
record(
  'rotorfl rotorfr',
  'Ø355 × 25 mm',
  'New front friction ring. Thickness excludes the raised central hat.',
  'PF-S02 PF-S11 PF-S34',
  '1188611-00-A',
)
record(
  'rotorrl rotorrr',
  'Ø335 × 20 mm',
  'New rear friction ring. Thickness excludes the raised central hat.',
  'PF-S02 PF-S11 PF-S35',
  '1188631-00-A',
)
record(
  'calrl calrr',
  'Performance rear brake',
  'The logo plate bolts to the caliper. Piston details remain illustrative.',
  'PF-S35 PF-S13 PF-S14',
)
for (const [prefix, base, ref, label] of [
  ['damperf', ['2188364-00-C', '2188364-01-C'], 'PF-S42', 'Front damper'],
  ['damperr', ['2188463-00-C', '2188463-01-C'], 'PF-S43', 'Rear damper'],
  ['knucklef', ['2188313-00-A', '2188318-00-A'], 'PF-S36', 'Front knuckle'],
  ['knuckler', ['2188413-00-C', '2188418-00-C'], 'PF-S37', 'Rear knuckle'],
  ['seat', ['2700042-T1-B', '2700043-T1-B'], 'PF-S48', 'Sport seat · black trim'],
])
  for (const i of [0, 1]) {
    const side = i ? 'r' : 'l'
    record(
      prefix + (prefix === 'seat' ? side.toUpperCase() : side),
      label,
      'The Performance catalogue lists handed assemblies. This is the vehicle ' +
        (i ? 'right' : 'left') +
        ' reference. Internal geometry is illustrative.',
      ref + ' PF-S05',
      base[i],
    )
  }

record(
  'beam',
  'Four foam clips',
  'The upper beam carries the foam block. A separate lower member flanks the cooling module. Shapes follow the catalogue diagram.',
  'FR-S16 FR-S19 FR-S15',
  '1991448-00-D',
)
record(
  'rearBeam',
  'Six mounting nuts',
  'The hitch, where fitted, shares the beam attachment points. Beam material varies by assembly.',
  'RR-S11 RR-S03',
  '2074095-00-G',
)
record(
  'rearSub',
  'Four body bolts and three drive mounts',
  'A flat brace ties the aft pair together. Two shear plates connect the front pair to the pack. Positions, sections and housing interfaces are estimated. Subframe revision unknown.',
  'RR-S04 RR-S15 RR-S16 RR-S13 RR-S14',
  '2188575-00-A',
)
record(
  'coolant',
  'Four corner connections',
  'The service procedure distinguishes left and right connections at each end. The runs here stop at the couplings.',
  'PK-S01',
)
record(
  'pack',
  'Front supports',
  'The service illustration shows four fasteners at each front bracket. The plate shapes are estimated.',
  'PK-S01 PK-S06',
)
record(
  'controller',
  'Hinge tray only · controller revision unknown',
  'The catalogue places the controller on a hinge tray in the ancillary bay. Position and contact pattern are estimates.',
  'PK-S07',
  '1101626-00-H',
)
record(
  'pcs',
  'Three mounts',
  'The service procedure identifies three pack attachments, two coolant interfaces and four electrical connections. The converter revision is unknown.',
  'PK-S04 PK-S07',
)
record(
  'cables',
  'Two drive harnesses',
  'The front feed connects at the left rear of the pack through the centre ski. Each drive bracket has one bolt. A nut holds the rear bracket to the pack. Bend paths and terminal shapes are estimated.',
  'PK-S22 PK-S23 PK-S01',
)
record(
  'port',
  'High-voltage connections',
  'Separate front and rear drive feeds connect to the pack. The inlet busbar route is schematic.',
  'PK-S01 PK-S12',
)
record(
  'tyrefl tyrefr',
  '255/35 R21 · 98W XL',
  'US staggered fitment. The moulded tread pattern is illustrative.',
  'PF-S01 PF-S33',
  '2188269-00-A',
)
record(
  'tyrerl tyrerr',
  '275/35 R21 · 103W XL',
  'US staggered fitment. The moulded tread pattern is illustrative.',
  'PF-S01 PF-S33',
  '2188270-00-A',
)
record(
  'calfl calfr',
  'Performance finish',
  'The launch photos show red calipers. The precise casting profile remains unverified.',
  'PF-S05 PF-S51',
)
record(
  'hatch',
  'Performance liftgate',
  'The catalogue distinguishes the Premium and Performance closure. The internal carrier, latch and trim are an interpretation.',
  'BD-S17',
  '1895730-ED-I',
)
record(
  'dash',
  'Climate module',
  'Five mounting points attach the HVAC unit to the cross-car beam. The blower and ducts here are reconstructed.',
  'BD-S10 BD-S11 BD-S17',
)
record(
  'wheel',
  'Spoke controls',
  'Two scroll buttons flank the horn. The left controls show the wiper and high beam functions. The right controls show camera and voice. Switch profiles and markings are illustrative.',
  'controls',
)
record(
  'dash',
  '16-inch display',
  'The diagonal follows the Performance specification. Corner radii and the example interface are estimates.',
  'screens',
)
record(
  'console',
  '8-inch display',
  'The rear display uses the published diagonal. The aspect ratio and climate graphics are illustrative.',
  'screens',
)
record(
  'wheel',
  'Column mounting',
  'The steering column attaches to the cross-car beam. The telescoping stages and wheel controls are illustrative.',
  'BD-S10 BD-S17',
)
record(
  'silll sillr',
  'Two retention systems',
  'Eleven clips and eleven tabs locate the cover. Ten clips and two bolts secure the carrier. These are generic Model Y references.',
  'PF-S44 PF-S07 PF-S28',
)
record(
  'linerfl linerfr linerrl linerrr',
  'Wheel opening',
  'No Performance-specific liner was identified. The moulding is fitted to the wheel and outer panels in this model.',
  'PF-S08 PF-S48',
)
record(
  'springrl springrr',
  'Separate rear spring',
  'Several spring variants are listed without a definitive Performance assignment. Free length and coil count are illustrative.',
  'PF-S43 PF-S05',
)
record(
  'damperfl damperfr',
  'Three upper nuts',
  'The front mount attaches to the upper control arm support. Inside the spring, the piston passes through a separate seal and gland.',
  'SU-S01',
)
record(
  'damperrl damperrr',
  'Rear mounting points',
  'Two bolts at the body and one through the lower eye follow the left rear service procedure. Right-side hardware is mirrored. Mount geometry and dimensions are reconstructed.',
  'SU-S02',
)
record(
  'antif antir',
  'Bar attachments',
  'The front drop links attach to the dampers. The rear links connect to the knuckles. Each bar has four subframe fasteners.',
  'SU-S01',
)
record(
  'antif',
  '31 mm stabiliser',
  'The Performance front tube has a 4.7 mm wall. Bend radii and drop link stations are illustrative.',
  'PF-S38',
  '2188381-20-A',
)
record(
  'antir',
  'Rear bar variants',
  'The model uses the 24.2 mm tube with a 4.2 mm wall. A 23.6 mm option is also listed. The Performance match remains unresolved.',
  'PF-S39',
)
record(
  'linksfl linksfr',
  'Lateral link geometry',
  'The left service photos show the recessed web, fork eye and two mounting feet. The other side is mirrored. Locations and profiles are estimates.',
  'lateralLink',
)
record(
  'aftfl aftfr',
  'Compliance link geometry',
  'The service photos show the bent arm, relieved bush and vertical mounting bolt. The curvature and clearances are reconstructed.',
  'complianceLink',
)
record(
  'aftfl aftfr linksfl linksfr linksrl linksrr forerl forerr toerl toerr upperfl upperfr upperrl upperrr upperForerl upperForerr',
  'Links and bushings',
  'The launch description mentions revised bushings. The catalogue does not establish distinct Performance versions of these arms. The joint profiles are estimates.',
  'PF-S40 PF-S41 PF-S05',
)
record(
  'frontSub',
  'Eight body bolts and two crush cans',
  'Each rear corner has two bolts. One front mount links the drive unit to the cradle. Receiver profiles, member paths and spacing are estimated.',
  'FR-S10 FR-S27 FR-S17',
  '1044531-00-C',
)
record(
  'linksrl linksrr',
  'Pressed lower arm',
  'The pan carries the spring perch and the ears for the damper. The centre opening and two fork ends follow the service photo.',
  'rearLowerAft rearKnuckle',
)
record(
  'upperrl upperrr',
  'Upper aft link',
  'A short tubular arm connects the inner eye to the outer fork at the upper knuckle joint.',
  'rearUpperAft',
)
record(
  'upperForerl upperForerr',
  'Upper fore link',
  'The bent alloy web has raised edges and two cheeks around the outer pivot.',
  'rearLinks',
)
record(
  'forerl forerr',
  'Lower fore link',
  'The tubular shank joins an inboard bush and an outboard fork.',
  'rearLowerFore',
)
record(
  'toerl toerr',
  'Toe adjustment',
  'The rear toe link runs between the subframe and the rear of the carrier. The inboard hardware is illustrative.',
  'rearToe',
)
record(
  'upperfl upperfr',
  'Pivot and pinch joints',
  'Two pivot bolts and one transverse pinch bolt follow the left-side service illustrations. The right side is mirrored. Tower brackets and mounting coordinates are estimated.',
  'upperArm',
)
record(
  'rack',
  'Steering linkage',
  'The outer studs enter the upright from below. Two locknuts and four cradle bolts follow the service tables. The rack housing, boot folds and threads are reconstructed.',
  'tieRod steeringGear',
)
record(
  'rack',
  'Left-hand drive',
  'The steering gear mounts to the subframe at two inner and two outer points.',
  'FR-S28',
  '2188833-00-B / -C',
)
record(
  'radiator',
  'Angled cooling stack',
  'The service photos show a shallow installation below the tub. The tilt and fin spacing are estimates.',
  'FR-S25 FR-S26 FR-S11',
  '1494175-00-B',
)
record(
  'shutter',
  'Fourteen attachments',
  'Eight clips and six tabs attach the shutter. The crossed ribs and central drive follow the service photograph.',
  'FR-S12 FR-S25 FR-S26',
)
record(
  'frontCooler',
  '3DU plate exchanger',
  'The exchanger has two mounting bolts. The stack depth is illustrative.',
  'DU-S08 DU-S09 DU-S16',
  '1716767-00-A',
)
record(
  'rearCooler',
  '4DU plate exchanger',
  'Two coolant connections sit at diagonal corners. The other two corners carry fasteners.',
  'DU-S07 DU-S10 DU-S15',
  '1631640-00-B',
)
record(
  'padsfl padsfr',
  '10 mm friction material',
  'Nominal new lining thickness. The backing shim, radial slot and chamfers are illustrative.',
  'PF-S02 PF-S11',
)
record(
  'padsrl padsrr',
  '9 mm friction material',
  'Nominal new lining thickness. The backing shim, radial slot and chamfers are illustrative.',
  'PF-S02 PF-S11',
)

record(
  'rails',
  'Roof opening',
  'The painted rail surfaces follow the source model. The inner seals follow the reconstructed window edges.',
  'surface BD-S17',
)
record(
  'hood',
  'Bonnet reinforcement',
  'The outer crown comes from the surface model. The inner channels and striker are schematic, with no measured rib layout.',
  'surface',
)
record(
  'wind',
  'Front glass',
  'The screen follows the source mesh. The camera shroud and apertures are illustrative.',
  'surface',
)
record(
  'wipers',
  'Wiper geometry',
  'The 650 mm driver blade and 500 mm passenger blade follow the glass in the parked position. The cowl, arm shapes and connectors are reconstructed. Sweep travel is unverified.',
  'blades surface',
)
record(
  'rearGlass',
  'Rear glazing',
  'The heater lines follow the curved glass. Conductor spacing and terminal positions are estimated.',
  'surface',
)
record(
  'qGlassl qGlassr',
  'Fixed quarter light',
  'The opening follows the roof rail and belt line. The black edge treatment and seal depths are illustrative.',
  'surface',
)
record(
  'bar',
  'Light guide',
  'The running light follows the curved leading edge of the source model. The optics are simplified.',
  'surface',
)
record(
  'tail',
  'Rear light panel',
  'The indirect light strip and individual letters are reconstructed over the source lens.',
  'surface',
)
record(
  'seatL seatR',
  'Seat mounting feet',
  'The service table specifies four body bolts for the driver. The passenger side uses the same layout here. The hole positions are estimates.',
  'ST-S01',
  '1458818-00-A',
)
record(
  'seatL seatR',
  'Thigh support',
  'The Performance catalogue separates the extender from the cushion frame. The guide and actuator geometry is illustrative.',
  'BD-S17 PF-S48',
  '2121811-00-C',
)
for (const [id, number] of [
  ['seatL', '2042243-00-C'],
  ['seatR', '2042244-00-C'],
])
  record(
    id,
    'Extension control',
    'The driver procedure identifies two switch screws and three upper shield clips. The passenger hardware is mirrored by inference.',
    'ST-S02 BD-S17',
    number,
  )
record(
  'bench',
  'Five-seat layout',
  'The rear centre console folds out of the seatback with two cup recesses. Pivot position and restraint routing are estimated.',
  'BD-S16 storage',
)
record(
  'console',
  'Storage and charging',
  'The front bin has a low voltage outlet. One USB-C port sits inside the rear bin and two below the vents. Connector shapes and positions are illustrative.',
  'storage charging',
)
record(
  'mirror',
  'Mirror housing',
  'The stem and shell follow the source model. The reflective surface is reconstructed inside the bezel.',
  'surface',
)
record(
  'fenderl fenderr quarterl quarterr',
  'Panel fit',
  'The painted surface is adapted from the exterior model. Inner flange depths and hardware positions are estimated.',
  'surface',
)
record(
  'lampl lampr',
  'Optical layout',
  'The dark surround follows the source housing. The projector study illustrates a possible internal layout. The lens count is unverified.',
  'surface',
)
record(
  'cornerl cornerr',
  'Outer lamp',
  'The lens and reflector follow the supplied surface. The short return at the seam moves with the central light bar.',
  'surface',
)
record(
  'capfl capfr caprl caprr',
  'Centre trim',
  'The source cap carries a reconstructed emblem. The ten separate spoke inserts are grouped independently.',
  'surface PF-S15',
)
record(
  'cargo',
  'Underfloor storage',
  'The well is fitted to the estimated space between the rear body members. The published cargo volume includes space outside this well.',
  'BD-S16',
)
record(
  'hubfl hubfr hubrl hubrr',
  'Wheel interface',
  'The flange and five studs follow the wheel pattern. The bearing profiles and sleeve diameters are illustrative.',
  'surface PF-S32',
)
record(
  'springfl springfr',
  'Front coil',
  'The catalogue groups the spring with the front damper. Coil pitch, wire diameter and spring rate are unverified.',
  'PF-S42',
)

record(
  'frontGear rearGear',
  'Output seal · generic catalogue',
  'The seal has a 40 mm bore and 67 mm outer diameter. Lip shape and depth are estimated.',
  'DU-S15 DU-S16',
  '1108557-00-A',
)
for (const [side, front, rear] of [
  ['l', '8008361-01-A', '8008311-01-A'],
  ['r', '8008362-01-A', '8008312-01-A'],
]) {
  record(
    'calf' + side,
    'Sport · fitment unconfirmed',
    'The catalogue lists a Sport casting. Its use on this trim is inferred.',
    'PF-S34 PF-S14',
    front,
  )
  record(
    'calr' + side,
    'Performance casting',
    'The catalogue separates the caliper from its removable logo plate.',
    'PF-S35',
    rear,
  )
}
export const partNumbers = (id) => (records.get(id) || []).map((r) => r.number).join(' ')
export function evidence(p) {
  const rows = records.get(p.id)
  if (!rows) return ''
  const links = (refs) =>
    refs
      .map((id) => {
        const url = new URL(SOURCE_LINKS[id])
        const name =
          {
            'sketchfab.com': 'Surface model',
            'service.tesla.com': 'Service',
            'parts.tesla.com': 'Catalogue',
            'www.tesla.com': url.pathname.includes('ownersmanual') ? 'Owner manual' : 'Tesla',
          }[url.host] || url.host
        return '<a href="' + url.href + '" target="_blank" rel="noopener noreferrer">' + name + ' ↗</a>'
      })
      .join(' ')
  const measures = MODEL_MEASUREMENTS[p.id] || []
  const table = measures.length
    ? '<table><caption>Mesh checks · dimensions in mm or counts</caption><thead><tr><th>Feature</th><th>Source</th><th>Model</th></tr></thead><tbody>' +
      measures
        .map((m) => '<tr><td>' + m.feature + '</td><td>' + m.nominal + '</td><td>' + m.actual + '</td></tr>')
        .join('') +
      '</tbody></table>'
    : ''
  return (
    '<details class="evidence"><summary>Design references' +
    (measures.length ? ' · ' + measures.length + ' checks' : '') +
    '</summary>' +
    table +
    rows
      .map(
        (r) =>
          '<article><strong>' +
          r.title +
          '</strong>' +
          (r.number ? '<code>' + r.number + '</code>' : '') +
          '<p>' +
          r.note +
          '</p><div>' +
          links(r.refs) +
          '</div></article>',
      )
      .join('') +
    '</details>'
  )
}
