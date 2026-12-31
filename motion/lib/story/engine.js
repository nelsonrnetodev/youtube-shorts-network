/* Story engine (P-48). One film = one small 3D world that is never cut. A camera travels through it, people act in it, and the
 * words on screen say what is happening in the picture at that moment. The picture is a pure function of time: S.render(t) poses
 * every object from t alone, so any frame can be drawn in any order.
 *
 * A film file (motion/lib/story/films/<slug>.js) calls STORY((S, q) => { build the world; return { camera, update, labels } }).
 *   q("word", n)   the time the narration says that word (n-th time, 1 by default); q.s(k) / q.e(k): start and end of scene k (0-based)
 * Units are metres, y is up, people are 1.7 tall and look along +z.
 */
(() => {
  "use strict";
  const T = window.THREE, F = window.F, E = F.ease, W = 1080, H = 1920, TAU = Math.PI * 2, D = (F.data = window.FILM_DATA);
  const S = (window.S = { T, F, E, TAU, W, H }), RES = 0.8;
  const V = (x, y, z) => (Array.isArray(x) ? new T.Vector3(...x) : new T.Vector3(x, y, z)); S.v = V;

  // ------------------------------------------------------------------ time
  const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9']/g, "");
  const q = (word, n = 1, side = "start") => {
    const want = String(word).split(" ").map(norm), ws = D.words; let seen = 0;
    for (let k = 0; k < ws.length; k++) if (want.every((x, j) => ws[k + j] && norm(ws[k + j].text) === x) && ++seen === n) return side === "end" ? ws[k + want.length - 1].end : ws[k].start;
    F.fail("cue", new Error(`the narration never says "${word}"${n > 1 ? " " + n + " times" : ""}`)); return 0;
  };
  q.end = (word, n = 1) => q(word, n, "end");
  q.s = (k) => (D.shots[k] || D.shots[D.shots.length - 1]).t0; q.e = (k) => (D.shots[k] || D.shots[D.shots.length - 1]).t1; q.total = D.total;
  S.q = q; S.seg = F.seg; S.lerp = F.lerp; S.clamp = F.clamp; S.noise = F.noise;
  S.tw = (t, a, d, e = E.io3) => e(F.seg(t, a, a + d));
  /** 0 to 1 at a (over fi seconds), back to 0 at b (over fo) */
  S.on = (t, a, b, fi = 0.4, fo = 0.4) => Math.min(E.io2(F.seg(t, a, a + fi)), 1 - E.io2(F.seg(t, b - fo, b)));
  /** keyframes [[t, value or array, ease?], ...]: each move ends on its key */
  S.keys = (t, ks) => {
    if (t <= ks[0][0]) return ks[0][1];
    for (let k = 1; k < ks.length; k++) if (t < ks[k][0]) {
      const p = (ks[k][2] || E.io2)(F.seg(t, ks[k - 1][0], ks[k][0])), a = ks[k - 1][1], b = ks[k][1];
      return Array.isArray(a) ? a.map((v, i) => F.lerp(v, b[i], p)) : F.lerp(a, b, p);
    }
    return ks[ks.length - 1][1];
  };

  // ------------------------------------------------------------------ materials: matte toy plastic with a soft light on the edges
  {   // four taps, blended: a shadow with a soft edge for the price of a hard one
    const line = "shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );", src = T.ShaderChunk.shadowmap_pars_fragment;
    if (!src.includes(line)) console.warn("story: shadow line not found, shadows stay hard");
    T.ShaderChunk.shadowmap_pars_fragment = src.replace(line, `{ vec2 px = vec2(1.0) / shadowMapSize, f = fract(shadowCoord.xy * shadowMapSize + 0.5), b = shadowCoord.xy - (f - 0.5) * px; float z = shadowCoord.z;
      shadow = mix(mix(texture2DCompare(shadowMap, b + px * vec2(-0.5, -0.5), z), texture2DCompare(shadowMap, b + px * vec2(0.5, -0.5), z), f.x),
                   mix(texture2DCompare(shadowMap, b + px * vec2(-0.5, 0.5), z), texture2DCompare(shadowMap, b + px * vec2(0.5, 0.5), z), f.x), f.y); }`);
  }
  const mats = {}, C = (c) => new T.Color(c); S.color = C;
  S.rim = { value: 0.22 };
  S.mat = (col, o = {}) => {
    const key = col + JSON.stringify(o); if (mats[key] && !o.own) return mats[key];
    const m = o.basic ? new T.MeshBasicMaterial({ color: col, fog: o.fog !== false }) : new T.MeshLambertMaterial({ color: col });
    if (o.glow) { m.emissive = C(o.glowColor || col); m.emissiveIntensity = o.glow; }
    if (o.opacity != null) { m.transparent = true; m.opacity = o.opacity; m.depthWrite = o.depthWrite !== undefined ? o.depthWrite : o.opacity > 0.95; }
    if (o.map) m.map = o.map; if (o.side) m.side = T.DoubleSide; if (o.flat) m.flatShading = true; if (o.vertex) m.vertexColors = true;
    if (!o.basic && !o.noRim && !o.flat) m.onBeforeCompile = (sh) => {
      sh.uniforms.uRim = S.rim;
      sh.fragmentShader = "uniform float uRim;\n" + sh.fragmentShader.replace("#include <opaque_fragment>",
        "float rimF = pow(1.0 - clamp(dot(normalize(vNormal), normalize(vViewPosition)), 0.0, 1.0), 3.0); outgoingLight += outgoingLight * rimF * uRim * 2.0 + vec3(rimF * uRim * 0.18);\n#include <opaque_fragment>");
      if (!/varying vec3 vNormal/.test(sh.fragmentShader) && !/normal_pars_fragment/.test(sh.fragmentShader)) sh.fragmentShader = "varying vec3 vNormal;\n" + sh.fragmentShader;
    };
    if (!o.own) mats[key] = m; return m;
  };
  const M = (c, o) => (c && c.isMaterial ? c : S.mat(c, o));

  // ------------------------------------------------------------------ shapes. Each returns a mesh; S.at(mesh, [x,y,z], [rx,ry,rz], scale) places it
  const mesh = (geo, c, o = {}) => { const m = new T.Mesh(geo, M(c, o.mat)); m.castShadow = o.cast !== false; m.receiveShadow = o.receive !== false; return m; };
  S.mesh = mesh;
  S.at = (o, p, r, s) => { if (p) o.position.set(p[0], p[1], p[2]); if (r) o.rotation.set(r[0] || 0, r[1] || 0, r[2] || 0); if (s != null) Array.isArray(s) ? o.scale.set(...s) : o.scale.setScalar(s); return o; };
  S.group = (...c) => { const g = new T.Group(); c.flat().forEach((x) => x && g.add(x)); return g; };
  S.box = (w, h, d, c, o = {}) => { const r = Math.min(o.r == null ? 0.03 : o.r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4); return mesh(r > 0.002 ? new T.RoundedBoxGeometry(w, h, d, 3, r) : new T.BoxGeometry(w, h, d), c, o); };
  S.ball = (r, c, o = {}) => { const m = mesh(new T.SphereGeometry(r, o.seg || 28, o.rows || 20), c, o); if (o.s) m.scale.set(...o.s); return m; };
  S.cyl = (rt, rb, h, c, o = {}) => mesh(new T.CylinderGeometry(rt, rb, h, o.seg || 28, 1, !!o.open), c, o);
  S.cone = (r, h, c, o = {}) => mesh(new T.ConeGeometry(r, h, o.seg || 24), c, o);
  S.cap = (r, len, c, o = {}) => mesh(new T.CapsuleGeometry(r, len, 8, o.seg || 16), c, o);
  S.ring = (R, r, c, o = {}) => mesh(new T.TorusGeometry(R, r, o.seg2 || 12, o.seg || 40, o.arc || TAU), c, o);
  S.lathe = (pts, c, o = {}) => mesh(new T.LatheGeometry(o.smooth ? new T.SplineCurve(pts.map(([x, y]) => new T.Vector2(x, y))).getPoints(pts.length * 5).map((v) => new T.Vector2(Math.max(0.0005, v.x), v.y)) : pts.map(([x, y]) => new T.Vector2(x, y)), o.seg || 32), c, { ...o, mat: { side: 1, ...(o.mat || {}) } });
  S.tube = (pts, r, c, o = {}) => mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => V(p)), !!o.closed), o.n || Math.max(12, pts.length * 8), r, o.seg || 10, !!o.closed), c, o);
  S.extrude = (pts, d, c, o = {}) => { const sh = pts.isShape ? pts : new T.Shape(pts.map(([x, y]) => new T.Vector2(x, y))); (o.holes || []).forEach((h) => sh.holes.push(new T.Path(h.map(([x, y]) => new T.Vector2(x, y)))));
    return mesh(new T.ExtrudeGeometry(sh, { depth: d, bevelEnabled: o.bevel !== 0, bevelSize: o.bevel || 0.02, bevelThickness: o.bevel || 0.02, bevelSegments: 2, curveSegments: 12 }), c, o); };
  S.plane = (w, h, c, o = {}) => mesh(new T.PlaneGeometry(w, h, o.n || 1, o.n || 1), c, { cast: false, ...o });
  S.disc = (r, c, o = {}) => mesh(new T.CircleGeometry(r, o.seg || 64), c, { cast: false, ...o });
  S.floor = (o) => { o.rotation.x = -Math.PI / 2; return o; };
  /** many copies of one thing in one draw: fn(i) returns [pos, rot, scale, color] */
  S.many = (n, geo, c, fn, o = {}) => { const m = new T.InstancedMesh(geo.isMesh ? geo.geometry : geo, geo.isMesh ? geo.material : M(c, o.mat), n), O = new T.Object3D(); m.castShadow = o.cast !== false; m.receiveShadow = o.receive !== false; m.frustumCulled = false;
    m.pose = (f) => { for (let i = 0; i < n; i++) { const [p, r, s, col] = f(i); O.position.set(...p); O.rotation.set(...(r || [0, 0, 0])); Array.isArray(s) ? O.scale.set(...s) : O.scale.setScalar(s == null ? 1 : s); O.updateMatrix(); m.setMatrixAt(i, O.matrix); if (col) m.setColorAt(i, C(col)); } m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; return m; };
    return m.pose(fn); };

  // ------------------------------------------------------------------ pictures and writing that belong to the world: screens, signs, pages, maps
  S.canvasTex = (w, h, draw) => { const c = F.canvas(w, h), g = c.getContext("2d"); draw(g, w, h); const x = new T.CanvasTexture(c); x.colorSpace = T.SRGBColorSpace; x.anisotropy = 4; x.g = g; return x; };
  /** a board w × h metres; draw(g, W, H) paints it (px per metre: o.ppm). board.redraw(key, draw) repaints it when key changes */
  S.board = (w, h, draw, o = {}) => {
    const ppm = o.ppm || 400, tex = S.canvasTex(Math.round(w * ppm), Math.round(h * ppm), draw), m = S.plane(w, h, S.mat("#ffffff", { own: 1, map: tex, basic: o.lit === false || o.basic, side: o.side, noRim: 1, ...(o.clear ? { opacity: 1, depthWrite: false } : {}) }), { receive: o.receive !== false });
    let last = null; m.redraw = (key, fn) => { if (key === last) return; last = key; const c = tex.image; tex.g.setTransform(1, 0, 0, 1, 0, 0); tex.g.clearRect(0, 0, c.width, c.height); fn(tex.g, c.width, c.height); tex.needsUpdate = true; }; m.tex = tex; return m;
  };
  /** words painted on something: S.sign("text", { w, h, bg, color, size (share of h), font }) */
  S.sign = (text, o = {}) => S.board(o.w || 1, o.h || 0.4, (g, w, h) => { if (o.bg) { g.fillStyle = o.bg; g.fillRect(0, 0, w, h); } const rows = String(text).split("\n"), f = { family: o.font || S.font.d, weight: o.weight || S.font.dw, ls: o.ls || 0 }; let z = h * (o.size || 0.6) / rows.length; while (rows.some((r) => F.measure(g, r, { ...f, size: z }) > w * 0.9) && z > 8) z -= 2;
    rows.forEach((r, k) => F.text(g, r, w / 2, h / 2 + (k - (rows.length - 1) / 2) * z * 1.12 + z * 0.35, { ...f, size: z, color: o.color || "#222", align: "center", free: true })); }, { ...o, clear: !o.bg });
  const blob = () => (blob.t = blob.t || S.canvasTex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 4, 64, 64, 62); r.addColorStop(0, "rgba(0,0,0,0.55)"); r.addColorStop(0.5, "rgba(0,0,0,0.25)"); r.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = r; g.fillRect(0, 0, 128, 128); }));
  /** the soft dark where a thing meets the ground */
  S.contact = (w, d = w, a = 1) => { const m = S.floor(S.plane(w, d, new T.MeshBasicMaterial({ map: blob(), transparent: true, opacity: a, depthWrite: false }), { receive: false })); m.position.y = 0.012; m.renderOrder = 1; return m; };
  /** a soft round light: lamp halo, sun glare, screen glow */
  S.halo = (r, col, a = 1) => { const tex = (S._h = S._h || S.canvasTex(256, 256, (g) => { const x = g.createRadialGradient(128, 128, 0, 128, 128, 128); x.addColorStop(0, "rgba(255,255,255,1)"); x.addColorStop(0.25, "rgba(255,255,255,0.45)"); x.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = x; g.fillRect(0, 0, 256, 256); }));
    const s = new T.Sprite(new T.SpriteMaterial({ map: tex, color: col, transparent: true, opacity: a, blending: T.AdditiveBlending, depthWrite: false, fog: false })); s.scale.setScalar(r * 2); return s; };

  // ------------------------------------------------------------------ the stage
  const scene = new T.Scene(), root = new T.Group(); scene.add(root); S.scene = scene; S.root = root;
  S.add = (...o) => { o.flat().forEach((x) => root.add(x)); return o[0]; };
  const cam = new T.PerspectiveCamera(36, W / H, 0.05, 4000); S.cam = cam;
  const sun = new T.DirectionalLight("#fff4e0", 2.6), hemi = new T.HemisphereLight("#dcecff", "#8a7a6a", 1.5); scene.add(sun, sun.target, hemi);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
  /** light({ dir, color, power, sky, ground, fill, area, at }): the key light and the air around it. area = half size of the shadowed zone */
  S.light = (o) => {
    if (o.color) sun.color.set(o.color); if (o.power != null) sun.intensity = o.power; if (o.sky) hemi.color.set(o.sky); if (o.ground) hemi.groundColor.set(o.ground); if (o.fill != null) hemi.intensity = o.fill;
    if (o.at) sun.target.position.set(...o.at); if (o.dir) sun.position.copy(sun.target.position).add(V(o.dir).normalize().multiplyScalar(o.far || 60)); if (o.shadow != null) sun.castShadow = !!o.shadow;
    if (o.area) { const c = sun.shadow.camera; if (c.right !== o.area) { c.left = c.bottom = -o.area; c.right = c.top = o.area; c.near = 1; c.far = (o.far || 60) * 2; c.updateProjectionMatrix(); } }
  };
  const lamp = (col, power, dist) => { const l = new T.PointLight(col, power, dist, 1.6); return l; }; S.lamp = lamp;
  const skyMat = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: C("#8ec9f5") }, b: { value: C("#fdf0d8") }, k: { value: 0.75 } },
    vertexShader: "varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
    fragmentShader: "varying vec3 d; uniform vec3 a,b; uniform float k; void main(){ float h = clamp(normalize(d).y,0.0,1.0); gl_FragColor = vec4(mix(b,a,pow(h,k)),1.0);\n#include <colorspace_fragment>\n }" });
  const sky = new T.Mesh(new T.SphereGeometry(1800, 32, 24), skyMat); sky.renderOrder = 10;   /* last of the solid things: only the sky that is seen gets painted */ sky.frustumCulled = false; scene.add(sky); S.skyMesh = sky;
  S.sky = (top, low, k) => { skyMat.uniforms.a.value.set(top); skyMat.uniforms.b.value.set(low); if (k) skyMat.uniforms.k.value = k; };
  S.mix = (a, b, p) => F.mix(a, b, F.clamp(p));
  S.fog = (col, near, far) => { if (!scene.fog) scene.fog = new T.Fog(col, near, far); scene.fog.color.set(col); scene.fog.near = near; scene.fog.far = far; };

  // ------------------------------------------------------------------ camera: one take. Each key says where to look, from where, how near
  /** keys: { t, at: [x,y,z] or () => Vector3, az, el, d, f, e }: az turns around the target (0 = in front, +z), el rises, d metres away.
   *  The camera arrives at a key at its time and never jumps; distances travel in log space, so a pull-back from a face to a planet stays even. */
  S.camera = (keys, t) => {
    const g = (k) => (typeof k.at === "function" ? k.at(t) : V(k.at)); let a = keys[0], b = keys[0], p = 0;
    for (let k = 1; k < keys.length; k++) { if (t >= keys[k - 1].t) { a = keys[k - 1]; b = keys[k]; } } if (t >= keys[keys.length - 1].t) a = b = keys[keys.length - 1]; else p = (b.e || E.io2)(F.seg(t, a.t, b.t));
    const L = (k, d) => F.lerp(a[k] == null ? d : a[k], b[k] == null ? d : b[k], p), at = g(a).lerp(g(b), p), dist = Math.exp(F.lerp(Math.log(a.d || 6), Math.log(b.d || 6), p)), az = L("az", 0), el = L("el", 0.15), live = 0.008;
    const A = az + F.fbm(t * 0.22, 1.5, 4, 2) * live * 2, B = el + F.fbm(t * 0.22, 7.5, 9, 2) * live * 1.4;
    cam.fov = L("f", 36); cam.position.set(at.x + Math.sin(A) * Math.cos(B) * dist, at.y + Math.sin(B) * dist, at.z + Math.cos(A) * Math.cos(B) * dist);
    cam.up.set(Math.sin(L("roll", 0)), Math.cos(L("roll", 0)), 0); cam.near = Math.max(0.02, dist * 0.02); cam.lookAt(at); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  };
  const tmp = new T.Vector3();
  /** where a point of the world is on the screen: [x, y, in front?] */
  S.screen = (p) => { if (p.isObject3D) p.getWorldPosition(tmp); else tmp.copy(Array.isArray(p) ? V(p) : p); tmp.project(cam); return [(tmp.x + 1) / 2 * W, (1 - tmp.y) / 2 * H, tmp.z < 1]; };
  S.world = (o, x = 0, y = 0, z = 0) => o.localToWorld(new T.Vector3(x, y, z));

  // ------------------------------------------------------------------ words on the picture
  S.font = { d: "Space Grotesk", dw: 700, t: "Inter", tw: 700, ...(D.font || {}) }; S.ink = "#FFFFFF"; S.hi = "#FFD166"; S.dark = "#101322";
  /** a tag that hangs from a thing: { text, to: object | [x,y,z] | () => pos, from, until, dx, dy, size, color } */
  const tag = (g, L, t) => {
    const a = S.on(t, L.from, L.until, 0.35, 0.3); if (a <= 0) return; const [x, y, ok] = S.screen(typeof L.to === "function" ? L.to(t) : L.to); if (!ok) return;
    const o = { family: S.font.d, size: L.size || 50, weight: S.font.dw }, rows = String(L.text).split("\n"), w = Math.max(...rows.map((r) => F.measure(g, r, o))) + 52, h = rows.length * o.size * 1.12 + 30, dx = L.dx || 0, dy = L.dy == null ? -170 : L.dy;
    const bx = F.clamp(x + dx, 50 + w / 2, W - 130 - w / 2), by = F.clamp(y + dy, 250 + h / 2, 1330 - h / 2), p = E.back(F.seg(t, L.from, L.from + 0.45));
    g.save(); g.globalAlpha = a; if (L.line !== false && Math.hypot(bx - x, by - y) > h / 2 + 18) { g.strokeStyle = L.bg || "#FFFFFF"; g.lineWidth = 5; g.lineCap = "round"; g.beginPath(); g.moveTo(bx, by); g.lineTo(F.lerp(bx, x, p), F.lerp(by, y, p)); g.stroke(); F.circle(g, x, y, 10 * a, L.bg || "#FFFFFF"); }
    g.translate(bx, by); g.scale(0.8 + 0.2 * p, 0.8 + 0.2 * p); g.shadowColor = "rgba(0,0,0,0.28)"; g.shadowBlur = 22; g.shadowOffsetY = 7; g.fillStyle = L.bg || "#FFFFFF"; F.rrect(g, -w / 2, -h / 2, w, h, Math.min(26, h / 2)); g.fill(); g.shadowColor = "transparent";
    rows.forEach((r, k) => F.text(g, r, 0, (k - (rows.length - 1) / 2) * o.size * 1.12 + o.size * 0.35, { ...o, color: L.color || S.dark, align: "center" })); g.restore();
  };
  /** the title, over the first seconds of the story, while the picture already moves; whole on the very first frame, which is what the feed shows */
  const title = (g, text, until, t) => {
    const a = 1 - E.io2(F.seg(t, until - 0.35, until)); if (a <= 0 || !text) return; const o = { family: S.font.d, weight: S.font.dw, size: 104 }, rows = String(text).split("\n"); while (rows.some((r) => F.measure(g, r, o) > W - 210) && o.size > 50) o.size -= 2;
    g.save(); g.globalAlpha = a; rows.forEach((r, k) => { const j = Math.sin(F.seg(t, 0.1 + k * 0.16, 0.5 + k * 0.16) * Math.PI) * 9; F.text(g, r, 80, 330 + k * o.size * 1.08 - j, { ...o, color: k % 2 ? S.hi : S.ink, shadow: "rgba(0,0,0,0.55)", blur: 26, stroke: "rgba(10,12,24,0.6)", lw: 11 }); }); g.restore();
  };
  const subscribe = (g, t) => {
    const s = D.shots[D.shots.length - 1]; if (s.kind !== "follow" || t < s.t0) return; const p = E.back(F.seg(t, s.t0 + 0.1, s.t0 + 0.6)), press = q("subscribe") + 0.75, done = t > press, sq = 1 - 0.07 * Math.max(0, 1 - Math.abs(t - press) / 0.14);
    const label = done ? "Subscribed" : "Subscribe", o = { family: S.font.t, size: 58, weight: S.font.tw }, w = F.measure(g, "Subscribed", o) + 150, h = 116;
    g.save(); g.globalAlpha = F.seg(t, s.t0 + 0.1, s.t0 + 0.3); g.translate(W / 2 - 40, 1306); g.scale(p * sq, p * sq); F.text(g, D.name, 0, -84, { family: S.font.d, size: 60, weight: S.font.dw, color: S.ink, align: "center", shadow: "rgba(0,0,0,0.6)", blur: 22 });
    g.shadowColor = "rgba(0,0,0,0.35)"; g.shadowBlur = 26; g.shadowOffsetY = 8; g.fillStyle = done ? "#FFFFFF" : "#F0142F"; F.rrect(g, -w / 2, -h / 2, w, h, 64); g.fill(); g.shadowColor = "transparent";
    const c = done ? "#15171F" : "#FFFFFF", r = done ? Math.sin((t - press) * 22) * 0.35 * Math.exp(-(t - press) * 3) : 0; g.save(); g.translate(-w / 2 + 66, 0); g.rotate(r); g.fillStyle = c; g.beginPath(); g.moveTo(-24, 14); g.quadraticCurveTo(-17, 4, -17, -8); g.arc(0, -8, 17, Math.PI, 0); g.quadraticCurveTo(17, 4, 24, 14); g.closePath(); g.fill(); F.circle(g, 0, 20, 7, c); F.circle(g, 0, -27, 4.5, c); g.restore();
    F.text(g, label, 34, 21, { ...o, color: c, align: "center" }); g.restore();
  };

  // ------------------------------------------------------------------ the frame
  let film = null, gl = null, out = null, ctx = null; const makers = [];
  window.STORY = (fn) => makers.push(fn);
  F.start = () => {
    out = document.getElementById("film"); ctx = out.getContext("2d");
    root.clear(); S.people = [];   // built again once the fonts are in: signs and wooden letters are cut from them
    if (!gl) { const c = document.createElement("canvas"); gl = new T.WebGLRenderer({ canvas: c, antialias: true, preserveDrawingBuffer: true, powerPreference: "high-performance" }); gl.setPixelRatio(1); gl.setSize(Math.round(W * RES), Math.round(H * RES), false);
    gl.shadowMap.enabled = true; gl.shadowMap.type = T.BasicShadowMap; gl.outputColorSpace = T.SRGBColorSpace; S.gl = gl; }
    try { film = makers[0](S, q); if (film.look) Object.assign(S, film.look); } catch (e) { F.fail("story", e); film = { camera: [{ t: 0, at: [0, 1, 0], d: 6 }], update() {} }; }
    S.film = film; F.render(0);
  };
  /** a head never turns from one frame to the next: a film may hand person.look() a new target at once, so the turn of every head is the
   *  average over the quarter second around this moment. Only the clock decides it, so any frame can be drawn on its own, in any order. */
  const Q0 = new T.Quaternion(), heads = () => (S.people || []).map((p) => p.neck.quaternion.clone());
  const pose = (t) => {
    if (!film.update) return; const N = (S.people || []).length; if (!N) return film.update(t);
    const H = 0.12, ks = [-3, 3], got = new Map(); for (const k of ks) { film.update(F.clamp(t + k * H / 3, 0, D.total - 0.001)); got.set(k, heads()); }
    film.update(t); got.set(0, heads()); const now = got.get(0), still = now.every((h, i) => h.angleTo(got.get(-3)[i]) < 0.03 && h.angleTo(got.get(3)[i]) < 0.03); if (still) return;
    for (const k of [-2, -1, 1, 2]) { film.update(F.clamp(t + k * H / 3, 0, D.total - 0.001)); got.set(k, heads()); } film.update(t);
    S.people.forEach((p, i) => { Q0.set(0, 0, 0, 0); for (const [k, L] of got) { const h = L[i], w = (4 - Math.abs(k)) * (h.dot(now[i]) < 0 ? -1 : 1); Q0.x += h.x * w; Q0.y += h.y * w; Q0.z += h.z * w; Q0.w += h.w * w; } p.neck.quaternion.copy(Q0.normalize()); });
  }; S.pose = pose;
  let drawn = -9;   // a film may look at the camera: it is set before the pose, so a frame after a jump equals the same frame drawn in order
  F.render = (t) => {
    if (!film) return; t = F.clamp(t, 0, D.total - 0.001); F.now = t;
    try { const look = () => S.camera(typeof film.camera === "function" ? film.camera(t) : film.camera, t); if (film.update && Math.abs(t - drawn) > 0.05) film.update(t); drawn = t; look(); pose(t); look(); if (film.after) film.after(t); sky.position.copy(cam.position); root.updateMatrixWorld(true); gl.render(scene, cam); } catch (e) { F.fail("frame", e); }
    const g = ctx; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.imageSmoothingQuality = "high"; g.drawImage(gl.domElement, 0, 0, W, H);
    try {
      const gr = g.createLinearGradient(0, 1180, 0, H); gr.addColorStop(0, "rgba(6,8,18,0)"); gr.addColorStop(1, `rgba(6,8,18,${film.shade == null ? 0.42 : film.shade})`); g.fillStyle = gr; g.fillRect(0, 1180, W, H - 1180);
      if (film.over) film.over(g, t); (film.labels || []).forEach((L) => tag(g, L, t)); if (film.title) title(g, film.title, film.titleUntil || 3, t);
      F.captions(g, t, { family: S.font.t, size: 66, weight: S.font.tw, color: S.ink, hi: S.hi, y: 1475, maxWords: 4, maxChars: 20, stroke: "rgba(8,10,20,0.85)", lw: 13, enter: "rise", ...(film.captions || {}) });
      subscribe(g, t);
      if (D.preview) F.text(g, "PREVIEW", W - 60, 150, { family: S.font.t, size: 40, weight: S.font.tw, color: "#FFFFFF", align: "right", alpha: 0.75, shadow: "rgba(0,0,0,0.6)", blur: 12 });
    } catch (e) { F.fail("words", e); }
  };
  S.ready = () => !!film;
})();
