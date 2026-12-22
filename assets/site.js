{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], G = window.GYM;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, root = document.documentElement;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = t => t * t * (3 - 2 * t), span = (p, a, b) => ease(clamp((p - a) / (b - a)));
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };

/* ---------- Content ---------- */
// Real figures from members' public Google reviews. `kg` is stamped on the plate.
const WINS = [
  { kg: 5, r: .66, t: .17, text: 'gone in one member\u2019s first month of training with Eshan.' },
  { kg: 11, r: .86, t: .2, text: 'in 11 weeks. This member went from 99\u00a0kg down to 88\u00a0kg.' },
  { kg: 12, r: 1, t: .22, text: 'lost by someone who says they were never a keen gym-goer.' }
];
const step = .235, from = .1;
WINS.forEach((w, i) => {
  const d = el('div', { className: 'say win' }, el('span', { className: 'big', textContent: w.kg + ' kg' }), el('p', { textContent: w.text }));
  d.dataset.in = from + i * step + .085; d.dataset.out = from + i * step + .205; $('#fade').before(d);
});
$('#stars').innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 1.6l3.2 6.9 7.5.9-5.5 5.2 1.4 7.4L12 18.4 5.4 22l1.4-7.4L1.300 9.4l7.500-.9z"/></svg>'.repeat(5);
$('#topics').append(...[['Personal trainer', 9], ['Clear goals', 7], ['Weight loss', 5], ['Friendly trainer', 4]].map(([t, n]) => {
  const li = el('li', {}, el('span', { textContent: t }), el('b', { textContent: n })); li.style.setProperty('--w', n / 9 * 90 + '%'); return li; }));
$$('[data-text]').forEach(n => n.textContent = G[n.dataset.text]);
$$('[data-href]').forEach(n => { const u = G[n.dataset.href]; if (u) { n.href = u; n.target = '_blank'; n.rel = 'noopener'; } else n.remove(); });
$('#tel').href = 'tel:' + G.phone.replace(/\s/g, '');
if (G.coachPhoto) { const i = $('#coachPic img'); i.src = G.coachPhoto; i.alt = 'Eshan, owner and head coach'; $('#coachPic').classList.add('photo'); }
if (G.transformations.length) {
  $('#shots').hidden = false;
  $('#shots').append(...G.transformations.map(t => {
    const s = el('input', { type: 'range', min: 0, max: 100, value: 50, ariaLabel: 'Compare before and after' });
    const c = el('div', { className: 'cmp' }, el('img', { src: t.before, alt: 'Before' }), el('img', { src: t.after, alt: 'After' }), s);
    s.oninput = () => c.style.setProperty('--x', s.value + '%');
    return el('figure', {}, c, el('figcaption', { textContent: t.caption }));
  }));
}

/* ---------- Opening hours, always in Sri Lanka time ---------- */
const hour = h => (h % 12 || 12) + (h < 12 ? ' am' : ' pm');
$('#from').textContent = hour(G.open); $('#to').textContent = hour(G.close);
Object.assign($('#on').style, { left: G.open / 24 * 100 + '%', width: (G.close - G.open) / 24 * 100 + '%' });
const clock = () => {
  const d = new Date(Date.now() + 19800000), h = d.getUTCHours() + d.getUTCMinutes() / 60, shut = d.getUTCDay() === G.closedDay, tomorrowShut = (d.getUTCDay() + 1) % 7 === G.closedDay;
  $('#now').style.left = h / 24 * 100 + '%';
  $('#state').textContent = !shut && h >= G.open && h < G.close ? `Open now until ${hour(G.close)}` : !shut && h < G.open ? `Closed now. Opens at ${hour(G.open)} today` : `Closed now. Opens at ${hour(G.open)} ${tomorrowShut ? 'on Monday' : 'tomorrow'}`;
};
clock(); setInterval(clock, 30000);

/* ---------- Sign-up ---------- */
const ASK = {
  goal: ['Lose weight', 'Tone up', 'Build strength', 'Get fitter', 'Personal training with Eshan'].map(v => [v]),
  level: [['Never'], ['A little'], ['Yes, regularly']],
  time: [['Early morning'], ['Daytime'], ['Evening'], ['It changes']],
  plan: [...G.plans.map(p => [p.name, p.price]), ['Not sure yet']]
};
const LOAD = [25, 20, 15, 10, 5]; // kg on each side, one pair per answer
for (const [k, list] of Object.entries(ASK)) $(`[data-name=${k}]`).append(...list.map(([v, extra], i) =>
  el('label', {}, el('input', { type: 'radio', name: k, value: v, id: k + i }), el('span', {}, v, ...(extra ? [el('small', { textContent: extra })] : [])))));
if (G.plans.every(p => p.price)) $('#priceNote').remove();
const form = $('#form'), val = k => form.querySelector(`[name=${k}]:checked`)?.value, digits = () => $('#mobile').value.replace(/\D/g, '');
const phoneOk = () => /^(0\d{9}|94\d{9}|\d{10,15})$/.test(digits());
let loaded = 0;
const answered = () => ['goal', 'level', 'time', 'plan'].filter(val).length + (!!$('#name').value.trim() && phoneOk());
const tally = () => {
  loaded = answered(); const kg = 20 + 2 * LOAD.slice(0, loaded).reduce((a, b) => a + b, 0);
  $('#kg').textContent = kg; $('#kgSay').textContent = ['kg, just the empty bar', 'kg, first plates on', 'kg and climbing', 'kg, two more to go', 'kg, one pair left', 'kg, fully loaded'][loaded];
  window.dispatchEvent(new Event('barload'));
};
form.addEventListener('input', () => { $('#err').hidden = true; tally(); });
$$('[data-goal]').forEach(a => a.addEventListener('click', () => { const r = [...form.elements.goal].find(r => r.value === a.dataset.goal); if (r) { r.checked = true; tally(); } }));
form.addEventListener('submit', e => {
  e.preventDefault();
  const name = $('#name').value.trim(), bad = !name ? ['#name', 'Add your name so Eshan knows who is writing.'] : !phoneOk() ? ['#mobile', 'Check the mobile number. It should have 10 digits, like 075 682 8882.'] : null;
  if (bad) { $('#err').textContent = bad[1]; $('#err').hidden = false; $(bad[0]).focus(); return; }
  const line = (l, k) => val(k) ? `${l}: ${val(k)}\n` : '';
  const msg = `Hi Eshan, I'd like to join Fit with ESH.\n\nName: ${name}\nMobile: ${$('#mobile').value.trim()}\n${line('Goal', 'goal')}${line('Gym experience', 'level')}${line('Usual time', 'time')}${line('Membership', 'plan')}`.trim();
  const url = `https://wa.me/${G.whatsapp}?text=${encodeURIComponent(msg)}`;
  $('#msg').textContent = msg; $('#wa').href = url; $('#sent').hidden = false; $('#sent').focus();
  $('#wa').click();
});
$('#copy').onclick = async () => { try { await navigator.clipboard.writeText($('#msg').textContent); $('#copy').textContent = 'Copied'; } catch (e) { getSelection().selectAllChildren($('#msg')); } };

/* ---------- Scroll position ---------- */
const lift = $('#lift'), says = $$('.say');
const progress = () => clamp((scrollY - lift.offsetTop) / Math.max(1, lift.offsetHeight - innerHeight));
const words = p => { if (root.classList.contains('still')) return;
  for (const s of says) { const a = +s.dataset.in, b = +s.dataset.out, o = Math.min(span(p, a, a + .03), 1 - span(p, b, b + .03)); s.style.opacity = o; s.style.visibility = o > .01 ? 'visible' : 'hidden'; }
  $('#fade').style.opacity = clamp((p - .955) / .035); };
const navTone = () => { const y = scrollY + 34, dark = [...$$('.dark'), $('.coach'), $('.train'), $('footer')].some(s => { const t = s.getBoundingClientRect().top + scrollY; return y >= t && y < t + s.offsetHeight; }); $('#nav').classList.toggle('over', dark || scrollY > $('#join').offsetTop + 30 || (!root.classList.contains('still') && progress() > .87 && scrollY < lift.offsetTop + lift.offsetHeight)); };
addEventListener('scroll', navTone, { passive: true }); navTone();
const still = () => { if (root.classList.contains('still')) return; root.classList.add('still'); lift.append(el('div', { className: 'wins' }, ...$$('.win'))); says[0].removeAttribute('style'); navTone(); };
if (calm) still();

/* ---------- 3D bar ---------- */
const start3d = () => {
  const T = THREE, canvas = document.createElement('canvas');
  const r = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.08;
  const scene = new T.Scene(); scene.environment = Iron.studio(r); Iron.lights(scene);
  const cam = new T.PerspectiveCamera(30, 1, .1, 60), rig = new T.Group(); scene.add(rig); rig.add(Iron.bar());
  const add = (o, x) => { const p = Iron.plate(o); p.userData.x = x + o.t / 2; rig.add(p); return p; };
  // Home positions along the sleeve, inner to outer.
  const anchor = add({ r: 1.12, t: .26, color: 0x15171a, bottom: '20 KG' }, .01);
  let x = .29; const wins = [...WINS].reverse().map((w, i) => { const p = add({ ...w, color: [0x15171a, 0x16516e, 0xf2f5f6][i], ink: i === 2 ? '#07090b' : '#fff', bottom: w.kg + ' KG' }, x); x += w.t + .02; return p; }).reverse();
  x = .01; const stack = LOAD.map((kg, i) => { const o = { r: [1.12, 1.12, .95, .78, .6][i], t: [.27, .23, .2, .18, .14][i], color: [0x15171a, 0x16516e, 0x1f9a57, 0xf2f5f6, 0x15171a][i], ink: i === 3 ? '#07090b' : '#fff', bottom: kg + ' KG' }; const p = add(o, x); x += o.t + .02; p.userData.k = 0; return p; });

  let host = null, W = 0, H = 0, p = progress(), intro = calm ? 1 : 0, mx = 0, my = 0, sx = 0, sy = 0, dirty = true, last = 0;
  const attach = h => { if (host !== h) { host = h; h.append(canvas); } size(); };
  const size = () => { if (!host) return; W = host.clientWidth; H = host.clientHeight; r.setPixelRatio(Math.min(devicePixelRatio, W < 700 ? 1.75 : 2)); r.setSize(W, H, false); cam.aspect = W / H; dirty = true; };
  const L = (a, b, t) => a + (b - a) * t, q = new T.Quaternion(), qa = new T.Quaternion(), v = new T.Vector3(), target = new T.Vector3(), eX = new T.Vector3(1, 0, 0);
  const aim = (px, py, pz, tx, ty, tz, ox, oy, tall) => { cam.fov = tall ? 38 : 30; cam.position.set(px, py, pz); cam.lookAt(target.set(tx, ty, tz)); cam.setViewOffset(W, H, -ox * W, -oy * H, W, H); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); };

  const hero = () => {
    const tall = W < 821 || W / H < 1, end = span(p, .83, .97), dolly = span(p, 0, .8);
    stack.forEach(s => s.visible = false); anchor.visible = true;
    const k = tall ? 1.22 : 1;
    aim(L(L(5.6, 5, dolly) * k + sx * .3, 1.02, end), L(L(1.25, .5, dolly) + sy * .3, .62, end), L(L(-3.9, -3.1, dolly) * k + sx * .5, -.22, end), L(.35, .1, end), L(0, .62, end), L(0, -.22, end), L(tall ? .02 : .2, 0, end), L(tall ? .2 : .02, 0, end), tall);
    wins.forEach((w, i) => {
      const a = from + i * step, out = span(p, a, a + .055), show = span(p, a + .04, a + .1), drop = clamp((p - a - .2) / .05), u = w.userData;
      const come = 1 - Math.pow(1 - clamp(intro * 1.9 - (2 - i) * .3), 3);
      w.visible = drop < 1 && come > 0;
      w.quaternion.setFromAxisAngle(eX, (1 - come) * 3);
      w.position.set(u.x + out * 2.4 + (1 - come) * 5, 0, 0);
      if (show > 0) {
        v.set(0, 0, -(tall ? 5.1 : 4.5) * (u.r * .45 + .55)).applyMatrix4(cam.matrixWorld);
        w.position.lerp(v, show); w.position.y -= drop * drop * 4.5;
        v.copy(cam.position).sub(w.position).normalize(); q.setFromUnitVectors(eX, v);
        const turn = clamp((p - a - .08) / .14); qa.setFromEuler(new T.Euler((.5 - turn) * .5, L(.42, -.3, turn), .1 + drop * 1.2)); q.multiply(qa); w.quaternion.slerp(q, show);
      }
    });
    rig.rotation.set(0, 0, 0);
  };
  const join = dt => {
    const wide = W / H > 1.15; let busy = false;
    wins.forEach(w => w.visible = false); anchor.visible = false;
    stack.forEach((s, i) => { const to = i < loaded ? 1 : 0, u = s.userData; if (u.k !== to) { u.k = calm ? to : clamp(u.k + Math.sign(to - u.k) * dt * 1.7); busy = true; }
      const e = 1 - Math.pow(1 - u.k, 3); s.visible = u.k > 0; s.position.set(u.x + (1 - e) * 4.5, 0, 0); s.quaternion.setFromAxisAngle(eX, (1 - e) * 4); });
    const z = wide ? 1 : 1.12;
    aim(5.9 * z + sx * .4, 1.5 + sy * .3, -4.8 * z + sx * .4, .55, 0, 0, wide ? .12 : -.02, wide ? .1 : .07, !wide); return busy;
  };
  const frame = now => {
    requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
    const jr = $('#joinView').getBoundingClientRect(), hr = $('#stage').getBoundingClientRect();
    const h = hr.bottom > 0 && hr.top < innerHeight ? $('#heroView') : jr.bottom > 0 && jr.top < innerHeight ? $('#joinView') : null;
    if (!h) return; if (h !== host) attach(h);
    const goal = calm ? 0 : progress(), was = p; p += (goal - p) * (1 - Math.exp(-dt * 11)); if (Math.abs(goal - p) < .00005) p = goal;
    sx += (mx - sx) * .06; sy += (my - sy) * .06;
    if (intro < 1) { intro = Math.min(1, intro + dt * .75); dirty = true; }
    const moving = p !== was || Math.abs(mx - sx) + Math.abs(my - sy) > .002;
    if (host.id === 'heroView') { if (moving || dirty) { words(p); hero(); r.render(scene, cam); dirty = false; } }
    else { const b = join(dt); if (b || moving || dirty) { r.render(scene, cam); dirty = false; } }
  };
  addEventListener('resize', size); addEventListener('barload', () => dirty = true);
  if (!calm && matchMedia('(hover:hover)').matches) addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; });
  canvas.addEventListener('webglcontextlost', () => fallback());
  words(p); requestAnimationFrame(frame);
};
const fallback = () => { still(); root.classList.add('no3d'); };
if (window.THREE && window.Iron) (document.fonts?.load ? document.fonts.load('900 40px Archivo', 'ESH KG 0123') : Promise.resolve()).catch(() => {}).then(() => { try { start3d(); } catch (e) { console.warn('3D is off:', e.message); fallback(); } });
else fallback();
tally();

// When the page is hosted on claude.ai, keep answers across live updates. Does nothing elsewhere.
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ name: $('#name').value, mobile: $('#mobile').value, picks: [...form.querySelectorAll(':checked')].map(i => i.id) }));
hot?.ready?.(d => { if (!d?.picks) return; $('#name').value = d.name; $('#mobile').value = d.mobile; d.picks.forEach(i => { const n = document.getElementById(i); if (n) n.checked = true; }); tally(); });
}
