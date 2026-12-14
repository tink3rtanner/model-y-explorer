// Curated readings of research/parts.csv. The source IDs travel with
// each observation so the standalone viewer needs no live catalogue query.
const records = new Map()
function record(ids,title,note,refs,number='') {
  for(const id of ids.split(' ')){
    if(!records.has(id))records.set(id,[])
    records.get(id).push({title,note,refs:refs.split(' '),number})
  }
}
record('frame','4,796 mm overall','895 mm ahead of the front axle, 2,890 mm between centres and 1,011 mm behind the rear axle.','PF-S03')
record('frame','Mixed construction','Stamped steel front structure and a one-piece cast aluminium rear underbody. The rib pattern is illustrative.','BD-S01 BD-S05')
record('roof','1,611 mm high','The fixed glass spans steel headers. The height is the whole vehicle, measured from the road.','PF-S03 BD-S17')
record('flDoorl flDoorr rlDoorl rlDoorr','Aluminium closures','A separate carrier supports the regulator. The right-hand mechanisms here mirror the left.','BD-S02 BD-S17')
record('fgl fgr rgl rgr','Glass variants','The catalogue lists laminated and tempered variants. The exact glazing stack on this car is unverified.','BD-S17')
record('spoiler','Carbon fibre','Four bolts and five tabs locate the spoiler on its outer panel. The weave shown is illustrative.','PF-S06 PF-S05','1983844-S0-A')
record('splitter','Lower fascia assembly','The parts catalogue groups the splitter with the lower fascia. The service illustration separates them.','FR-S22 PF-S45','2145037-00-A')
record('bumper','Performance fascia','The upper assembly, ducts and lower grille have Performance listings.','PF-S45','2013450-S0-D')
record('rear','Performance lower fascia','The side inserts are separate from the lower fascia. The viewer combines small trim pieces.','PF-S48 RR-S19','2044111-TT-C')
record('diffuser','Two-bolt joint','Wheel cutouts flank the leading corners. The forward extension is estimated from the joint with the mid panel.','RR-S19 RR-S01')
record('rearShield','11 bolts · 2 tabs','The diagram places this shield ahead of the diffuser. Its station along the car is estimated.','RR-S18 RR-S01')
record('frontShield','7 bolts · 2 stud nuts','The embossing follows the service photo. The panel dimensions and orientation are estimates.','OR-S01 OR-S02','1499151-00-C / -F')
record('valance','Separate apron','The warning speaker mounts with three screws. The catalogue lists multiple apron revisions.','OR-S03','2025661-00-C / -D')
record('frunk','116 L front storage','Published cargo volume. The tub and its four mounting points are reconstructed.','BD-S16 FR-S29')
record('brace fan','Four isolators','The fan module hangs from the tub reinforcement. The mounting spans are estimated.','FR-S13 FR-S14')
record('compressor lines','41 cm³ displacement','The catalogue separates the compressor, blanket and bracket. No case dimensions are published.','BD-S17 BD-S09','1501256-98-M')
record('thermal bottle','Coolant distribution','Two pumps, a chiller and a multi-port valve share the manifold. Several revisions exist.','BD-S09 BD-S17')
record('lv','Two battery variants','Service data lists 16 V and 14.4 V batteries. The build-specific variant is unknown.','BD-S06 BD-S07')
record('filter','Underhood cassette','The filter meets a duct on the right side above the low-voltage battery.','BD-S11 BD-S17','1495167-94-C')
record('pack','16 outer · 6 inner','The AWD procedure shows eight attachment points on each sill and three pairs beneath the cabin. Locations are estimated.','PK-S01')
record('pack','Earlier teardown','The cell study reconstructs 96 groups of 46. A 2026 Performance teardown has yet to confirm the internal layout.','PK-S08')
record('cover','18 or 11 fasteners','The study shows the 18-bolt cover. Tesla also documents a later configuration.','PK-S03')
record('ski','4 centre bolts','Fastener count follows the AWD procedure. The spacing is illustrative.','PK-S01')
record('frontMotor frontGear rearMotor rearGear','Across the axle','From vehicle left to right, the inverter, gearcase and motor share a common axis at the input. Widths are estimates from an unscaled drawing.','DU-S05')
record('rearMotor rearGear','4DU rear drive','Tesla identifies the rear unit family. The precise tooth counts and motor revision remain unverified.','PF-S05 DU-S15')
record('frontInverter','12 flange bolts','The front 3DU uses twelve fasteners at the gearbox joint. Their pattern here is estimated.','DU-S03 DU-S16')
record('rearInverter','9 flange bolts','The rear 4DU uses nine at the same interface. The separate end-cover pattern is illustrative.','DU-S04')
record('shaftfl shaftfr','Ø25 × 565 mm','Catalogue size for the bar alone. Splines and joint lengths are estimates.','DU-S16','1188119-00-B')
record('shaftrl shaftrr','Ø28 × 580 mm','One listed rear bar option. The catalogue also lists 25 mm shafts without a definitive trim match.','DU-S15','1188165-00-A / -B')
record('rimfl rimfr','21 × 9.5 J · ET40','A 533.4 mm bead seat. The visible flange extends beyond the seat.','PF-S09 PF-S32','2188228-00-A')
record('rimrl rimrr','21 × 10.5 J · ET48','The service table and catalogue agree on 48 mm. The owner manual gives 52 mm.','PF-S09 PF-S32 PF-S01','2188229-00-B')
record('aerofl aerofr aerorl aerorr','10 inserts per wheel','Five large and five small gloss-black pieces clip into the spoke windows. Each uses four clips.','PF-S15 PF-S32','2288282-99-A')
record('tyrefl tyrefr','Ø711.9 mm nominal','533.4 mm bead seat plus two 89.25 mm sidewalls. Calculated before loading.','PF-S01')
record('tyrerl tyrerr','Ø725.9 mm nominal','The 35% aspect ratio makes each rear sidewall 7 mm taller than the front.','PF-S01')
record('tyrefl tyrefr tyrerl tyrerr','Track references differ','The model uses 1,636 / 1,622 mm front / rear from the owner manual. The 21-inch alignment table lists 1,646 / 1,630 mm.','PF-S03 PF-S10')
record('rotorfl rotorfr','Ø355 × 25 mm','New front friction ring. Thickness excludes the raised central hat.','PF-S02 PF-S11')
record('rotorrl rotorrr','Ø335 × 20 mm','New rear friction ring. Thickness excludes the raised central hat.','PF-S02 PF-S11')
record('calrl calrr','Performance rear brake','The logo plate bolts to the caliper. Piston details remain illustrative.','PF-S35 PF-S13')
for(const [prefix,base,ref,label] of [
 ['damperf',['2188364-00-C','2188364-01-C'],'PF-S42','Front damper'],
 ['damperr',['2188463-00-C','2188463-01-C'],'PF-S43','Rear damper'],
 ['knucklef',['2188313-00-A','2188318-00-A'],'PF-S36','Front knuckle'],
 ['knuckler',['2188413-00-C','2188418-00-C'],'PF-S37','Rear knuckle'],
 ['seat',['2700042-T1-B','2700043-T1-B'],'PF-S48','Sport seat · black trim']
])for(const i of [0,1]){
  const side=i?'r':'l'
  record(prefix+(prefix==='seat'?side.toUpperCase():side),label,
    'The Performance catalogue lists handed assemblies. This is the vehicle '+(i?'right':'left')+' reference. Internal geometry is illustrative.',ref+' PF-S05',base[i])
}

export const partNumbers=id=>(records.get(id)||[]).map(r=>r.number).join(' ')
export function evidence(p){
  const rows=records.get(p.id)
  if(!rows)return ''
  const links=refs=>refs.map(id=>{
    const url=new URL(SOURCE_LINKS[id])
    const name=({'service.tesla.com':'Service','parts.tesla.com':'Catalogue','www.tesla.com':url.pathname.includes('ownersmanual')?'Owner manual':'Tesla'})[url.host] || url.host
    return '<a href="'+url.href+'" target="_blank" rel="noopener noreferrer">'+name+' ↗</a>'
  }).join(' ')
  return '<details class="evidence"><summary>Design references</summary>'+rows.map(r=>
    '<article><strong>'+r.title+'</strong>'+(r.number?'<code>'+r.number+'</code>':'')+
    '<p>'+r.note+'</p><div>'+links(r.refs)+'</div></article>').join('')+'</details>'
}
record('beam','Four foam clips','The upper beam carries the foam block. A separate lower member flanks the cooling module. Shapes follow the catalogue diagram.','FR-S16 FR-S19 FR-S15','1991448-00-D')
record('rearBeam','Six mounting nuts','The hitch, where fitted, shares the beam attachment points. Beam material varies by assembly.','RR-S11 RR-S03','2074095-00-G')
record('rearSub','Rear cross brace','A flat brace ties the aft bushing pair together. The bolt pattern follows the layout in the catalogue.','RR-S04 RR-S15','2188575-00-A')
