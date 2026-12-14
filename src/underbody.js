import { patch, profile } from './surfaces.js'

// Service photos establish counts and relative layout. Stations are fitted
// to our subframes and fascia openings, not extracted from factory CAD.
export function underbody({ component, attach, section, add, rod, beam, box, steel, rubber, dark, bright }) {
  const sides = [-1,1]
  // Sweep two skins and a closed perimeter around a series of half-widths.
  function shell(sign, stations, height, depth) {
    const width=profile(stations), start=stations[0][0], end=stations.at(-1)[0]
    const point=(u,v,h)=>{
      const z=start+(end-start)*v
      return [(2*u-1)*width(z),height(z)+depth*h,z*sign]
    }
    for(const side of [0,1]){
      add(patch(4,56,(u,v)=>point(side?u:1-u,v,side)),rubber)
      add(patch(2,56,(u,v)=>point(side,v,u)),rubber)
      add(patch(4,1,(u,v)=>point(u,side,v)),rubber)
      beam(dark,Array.from({length:57},(_,j)=>point(side,j/56,.5)),.012,depth+.001)
    }
  }
  function fastening(x,z,y,stud=false) {
    const r=stud?.022:.017
    rod(dark,[x,y+.001,z],[x,y-.003,z],r*1.24,r)
    rod(steel,[x,y-.003,z],[x,y-.005,z],r*.8)
    rod(bright,[x,y-.005,z],[x,y-.009,z],stud?.009:.0065,stud?.009:.0065,6)
    if(stud) rod(steel,[x,y-.009,z],[x,y-.01,z],.005)
  }
  component('frontShield',0,'Front aero shield',[0,-.832,-.78],
    'A diamond pattern stiffens the panel beneath the front subframe. Two diagonal ribs run from the stud bosses to the central bolt. The orientation of the stud edge is inferred.',
    'valance frontSub pack ski')
  section('Embossed panel',[0,0,0],'The front panel ends at a separate curved valance. Its outline is estimated from the available space.')
  const front=z=>.166+.016*Math.max(0,(z-1.64)/.262)**2
  shell(-1,[[1.16,.444],[1.21,.472],[1.84,.472],[1.902,.438]],front,.012)
  // Clip both families of diagonal beads to a common inset rectangle.
  for(const s of sides){
    for(let i=-7;i<=7;i++){
      const b=1.53+i*.093
      const l=Math.max(-.424,1.208-b), r=Math.min(.424,1.852-b)
      if(r-l<.01)continue
      beam(dark,Array.from({length:13},(_,k)=>{
        const x=l+(r-l)*k/12
        return [s*x,front(x+b)-.0004,-x-b]
      }),.005,.003)
    }
    beam(rubber,[[s*.408,.164,-1.206],[s*.21,.164,-1.363],[0,.164,-1.53]],.027,.008)
  }
  section('Seven panel bolts',[0,-.145,0],'Four bolts along one edge, two opposite and one at the centre. The two larger stud nuts form a separate pair.','Fe')
  for(const x of [-.38,-.13,.13,.38])fastening(x,-1.85,front(1.85))
  for(const s of sides)fastening(s*.19,-1.206,front(1.206))
  fastening(0,-1.53,front(1.53))
  section('Two stud nuts',[0,-.24,0],'The larger bosses sit at the ends of the reinforcing ribs.','Fe')
  for(const s of sides)fastening(s*.408,-1.206,front(1.206),true)

  component('valance',0,'Front lower valance',[0,-.58,-1.36],
    'This apron bridges the front shield and the fascia. The pedestrian warning speaker attaches to the upper face. The curved outline and speaker position are estimated.',
    'splitter bumper frontShield fan')
  const nose=z=>.182+.034*Math.sin((z-1.903)*4.65)
  section('Lower apron',[0,0,0],'The apron widens toward the bumper before curving around the front lip.')
  shell(-1,[[1.911,.44],[1.96,.589],[2.045,.648],[2.114,.57],[2.184,.411],[2.218,.18]],nose,.009)
  section('Pedestrian warning speaker',[0,.18,0],'The speaker projects low-speed warning sounds through the lower front fascia. Three screws secure the housing.')
  const cx=.47,cz=-2.034
  rod(dark,[cx,.221,cz],[cx,.27,cz],.061,.047)
  for(let j=-4;j<=4;j++)box(steel,cx+j*.009,.27,cz,.004,.005,.079-j*j*.003,.001)
  for(let i=0;i<3;i++){
    const x=cx+.063*Math.cos(i*Math.PI*2/3),z=cz+.063*Math.sin(i*Math.PI*2/3)
    rod(rubber,[x,nose(-z)+.008,z],[x,.243,z],.013)
    rod(bright,[x,.243,z],[x,.248,z],.006,.006,6)
  }

  component('rearShield',0,'Rear aero shield',[0,-.832,.78],
    'The mid panel shields the front of the rear subframe. Two fasteners at the trailing edge join it to the diffuser. The row of six is shown forward, an interpretation of the service image.',
    'diffuser rearSub pack ski')
  section('Mid panel',[0,0,0],'The wheel-side wings taper around the suspension. The longitudinal tunnel is shown schematically.')
  shell(1,[[1.079,.605],[1.126,.623],[1.295,.505],[1.54,.498],[1.622,.511]],()=>.166,.012)
  box(dark,0,.166,1.35,.208,.012,.395,.006)
  for(const s of sides){
    for(let i=0;i<4;i++) box(rubber,s*(.143+i*.089),.166,1.355,.029,.012,.398-i*.03,.006)
    box(steel,s*.612,.168,1.112,.042,.01,.046,.004)
  }
  section('Eleven shield bolts',[0,-.17,0],'Six along the leading edge, three across the panel and two along the diffuser joint.','Fe')
  for(const x of [-.565,-.481,-.085,.085,.481,.565])fastening(x,1.111,.166)
  for(const x of [-.46,0,.46])fastening(x,1.345,x===0?.160:.166)
  for(const x of [-.161,.161])fastening(x,1.602,.166)

  // Continue the original mesh forward to the wheel cutouts. A short
  // raised tongue overlaps the mid panel without crossing its skin.
  attach('diffuser')
  const ramp=z=>.181+.066*Math.max(0,(z-1.625)/.327)**1.55
  shell(1,[[1.583,.31],[1.641,.506],[1.73,.535],[1.825,.619],[1.955,.694]],ramp,.009)
  for(let i=-4;i<=4;i++){
    const pts=Array.from({length:19},(_,j)=>{
      const z=1.648+j*.016
      return [i*(.108+.022*j/18),ramp(z)+.009,z]
    })
    beam(dark,pts,.011,.012)
  }
}
