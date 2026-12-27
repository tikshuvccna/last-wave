/** Materials: glow painted into the model, an edge light, wind, and the ground of every world. */
import * as THREE from 'three';
export const time = { value: 0 };
export const edge = { value: new THREE.Color('#8fb0ff') };
export const NOISE = `float hs(vec2 p){p=fract(p*vec2(.1234,.4562));p+=dot(p,p+45.32);return fract(p.x*p.y*91.7);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+vec2(1.,1.)),f.x),f.y);}
float fb(vec2 p){return vn(p)*.55+vn(p*2.1+7.)*.3+vn(p*4.3+3.)*.15;}`;
export interface Look { rim?: number; wind?: boolean; rough?: number; metal?: number; boost?: number; pulse?: boolean; tint?: boolean }
/** `tint`: the instance colour paints only the light parts, and a colour above 1 is the hit flash. */
export function matter(o: Look = {}): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: o.rough ?? 0.62, metalness: o.metal ?? 0.05 });
  m.customProgramCacheKey = () => JSON.stringify(o);
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uT: time, uEdge: edge });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float glow; varying float vG; uniform float uT;').replace('#include <begin_vertex>', `#include <begin_vertex>\nvG=glow;
      ${o.wind ? `vec3 ip=vec3(0.);
      #ifdef USE_INSTANCING
      ip=instanceMatrix[3].xyz;
      #endif
      float sw=max(0.,position.y)*.07; transformed.x+=sin(uT*1.5+ip.x*.4+ip.z*.3)*sw; transformed.z+=cos(uT*1.2+ip.z*.35)*sw;` : ''}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vG; uniform vec3 uEdge; uniform float uT;')
      .replace('#include <opaque_fragment>', `float fr=1.-saturate(dot(normalize(vViewPosition),normal)); outgoingLight+=uEdge*(diffuseColor.rgb*.75+.1)*pow(fr,2.4)*${(o.rim ?? 0.8).toFixed(2)};
      outgoingLight+=diffuseColor.rgb*vG*${((o.boost ?? 2.1) * 0.8).toFixed(2)}${o.pulse ? '*(.75+.35*sin(uT*2.2))' : ''};
      ${o.tint ? 'float fl=max(0.,max(vColor.r,max(vColor.g,vColor.b))-1.6); outgoingLight+=vec3(fl*.55);' : ''}
      #include <opaque_fragment>`);
  };
  return m;
}
const STYLE: Record<string, string> = {
  w1: `float v=abs(fb(p*.22)-.5); gl+=smoothstep(.035,.0,v)*(.45+.4*sin(uT*1.4+p.x*.3+p.y*.2)); c=mix(c,uC2,smoothstep(.55,.8,vn(p*1.7))*.55); c*=.86+.3*vn(p*7.);`,
  w2: `float v=abs(fb(p*.17+4.)-.52); gl+=smoothstep(.03,.0,v)*(.9+.35*sin(uT*.9+p.x*.2)); float str=sin(p.y*1.1+fb(p*.3)*9.); c*=.86+.16*str; c*=.8+.35*vn(p*5.);`,
  w3: `vec2 q=p/2.4, i=floor(q), f=abs(fract(q)-.5); float ln=smoothstep(.47,.497,max(f.x,f.y)); float on=step(.86,hs(i+floor(uT*.35+hs(i)*9.)*.37)); gl+=ln*.32+on*.42*(1.-smoothstep(.2,.46,max(f.x,f.y))); c*=.8+.35*hs(i);`,
  w4: `float d=fb(p*.12); float rip=sin((p.x*.9+p.y*.45)*2.1+d*16.); c=mix(c,uC3,smoothstep(.5,.9,d)*.6); c*=.93+.1*rip; c*=.93+.13*vn(p*9.);`,
  w5: `vec2 q=p/4., i=floor(q), f=fract(q); float e=max(abs(f.x-.5),abs(f.y-.5)); c*=.86+.22*hs(i); c*=1.-.4*smoothstep(.478,.492,e); float hz=step(.9,hs(i+3.)); float st=step(.5,fract((p.x+p.y)*.7)); c=mix(c,mix(vec3(.09),vec3(.75,.55,.05),st)*.7,hz*step(.36,e)*step(e,.47)); float tr=smoothstep(.02,.0,abs(f.x-.5))*step(.72,hs(vec2(i.x,3.))); gl+=tr*(.3+.9*step(.9,fract(p.y*.05-uT*.6+hs(vec2(i.x,8.))))); c*=.9+.16*vn(p*11.);`,
  w6: `float d=fb(p*.16+uT*.015); c=mix(c,uC2,smoothstep(.45,.7,d)); c=mix(c,vec3(1.),smoothstep(.62,.8,fb(p*.33+9.))*.6); vec2 q=p/3.2; float e=length(fract(q)-.5); gl+=smoothstep(.03,.0,abs(e-.3))*.14;`,
  w7: `float d=fb(p*.1); c=mix(c,uC3,smoothstep(.5,.8,d)); vec2 q=p/9., i=floor(q), f=fract(q)-.5; float h=hs(i+2.); float a=h<.5?abs(f.x):abs(f.y); float l=h<.5?p.y:p.x; gl+=smoothstep(.012,.0,a)*(.35+1.5*smoothstep(.86,1.,fract(l*.08-uT*.45+h))); float st=step(.9965,hs(floor(p*5.))); gl+=st*.9; c*=.85+.3*vn(p*3.);`,
  w8: `float r=length(p); gl+=smoothstep(.93,1.,sin(r*.55-uT*1.6))*.38; float v=abs(fb(p*.2+uT*.03)-.5); gl+=smoothstep(.02,.0,v)*.4; c*=.85+.3*vn(p*2.);`,
  w0: `float r=length(p); float a=atan(p.y,p.x); float rg=smoothstep(.06,.0,abs(fract(r/4.5)-.5)-.44); c*=.92+.12*vn(p*6.); float se=smoothstep(.03,.0,abs(fract(a*2.5465)-.5)*r*.4); c*=1.-.3*se*step(6.,r); gl+=smoothstep(.05,.0,abs(r-6.4))*.8+smoothstep(.05,.0,abs(r-21.))*.6; c*=mix(1.12,.8,smoothstep(0.,28.,r));`,
};
/** The floor: three colours mixed by noise, a pattern of its own per world, and glowing lines. */
export function ground(id: string, g: [string, string, string], glow: string, radius: number): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ roughness: id === 'w3' ? 0.28 : id === 'w5' ? 0.5 : 0.9, metalness: id === 'w3' || id === 'w5' ? 0.35 : 0 });
  m.customProgramCacheKey = () => 'ground' + id;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uT: time, uC1: { value: new THREE.Color(g[0]) }, uC2: { value: new THREE.Color(g[1]) }, uC3: { value: new THREE.Color(g[2]) }, uGl: { value: new THREE.Color(glow) }, uR: { value: radius } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW; uniform float uT; uniform float uR; uniform vec3 uC1; uniform vec3 uC2; uniform vec3 uC3; uniform vec3 uGl;\n${NOISE}\nfloat gLine;`)
      .replace('#include <color_fragment>', `vec2 p=vW.xz; float n=fb(p*.09+2.); vec3 c=mix(uC1,uC2,smoothstep(.3,.7,n)); c=mix(c,uC3,smoothstep(.62,.85,fb(p*.21+11.))*.7); float gl=0.; ${STYLE[id]} float er=length(p)/uR; gl+=smoothstep(.985,1.,er)*step(er,1.004)*1.6; c*=1.-.75*step(1.004,er); gl*=1.-step(1.004,er); diffuseColor.rgb=c; gLine=gl;`)
      .replace('#include <opaque_fragment>', 'outgoingLight+=uGl*gLine*.55;\n#include <opaque_fragment>');
  };
  return m;
}
