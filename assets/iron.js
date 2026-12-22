/* Shared 3D parts: rubber plates, the bar, studio lighting. Needs three.min.js first. */
window.Iron = (() => {
  const T = THREE, V = (x, y) => new T.Vector2(x, y);
  const rubber = c => new T.MeshStandardMaterial({ color: c, roughness: .52, metalness: .05 });
  const steel = new T.MeshStandardMaterial({ color: 0xdfe6ea, roughness: .24, metalness: 1 });
  const turned = (pts, mat, seg = 96) => { const m = new T.Mesh(new T.LatheGeometry(pts, seg), mat); m.rotation.z = -Math.PI / 2; return m; };

  function arcText(g, str, r, size, mid, inward) {
    g.font = `900 ${size}px "Archivo", "Arial Black", sans-serif`;
    try { g.fontStretch = 'expanded'; } catch (e) {}
    const gap = size * .07, w = [...str].map(c => g.measureText(c).width + gap), total = w.reduce((a, b) => a + b, 0);
    let a = mid - (inward ? -1 : 1) * total / r / 2;
    [...str].forEach((c, i) => {
      const step = w[i] / r * (inward ? -1 : 1);
      a += step / 2; g.save(); g.translate(512 + Math.cos(a) * r, 512 + Math.sin(a) * r);
      g.rotate(a + (inward ? -Math.PI / 2 : Math.PI / 2)); g.fillText(c, 0, 0); g.restore(); a += step / 2;
    });
  }
  function face(top, bottom, ink) {
    const c = document.createElement('canvas'); c.width = c.height = 1024;
    const g = c.getContext('2d'); g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle';
    arcText(g, top, 372, 104, -Math.PI / 2, false);
    arcText(g, bottom, 356, 178, Math.PI / 2, true);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
  }
  function plate({ r = 1, t = .2, color = 0x15171a, ink = '#fff', top = 'FIT WITH ESH', bottom }) {
    const p = new T.Group(), h = t / 2, b = .035;
    p.add(turned([V(.15, -h), V(r - b, -h), V(r - .01, -h + .01), V(r, -h + b), V(r, h - b), V(r - .01, h - .01), V(r - b, h),
      V(r * .87, h), V(r * .84, h - .045), V(r * .34, h - .045), V(r * .31, h - .005), V(.21, h - .005), V(.2, h), V(.15, h)], rubber(color)));
    p.add(turned([V(.13, -h - .004), V(.2, -h - .004), V(.2, h + .012), V(.185, h + .02), V(.13, h + .02), V(.13, -h)], steel, 64));
    const f = new T.Mesh(new T.RingGeometry(r * .345, r * .835, 96), new T.MeshStandardMaterial({ map: face(top, bottom, ink), transparent: true, roughness: .6, polygonOffset: true, polygonOffsetFactor: -2 }));
    f.rotation.y = Math.PI / 2; f.position.x = h - .04; p.add(f);
    p.userData = { r, t }; return p;
  }
  function bar() { // sleeve end sits at x = 2, the shaft runs away to -x
    const g = new T.Group();
    g.add(turned([V(0, 0), V(.125, 0), V(.125, 2.04), V(.11, 2.07), V(0, 2.07)], steel, 64));
    g.add(turned([V(0, -.12), V(.2, -.12), V(.21, -.1), V(.21, -.02), V(.2, 0), V(0, 0)], steel, 64));
    g.add(turned([V(.07, -7), V(.07, -.1)], steel, 32));
    return g;
  }
  function studio(renderer) {
    const s = new T.Scene(), box = new T.BoxGeometry();
    const panel = (x, y, z, w, h, d, k, c = 0xffffff) => { const m = new T.Mesh(box, new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k) })); m.position.set(x, y, z); m.scale.set(w, h, d); s.add(m); };
    const room = new T.Mesh(box, new T.MeshBasicMaterial({ color: 0x3a4a54, side: T.BackSide })); room.scale.setScalar(24); s.add(room);
    panel(2, 10, -2, 12, .2, 8, 7); panel(10, 2, -8, .2, 9, 3, 9); panel(9, 1, 7, .2, 8, 1.4, 6, 0xa9dcf2); panel(-4, 3, -11, 5, 7, .2, 3);
    const gen = new T.PMREMGenerator(renderer), e = gen.fromScene(s, .03).texture; gen.dispose(); return e;
  }
  function lights(scene) {
    const k = new T.DirectionalLight(0xffffff, 2.4); k.position.set(5, 6, -3); scene.add(k);
    const f = new T.DirectionalLight(0xbfe6f7, .8); f.position.set(4, -2, 5); scene.add(f);
  }
  return { plate, bar, studio, lights, steel, rubber, turned, V };
})();
