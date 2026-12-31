const service = (id) => 'https://service.tesla.com/docs/ModelY/ServiceManual/2025/en-us/GUID-' + id + '.html'
export const sources = {
  blades: [
    'Wiper blade dimensions',
    'https://service.tesla.com/docs/Public/diy/modely/en_us/GUID-949BFDA4-8D73-43A6-AAA5-98AE1129AC25.html',
  ],
  controls: [
    'Steering wheel controls',
    'https://www.tesla.com/ownersmanual/modely/en_us/GUID-DEB259CC-ABAC-4BFC-8D10-B7B1BBCFCB1F.html',
  ],
  screens: ['Model Y displays', 'https://www.tesla.com/modely'],
  surface: [
    'Source mesh',
    'https://sketchfab.com/3d-models/2026-tesla-model-y-performance-8a0bc252f9da4015a02a7bd99efd4847',
  ],
  storage: [
    'Console storage',
    'https://www.tesla.com/ownersmanual/modely/en_us/GUID-9132FB9A-EB20-4C5A-91B8-9FC754CB813D.html',
  ],
  charging: [
    'Charging & USB',
    'https://www.tesla.com/ownersmanual/modely/en_us/GUID-A1DF67DE-94B4-4859-98B4-B0A5D342FAB3.html',
  ],
  cupholders: ['Cupholder assembly', service('94291F4E-1222-4C04-A6DE-BD0BCD883FCB')],
  cabin: ['Performance design', 'https://www.tesla.com/en_gb/blog/introducing-new-model-y-performance'],
  Cu: ['Copper crystal', 'https://webelements.com/copper/crystal_structure.html'],
  Al: ['Aluminium crystal', 'https://webelements.com/aluminium/crystal_structure.html'],
  Fe: ['Iron crystal', 'https://webelements.com/iron/crystal_structure.html'],
  graphite: ['LiC₆ diffraction study', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3475991/'],
  structure: [
    'Body structure',
    'https://service.tesla.com/docs/BodyRepair/Body_Repair_Procedures/Model_Y_2025/en-us/GUID-B4A61C9E-4CE2-4D9A-B9B3-B6D74EEFE038.html',
  ],
  specs: [
    'Motor and brake specifications',
    'https://www.tesla.com/ownersmanual/modely/en_us/GUID-E414862C-CFA1-4A0B-9548-BE21C32CAA58.html',
  ],
  teardown: [
    'INL pack teardown, p. 36',
    'https://www.nhtsa.gov/sites/nhtsa.gov/files/2024-02/16180-NSR-231214-003_SAE_Teardown%20Analysis%20of%20Flood-damaged%20Evs-tag.pdf#page=36',
  ],
  module: [
    'A2Mac1 module study, p. 2',
    'https://pub-mediabox-storage.rxweb-prd.com/exhibitor/document/exh-29fd9350-53fd-4686-8141-f2bac48b47f4/6c57433c-bbcf-49d8-b73a-ffc3ce65580d.pdf#page=2',
  ],
  cell: ['Sandia 21700 CT scans', 'https://ecn.sandia.gov/battery-safety/21700-m50lt/'],
  roll: ['Electrode tomography', 'https://iopscience.iop.org/article/10.1149/1945-7111/acf412'],
  ...Object.fromEntries(
    Object.entries({
      frontMotor: ['Front drive unit', '17E465FB-B1BF-47D6-8977-D0F256D9A993'],
      rearMotor: ['Rear drive unit', 'A57DE24B-9CA8-466B-86FF-FED329F238D7'],
      frontCooler: ['Front oil cooler connections', 'F943B159-D1DB-42D7-B300-447AEF61C575'],
      rearCooler: ['Rear oil cooler connections', '7948B849-94C1-4051-839C-4FF52CA00187'],
      frontDoor: ['Front window regulator', '3CE068E7-FC1E-423F-BEB2-28672DEF4E9A'],
      rearDoor: ['Rear window regulator', 'C59053F3-0E0B-4F6B-BDF2-121050DDC23A'],
      speaker: ['Front speaker', 'DE263888-BB55-422F-90AE-DEF656F839E1'],
      beam: ['Front bumper beam', 'A875F7A8-B7EF-4971-A31B-1E16F6FAA05E'],
      frontHarness: ['Front drive harness', '2CA04B8E-A3F1-42DD-BD7F-427BACC617C1'],
      rearHarness: ['Rear drive harness', '062EAB93-EC21-499C-9FEE-8E97DDC34C44'],
      frontSub: ['Front subframe', '23AA720D-7648-419B-B404-C8034585D705'],
      frontCan: ['Subframe crush can', 'B50328A3-4747-4703-BE64-655EECBC6ECB'],
      isolator: ['Motor mount isolator', '748566FC-E3AA-4F2B-AA2C-B4D8F3547C70'],
      rearSub: ['Rear subframe', '3B9E13A8-E259-46FA-B7CA-8E76238E419E'],
      rearPlate: ['Rear shear plate', '0242CAAD-4CB2-442E-998A-0116497D919D'],
      rearBrace: ['Rear brace', '396B86C2-296D-43B0-A21A-6A689CD58517'],
      rearBeam: ['Rear bumper beam', '7795D444-AC9C-4F57-A80F-C7BE9FE7304D'],
      valance: ['Front valance', '4EFCA66A-5248-48D4-A82D-9F8F6F6CD981'],
      diffuser: ['Rear diffuser', '966AE132-9853-46EE-B3C6-9586BEFAB50C'],
      frontShield: ['Front aero shield', '1FF2298A-36EA-482F-9DD7-AA78B48F7753'],
      rearShield: ['Rear aero shield', '6818D8D7-8A2E-4CA4-BA81-C2CA742CA5D5'],
      pack: ['AWD battery', '0D709989-B5D5-4CAC-ACCD-B6A1450394E0'],
      cover: ['Ancillary bay', '4CC9FE5A-DBA4-48FB-89B2-65118F8601CE'],
      pcs: ['Power conversion', 'BDE1BE54-57EB-4FBD-934C-DC047B6142F8'],
      frunk: ['Front luggage tub', '8A49FC8A-21C0-45E5-8276-18782501C011'],
      filter: ['HEPA filter', '9991557E-7CF5-459A-82EF-66D002CDE0C7'],
      lv: ['Low-voltage battery', 'CF689974-69E6-4883-949F-3ECC686C1C32'],
      thermal: ['Heat pump', 'D2B8014D-B077-436A-B6F0-943EB05E8A78'],
      fan: ['Cooling fan module', 'D08E6D98-A8BF-4788-A965-49B7AAF9D419'],
      wheels: ['Performance wheel trim', '45F3A5FC-222C-4166-A997-4E21641612DC'],
      lateralLink: ['Front lateral link', '6E90B7CC-790F-43AD-A126-68AF6AEED924'],
      complianceLink: ['Front compliance links', '407F065C-4730-4911-87E0-58B7303BB806'],
      suspension: ['Suspension layout', 'BA800B7D-F837-4F86-9D4B-DC0CC96B13E4'],
      upperArm: ['Front upper control arm', '2919190A-2EA3-48F8-914D-282019299FBA'],
      tieRod: ['Outer tie rod', 'BEAE1630-8310-43F3-83A0-78AF09AE08F8'],
      steeringGear: ['Left-hand steering gear', 'B853D624-DB89-41F6-8B07-09CDA404229F'],
      rearLowerAft: ['Rear lower aft link', 'BF46D3CC-8CA2-4F18-A6A2-4A175B7BA752'],
      rearUpperAft: ['Rear upper aft link', '8A8323DE-FF7C-405E-BFC3-789462D3586B'],
      rearLowerFore: ['Rear lower fore link', '592C2AF1-A5E4-41FA-A610-328A09A3EC35'],
      rearToe: ['Rear toe link', '551A9C0B-767B-4D85-99FE-7EE62A4E1898'],
      rearKnuckle: ['Rear knuckle', '7FFEE7BA-6DE8-4413-AA22-24868951038E'],
      rearLinks: ['Rear upper fore link', '6EF6767A-033E-47C4-856C-11098C8D1B9F'],
    }).map(([k, [n, id]]) => [k, [n, service(id)]]),
  ),
}
export function reference(keys) {
  return (
    '<div class="citations">' +
    keys
      .map(
        (k) =>
          '<a target="_blank" rel="noopener noreferrer" href="' +
          sources[k][1] +
          '">' +
          sources[k][0] +
          ' ↗</a>',
      )
      .join('') +
    '</div>'
  )
}
export function partSource(p) {
  const refs = studyReferences(p)
  return refs.length ? reference(refs) : ''
}
export function studyReferences(p) {
  if (/^linksr/.test(p.id)) return ['rearLowerAft', 'rearKnuckle']
  if (/^upperr/.test(p.id)) return ['rearUpperAft']
  if (/^fore/.test(p.id)) return ['rearLowerFore']
  if (/^toe/.test(p.id)) return ['rearToe']
  if (/^knuckler/.test(p.id)) return ['rearKnuckle']
  if (/^upperf/.test(p.id)) return ['upperArm']
  if (p.id === 'frontSub') return ['frontSub', 'frontCan', 'frontMotor']
  if (p.id === 'frame') return ['isolator', 'frontSub', 'frontMotor', 'surface']
  if (p.id === 'rearSub') return ['rearSub', 'rearMotor', 'rearPlate', 'rearBrace']
  if (p.id === 'cables') return ['frontHarness', 'rearHarness', 'pack']
  if (p.id === 'ski') return ['frontHarness', 'pack']
  if (p.id === 'rack') return ['steeringGear', 'tieRod']
  if (/^linksf/.test(p.id)) return ['lateralLink']
  if (/^aftf/.test(p.id)) return ['complianceLink']
  if (p.id === 'console') return ['storage', 'charging', 'cupholders']
  if (p.cat === 6 && !sources[p.id]) return ['pack']
  const key =
    p.cat === 2 || ['bar', 'tail', 'rear', 'bumper', 'hatch', 'spoiler'].includes(p.id)
      ? 'cabin'
      : sources[p.id]
        ? p.id
        : /^(cap|rim|aero|tyre)/.test(p.id)
          ? 'wheels'
          : /^(fan|shutter|radiator)/.test(p.id)
            ? 'fan'
            : /^flDoor/.test(p.id)
              ? 'frontDoor'
              : /^rlDoor/.test(p.id)
                ? 'rearDoor'
                : /^upperFore/.test(p.id)
                  ? 'rearLinks'
                  : p.cat === 4
                    ? 'suspension'
                    : p.cat === 0
                      ? 'structure'
                      : p.cat === 3 || p.cat === 5
                        ? 'specs'
                        : p.cat === 7
                          ? 'thermal'
                          : null
  return key ? [key] : []
}
