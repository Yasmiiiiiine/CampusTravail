/* Campus Travail — shader WebGL animé (fond de héro, palette du site) */
(function () {
  'use strict';
  var canvas = document.querySelector('[data-shader]');
  if (!canvas) return;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var gl = canvas.getContext('webgl', { alpha: true, antialias: false, depth: false });
  if (!gl) { canvas.style.display = 'none'; return; }

  var VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  var FRAG = [
    'precision mediump float;',
    'uniform vec2 u_res;uniform float u_t;uniform vec2 u_m;',
    'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
    'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);',
    ' return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}',
    'float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p*=2.03;a*=.5;}return v;}',
    'void main(){',
    ' vec2 uv=gl_FragCoord.xy/u_res;',
    ' vec2 p=uv*vec2(u_res.x/u_res.y,1.);',
    ' float t=u_t*.05;',
    ' vec2 q=p+t;',
    ' q+=.32*vec2(fbm(q*1.35+t),fbm(q*1.35-t));',
    ' q=mix(q,q+(u_m-.5)*.55,.35);',
    ' vec3 col=vec3(.960,.973,.984);',
    ' vec3 blue=vec3(.106,.310,.541);',
    ' vec3 teal=vec3(.086,.659,.584);',
    ' vec3 gold=vec3(.851,.612,.153);',
    ' col=mix(col,blue,smoothstep(.42,.95,fbm(q*1.6))*.38);',
    ' col=mix(col,teal,smoothstep(.55,1.,fbm(q*1.15+3.7))*.30);',
    ' col=mix(col,gold,smoothstep(.72,.99,fbm(q*.85+7.1))*.16);',
    ' gl_FragColor=vec4(col,1.);',
    '}'
  ].join('\n');

  function sh(type, src) {
    var s = gl.createShader(type);
    gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { return null; }
    return s;
  }
  var vs = sh(gl.VERTEX_SHADER, VERT), fs = sh(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) { canvas.style.display = 'none'; return; }
  var prog = gl.createProgram();
  gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { canvas.style.display = 'none'; return; }
  gl.useProgram(prog);
  var buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  var loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  var uRes = gl.getUniformLocation(prog, 'u_res');
  var uT = gl.getUniformLocation(prog, 'u_t');
  var uM = gl.getUniformLocation(prog, 'u_m');

  var mx = .5, my = .5, tmx = .5, tmy = .5;
  var section = canvas.closest('.hero') || canvas.parentElement;
  if (section) {
    section.addEventListener('mousemove', function (e) {
      var r = section.getBoundingClientRect();
      tmx = (e.clientX - r.left) / r.width;
      tmy = 1 - (e.clientY - r.top) / r.height;
    }, { passive: true });
  }

  function resize() {
    var r = canvas.getBoundingClientRect();
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    var w = Math.max(1, Math.round(r.width * dpr));
    var hgt = Math.max(1, Math.round(r.height * dpr));
    if (canvas.width !== w || canvas.height !== hgt) {
      canvas.width = w; canvas.height = hgt;
      gl.viewport(0, 0, w, hgt);
    }
  }
  window.addEventListener('resize', resize, { passive: true });
  resize();

  var start = performance.now();
  function frame(now) {
    mx += (tmx - mx) * .04;
    my += (tmy - my) * .04;
    resize();
    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform1f(uT, reduced ? 40 : (now - start) / 1000);
    gl.uniform2f(uM, mx, my);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!reduced) requestAnimationFrame(frame);
  }
  if (reduced) { frame(start); } else { requestAnimationFrame(frame); }
})();
