# Voz, sonido y render

## De la voz a los tiempos
`armar.py` hace esto con cada WAV:
1. Mide la energía cada 10 ms y recorta el silencio del inicio y del final.
2. Ignora los silencios internos de más de 120 ms.
3. Reparte las palabras por número de sílabas sobre los tramos con voz.
4. Coloca la frase después de su `pausa` y exporta MP3.

Es una aproximación que no necesita transcriptor. Si un subtítulo se adelanta, corrige `silabas` en esa frase.

**TTS:** genera cada frase por separado para rehacer solo la que salga mal. Escucha nombres propios y siglas antes de animar. En palabras sueltas algunos motores agregan ruido al final: recórtalo. No corras a la vez un TTS local y el render si comparten GPU.

## Música y efectos
- Música: guarda `musica.mp3` en tu carpeta. El armado la pone a volumen 0.18, con entrada y salida suaves; debe durar al menos lo que el video.
- Efectos: guárdalos en `sfx/` y declara en `escena.js`, en una sola línea: `E.sonidos = [["golpe.mp3", at("revela", 0), 1.5, 0.5]];`
- `armar.py` entiende en esa línea números, `at("id", f)`, `L.id.a`, `L.id.z`, sumas y restas.
- Pocos y con motivo: aire en los cortes, "pop" al aparecer objetos, subida antes de la sorpresa y golpe grave en ella.
- Usa solo audio con licencia para publicarse.

## Render
- Borrador: `render -q draft`. Final: `render -q delivery`.
- `-w 4` usa cuatro procesos y `--browser-gpu` acelera el 3D si hay tarjeta gráfica. Baja `-w` si falta memoria.

## Lista final
- [ ] `check` sin errores. El aviso `canvas_content_at_edge` es normal en un canvas a pantalla completa.
- [ ] Cuadros vistos: gancho, cada frase, sorpresa y cierre.
- [ ] Texto dentro de la zona segura, sin taparse con objetos.
- [ ] Volumen entre -16 y -14 LUFS y pico menor a -1 dB:
  `ffmpeg -hide_banner -nostats -i video.mp4 -vn -af ebur128=peak=true -f null -`
- [ ] Tira de revisión:
  `ffmpeg -i video.mp4 -vf "fps=1/2,scale=216:-1,tile=8x2" -frames:v 1 tira.png`
- [ ] Alguien escuchó el video completo con audio.

## Varios videos
Un guion y una escena por carpeta con la misma plantilla. Procésalos uno por uno, deja un registro de los terminados y de los que fallaron, y no corras dos filas a la vez sobre las mismas carpetas.
