// Recorre un video sin dibujarlo para encontrar errores en segundos.
// Uso: node prueba-seca.cjs <carpeta>/proyecto
const fs = require('fs'), vm = require('vm'), path = require('path');
(async () => {
  const dir = process.argv[2]; if (!dir) { console.log('Uso: node prueba-seca.cjs <carpeta>/proyecto'); process.exit(1); }
  const html = fs.readFileSync(path.join(dir, 'compositions/game.html'), 'utf8'), i = html.lastIndexOf('<script>') + 8, js = html.slice(i, html.indexOf('</script>', i));
  const three = await (await fetch('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js')).text();
  const nada = () => new Proxy(function () {}, { get: (o, k) => k === Symbol.toPrimitive ? () => 0 : k === 'width' ? 100 : k in o ? o[k] : nada(), set: (o, k, v) => { o[k] = v; return true; }, apply: () => nada() });
  const el = () => ({ style: {}, append() {}, appendChild() {}, getContext: () => nada(), addEventListener() {}, setAttribute() {} });
  let reloj = null; const tl = { set: () => tl, fromTo: () => tl, to: (o, v) => { if (o && typeof o === 'object' && 't' in v) reloj = o; return tl; } };
  let lista, fallo; const armado = new Promise((a, b) => { lista = a; fallo = b; });
  const doc = { createElement: el, createElementNS: el, getElementById: el, fonts: { load: () => ({ then: (f) => { try { f(); lista(); } catch (e) { fallo(e); } } }) } };
  const w = {}, c = vm.createContext({ window: w, self: w, document: doc, console, gsap: { timeline: () => tl }, performance });
  try {
    vm.runInContext(three, c); let objetos = 0;
    c.THREE = Object.assign({}, c.THREE || w.THREE, { WebGLRenderer: class {
      constructor() { this.shadowMap = {}; } setPixelRatio() {} setSize() {} setRenderTarget() {}
      render(s) { let n = 0; s.traverseVisible(o => { n++; const p = o.position, e = o.scale, r = o.rotation; if (![p.x, p.y, p.z, e.x, e.y, e.z, r.x, r.y, r.z].every(Number.isFinite)) throw new Error('valor NaN o infinito en ' + o.type); }); objetos = Math.max(objetos, n); } } });
    vm.runInContext(js, c, { filename: 'game.js' }); await armado;
    const D = +js.match(/DUR = ([\d.]+)/)[1]; let t = 0;
    try { for (; t <= D; t += 0.1) reloj.t = t; reloj.t = D; } catch (e) { e.message += ` (segundo ${t.toFixed(1)})`; throw e; }
    console.log(`BIEN: ${D} s, hasta ${objetos} objetos visibles`);
  } catch (e) {
    process.exitCode = 1; console.log('MAL:', e.message); const n = (String(e.stack).match(/game\.js:(\d+)/) || [])[1]; if (n) console.log('  ', js.split('\n')[n - 1].trim().slice(0, 200));
  }
})();
