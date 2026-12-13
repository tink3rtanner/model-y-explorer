import * as T from 'three'
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js'

// The orthographic projection gives a linear depth buffer. Reconstruct the
// shortest derivatives around each pixel to avoid shading across silhouettes.
// Two radii pick up both edge contacts and the recesses under body panels.
export function finishingPass(renderer, camera) {
  const supported = renderer.capabilities.isWebGL2 && renderer.extensions.has('EXT_color_buffer_float')
  if (!supported) return (render) => render()
  const size = new T.Vector2()
  const target = new T.WebGLRenderTarget(1, 1, {
    type: T.HalfFloatType,
    depthTexture: new T.DepthTexture(1, 1, T.UnsignedIntType),
    samples: Math.min(renderer.capabilities.maxSamples, 4),
  })
  const mat = new T.ShaderMaterial({
    uniforms: {
      frame: { value: target.texture },
      depth: { value: target.depthTexture },
      px: { value: new T.Vector2() },
      zScale: { value: 1 },
      stepPx: { value: 1 },
    },
    vertexShader: `varying vec2 vUv;
 void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: `
 uniform sampler2D frame,depth;
 uniform vec2 px;
 uniform float zScale,stepPx;
 varying vec2 vUv;
 float delta(vec2 d,float z){
  return (z-texture2D(depth,vUv+d*px).r)*zScale;
 }
 float slope(vec2 d,float z){
  float a=delta(d,z),b=-delta(-d,z);
  return abs(a)<abs(b)?a:b;
 }
 float occlusion(float z){
  vec3 N=normalize(vec3(-slope(vec2(1.,0.),z),-slope(vec2(0.,1.),z),1.));
  vec2 dir=vec2(.92,.392);
  float sum=0.;
  for(int i=0;i<16;i++){
   dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
   float f=(float(i)+.5)/16.;
   vec2 d=floor(dir*(1.65+f*f*stepPx)+.5);
   vec3 ray=vec3(d,delta(d,z));
   float r2=dot(ray,ray);
   sum+=max(0.,dot(N,ray)*inversesqrt(max(r2,.01))-.065)
        *(1.-smoothstep(0.,stepPx*stepPx*3.,r2));
  }
  return clamp(1.-sum*.15,.42,1.);
 }
 void main(){
  vec4 c=texture2D(frame,vUv);
  if(c.a < .0005){gl_FragColor=vec4(0.);return;}
  float z=texture2D(depth,vUv).r;
  vec3 rgb=c.rgb/max(.001,c.a);
  if(z<.99999&&c.a>.92)rgb*=occlusion(z);
  gl_FragColor=vec4(rgb,c.a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor.rgb*=gl_FragColor.a;
 }`,
    depthTest: false,
    depthWrite: false,
    blending: T.NoBlending,
  })
  const screen = new FullScreenQuad(mat)
  // All camera states share the same multisampled target, including during gestures.
  return (render) => {
    renderer.getDrawingBufferSize(size)
    target.setSize(size.x, size.y)
    mat.uniforms.px.value.set(1 / size.x, 1 / size.y)
    mat.uniforms.zScale.value = (camera.far - camera.near) * camera.zoom * size.y
    mat.uniforms.stepPx.value = Math.min(48, size.y * 0.028)
    renderer.setRenderTarget(target)
    render()
    renderer.setRenderTarget(null)
    screen.render(renderer)
  }
}
