---
name: videos-3d-verticales
description: Crea videos verticales 9:16 (TikTok, Reels, Shorts) animados en 3D con código, con personajes de cubos, cámara por fotogramas clave, subtítulos grandes sincronizados palabra por palabra, efectos y música. Usa Three.js + GSAP y renderiza a MP4 con HyperFrames. Úsala cuando pidan un video corto animado, un explicativo en 3D, un dato curioso animado, "monitos" 3D o convertir un guion en video. Also for vertical 3D explainer videos and blocky-character shorts made from code.
license: MIT
metadata:
  author: Elrorro334
---

# Videos verticales en 3D hechos con código

Cada video es una página web con una escena de Three.js. Todo lo que se ve se calcula a partir del segundo `t`; HyperFrames pide cada cuadro y arma el MP4.

La voz manda: primero se fija el guion y la voz, de ahí salen los tiempos de cada palabra, y la animación se engancha a esas palabras.

## Requisitos
- Node 22 o más nuevo, Python 3 y `ffmpeg`/`ffprobe` en el PATH.
- HyperFrames se usa con `npx --yes hyperframes@0.10.31`. Si está instalada la skill `hyperframes`, léela también.
- Internet: Three.js y GSAP se cargan de un CDN.

## Flujo de trabajo
`SKILL` es la carpeta de esta skill. Trabaja en una carpeta nueva, nunca dentro de la skill.

1. **Guion.** Escribe `guion.json`: una entrada por frase. Verifica los datos en fuentes confiables. Enséñalo al usuario antes de animar.
   ```json
   [{ "id": "gancho", "texto": "Este árbol cabía en tu mano.", "pausa": 0.1 }]
   ```
   `texto` es lo que sale en pantalla. `voz` (opcional) es cómo se pronuncia, para siglas y marcas. `silabas` (opcional) corrige palabras que se dicen más largas de lo que se escriben: `{ "ADN": 3 }`.
2. **Voz.** Guarda un WAV PCM de 16 bits por frase en `voz/<id>.wav` (grabación propia o cualquier TTS). Usa la voz de otra persona solo con su permiso. Sin audio, el armado estima los tiempos y sirve como borrador mudo.
3. **Escena.** Copia `ejemplo/escena.js` y cámbiala por una idea visual propia. Lee [references/animacion.md](references/animacion.md) antes de escribirla. Si piden gráficos avanzados o mejor animación, lee también [references/estilo-cine.md](references/estilo-cine.md).
4. **Armar.** `python SKILL/scripts/armar.py <carpeta>` crea `<carpeta>/proyecto`.
5. **Probar en seco.** `node SKILL/scripts/prueba-seca.cjs <carpeta>/proyecto` recorre todo el video sin dibujar y encuentra errores y posiciones `NaN` en segundos.
6. **Mirar cuadros.** Desde `<carpeta>/proyecto`: `npx --yes hyperframes@0.10.31 snapshot --at 0.5,2,4`. Elige un instante por frase, más el momento de la sorpresa. Abre las imágenes y corrige lo que se vea mal.
7. **Revisar y renderizar.** `npx --yes hyperframes@0.10.31 check --samples 6 --no-craft --budget 90s` y luego `npx --yes hyperframes@0.10.31 render -q delivery -w 4 --browser-gpu -o video.mp4`, en segundo plano: un minuto de video puede tardar 20 minutos o más.
8. **Comprobar el MP4.** Duración, volumen y una tira de cuadros. Ver [references/produccion.md](references/produccion.md).

No renderices hasta haber mirado los cuadros: el render es el paso más lento. Si las pruebas de cuadros tardan, pide pocos instantes por tanda.

## Reglas que no se rompen
- **Todo depende de `t`.** Sin `Math.random()`, `Date.now()`, `setTimeout` ni valores acumulados entre cuadros. Para el azar usa `azar(semilla)`. El cuadro 300 debe salir igual aunque no se haya dibujado el 299.
- **Nada de segundos escritos a mano.** Usa `L.id.a`, `L.id.z` y `at("id", 0.5)`; si cambia la voz, la animación se acomoda sola.
- **Zona segura.** Lo importante va entre x 120–888 y y 288–1248 (de 1080×1920); abajo, hasta x 780. Lo demás lo tapan los botones de las apps.
- **Un solo estilo.** Fondo, personajes, objetos y letreros comparten nivel de detalle, materiales y luz. No mezcles un paisaje realista con objetos planos.
- **Monitos cuadrados y vivos.** Se quedan de bloques; la vida viene de ojos, cejas, boca que habla, codos y rebote.
- **Volumen siempre.** Luz con sombras, objetos con grosor y cámara en movimiento. Un plano con textura sirve para letreros, no como escena.
- **Una idea visual propia por video.** Cambia escenario, objeto central y sorpresa; no recicles el mismo truco.

## Estructura que retiene
1. **Gancho (0–3 s):** una frase que abre una pregunta, con algo moviéndose desde el primer cuadro.
2. **Contexto:** qué, quién y cuándo, en frases cortas con un objeto por idea.
3. **Tensión:** la cámara se acerca y el sonido sube.
4. **Sorpresa:** golpe de cámara, destello y cambio grande en la escena, justo en la palabra clave.
5. **Cierre:** conclusión o pregunta. Si el último cuadro se parece al primero, el video se repite sin que se note.

## Archivos
- `plantilla/game.html`: motor (escena, luces, personajes, cámara, posproceso y subtítulos).
- `plantilla/index.html`: composición raíz con la pista visual y los audios.
- `scripts/armar.py`: mide la voz, reparte los tiempos y arma el proyecto.
- `scripts/prueba-seca.cjs`: prueba rápida sin dibujar.
- `ejemplo/`: guion y escena completos.
- `references/estilo-cine.md`: las 8 capas del estilo cine, cómo unificar el cuadro y cómo dar vida a los monitos.
