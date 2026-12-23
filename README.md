# Videos verticales en 3D con código

Skill para [Claude Code](https://claude.com/claude-code) que convierte un guion en un video 9:16 animado en 3D, listo para TikTok, Reels o Shorts. Incluye personajes de cubos, cámara con movimiento, subtítulos sincronizados por palabra, efectos y música.

![Cuadros del ejemplo incluido](ejemplo/cuadros.png)

## Cómo funciona
1. Escribes el guion, una frase por entrada.
2. Un script mide la voz de cada frase y calcula cuándo empieza cada palabra.
3. La escena de Three.js se anima en función del tiempo y se engancha a esas palabras.
4. [HyperFrames](https://hyperframes.heygen.com) captura cada cuadro y genera el MP4.

Si cambias la voz, vuelves a armar y la animación se ajusta sola. Sin voz, los tiempos se estiman y sale un borrador mudo.

## Requisitos
- Node 22 o más nuevo
- Python 3 (sin librerías extra)
- `ffmpeg` y `ffprobe` en el PATH
- Conexión a internet

## Instalación
```bash
git clone https://github.com/Elrorro334/videos-3d-verticales.git ~/.claude/skills/videos-3d-verticales
```
Abre una sesión nueva de Claude Code y pide, por ejemplo: *"Hazme un video vertical en 3D que explique por qué flotan los barcos"*.

## Probar el ejemplo a mano
Desde la carpeta de este repositorio:
```bash
cp -r ejemplo ../mi-video
python scripts/armar.py ../mi-video
node scripts/prueba-seca.cjs ../mi-video/proyecto
cd ../mi-video/proyecto
npx --yes hyperframes@0.10.31 snapshot --at 1,5,10
npx --yes hyperframes@0.10.31 render -q draft -o video.mp4
```

## Contenido
| Ruta | Para qué sirve |
|---|---|
| `SKILL.md` | Flujo de trabajo y reglas que sigue Claude |
| `references/animacion.md` | Funciones, personajes, cámara y recetas de movimiento |
| `references/produccion.md` | Voz, sonido, render y lista de revisión |
| `plantilla/` | Motor 3D y composición raíz |
| `scripts/` | Armado del proyecto y prueba rápida sin dibujar |
| `ejemplo/` | Guion y escena completos: una semilla que se vuelve árbol |

No incluye voces, música ni efectos: usa los tuyos o unos con licencia para publicarse.

## Autor
Creada por [@Elrorro334](https://github.com/Elrorro334), con ayuda de Claude Code.

## Créditos
Usa [Three.js](https://threejs.org), [GSAP](https://gsap.com) y HyperFrames, cada uno con su propia licencia.

## Licencia
[MIT](LICENSE). Puedes usarla y modificarla si conservas el aviso de autoría.
