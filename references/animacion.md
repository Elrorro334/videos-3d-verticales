# Cómo se anima

## La escena
`escena.js` se inserta dentro del motor. Construye los objetos una sola vez y define `E`:

| Campo | Qué es |
|---|---|
| `E.anima = (t) => {}` | Obligatorio. Coloca todo según el segundo `t` |
| `E.camara = [[t, x,y,z, mx,my,mz, corte], …]` | Obligatorio. Posición y punto de mira. `corte: 1` salta en vez de deslizar |
| `E.cielo`, `E.piso` | Colores: `["#arriba", "#abajo"]` y `"#piso"` |
| `E.golpes = [[t, fuerza]]` | Sacudidas de cámara (0.2 a 0.5) |
| `E.destellos = [t]` | Destellos blancos para tapar cortes y marcar la sorpresa |
| `E.resalta = { palabra: "#color" }` | Palabras de color en los subtítulos, en minúsculas |
| `E.subtitulos = 460` | Altura en px de los subtítulos |
| `E.sonidos = [[archivo, t, dura, volumen]]` | Efectos. Es una línea aparte: ver `produccion.md` |

## Tiempos
- `L.id.a` inicio de la frase, `L.id.z` final, `L.id.w[n]` inicio de la palabra `n`.
- `at("id", 0.5)`: inicio de la palabra que está a la mitad de la frase.
- `DUR`: duración total.

## Funciones
- **Piezas:** `B(ancho, alto, fondo, color, x, y, z, padre)` caja; `C(rArriba, rAbajo, alto, …)` cilindro; `S(radio, …, sx, sy, sz)` esfera; `K(radio, alto, …)` cono; `R(radio, grosor, …)` aro; `G(x, y, z, padre)` grupo; `LET(texto, ancho, alto, fondo, tinta, x, y, z, padre)` letrero.
- **Movimiento:** `P(t, a, b)` va de 0 a 1 con suavizado; `prog` es igual pero lineal; `pop(t, a)` aparece con rebote; `ver(grupo, k)` aplica escala y oculta en 0; `hop(t, f, alto)` saltitos; `lerp`, `clamp`.
- **Azar repetible:** `const r = azar(7); r()`.

## Personajes de cubos
`monito({ camisa, pantalon, pelo, piel, gorro, delantal })` crea cadera, piernas, brazos y cabeza en grupos anidados. Cada articulación es un grupo con su origen en el hombro, la cadera o el cuello; por eso basta girarlo.

`posar(m, { x, y, z, ry, cara, salto, brazoI, brazoD, camina, fase, giro, ladea })` se llama en cada cuadro.
- `cara`: `normal`, `feliz`, `sorpresa` o `triste`. Es una textura distinta por gesto; cambiarla en la palabra exacta actúa más que mover el cuerpo.
- Celebrar: `brazoI: -2.6, brazoD: 2.6, salto: hop(t, 10, 0.8)`.
- Hablar: un brazo a `0.9 + Math.sin(t * 7) * 0.4`.
- Nunca lo dejes congelado: un `hop(t, 6, 0.1)` basta para que respire.

## Recetas
- **Aparecer:** `ver(g, pop(t, L.dato.a))`. Con varios objetos, suma `i * 0.12` a cada uno.
- **Desaparecer:** multiplica por `1 - P(t, fin - 0.2, fin)`.
- **Lluvia o confeti:** posición inicial con `azar`; altura `15 - ((t * velocidad + desfase) % 16)`. No guardes la posición anterior.
- **Golpe que se apaga:** `1 + 0.2 * Math.exp(-(t - t0) * 8)` para `t >= t0`.
- **Oleada:** retrasa cada objeto según su distancia: `P(t, t0 + d * 0.08, t0 + d * 0.08 + 0.4)`.
- **Órbita:** `x = cx + Math.cos(t + i * TAU / n) * radio`.
- **Dos escenarios:** ponlos separados 200 unidades en x, muestra solo el activo y salta con `corte: 1` más un destello.

## Cámara
- Un movimiento por frase: acercarse cuando sube la tensión, abrirse en la sorpresa.
- Lente de 45° y vertical: el ancho visible es poco. A distancia 15 caben unas 7 unidades.
- Mira un poco por encima del objeto si los subtítulos van arriba, para que no se encimen.
- Evita cámaras quietas: medio metro de deriva por frase es suficiente.

## Subtítulos
El motor agrupa hasta 3 palabras o unos 14 caracteres, corta en la puntuación y las hace entrar con rebote en el instante de su primera palabra. Colorea solo las palabras que cargan el significado.

## Errores comunes
- Objetos metidos en el piso: el origen de una caja está en su centro, así que súbela la mitad de su alto.
- Escala 0 exacta: produce matrices no invertibles; `ver` ya lo evita.
- Letreros invisibles: el plano quedó a la misma profundidad que la caja; sepáralo 0.02 o más.
- Transparencias que tapan lo de atrás: usa `alphaTest` o `depthWrite: false`.
- Fuentes o imágenes que faltan en el primer cuadro: cárgalas antes de construir la escena, como hace la plantilla.
