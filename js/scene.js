/* SEYOFI concept for masaralebtecar.sa: a night-time engineering city drawn live in WebGL (one fragment shader, no libraries).
   Towers are boxes on a grid, edged in the client's yellow; the camera flies down an avenue as the page scrolls.
   Falls back to a CSS blueprint grid when WebGL is missing or the context is lost. With reduced motion it draws one still frame.
   Adaptive: the render scale drops by itself when frames are slow. */
(function () {
  'use strict';
  var canvas = document.getElementById('scene');
  if (!canvas) return;
  var stage = canvas.parentNode;
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var coarse = matchMedia('(pointer: coarse)').matches;

  var gl = null;
  try {
    gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' }) ||
         canvas.getContext('experimental-webgl');
  } catch (e) { gl = null; }
  if (!gl) { stage.classList.add('no-gl'); return; }

  var VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  var FRAG = [
    '#ifdef GL_FRAGMENT_PRECISION_HIGH',
    'precision highp float;',
    '#else',
    'precision mediump float;',
    '#endif',
    'uniform vec2 R;uniform float T;uniform float S;uniform vec2 M;uniform vec2 L;uniform float D;',
    'const float CELL=5.0;',
    'const vec3 Y=vec3(.949,.725,.047);',
    'vec3 gC;vec3 gB;float gH;',
    'float hash(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.23);return fract(p.x*p.y);}',
    'float sdBox(vec3 p,vec3 b){vec3 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.);}',
    /* towers: 2x2 neighbouring cells; a central avenue and a cross street every 6 cells stay empty */
    'float city(vec3 p){',
    '  vec2 q=p.xz/CELL;vec2 ip=floor(q+.5);vec2 fp=q-ip;',
    '  vec2 sg=vec2(fp.x<0.?-1.:1.,fp.y<0.?-1.:1.);',
    '  float d=1e4;',
    '  for(int j=0;j<2;j++){for(int i=0;i<2;i++){',
    '    vec2 id=ip+vec2(float(i),float(j))*sg;',
    '    float h1=hash(id),h2=hash(id+7.3),h3=hash(id+3.1);',
    '    float h=1.2+h1*h1*8.+step(.86,h3)*6.;',
    '    float w=.9+h2*1.1;',
    '    float lane=max(step(abs(id.x),.5),step(mod(id.y,6.),.5));',
    '    float dd=1e4;',
    '    vec3 c=vec3(id.x*CELL,h,id.y*CELL);',
    '    if(lane<.5)dd=sdBox(p-c,vec3(w,h,w));',
    '    if(dd<d){d=dd;gC=c;gB=vec3(w,h,w);gH=h1;}',
    '  }}',
    '  return d;',
    '}',
    'void main(){',
    '  vec2 fc=gl_FragCoord.xy;',
    '  vec2 uv=(fc-.5*R)/(R.x<R.y?R.x*1.15:R.y);',
    '  float tz=-(S*170.+T*2.2);',
    '  vec3 ro=vec3(sin(T*.12+S*4.)*.9+M.x*1.0,6.+3.5*sin(S*3.14159)+sin(S*7.+T*.2)*.7-M.y*.8,tz);',
    '  vec3 ta=ro+vec3(sin(S*6.+T*.07)*5.+M.x*5.,-1.9+M.y*1.5,-16.);',
    '  vec3 dd=ta-ro;float cy=cos(L.x),sy=sin(L.x);dd=vec3(cy*dd.x+sy*dd.z,dd.y+L.y*14.,-sy*dd.x+cy*dd.z);ta=ro+dd;',
    '  vec3 f=normalize(ta-ro);vec3 r=normalize(cross(f,vec3(0.,1.,0.)));vec3 u=cross(r,f);',
    '  vec3 rd=normalize(f+uv.x*r*1.05+uv.y*u*1.05);',
    '  float t=0.,glow=0.,hit=0.;',
    '  for(int i=0;i<78;i++){',
    '    vec3 p=ro+rd*t;',
    '    float dc=city(p);float d=min(dc,p.y);',
    '    glow+=exp(-dc*2.4)*.011;',
    '    if(d<.004*t+.002){hit=1.;break;}',
    '    if(t>115.)break;',
    '    t+=d*.9;',
    '  }',
    '  vec3 sky=mix(mix(vec3(.014,.016,.024),vec3(.2,.13,.02),pow(1.-clamp(rd.y,0.,1.),6.)),mix(vec3(.5,.58,.68),vec3(.97,.89,.68),pow(1.-clamp(rd.y,0.,1.),4.)),D);',
    '  vec3 col=sky;',
    '  if(hit>.5){',
    '    vec3 p=ro+rd*t;',
    '    float dc=city(p);',
    '    if(p.y<dc){',
    /* ground: plot lines, fine grid, an expanding radar ring */
    '      vec2 g=abs(fract(p.xz/CELL)-.5);',
    '      float line=1.-smoothstep(0.,.035,min(g.x,g.y));',
    '      vec2 g2=abs(fract(p.xz*.5)-.5);',
    '      float l2=1.-smoothstep(0.,.02,min(g2.x,g2.y));',
    '      float rr=length(p.xz-ro.xz);',
    '      float ring=pow(max(0.,sin(rr*.22-T*1.4)),16.)*exp(-rr*.03);',
    '      col=mix(vec3(.013,.014,.018),vec3(.34,.33,.31),D)+Y*(line*.55+l2*.07*exp(-t*.08)+ring*.55)*exp(-t*.012)*mix(1.,.8,D);',
    '    }else{',
    '      vec2 k=vec2(1.,-1.)*.5773;',
    '      vec3 n=normalize(k.xyy*city(p+k.xyy*.01)+k.yyx*city(p+k.yyx*.01)+k.yxy*city(p+k.yxy*.01)+k.xxx*city(p+k.xxx*.01));',
    '      city(p);',
    '      vec3 lp=p-gC;vec3 a=abs(abs(lp)-gB);',
    '      float ew=.07+t*.006;vec3 ed=smoothstep(ew,0.,a);',
    '      float edge=clamp(ed.x*ed.y+ed.y*ed.z+ed.x*ed.z,0.,1.);',
    '      float side=step(abs(n.y),.5);',
    '      float uu=abs(n.x)>.5?p.z:p.x;',
    '      float wfd=exp(-t*.1);vec2 wc=vec2(uu*1.7,p.y*1.3);',
    '      vec2 wf=fract(wc);vec2 wid=floor(wc);',
    '      float win=smoothstep(0.,.1,wf.x)*smoothstep(0.,.1,1.-wf.x)*smoothstep(0.,.1,wf.y)*smoothstep(0.,.1,1.-wf.y);',
    '      float rnd=hash(wid+gC.xz*.37+gC.y);',
    '      float lit=step(.82,rnd)*(.5+.5*sin(T*.7+rnd*40.))*wfd;win=mix(1.,win,wfd);',
    '      vec3 L=normalize(vec3(.55,.75,-.35));',
    '      float dif=max(dot(n,L),0.);',
    '      col=mix(vec3(.06,.065,.082),vec3(.5,.51,.54),D)*(.4+dif*mix(1.6,1.1,D))+mix(vec3(.014,.017,.026),vec3(.15,.16,.19),D)*(n.y*.5+.5);',
    '      col*=mix(1.,.55+.45*win,side);',
    '      col+=mix(Y,vec3(1.,.86,.55),rnd)*lit*side*win*.42*(1.-D);',
    '      col+=Y*pow(1.-max(dot(n,-rd),0.),3.)*.05;',
    '      float top=step(.5,n.y);',
    '      col+=Y*edge*(1.05+top*.6);',
    '      if(gC.y>9.)col+=Y*top*.32*(.5+.5*sin(T*2.+gH*30.))*(1.-D);',
    '    }',
    '    float fog=1.-exp(-t*.026);',
    '    col=mix(col,mix(vec3(.115,.077,.014),vec3(.88,.82,.66),D),fog);',
    '  }',
    '  col+=Y*glow*.5*(1.-.75*D);',
    '  vec2 vq=fc/R-.5;',
    '  col*=1.-mix(.85,.3,D)*dot(vq,vq);',
    '  col+=(hash(fc+fract(T))-.5)/200.;',
    '  gl_FragColor=vec4(col,1.);',
    '}'
  ].join('\n');

  function compile(type, src) {
    var s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      if (window.console) console.warn(gl.getShaderInfoLog(s));
      return null;
    }
    return s;
  }
  var vs = compile(gl.VERTEX_SHADER, VERT), fs = compile(gl.FRAGMENT_SHADER, FRAG);
  var prog = gl.createProgram();
  if (!vs || !fs) { stage.classList.add('no-gl'); return; }
  gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { stage.classList.add('no-gl'); return; }
  gl.useProgram(prog);
  var buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  var loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  var uR = gl.getUniformLocation(prog, 'R'), uT = gl.getUniformLocation(prog, 'T'),
      uS = gl.getUniformLocation(prog, 'S'), uM = gl.getUniformLocation(prog, 'M'), uL = gl.getUniformLocation(prog, 'L'), uD = gl.getUniformLocation(prog, 'D');

  var scale = reduced ? 0.8 : (coarse ? 0.55 : 0.7);
  var minScale = 0.3;
  var tgtS = 0, curS = 0, mx = 0, my = 0, tmx = 0, tmy = 0;
  var dayNow = 0, dayTgt = 0;
  var ly = 0, lp = 0, tly = 0, tlp = 0; /* look direction (yaw, pitch): 360-degree explore mode and stage focus */
  var t0 = performance.now(), last = t0, ema = 16, slow = 0, raf = 0;

  function resize() {
    var k = scale * Math.min(window.devicePixelRatio || 1, coarse ? 1.5 : 1.25);
    var w = Math.max(2, Math.round(innerWidth * k)), h = Math.max(2, Math.round(innerHeight * k));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, w, h);
  }
  function progress() {
    var max = document.documentElement.scrollHeight - innerHeight;
    return max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
  }
  function draw(T, S) {
    gl.uniform2f(uR, canvas.width, canvas.height);
    gl.uniform1f(uT, T);
    gl.uniform1f(uS, S);
    gl.uniform2f(uM, mx, my);
    gl.uniform2f(uL, ly, lp);
    gl.uniform1f(uD, dayNow);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function frame(now) {
    var dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    ema += ((dt * 1000) - ema) * 0.08;
    if (ema > 30 && scale > minScale) { if (++slow > 40) { scale = Math.max(minScale, scale * 0.86); slow = 0; ema = 16; resize(); } } else slow = 0;
    tgtS = progress();
    curS += (tgtS - curS) * (1 - Math.exp(-dt * 3.2));
    mx += (tmx - mx) * (1 - Math.exp(-dt * 3));
    my += (tmy - my) * (1 - Math.exp(-dt * 3));
    ly += (tly - ly) * (1 - Math.exp(-dt * 4.5));
    lp += (tlp - lp) * (1 - Math.exp(-dt * 4.5));
    dayNow += (dayTgt - dayNow) * (1 - Math.exp(-dt * 2.2));
    draw((now - t0) / 1000 + 4, curS);
    raf = requestAnimationFrame(frame);
  }

  addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch') return;
    tmx = (e.clientX / innerWidth) * 2 - 1;
    tmy = (e.clientY / innerHeight) * 2 - 1;
  }, { passive: true });

  addEventListener('resize', function () { resize(); if (reduced) draw(3, 0.12); });
  canvas.addEventListener('webglcontextlost', function (e) {
    e.preventDefault(); cancelAnimationFrame(raf); stage.classList.add('no-gl');
  });

  /* small API for app.js: turn the camera (yaw, pitch) smoothly, or step it */
  window.MasarScene = {
    look: function (y, p) { tly = y; tlp = Math.max(-0.6, Math.min(0.6, p || 0)); if (reduced) { ly = tly; lp = tlp; draw(3, 0.12); } },
    nudge: function (dy, dp) { tly += dy; tlp = Math.max(-0.6, Math.min(0.6, tlp + dp)); if (reduced) { ly = tly; lp = tlp; draw(3, 0.12); } },
    day: function (on) { dayTgt = on ? 1 : 0; if (reduced) { dayNow = dayTgt; draw(3, 0.12); } },
    pose: function () { return { yaw: tly, pitch: tlp, day: dayTgt }; }
  };
  window.__sceneDraw = function (T, S) { resize(); draw(T, S); }; /* hook for screenshots */
  resize();
  if (reduced) { draw(3, 0.12); }
  else { raf = requestAnimationFrame(frame); }
})();
