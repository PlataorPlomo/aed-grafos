# Ruta de cofres · Prim + DFS

Calcula una ruta para visitar todos los cofres de un mapa a partir de una posición inicial, y la muestra en una web interactiva. La ruta es un camino abierto: no vuelve al punto de partida.

## Cómo funciona

1. **Lectura de datos:** se cargan las posiciones de los cofres y se añade la posición inicial como primer punto.
2. **Prim:** construye el árbol de expansión mínimo que une todos los puntos, usando la distancia en línea recta.
3. **DFS:** recorre el árbol desde el inicio, visitando primero el hijo más cercano. Ese es el orden de visita.
4. **Salida:** se escribe el orden en `ruta.csv`.

## Por qué Prim y DFS

Encontrar el camino más corto que pasa por todos los cofres es una variante del **problema del viajante**, que es NP-difícil. Probar todos los órdenes posibles es inviable con más de 1.300 cofres, así que se usa una aproximación rápida y con una garantía de calidad.

### Prim: decidir qué cofres conviene conectar

Prim construye el **árbol de expansión mínimo**: la forma de unir todos los puntos con la menor longitud total de conexiones. Así quedan enlazados los cofres cercanos entre sí.

Aquí todos los puntos pueden conectarse con todos (un grafo completo, con unas 860.000 aristas). Para un grafo tan denso, Prim sin cola de prioridad es una buena elección:

- Tarda O(n²) y solo necesita O(n) memoria adicional.
- Calcula las distancias sobre la marcha, sin guardar las aristas.
- Kruskal, la alternativa habitual, tendría que generar y ordenar todas las aristas: O(n² log n) en tiempo y O(n²) en memoria.

### DFS: convertir el árbol en un orden de visita

Un árbol tiene ramas, pero hace falta una lista ordenada. El recorrido en profundidad termina una rama antes de pasar a la siguiente, por lo que tiende a visitar juntos los cofres de una misma zona. Al acabar una rama, salta en línea recta al siguiente cofre pendiente sin repetir el camino de vuelta.

Visitar primero el hijo más cercano es una heurística sencilla para elegir entre ramas. No siempre produce el mejor orden.

### Qué garantiza

Como se usan distancias en línea recta (se cumple la desigualdad triangular):

- El camino óptimo es, en sí mismo, un árbol que une todos los puntos, así que no puede ser más corto que el árbol mínimo.
- El recorrido DFS mide como mucho el doble que ese árbol.

Por tanto, **la ruta nunca supera el doble de la óptima**. Con el punto de inicio (864, 1150) y los datos actuales, el árbol mide unos 26.049 px y la ruta unos 41.120 px: como mucho 1,58 veces la óptima.

### Limitaciones

La distancia en línea recta no tiene en cuenta el terreno (agua, desniveles u obstáculos). Si se quisiera acortar más la ruta, se podría aplicar después una mejora local como **2-opt**.

## Web

Requiere [Node.js](https://nodejs.org/) 18 o superior.

```bash
npm install
npm run dev       # servidor de desarrollo; abre la dirección que muestre la terminal
npm run build     # versión de producción en dist/
npm run preview   # sirve la versión de producción
```

### Uso

- **Punto de inicio:** haz clic en el mapa o escribe las coordenadas X e Y.
- **Ruta guardada:** muestra el orden contenido en `ruta.csv`.
- **Ruta calculada:** ejecuta Prim + DFS en el navegador desde el punto elegido.
- **Cofres abiertos:** al marcar un cofre, el marcador pasa a ser «Mi ubicación», avanza hasta él y la ruta continúa hacia el siguiente.
- **Zoom:** de 100 % a 300 % con los botones + y −. Con zoom se puede arrastrar el mapa; **1:1** lo restablece.
- **Exportar:** permite descargar `ruta_adaptada.csv` con las coordenadas ajustadas al tamaño del mapa.

> Cambiar el punto de inicio reinicia los cofres marcados como abiertos. El progreso tampoco se conserva al recargar la página.

## Programas en C++

Requieren `make` y `g++` con soporte para C++17.

```bash
make all          # compila bin/ruta y bin/transponer
```

### Calcular la ruta

```bash
./bin/ruta X Y datos/posiciones.csv
# Ejemplo
./bin/ruta 864 1150 datos/posiciones.csv
```

Muestra el número de cofres, la longitud de la ruta y la del árbol, y sobrescribe `ruta.csv`. Indica siempre el fichero de cofres: el nombre por defecto que usa el programa (`cofres_nodos_43_10.csv`) no está en el proyecto.

### Transponer coordenadas

Reescala una ruta a otra resolución de imagen:

```bash
./bin/transponer ENTRADA.csv SALIDA.csv ANCHO ALTO [ANCHO_ORIGINAL] [ALTO_ORIGINAL] [COFRES.csv]
# Ejemplo
./bin/transponer ruta.csv ruta_adaptada.csv 1200 1200 2048 2048 datos/posiciones.csv
```

### Limpiar

```bash
make clean
```

**Atención:** `make clean` también borra `ruta.csv`, que la web necesita para arrancar. Vuelve a generarlo con `./bin/ruta` después de limpiar.

## Formato de los datos

| Fichero | Columnas | Contenido |
|---|---|---|
| `datos/posiciones.csv` | `id,x,y,tipo,zona` | Cofres, con coordenadas sobre un mapa de 2048 × 2048 |
| `ruta.csv` | `orden,id` | Orden de visita, sin el punto inicial |

Tipos de cofre que la web distingue por color: `normal`, `enterrado`, `raro` y `sprite`.

## Estructura

```text
├── datos/posiciones.csv     Posiciones de los cofres
├── src/
│   ├── main.cpp             Programa principal
│   ├── datos.*              Lectura del CSV
│   ├── distancia.*          Distancia entre dos puntos
│   ├── prim.*               Árbol de expansión mínimo
│   ├── dfs.*                Orden de visita
│   ├── salida.*             Escritura de la ruta
│   ├── transponer_coordenadas.cpp
│   └── web/                 Interfaz (main.js, styles.css)
├── index.html               Entrada de la web
├── mapa_2048.png            Imagen del mapa
├── ruta.csv                 Ruta guardada
└── Makefile
```
