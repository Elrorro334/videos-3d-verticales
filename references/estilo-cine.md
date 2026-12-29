# Estilo cine: un solo mundo y monitos cuadrados con vida

Úsalo cuando pidan gráficos avanzados, "más realista" o "mejor animado". La plantilla básica no trae estos efectos: hay que programarlos en la escena.

## Regla principal: un solo estilo en todo el cuadro
Un fondo muy detallado junto a objetos lisos se ve como un error, no como una mejora. Si subes el nivel de una cosa, sube el de todas: fondo, personajes, objetos, letreros, insignias, interiores y puesto de venta.

Antes de renderizar, mira un cuadro de cada escena y pregunta: ¿todo parece hecho del mismo material y bajo la misma luz? Lo que suele delatar la mezcla:
- Letreros e íconos con `MeshBasicMaterial`: no reciben luz. Usa `MeshStandardMaterial` con el dibujo en `map` y un poco de `emissiveMap` (0.2 a 0.3) para que se lea.
- Cilindros, conos y esferas sin textura (tallos, árboles, animales, comida).
- Interiores con pared de un color, mientras las otras escenas tienen cielo y paisaje.
- Colores puros en el mapa: mézclalos con tierra, roca y playa sin perder el color de cada zona.

## Las 8 capas
1. **Geometría procedural:** cantos redondeados, plantas, telas y objetos esculpidos con funciones de distancia.
2. **Texturas PBR:** color, relieve, rugosidad y oclusión para madera, tela, roca, suelo, arena y metal.
3. **Dispersión atmosférica:** el cielo sale de la posición del sol y tiñe lo lejano.
4. **Olas de Gerstner** en mar, río o canal.
5. **Cáusticas** sobre el fondo del agua.
6. **Nubes volumétricas.**
7. **Partículas en la GPU:** polvo, chispas, granos, confeti; su posición sale del número de partícula y de `t`.
8. **Desenfoque de movimiento:** suma de varios subcuadros (12 en el final, 2 en pruebas), sin cruzar los cortes.

El cielo, la luz y las partículas van en todas las escenas, también en las de promoción. El agua se ve donde el lugar la tiene.

## Monitos: cuadrados, pero vivos
Conserva los bloques; no los cambies por personas esculpidas. La vida sale del movimiento y de los detalles:
- **Ojos con volumen:** blanco cuadrado, iris con brillo, mirada que salta de un punto a otro y parpadeo cada 3 s.
- **Párpados y cejas** que cambian con cada gesto: neutral, feliz, sorpresa, triste, preocupado.
- **Boca con dientes y lengua** que se abre con cada palabra de la voz, usando los tiempos de `L`. Solo habla quien lleva la voz.
- **Codos y manos** que se doblan y saludan; el brazo no es una sola pieza.
- **Cuerpo:** respira, cambia el peso de pierna y se estira al saltar; el sombrero se despega un poco.
- **Ropa con piezas:** cuello, bolsas, botones, puños, cinturón, mandil, botas con suela.
- **Cada quien distinto:** tono de piel, ojos, cabello, bigote y sombrero.

Todo eso se calcula con `t`: el parpadeo y la mirada usan una fase fija por personaje, nunca azar entre cuadros.

## Comprobaciones
- Los subtítulos no tapan ojos ni boca; si pasa, mueve la cámara.
- Pide los mismos instantes en dos órdenes distintos y compara las imágenes: deben ser iguales.
- Un solo render a la vez si la gráfica tiene poca memoria. Con 12 subcuadros, un video de 70 s puede tardar cerca de una hora en una gráfica integrada.
- Al cambiar el estilo, enseña cuadros de prueba antes del render completo.
