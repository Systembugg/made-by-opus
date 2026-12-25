/* The people of the line. A whole crowd is one draw call: each figure is posed on the GPU from a dozen numbers,
   with hips, knees, shoulders, elbows and a turning head, a proper face, and outfits, hair, hats and things to carry
   chosen per person. Figure-building approach after Unsung Vale's people by Leonxlnx (MIT). */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng, damp } from '../core/util.js';
import { persona, nameOf, talk } from './life.js';

const PI = Math.PI;
// colour slots
const C = { skin: 0, hair: 1, top: 2, bottom: 3, accent: 4, shoe: 5, white: 6, dark: 7, trim: 8, lip: 9, prop: 10, iris: 11 }, SLOTS = 12;
const B = { root: 0, head: 1, legL: 2, shinL: 3, legR: 4, shinR: 5, armL: 6, foreL: 7, armR: 8, foreR: 9, hem: 10 };
// variant channels: hair = 100+, hat = 200+, outfit = 300+, prop = 400+
export const OUTFIT = { coat: 1, kimono: 2, uniform: 3, happi: 4, casual: 5 }, HAT = { none: 0, beanie: 1, cap: 2, band: 3, straw: 4, wide: 5 }, PROP = { none: 0, pack: 1, parcel: 2, broom: 3, umbrella: 4, lantern: 5, book: 6, case: 7 };
export const POSE = { stand: 0, sit: 1, wave: 2, chat: 3, work: 4, cheer: 5, sleep: 6, carry: 7, read: 8, bow: 9, pray: 10, sweep: 11, point: 12 };

const GEO = [];
/** lod 0 for people near you, lod 1 (a quarter of the triangles, no fine trim) for everyone else. */
function figure(lod = 0) {
  if (GEO[lod]) return GEO[lod]; const list = [], q = lod ? .5 : .8, sg = (n, m = 4) => Math.max(m, Math.round(n * q));
  const add = (g, bone, slot, vari = 0) => { if (!g) return; g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([bone, slot, vari], i * 3); g.setAttribute('tag', new THREE.BufferAttribute(a, 3)); list.push(g); };
  const S = (r, x, y, z, sx = 1, sy = 1, sz = 1, a = 12, b = 9) => r < .03 && lod && (y < 1.6 || r < .012) ? null : new THREE.SphereGeometry(r, sg(a, 5), sg(b, 4)).scale(sx, sy, sz).translate(x, y, z);
  const L = (pts, sz = .74, n = 14) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), sg(n, 6)).scale(1, 1, sz);
  const X = (w, h, d, x, y, z, rx = 0, ry = 0, rz = 0) => new THREE.BoxGeometry(w, h, d).applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz))).translate(x, y, z);
  const Y = (r0, r1, h, x, y, z, n = 10) => new THREE.CylinderGeometry(r1, r0, h, sg(n, 5)).translate(x, y, z);
  const T = (r, t, x, y, z, sz = 1) => new THREE.TorusGeometry(r, t, lod ? 3 : 5, sg(16, 8)).rotateX(PI / 2).scale(1, 1, sz).translate(x, y, z);
  // ── legs and arms, shared by every outfit
  for (const [s, leg, shin, arm, fore] of [[-1, B.legL, B.shinL, B.armL, B.foreL], [1, B.legR, B.shinR, B.armR, B.foreR]]) {
    add(L([[.001, .47], [.058, .48], [.072, .7], [.088, .92], [.05, .97]], 1, 10).translate(s * .095, 0, 0), leg, C.bottom);
    add(L([[.001, .06], [.044, .07], [.05, .2], [.064, .36], [.058, .5], [.001, .53]], 1, 10).translate(s * .095, 0, 0), shin, C.bottom);
    add(S(.062, s * .095, .045, .05, .86, .72, 1.75), shin, C.shoe); add(X(.1, .022, .22, s * .095, .011, .05), shin, C.dark);
    add(L([[.001, 1.13], [.047, 1.14], [.054, 1.28], [.062, 1.4], [.05, 1.45], [.001, 1.46]], 1, 9).translate(s * .225, 0, 0), arm, C.top);
    add(L([[.001, .9], [.038, .91], [.044, 1.02], [.049, 1.15], [.001, 1.18]], 1, 9).translate(s * .225, 0, 0), fore, C.top);
    add(S(.043, s * .225, .855, .012, .72, 1.15, .95, 9, 7), fore, C.skin); add(S(.016, s * .2, .87, .042, 1, 1.8, 1, 6, 5), fore, C.skin);
    add(Y(.045, .05, .05, s * .225, .925, 0), fore, C.trim, 301); add(Y(.044, .046, .07, s * .225, .925, 0), fore, C.white, 303);
    // wide kimono and happi sleeves
    add(X(.1, .3, .24, s * .235, 1.06, -.03), fore, C.top, 302); add(X(.105, .03, .245, s * .235, .915, -.03), fore, C.accent, 302); add(X(.12, .16, .19, s * .232, 1.14, 0), arm, C.top, 304);
  }
  // ── torsos
  const base = [[.001, .86], [.15, .87], [.165, .96], [.142, 1.08], [.168, 1.26], [.185, 1.38], [.13, 1.475], [.055, 1.51], [.001, 1.52]];
  add(L(base, .68, 18), B.root, C.top); add(L([[.052, 1.46], [.05, 1.6]], 1, 12), B.root, C.skin);
  add(L([[.2, .68], [.19, .8], [.158, .98], [.15, 1.06]], .74, 18), B.hem, C.top, 301); add(T(.156, .02, 0, 1.03, 0, .72), B.root, C.dark, 301); add(X(.05, .045, .02, 0, 1.03, .117), B.root, C.trim, 301); for (let i = 0; i < 3; i++) add(S(.012, .035, 1.13 + i * .1, .128 - i * .001, 1, 1, .6, 6, 5), B.root, C.trim, 301); for (const s of [-1, 1]) add(X(.085, .13, .02, s * .06, 1.4, .115, -.25, 0, s * .5), B.root, C.accent, 301);
  // kimono: long wrapped skirt, crossed collar, obi with its knot
  add(L([[.172, .1], [.168, .3], [.175, .6], [.17, .9], [.15, 1.05]], .8, 18), B.hem, C.top, 302); add(T(.171, .014, 0, .115, 0, .8), B.hem, C.accent, 302); add(L([[.166, .99], [.17, 1.02], [.166, 1.19], [.16, 1.22]], .76, 18), B.root, C.accent, 302); add(T(.17, .009, 0, 1.105, 0, .76), B.root, C.trim, 302); add(X(.2, .15, .08, 0, 1.14, -.15), B.root, C.accent, 302); add(X(.08, .22, .03, .02, .98, -.17, .1), B.root, C.accent, 302);
  for (const s of [-1, 1]) { add(X(.035, .3, .02, s * .05, 1.36, .118, -.2, 0, s * .34), B.root, C.white, 302); add(X(.03, .3, .022, s * .068, 1.355, .122, -.2, 0, s * .34), B.root, C.accent, 302); }
  // station uniform: skirted jacket, two rows of buttons, belt, epaulettes, tie
  add(L([[.185, .76], [.172, .9], [.15, 1.05]], .74, 18), B.hem, C.top, 303); for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) add(S(.013, s * .05, 1.06 + i * .085, .126, 1, 1, .6, 6, 5), B.root, C.trim, 303); add(X(.1, .02, .06, s * .16, 1.455, 0, 0, 0, -s * .3), B.root, C.trim, 303); } add(X(.05, .13, .02, 0, 1.42, .118, -.22), B.root, C.white, 303); add(X(.026, .13, .022, 0, 1.41, .124, -.2), B.root, C.accent, 303); add(T(.153, .016, 0, 1.0, 0, .72), B.root, C.dark, 303);
  // happi coat with a white band and an apron
  add(L([[.215, .72], [.2, .86], [.165, 1.05]], .74, 18), B.hem, C.top, 304); add(X(.24, .36, .02, 0, .86, .145, .06), B.hem, C.white, 304); add(T(.163, .024, 0, 1.02, 0, .74), B.root, C.white, 304); for (const s of [-1, 1]) add(X(.045, .44, .02, s * .055, 1.27, .124, -.08, 0, s * .1), B.root, C.white, 304);
  // casual: jumper and a pleated or straight hem, scarf
  add(T(.156, .026, 0, .93, 0, .72), B.root, C.accent, 305); add(T(.09, .035, 0, 1.5, 0, .85), B.root, C.accent, 305); add(X(.07, .24, .03, .06, 1.37, .135, -.12), B.root, C.accent, 305); add(T(.095, .038, 0, 1.51, 0, .85), B.root, C.accent, 301);
  // ── head: skull, jaw, ears, nose, eyes with whites and iris, brows, mouth, cheeks
  add(S(.112, 0, 1.7, .004, .95, 1.12, 1.02, 18, 14), B.head, C.skin); add(S(.08, 0, 1.635, .026, .9, .78, .95, 14, 10), B.head, C.skin);
  for (const s of [-1, 1]) { add(S(.024, s * .106, 1.69, 0, .5, 1.2, .9, 8, 6), B.head, C.skin); add(S(.021, s * .042, 1.705, .1, 1.15, .82, .5, 10, 7), B.head, C.white); add(S(.0125, s * .042, 1.704, .1095, 1, 1.12, .45, 8, 6), B.head, C.iris); add(S(.006, s * .042, 1.704, .1145, 1, 1.1, .5, 6, 4), B.head, C.dark); add(X(.042, .008, .01, s * .043, 1.738, .106, 0, s * .25, -s * .12), B.head, C.hair); add(X(.046, .006, .008, s * .042, 1.7215, .109, 0, s * .2), B.head, C.dark); add(S(.02, s * .062, 1.665, .082, 1, .7, .4, 7, 5), B.head, C.lip); }
  add(S(.014, 0, 1.678, .118, .8, 1.25, 1, 8, 6), B.head, C.skin); add(S(.019, 0, 1.64, .1, 1.15, .34, .45, 8, 5), B.head, C.lip);
  // ── hair: 1 short, 2 bob, 3 long, 4 bun, 5 ponytail, 6 crop with fringe
  const cap = () => new THREE.SphereGeometry(.124, 16, 10, 0, PI * 2, 0, PI * .52).scale(.98, 1.08, 1.02).rotateX(-.42).translate(0, 1.708, -.008);
  add(cap(), B.head, C.hair); const fringe = v => { for (let i = -2; i <= 2; i++) add(X(.036, .05, .018, i * .032, 1.772 - Math.abs(i) * .006, .104 - Math.abs(i) * .012, -.35, i * .22), B.head, C.hair, v); };
  fringe(102); fringe(103); fringe(106); add(S(.11, 0, 1.69, -.035, 1.06, 1.05, .95, 12, 9), B.head, C.hair, 101); add(L([[.128, 1.575], [.134, 1.66], [.122, 1.76]], .95, 14).translate(0, 0, -.03), B.head, C.hair, 102);
  add(X(.2, .42, .06, 0, 1.52, -.095, .06), B.head, C.hair, 103); add(S(.1, 0, 1.69, -.05, 1.1, 1.1, .9, 12, 8), B.head, C.hair, 103); add(S(.06, 0, 1.83, -.05, 1, .9, 1, 10, 8), B.head, C.hair, 104); add(S(.1, 0, 1.69, -.042, 1.05, 1.05, .9, 10, 8), B.head, C.hair, 104); add(new THREE.CylinderGeometry(.006, .006, .19, 5).rotateZ(PI / 2.4).translate(0, 1.835, -.05), B.head, C.trim, 104); add(S(.105, 0, 1.69, -.036, 1.05, 1.05, .92, 10, 8), B.head, C.hair, 105); add(S(.045, 0, 1.6, -.15, .9, 2.8, .8, 9, 8), B.head, C.hair, 105); add(S(.112, 0, 1.7, -.026, 1.04, 1.03, .96, 12, 9), B.head, C.hair, 106);
  // ── hats
  add(L([[.128, 1.755], [.124, 1.82], [.075, 1.9], [.001, 1.92]], 1, 14), B.head, C.accent, 201); add(T(.126, .022, 0, 1.765, 0), B.head, C.white, 201); add(S(.035, 0, 1.94, 0, 1, 1, 1, 8, 6), B.head, C.white, 201);
  add(L([[.122, 1.77], [.128, 1.83], [.142, 1.855], [.001, 1.87]], 1, 18), B.head, C.top, 202); add(T(.125, .012, 0, 1.79, 0), B.head, C.trim, 202); add(new THREE.CylinderGeometry(.13, .135, .012, 16, 1, false, -PI / 2, PI).translate(0, 1.768, .035), B.head, C.dark, 202); add(S(.018, 0, 1.815, .128, 1, 1, .5, 7, 5), B.head, C.trim, 202);
  add(T(.124, .017, 0, 1.765, 0), B.head, C.white, 203); add(S(.03, 0, 1.765, -.13, 1.3, .8, .8, 7, 5), B.head, C.white, 203); add(new THREE.ConeGeometry(.3, .16, 20, 1, true).translate(0, 1.86, 0), B.head, C.trim, 204); add(L([[.001, 1.9], [.09, 1.89], [.115, 1.79], [.23, 1.785], [.23, 1.795]], 1, 18), B.head, C.top, 205); add(T(.117, .014, 0, 1.805, 0), B.head, C.accent, 205);
  // ── things to carry (right hand unless on the back)
  add(X(.24, .32, .12, 0, 1.25, -.19), B.root, C.prop, 401); add(X(.25, .09, .14, 0, 1.38, -.19), B.root, C.accent, 401); add(new THREE.CylinderGeometry(.045, .045, .26, 10).rotateZ(PI / 2).translate(0, 1.46, -.19), B.root, C.white, 401);
  add(X(.34, .24, .26, 0, .98, .33), B.root, C.prop, 402); add(X(.345, .245, .04, 0, .98, .33), B.root, C.accent, 402); add(X(.04, .245, .265, 0, .98, .33), B.root, C.accent, 402);
  add(Y(.012, .012, 1.35, .13, .72, .3, 6), B.root, C.prop, 403); add(X(.3, .16, .07, .13, .08, .3), B.root, C.trim, 403);
  add(Y(.011, .011, 1.35, .24, 1.5, .1, 6), B.root, C.dark, 404); add(new THREE.ConeGeometry(.62, .24, 16, 1, true).translate(.2, 2.16, .08), B.root, C.accent, 404); add(new THREE.ConeGeometry(.61, .235, 16, 1, true).scale(-1, 1, 1).translate(.2, 2.15, .08), B.root, C.trim, 404);
  add(S(.08, .225, .66, .04, 1, 1.25, 1, 10, 8), B.foreR, C.trim, 405); add(Y(.03, .03, .02, .225, .765, .04), B.foreR, C.dark, 405); add(X(.2, .02, .15, .0, 1.12, .32, .6), B.root, C.accent, 406); add(X(.18, .022, .13, 0, 1.13, .32, .6), B.root, C.white, 406); add(X(.08, .24, .34, .235, .7, .02), B.foreR, C.prop, 407); add(X(.085, .03, .345, .235, .78, .02), B.foreR, C.trim, 407);
  return GEO[lod] = mergeGeometries(list);
}

const RIG = /* glsl */`
attribute vec3 tag;attribute vec4 iA,iB,iC,iD;uniform float uT;uniform sampler2D uPal;varying vec3 pCol;varying float pGlow;
mat2 rr(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
vec3 bendX(vec3 p,vec3 piv,float a,float dir){p-=piv*dir;p.yz=rr(a)*p.yz;return p+piv*dir;}
vec3 bendZ(vec3 p,vec3 piv,float a,float dir){p-=piv*dir;p.xy=rr(a)*p.xy;return p+piv*dir;}
vec3 rig(vec3 p,float d){float b=tag.x,ph=iB.y,w=iB.z,pose=iB.w,t=uT+iC.y*7.;float sg=(b==2.||b==3.||b==6.||b==7.)?-1.:1.;float sit=step(.5,pose)*step(pose,1.5);
 float hip=0.,kn=0.,ax=0.,az=.07*sg,el=-.12,lean=0.;float sn=sin(ph+(sg>0.?0.:3.14159));
 hip=-sn*.52*w;kn=(.12+.95*max(0.,cos(ph+(sg>0.?0.:3.14159)+.35)))*w;ax=sn*.48*w;el-=.45*w;lean=.05*w;
 if(sit>.5){hip=-1.45;kn=1.42;ax=-.42;el=-.55;}
 else if(pose>1.5&&pose<2.5&&sg>0.){ax=-.2;az=2.35;el=-.45+.4*sin(t*7.);}
 else if(pose<3.5&&pose>2.5){ax=-.35-.25*sin(t*2.1+sg);el=-1.15+.35*sin(t*3.+sg*1.7);}
 else if(pose>3.5&&pose<4.5){ax=-.65+.16*sin(t*5.+sg*1.5);el=-1.05+.3*sin(t*5.+sg*1.5+.8);lean=.12;}
 else if(pose>4.5&&pose<5.5){ax=-.15;az=sg*(2.55+.18*sin(t*8.));el=-.2;}
 else if(pose>5.5&&pose<6.5){az=.12*sg;}
 else if(pose>6.5&&pose<7.5){ax=-.62;el=-.95;az=-.1*sg;}
 else if(pose>7.5&&pose<8.5){ax=-.7;el=-1.05;az=-.22*sg;}
 else if(pose>8.5&&pose<9.5){lean=.62*smoothstep(-.3,.6,sin(t*1.6));ax=-.12;}
 else if(pose>9.5&&pose<10.5){ax=-.85;el=-1.35;az=-.38*sg;lean=.12;}
 else if(pose>10.5&&pose<11.5){ax=-.55+.25*sin(t*2.6);el=-.6;az=-.25*sg;lean=.14;}
 else if(pose>11.5&&sg>0.){ax=-1.45;el=-.05;}
 vec3 H=vec3(.095*sg,.93,0.),K=vec3(.095*sg,.5,0.),Sh=vec3(.225*sg,1.42,0.),E=vec3(.225*sg,1.16,0.);
 if(b==3.||b==5.)p=bendX(p,K,kn,d);if(b>1.5&&b<5.5)p=bendX(p,H,hip,d);
 if(b==7.||b==9.)p=bendX(p,E,el,d);if(b>5.5&&b<9.5){p=bendZ(p,Sh,az,d);p=bendX(p,Sh,ax,d);}
 if(b==1.){vec3 q=p-vec3(0.,1.58,0.)*d;q.xz=rr(-iC.x)*q.xz;p=q+vec3(0.,1.58,0.)*d;p=bendX(p,vec3(0.,1.58,0.),pose>7.5&&pose<8.5?.38:.05*sin(t*.9),d);}
 if(b==10.){float f=smoothstep(1.,.1,p.y*d+(1.-d));if(sit>.5)p=bendX(p,vec3(0.,.93,0.),-1.35*smoothstep(1.02,.8,position.y),d);else if(d>.5){p.z+=sn*.0+sin(ph)*.06*w*f*sign(p.x);p.xz*=1.+.12*w*f;}}
 if(b<1.5||b>5.5)p=bendX(p,vec3(0.,.93,0.),lean+.012*sin(t*1.7),d);
 return p;}
float shown(){float v=tag.z;if(v<50.)return 1.;float g=floor(v/100.),o=v-g*100.;float want=g<1.5?iD.x:g<2.5?iD.y:g<3.5?iD.z:iD.w;return abs(want-o)<.5?1.:0.;}
vec3 seat(vec3 p,float d){float s=iB.x*mix(1.,iC.z,d);float pose=iB.w;if(pose>.5&&pose<1.5)p.y-=.45*d;p.y+=abs(cos(iB.y))*.028*iB.z*d;if(pose>5.5&&pose<6.5){p=vec3(p.x,p.z,-p.y);p=vec3(p.x,p.y,p.z);}p*=mix(1.,s,d);p.xz=rr(-iA.w)*p.xz;return p+iA.xyz*d;}
`;

const mats = [];
export const clock = { value: 0 };
let palRows = 0;
function material(pal, lift) {
  const m = new THREE.MeshStandardMaterial({ roughness: .78, envMapIntensity: .6 });
  m.onBeforeCompile = s => {
    s.uniforms.uT = clock; s.uniforms.uPal = { value: pal };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + RIG).replace('#include <beginnormal_vertex>', 'vec3 objectNormal=seat(rig(normal,0.),0.);').replace('#include <begin_vertex>', `float sh=shown();vec3 transformed=sh>.5?seat(rig(position,1.),1.):vec3(iA.xyz);pCol=texelFetch(uPal,ivec2(int(tag.y+.5),int(iC.w+.5)),0).rgb;pGlow=(tag.z>404.5&&tag.z<405.5&&tag.y>7.5&&tag.y<8.5)?1.:0.;
      if(tag.x==1.&&tag.y>10.5&&fract(uT*.21+iC.y)<.025)transformed=iA.xyz;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 pCol;varying float pGlow;').replace('#include <color_fragment>', 'diffuseColor.rgb*=pCol;').replace('#include <emissivemap_fragment>', `totalEmissiveRadiance+=pCol*${lift.toFixed(3)}+pGlow*vec3(2.6,1.3,.5);`);
  };
  m.customProgramCacheKey = () => 'rig' + lift.toFixed(3); mats.push(m); return m;
}

const TOPS = [0x8c2a30, 0x1f5a4c, 0x23407a, 0x6a3f66, 0xa8742a, 0xc8bca4, 0x17505a, 0x7a3b22, 0x3c4658, 0xb8506a, 0x2a2c38, 0x5a7a4a];
const KIMONO = [0xa83246, 0x2a4a80, 0x3f7a62, 0xd88a9a, 0x5a3a78, 0xe0c890, 0x24304e, 0xc8602e], OBI = [0xe8c860, 0xf2e6d2, 0x7a1f2a, 0x1f3a5a, 0xd86a4a, 0x4a8a72];
const SKIN = [0xf4cfae, 0xecbd94, 0xd3a077, 0xa8734c, 0x7a4c30, 0xf8dcc4, 0xe6b48a], HAIR = [0x17110f, 0x241812, 0x120f14, 0x3a2418, 0x6a4424, 0xb09060, 0xa8a49c, 0x2c1a2e], EYES = [0x2a170c, 0x3a2412, 0x1c2a3a, 0x2c3a20];
const pick = (r, a) => a[r() * a.length | 0];
/** Clothes for a role; anything can be overridden with p.look. */
function dress(p, r) {
  const l = p.look || {}, trade = p.life.trade, staff = l.outfit === 'uniform';
  const outfit = l.outfit || (['soba', 'baker', 'carpenter', 'fisher'].includes(trade) ? 'happi' : ['priest', 'singer', 'tailor', 'florist'].includes(trade) ? 'kimono' : p.kid ? pick(r, ['casual', 'kimono', 'casual']) : pick(r, ['coat', 'kimono', 'casual', 'coat', 'kimono', 'casual']));
  const kim = outfit === 'kimono', old = p.life.age > 62;
  const hat = l.hat || (staff ? 'cap' : !p.out && !p.kid && r() < .7 ? 'none' : outfit === 'happi' ? 'band' : kim ? (r() < .1 ? 'straw' : 'none') : r() < .22 ? 'beanie' : r() < .12 ? 'wide' : 'none');
  const prop = l.prop || (trade === 'sweeper' ? 'broom' : trade === 'porter' ? 'parcel' : p.kid && r() < .5 ? 'pack' : p.out && r() < .16 ? 'umbrella' : p.out && r() < .1 ? 'lantern' : r() < .16 ? 'pack' : r() < .14 ? 'case' : 'none');
  const col = { skin: pick(r, SKIN), hair: old ? 0xc4c0b8 : pick(r, HAIR), top: l.top ?? (staff ? 0x1a2646 : kim ? pick(r, KIMONO) : outfit === 'happi' ? pick(r, [0x23407a, 0x8c2a30, 0x2a2c38]) : pick(r, TOPS)), bottom: l.bottom ?? (staff ? 0x141c34 : pick(r, [0x2a2830, 0x3a3444, 0x2c3a4e, 0x4a4036, 0x1e2026])), accent: l.accent ?? (staff ? 0x8c2a30 : kim ? pick(r, OBI) : pick(r, TOPS)), shoe: kim ? 0x5a3a24 : 0x221a18, white: 0xf2ece0, dark: 0x100d10, trim: hat === 'straw' ? 0xd8b878 : 0xd8a44a, lip: 0xc8786a, prop: pick(r, [0x8a5a34, 0x6a2f2a, 0x3a5a4a, 0x9a7a4a]), iris: pick(r, EYES) };
  return { col, d: [1 + (l.hair ?? (p.kid ? r() * 6 : r() * 6)) | 0, HAT[hat], OUTFIT[outfit], PROP[prop]] };
}

/** A crowd in one mesh. brain(p) hands an idle person their next task:
    { go:[x,z,y?] } walk there · { path:[[x,y,z],…] } follow a route · { stay:s, pose, face } · { hide:s, then } out of sight for a while. */
export class Crowd {
  constructor(parent, max, { seed = 1, lift = .13, unit = 1, out = false } = {}) { this.out = out;
    this.r = rng(seed); this.max = max; this.unit = unit; this.list = []; this.t = 0;
    this.pal = new THREE.DataTexture(new Float32Array(SLOTS * max * 4), SLOTS, max, THREE.RGBAFormat, THREE.FloatType);
    const mat = material(this.pal, lift); this.mesh = this.group = new THREE.Group(); parent.add(this.mesh); this.S = new Float32Array(max * 16);
    this.lods = [0, 1].map(l => { const g = new THREE.InstancedBufferGeometry(), src = figure(l); for (const k of ['position', 'normal', 'tag']) g.setAttribute(k, src.attributes[k]); g.instanceCount = 0; const A = 'iA iB iC iD'.split(' ').map(n => { const a = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); return a; }), m = new THREE.Mesh(g, mat); m.frustumCulled = false; this.mesh.add(m); return { g, A }; });
  }
  add(o = {}) {
    if (this.list.length >= this.max) return null; const r = this.r, i = this.list.length, kid = o.kid ?? r() < .24;
    const p = { i, x: 0, y: 0, z: 0, yaw: r() * 6.28, amp: 0, look: null, speed: kid ? 1.35 + r() * .5 : .95 + r() * .45, phase: r() * 6, task: null, wait: 0, vis: 1, pose: 'stand', head: 0, headTo: 0, seed: r(), out: this.out, ...o, kid };
    p.life ??= persona(r, { kid, trade: o.trade }); p.life.kid = kid; p.name = nameOf(p.life); p.role = p.life.job; p.s = o.s ?? (kid ? .6 + (p.life.age - 5) * .025 + r() * .04 : .95 + r() * .1);
    const { col, d } = dress(p, r); this.S.set(d, i * 16 + 12); const c = new THREE.Color(); for (const k in C) { c.set(col[k]); this.pal.image.data.set([c.r, c.g, c.b, 1], (i * SLOTS + C[k]) * 4); } this.pal.needsUpdate = true;
    this.list.push(p); this.write(p); return p;
  }
  write(p) { const S = this.S, o = p.i * 16; S[o] = p.x; S[o + 1] = p.y; S[o + 2] = p.z; S[o + 3] = p.yaw; S[o + 4] = p.s * this.unit; S[o + 5] = p.phase % 6.28318; S[o + 6] = p.amp; S[o + 7] = POSE[p.pose] ?? 0; S[o + 8] = p.head; S[o + 9] = p.seed; S[o + 10] = p.vis; S[o + 11] = p.i; }
  /** Pack only the people who can be seen into the two detail levels. */
  flush(eye, range = 1e9) { const n = [0, 0], fx = eye?.fx || 0, fz = eye?.fz || 0; for (const p of this.list) { if (p.vis < .5) continue; let l = 0; if (eye) { const dx = p.x - eye.x, dz = p.z - eye.z, d = Math.hypot(dx, dz); if (d > range) continue; if (d > 6 && (fx || fz) && (dx * fx + dz * fz) / d < .1) continue; l = d > 11 ? 1 : 0; } const L = this.lods[l], k = n[l]++; for (let j = 0; j < 4; j++) L.A[j].array.set(this.S.subarray(p.i * 16 + j * 4, p.i * 16 + j * 4 + 4), k * 4); } this.lods.forEach((L, l) => { L.g.instanceCount = n[l]; if (n[l]) for (const a of L.A) { a.clearUpdateRanges(); a.addUpdateRange(0, n[l] * 4); a.needsUpdate = true; } }); }
  nearest(x, y, z, reach = 2.2) { let best = null, bd = reach; for (const p of this.list) { if (p.vis < .9 || p.pose === 'sleep') continue; const d = Math.hypot(p.x - x, p.z - z); if (d < bd && Math.abs(p.y - y) < 2) { bd = d; best = p; } } return best; }
  face(p, x, z) { p.task = { stay: 3.5, pose: 'wave', face: Math.atan2(x - p.x, z - p.z) }; p.pose = p.seated ? p.pose : 'wave'; p.wait = 0; }
  update(dt, t, brain, eye, range = 120) {
    this.tick = (this.tick || 0) + 1;
    for (const p of this.list) {
      const far = eye ? Math.hypot(p.x - eye.x, p.z - eye.z) : 0; let d = dt;
      // people far away think and move every fourth frame, in longer steps
      if (far > 40) { if ((this.tick + p.i) % 4) continue; d = dt * 4; }
      const k = p.task; let speed = 0;
      if (!k) { p.task = brain(p) || { stay: 2 }; p.wait = 0; p.pose = p.task.pose || 'stand'; p.leg = 0; p.vis = p.task.hide === undefined ? 1 : 0; }
      else if (k.go || k.path) {
        const q = k.go ? [k.go[0], k.go[2] ?? p.y, k.go[1]] : k.path[p.leg], dx = q[0] - p.x, dz = q[2] - p.z, L = Math.hypot(dx, dz), v = p.speed * this.unit * (k.run ? 2.1 : 1) * (q[3] || 1), st = v * d;
        if (L <= st + .02) { p.x = q[0]; p.z = q[2]; p.y = q[1]; if (k.go || ++p.leg >= k.path.length) { p.task = null; k.done?.(p); } speed = q[3] === .5 ? 0 : v; }
        else { const f = st / L; p.x += dx * f; p.z += dz * f; p.y += (q[1] - p.y) * f; speed = q[4] ? 0 : v; const want = Math.atan2(dx, dz), e = Math.atan2(Math.sin(want - p.yaw), Math.cos(want - p.yaw)); p.yaw += e * Math.min(1, d * 7); }
      } else if (k.hide !== undefined) { p.wait += d; if (p.wait > k.hide * .5 && k.then) { k.then(p); k.then = null; } if (p.wait > k.hide) p.task = null; }
      else { p.wait += d; if (k.face !== undefined) { const e = Math.atan2(Math.sin(k.face - p.yaw), Math.cos(k.face - p.yaw)); p.yaw += e * Math.min(1, d * 4); } if (p.wait > k.stay) p.task = null; }
      p.amp = damp(p.amp, Math.min(1.15, speed / (1.35 * p.s * this.unit)), 9, d); p.phase += d * speed / Math.max(.3, p.s * this.unit) * 3.1;
      // heads turn towards you when you are close
      let h = Math.sin(t * .4 + p.i * 2.1) * .35; if (eye && far < 4.5 && p.pose !== 'sleep') { const e = Math.atan2(eye.x - p.x, eye.z - p.z) - p.yaw; h = Math.max(-1, Math.min(1, Math.atan2(Math.sin(e), Math.cos(e)))); if (Math.abs(Math.atan2(Math.sin(e), Math.cos(e))) > 1.7) h = 0; } p.head = damp(p.head, h, 5, d);
      this.write(p);
    }
    this.flush(eye, range);
  }
}

/* ── indoor life: passengers and townsfolk inside a Room ── */
export function populate(R, n, { seed = 7, kids = .25, zones, sleepers = 0, staff = [], likes = null } = {}) {
  if (!n && !sleepers && !staff.length) return; const r = rng(seed + R.idx * 31), crowd = new Crowd(R.group, n + sleepers + staff.length + 8, { seed: seed + R.idx, lift: .05 });
  const Z = zones || [{ x0: -Math.min(R.W / 2 - .7, 2.2), x1: Math.min(R.W / 2 - .7, 2.2), z0: -R.L / 2 + 3, z1: R.L / 2 - 3, y: 0 }];
  const blocked = (x, z, y) => R.col.some(c => c.y0 < y + 1.4 && c.y1 > y + .4 && x > c.x0 - .28 && x < c.x1 + .28 && z > c.z0 - .28 && z < c.z1 + .28);
  const clear = (ax, az, bx, bz, y) => { const L = Math.hypot(bx - ax, bz - az), m = Math.ceil(L / .35); for (let i = 1; i <= m; i++) if (blocked(ax + (bx - ax) * i / m, az + (bz - az) * i / m, y)) return false; return true; };
  const door = R.spawn || [0, 0, 1e9], spot = zn => { for (let i = 0; i < 40; i++) { const x = zn.x0 + r() * (zn.x1 - zn.x0), z = zn.z0 + r() * (zn.z1 - zn.z0); if (!blocked(x, z, zn.y) && Math.hypot(x - door[0], z - door[2]) > 3.5) return [x, z]; } return null; };
  const seats = (R.seats || []).filter(s => !s.lie).sort(() => r() - .5), beds = (R.seats || []).filter(s => s.lie).sort(() => r() - .5);
  for (const s of staff) { const p = crowd.add({ kid: false, trade: s.trade, look: s.look }); Object.assign(p, { x: s.x || 0, y: s.y || 0, z: s.z || 0, yaw: s.yaw || 0, staff: s, seated: s.pose === 'sit' }); if (s.job) p.life.job = p.role = s.job; p.life.doing = s.doing || 'at work'; }
  for (let i = 0; i < n; i++) {
    const zn = Z[i % Z.length], s = i % 2 === 0 ? seats.pop() : null;
    if (s) { const p = crowd.add({ kid: r() < kids }); p.x = s.x; p.y = s.y + (p.kid ? .2 : .02); p.z = s.z; p.yaw = s.ry; p.seated = true; p.life.doing = 'resting a while'; continue; }
    const q = spot(zn); if (!q) continue; const p = crowd.add({ kid: r() < kids }); p.x = q[0]; p.y = zn.y; p.z = q[1]; p.zone = zn;
  }
  for (let i = 0; i < sleepers; i++) { const b = beds.pop(); if (!b) break; const p = crowd.add({ kid: r() < .3, look: { hat: 'none', prop: 'none', outfit: 'kimono' } }); p.x = b.x + Math.sin(b.ry) * .55; p.z = b.z + Math.cos(b.ry) * .55; p.y = b.y + (b.bed ?? .64); p.yaw = b.ry; p.pose = 'sleep'; p.asleep = true; p.seated = true; }
  const near = p => { let b = null, bd = 3; for (const q of crowd.list) if (q !== p && !q.asleep) { const d = Math.hypot(q.x - p.x, q.z - p.z); if (d < bd) { bd = d; b = q; } } return b; };
  // somewhere to stand by a thing, and a way to it: straight if it is clear, else along the middle of the car
  const beside = (x, z, y) => { for (const d of [.75, 1.05, 1.4]) for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283 + p0, X = x + Math.sin(a) * d, Zz = z + Math.cos(a) * d; if (Math.abs(X) < R.W / 2 - .3 && Math.abs(Zz) < R.L / 2 - .8 && !blocked(X, Zz, y)) return [X, Zz]; } return null; }, p0 = r() * 6;
  const route = (p, x, z) => { const y = p.y; if (clear(p.x, p.z, x, z, y)) return { path: [[x, y, z]] }; if (clear(p.x, p.z, 0, p.z, y) && clear(0, p.z, 0, z, y) && clear(0, z, x, z, y)) return { path: [[0, y, p.z], [0, y, z], [x, y, z]] }; return null; };
  const things = (R.acts || []).filter(a => a.dot && a.label && a.p.y < 3 && !/sit|lie|seat|take a|dim|draw the|open the c|talk|step/i.test(a.label)).map(a => ({ a, at: beside(a.p.x, a.p.z, 0) })).filter(q => q.at);
  for (const p of crowd.list) if (p.staff?.by) { const t = things.find(q => p.staff.by.test(q.a.label + ' ' + q.a.sub)); if (t) { p.x = t.at[0]; p.z = t.at[1]; p.staff.x = p.x; p.staff.z = p.z; p.staff.yaw = Math.atan2(t.a.p.x - p.x, t.a.p.z - p.z); if (p.staff.turn) p.staff.yaw += PI; } }
  const say = q => q.a.label[0].toLowerCase() + q.a.label.slice(1), POSES = likes?.pose || ['work', 'read', 'point'];
  const brain = R.brain || (p => {
    if (p.asleep) return { stay: 1e9, pose: 'sleep' }; if (p.next) { const q = p.next; p.next = null; return q; }
    if (p.staff) { const s = p.staff; if (s.brain) return s.brain(p); if (s.beat && r() < .55) { const q = s.beat[r() * s.beat.length | 0]; p.life.doing = s.doing || 'on the rounds'; return route(p, q[0], q[1]) || { stay: 2, pose: s.pose || 'work' }; } return { stay: 3 + r() * 6, pose: s.pose || 'work', face: s.yaw }; }
    if (p.seated) return { stay: 4 + r() * 8, pose: 'sit' };
    const roll = r(); if (roll < .42 && things.length) { const q = things[r() * things.length | 0], w = !crowd.list.some(o => o !== p && Math.hypot(o.x - q.at[0], o.z - q.at[1]) < .7) && route(p, q.at[0], q.at[1]); if (w) { p.life.doing = `about to ${say(q)}`; p.next = { stay: 5 + r() * 8, pose: pick(r, POSES), face: Math.atan2(q.a.p.x - q.at[0], q.a.p.z - q.at[1]) }; return w; } }
    if (roll < .66) { const s = p.x < 0 ? -1 : 1; let x = 0; for (let k = R.W / 2 - .6; k > .8; k -= .3) if (!blocked(s * k, p.z, p.y)) { x = s * k; break; } if (x && clear(p.x, p.z, x, p.z, p.y)) { p.life.doing = likes?.look || 'watching the stars go by'; p.next = { stay: 5 + r() * 7, pose: r() < (likes?.point ?? .25) ? 'point' : 'stand', face: s * PI / 2 }; return { go: [x, p.z] }; } }
    const q = near(p); if (q && roll < .86) { p.life.doing = `talking with ${q.life.given}`; return { stay: 4 + r() * 6, pose: 'chat', face: Math.atan2(q.x - p.x, q.z - p.z) }; }
    for (let i = 0; i < 8; i++) { const t = spot(p.zone); if (t && clear(p.x, p.z, t[0], t[1], p.zone.y)) { p.life.doing = pick(r, likes?.walk || ['stretching the legs', 'looking for a seat', 'finding a friend']); return { go: t, run: p.kid && r() < .3 }; } } return { stay: 3, pose: 'stand' };
  });
  const hello = R.act('Talk', 0, -50, 0, () => { if (hello.who) { crowd.face(hello.who, R.ctx.player.p.x, R.ctx.player.p.z - R.zc); talk(R.ctx, hello.who); } }, { sub: '', r: 1.8, dot: false });
  R.tick((dt, t) => { const me = R.ctx.player.p, x = me.x, z = me.z - R.zc; crowd.update(dt, t, brain, { x, z }, 60); const w = crowd.nearest(x, me.y, z, 1.8); if (w) { hello.who = w; hello.p.set(w.x, w.y + 1.3 * w.s, w.z); hello.sub = `${w.name}, ${w.role}`; } else { hello.who = null; hello.p.y = -50; } });
  R.crowd = crowd; R.blocked = blocked; return crowd;
}
