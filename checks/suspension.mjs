import assert from 'node:assert/strict'
import {crossing} from './intersections.mjs'
import {Box3,Vector3} from 'three'
export function checkSuspension(parts){
 const issues=[]
 const meshes=(id,name)=>parts.get(id).group.children.filter(m=>!name||m.userData.section?.name===name)
 function clear(a,b,sectionA,sectionB){
  for(const m of meshes(a,sectionA))for(const n of meshes(b,sectionB)){
   if(m===n)continue
   const hit=crossing(m.geometry,n.geometry)
   if(hit){issues.push([a,m.userData.section?.name,b,n.userData.section?.name,hit.toArray().map(v=>Math.round(v*1000))].join(' '));return}
  }
 }
 for(const axle of ['f','r']){
   const bar='anti'+axle
   clear(bar,'frame')
   clear(bar,axle==='f'?'frontSub':'rearSub')
   for(const s of ['l','r']){
     const code=axle+s,name=s==='l'?'Left':'Right'
     clear(bar,bar,'Torsion tube',name+' clamp')
     clear(bar,'links'+code)
     clear(bar,'knuckle'+code)
     const spring='spring'+code, damper='damper'+code
     for(const neighbour of [damper,'frame','links'+code,'upper'+code,axle==='f'?'frontSub':'rearSub'])clear(spring,neighbour)
     for(const seat of ['Lower','Upper'])clear(spring,spring,'Helical spring',seat+' spring seat')
     for(const item of ['frame','upper'+code,'links'+code])clear(damper,item)
     for(const pair of [['Damper body','Piston rod'],['Dust boot','Damper body'],['Upper mount','Dust boot']])clear(damper,damper,...pair)
     clear(bar,'damper'+code)
     if(axle==='r')clear(bar,'toe'+code)
     const anchor=axle==='f'?'damper':'knuckle'
     const link=meshes(bar,name+' drop link')
     assert(link.length)
     const box=new Box3()
     for(const m of link)box.expandByObject(m,true)
     if(box.distanceToPoint(new Vector3((s==='l'?-1:1)*(axle==='f'?.55:.705),axle==='f'?.38:.443,axle==='f'?-1.57:1.477))>.006)issues.push(code+' drop link misses '+anchor)
   }
 }
 assert.equal(issues.length,0,issues.join('\n'))
}
