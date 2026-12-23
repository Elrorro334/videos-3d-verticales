// Ejemplo: una semilla que se vuelve árbol. Todo se calcula a partir de t.
E.cielo = ["#38a8f0", "#d8f3ff"]; E.piso = "#65a30d"; E.subtitulos = 470;
E.resalta = { "árbol": "#22e06b", mano: "#ffd400", semilla: "#ffd400", agua: "#4da3ff", luz: "#ffd400", aire: "#4da3ff", gigante: "#22e06b", sembrar: "#22e06b" };
const tR = L.revela.a;
E.golpes = [[tR, 0.4]]; E.destellos = [L.semilla.a - 0.1, tR - 0.05];

// escenario
[[-7, -9, 6, 5], [6, -11, 8, 7], [0, -14, 9, 6]].forEach(([x, z, r, h]) => K(r, h, "#4d7c0f", x, h / 2, z));
C(2.1, 2.4, 0.5, "#7c4a21", 1, 0.25, 0);
const nubes = [0, 1, 2].map(i => { const g = G(-6 + i * 6, 9 + (i % 2) * 1.5, -8); [[-0.9, 0], [0, 0.4], [0.9, 0]].forEach(([x, y]) => S(0.9, "#ffffff", x, y, 0, g)); return g; });

// árbol: tronco, ramas y copa cuelgan de un solo grupo
const arbol = G(1, 0.5, 0); C(0.4, 0.65, 4, "#7a4a22", 0, 2, 0, arbol);
[[0, 5.4, 0, 1.9], [-1.5, 4.5, 0.2, 1.3], [1.5, 4.6, 0, 1.35], [0.2, 4.6, 1.2, 1.3], [0, 6.7, 0, 1.2]].forEach(([x, y, z, r], i) => S(r, ["#2f9e44", "#37b24d", "#40c057"][i % 3], x, y, z, arbol));
const brote = G(1, 0.5, 0); C(0.09, 0.12, 1.2, "#40c057", 0, 0.6, 0, brote);
[-1, 1].forEach(d => { const h = S(0.42, "#51cf66", d * 0.42, 1.2, 0, brote, 1.2, 0.3, 0.7); h.rotation.z = d * 0.45; });
const semilla = S(0.4, "#b45309", 1, 1, 0, undefined, 0.8, 1.2, 0.8);

const r = azar(7);
const gotas = Array.from({ length: 26 }, () => ({ m: S(0.1, "#4dabf7", 0, 0, 0, undefined, 1, 1.7, 1), x: -1 + r() * 4, z: -1 + r() * 2.5, o: r() * 8 }));
const hojas = Array.from({ length: 60 }, (_, i) => ({ m: B(0.24, 0.05, 0.16, ["#facc15", "#22c55e", "#f43f5e", "#3b82f6"][i % 4], 0, 0, 0), x: -5 + r() * 10, z: -3 + r() * 6, o: r() * 14, v: 3 + r() * 2 }));
const sol = G(-3.6, 8.2, -4); S(1.1, brillo("#ffd43b"), 0, 0, 0, sol);
for (let i = 0; i < 10; i++) { const g = G(0, 0, 0, sol); g.rotation.z = i * TAU / 10; B(0.2, 0.8, 0.2, brillo("#ffd43b"), 0, 1.8, 0, g); }
const nino = monito({ camisa: "#f97316", pantalon: "#1e3a8a", pelo: "#3b2314" }); nino.raiz.scale.setScalar(0.62);

E.anima = (t) => {
  const inicio = t < L.semilla.a, grande = t >= tR;
  const fin = 1 - P(t, DUR - 0.3, DUR) * 0.06;
  ver(arbol, inicio ? 1 : grande ? pop(t, tR) * fin : 0); arbol.rotation.z = Math.sin(t * 1.6) * 0.025;
  ver(semilla, inicio || t > L.agua.z ? 0 : pop(t, L.semilla.a)); semilla.position.y = lerp(3, 0.75, P(t, L.semilla.a, at("semilla", 1))); semilla.rotation.z = Math.sin(t * 5) * 0.2;
  ver(brote, grande || inicio ? 0 : pop(t, at("agua", 1)) * (1 + 1.5 * P(t, L.crece.a, L.crece.z))); brote.rotation.z = Math.sin(t * 4) * 0.08;
  gotas.forEach(q => { q.m.visible = t > L.agua.a && t < L.crece.a; q.m.position.set(q.x, 8 - ((t * 9 + q.o) % 8), q.z); });
  ver(sol, inicio || grande ? 1 : pop(t, at("crece", 0.3))); sol.rotation.z = t * 0.5;
  nubes.forEach((g, i) => { g.position.x = -6 + i * 6 + Math.sin(t * 0.4 + i) * 0.8; });
  hojas.forEach((q, i) => { q.m.visible = grande && t < L.cierre.z; q.m.position.set(q.x + Math.sin(t * 2 + i) * 0.5, 13 - (((t - tR) * q.v + q.o) % 13), q.z); q.m.rotation.set(t * 4 + i, t * 3, 0); });
  posar(nino, { x: -1.7, z: 1.6, ry: 0.4, cara: grande || inicio ? "feliz" : t > L.crece.a ? "sorpresa" : "normal",
    salto: grande && t < L.revela.z ? hop(t, 10, 0.8) : hop(t, 6, 0.1),
    brazoI: grande && t < L.revela.z ? -2.6 : -0.2, brazoD: grande && t < L.revela.z ? 2.6 : 1.1 + Math.sin(t * 6) * 0.25, ladea: Math.sin(t * 5) * 0.05 });
};
E.camara = [
  [0, 0.4, 5, 17, 0, 4.3, 0, 1], [L.gancho.z, -0.6, 4.4, 15.5, 0, 4.3, 0, 0],
  [L.semilla.a - 0.1, -0.4, 4.2, 15, -0.4, 3.4, 0, 1], [L.semilla.z, 0, 3.8, 13.8, -0.4, 3.1, 0, 0],
  [L.agua.z, -0.8, 4, 14.2, -0.4, 3.2, 0, 0], [L.crece.z, 0, 3.6, 13.6, -0.4, 3.3, 0, 0],
  [tR + 0.35, 0, 5, 17.5, 0, 4.4, 0, 0], [L.revela.z, 1, 4.8, 16.6, 0, 4.3, 0, 0], [DUR, 0.4, 5, 17, 0, 4.3, 0, 0]
];
