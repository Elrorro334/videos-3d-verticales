"""Arma un proyecto de HyperFrames a partir de guion.json, escena.js y (opcional) voz/, sfx/ y musica.mp3.
Uso: python armar.py <carpeta>   ->   <carpeta>/proyecto"""
import array, json, math, os, re, shutil, subprocess, sys, wave
from pathlib import Path

PLANTILLA = Path(__file__).resolve().parent.parent / 'plantilla'
FFMPEG = os.environ.get('FFMPEG', 'ffmpeg')
SILABAS_POR_SEGUNDO = 6.0  # solo para estimar frases sin audio


def silabas(palabra, extra):
    limpia = re.sub(r'^\W+|\W+$', '', palabra)
    return extra.get(limpia) or max(1, len(re.findall(r'[aeiouáéíóúü]+', limpia.lower())))


def medir(ruta):
    """Devuelve (inicio, fin, tramos con voz) en pasos de 10 ms."""
    with wave.open(str(ruta)) as w:
        if w.getsampwidth() != 2: sys.exit(f'{ruta}: debe ser WAV PCM de 16 bits')
        canales, paso = w.getnchannels(), w.getframerate() // 100
        x = array.array('h', w.readframes(w.getnframes()))[::canales]
    e = [math.sqrt(sum(v * v for v in x[i:i + paso]) / paso) for i in range(0, len(x) - paso, paso)]
    if not e or max(e) == 0: sys.exit(f'{ruta}: no tiene sonido')
    con = [v > max(e) * 10 ** (-38 / 20) for v in e]
    a, z = con.index(True), len(con) - con[::-1].index(True)
    voz, k = con[a:z], 0
    while k < len(voz):  # las pausas de menos de 120 ms cuentan como voz
        j = k
        while j < len(voz) and not voz[j]: j += 1
        if 0 < j - k < 12: voz[k:j] = [True] * (j - k)
        k = max(j, k + 1)
    return a, z, voz, len(con)


def main():
    if len(sys.argv) != 2: sys.exit(__doc__)
    base = Path(sys.argv[1]).resolve(); sale = base / 'proyecto'
    guion = json.loads((base / 'guion.json').read_text(encoding='utf-8'))
    escena = (base / 'escena.js').read_text(encoding='utf-8')
    (sale / 'compositions').mkdir(parents=True, exist_ok=True); (sale / 'assets' / 'voz').mkdir(parents=True, exist_ok=True)
    t, L, frases, audios = 0.0, {}, [], []
    for f in guion:
        palabras = f['texto'].split(); pesos = [silabas(p, f.get('silabas', {})) for p in palabras]; total = sum(pesos)
        antes = [sum(pesos[:i]) / total for i in range(len(pesos))]
        ini = round(t + f.get('pausa', 0.2), 3); wav = base / 'voz' / (f['id'] + '.wav')
        if wav.exists():
            a, z, voz, n = medir(wav); a0, z0 = max(0, a - 3), min(n, z + 8); dura = (z0 - a0) / 100
            suenan = [i for i, v in enumerate(voz) if v]
            tiempos = [ini + (a - a0 + suenan[min(len(suenan) - 1, int(k * len(suenan)))]) / 100 for k in antes]
            subprocess.run([FFMPEG, '-v', 'error', '-y', '-ss', str(a0 / 100), '-i', str(wav), '-t', str(dura), '-ar', '44100', '-ac', '1', '-b:a', '160k', str(sale / 'assets' / 'voz' / (f['id'] + '.mp3'))], check=True)
            audios.append((f"voz-{f['id']}", f"assets/voz/{f['id']}.mp3", ini, dura, 2, 1, ''))
        else:
            dura = total / SILABAS_POR_SEGUNDO + 0.25; tiempos = [ini + k * (dura - 0.25) for k in antes]
            print(f"aviso: falta voz/{f['id']}.wav, tiempo estimado")
        t = ini + dura
        L[f['id']] = dict(a=round(tiempos[0], 3), z=round(t, 3), w=[round(x, 3) for x in tiempos])
        frases.append([[p, round(x, 3)] for p, x in zip(palabras, tiempos)])
    DUR = math.ceil((t + 0.4) * 30) / 30; DUR = round(DUR, 3)

    # efectos: E.sonidos = [["archivo.mp3", tiempo, duración, volumen], ...];
    m = re.search(r'^\s*E\.sonidos\s*=\s*\[(.*)\];', escena, re.M)
    def valor(s):
        s = re.sub(r'at\("([^"]+)",\s*([\d.]+)\)', lambda q: str(L[q[1]]['w'][int(float(q[2]) * (len(L[q[1]]['w']) - 1) + 0.5)]), s)
        s = re.sub(r'L\.(\w+)\.([az])\b', lambda q: str(L[q[1]][q[2]]), s)
        if not re.fullmatch(r'[\d.\s+-]+', s): sys.exit(f'E.sonidos: no entiendo "{s}"')
        return sum(float(x.replace(' ', '')) for x in re.findall(r'[+-]?\s*[\d.]+', s))
    if m:
        for i, q in enumerate(re.findall(r'\["([^"]+)",\s*(.+?),\s*([\d.]+),\s*([\d.]+)\]', m[1])):
            if not (base / 'sfx' / q[0]).exists(): sys.exit(f'falta sfx/{q[0]}')
            s = max(0, valor(q[1])); audios.append((f'fx-{i}', 'assets/sfx/' + q[0], s, min(float(q[2]), DUR - s), 4 + i % 4, q[3], ''))
        shutil.copytree(base / 'sfx', sale / 'assets' / 'sfx', dirs_exist_ok=True)
    if (base / 'musica.mp3').exists():
        shutil.copy(base / 'musica.mp3', sale / 'assets' / 'musica.mp3'); audios.append(('musica', 'assets/musica.mp3', 0, DUR, 3, 0.18, ' data-fade-in="0.2" data-fade-out="1.5"'))

    etiquetas = '\n'.join(f'      <audio id="{i}" class="clip" src="{src}" data-start="{round(s, 3)}" data-duration="{round(d, 3)}" data-track-index="{p}" data-volume="{v}"{x}></audio>' for i, src, s, d, p, v, x in audios)
    js = lambda o: json.dumps(o, ensure_ascii=False)
    def llenar(nombre, cambios):
        s = (PLANTILLA / nombre).read_text(encoding='utf-8')
        for a, b in cambios: s = s.replace(a, b)
        return s
    (sale / 'index.html').write_text(llenar('index.html', [('/*DUR*/', str(DUR)), ('<!--AUDIO-->', etiquetas)]), encoding='utf-8', newline='\n')
    (sale / 'compositions' / 'game.html').write_text(llenar('game.html', [('/*DUR*/', str(DUR)), ('/*LINEAS*/', js(L)), ('/*FRASES*/', js(frases)), ('/*ESCENA*/', escena)]), encoding='utf-8', newline='\n')
    (sale / 'hyperframes.json').write_text(js({'$schema': 'https://hyperframes.heygen.com/schema/hyperframes.json', 'paths': {'blocks': 'compositions', 'components': 'compositions/components', 'assets': 'assets'}}), encoding='utf-8')
    (sale / 'meta.json').write_text(js({'id': 'video', 'name': 'video'}), encoding='utf-8')
    print(f'listo: {sale}  ({DUR} s)')
    for k, v in L.items(): print(f"  {k:12} {v['a']:6.2f} - {v['z']:6.2f}")


if __name__ == '__main__': main()
