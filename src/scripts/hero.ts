/**
 * The opening photograph: scroll and pointer parallax between its layers, and
 * a thin mist drifting between the far ridges and the near peak.
 *
 * Everything here is an addition. Without it the hero is three images and a
 * heading, composed in CSS.
 */
import { onFrame, reducedMotion } from './frame';

export function scene(el: HTMLElement) {
  if (reducedMotion()) return;
  const hero = el.parentElement!;
  const canvas = el.querySelector<HTMLCanvasElement>('[data-mist]')!;
  let drawMist: ReturnType<typeof mist>;

  // Setting up the mist is real work for a small phone, so it waits for the
  // name to finish rising.
  const rise = el.querySelector('.rise')!.getAnimations();
  Promise.all(rise.map((a) => a.finished)).then(() => (drawMist = mist(canvas)));

  let targetX = 0;
  let x = 0;
  let lastP = -1;
  let lastX = 0;

  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    hero.addEventListener('pointermove', (e) => {
      targetX = (e.clientX / innerWidth) * 2 - 1;
    });
    hero.addEventListener('pointerleave', () => (targetX = 0));
  }

  onFrame(hero, (t) => {
    const p = Math.min(1, Math.max(0, scrollY / hero.offsetHeight));
    x += (targetX - x) * 0.05;
    if (Math.abs(p - lastP) > 0.0005) {
      el.style.setProperty('--p', p.toFixed(4));
      lastP = p;
    }
    if (Math.abs(x - lastX) > 0.002) {
      el.style.setProperty('--mx', x.toFixed(3));
      lastX = x;
    }
    drawMist?.(t, p);
  });
}

const VERT = `attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}`;

// Two octaves of drift warped by a third. It is deliberately faint: the
// photograph should look alive, not foggy. It has to be highp: on a phone
// mediump is 16 bits, too few for the hash, and the mist comes out empty.
const FRAG = `precision highp float;varying vec2 v;uniform float t,r,p;
float h(vec2 q){q=fract(q*vec2(123.34,345.45));q+=dot(q,q+34.345);return fract(q.x*q.y);}
float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);
return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float f(vec2 q){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(q);q=q*2.03+vec2(17.1,9.2);a*=.5;}return s;}
void main(){
vec2 q=vec2(v.x*r,v.y)*vec2(2.1,4.6);
vec2 w=vec2(f(q+vec2(t*.020,0.)),f(q+vec2(5.2-t*.012,1.3)));
float d=f(q+w*1.5+vec2(-t*.045,t*.004));
d=smoothstep(.42,.86,d);
float band=smoothstep(.0,.34,v.y)*(1.-smoothstep(.5,.97,v.y));
float side=mix(.55,1.,smoothstep(.15,.6,v.x));
float a=d*band*side*(.62+p*.3);
gl_FragColor=vec4(vec3(.945,.94,.925)*a,a);}`;

function mist(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl', {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    depth: false,
    powerPreference: 'low-power',
  });
  if (!gl) return;

  const shader = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, shader(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(prog, 'a');
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
  const u = (name: string) => gl.getUniformLocation(prog, name);
  const [ut, ur, up] = [u('t'), u('r'), u('p')];

  // Mist has no detail worth a full-resolution buffer.
  const resize = () => {
    const w = Math.min(720, Math.round(canvas.clientWidth / 2));
    const h = Math.max(1, Math.round((w * canvas.clientHeight) / canvas.clientWidth));
    canvas.width = w;
    canvas.height = h;
    gl.viewport(0, 0, w, h);
    gl.uniform1f(ur, w / h);
  };
  resize();
  new ResizeObserver(resize).observe(canvas);
  canvas.toggleAttribute('data-on', true);

  let last = 0;
  return (t: number, p: number) => {
    if (t - last < 0.03) return; // ~30fps is plenty for something this slow
    last = t;
    gl.uniform1f(ut, t + 40);
    gl.uniform1f(up, p);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}
