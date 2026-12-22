1. Lectura de datos. Lee el CSV y entrega las posiciones de los cofres. 
   Aquí también se añade tu posición inicial como un cofre más, el primero
   de la lista. Así Prim puede empezar desde él sin saber que no es un cofre real.
2. Distancias. Dados dos cofres, dice a qué distancia están en línea recta. Nada más.
3. Prim. Construye el árbol que une todos los cofres con el mínimo cable.
4. DFS. Recorre ese árbol y saca el orden de visita.
5. Salida. Escribe el orden de visita en el archivo de resultado y calcula la longitud total de la ruta.
6. Transposición. `transponer_coordenadas.cpp` convierte `ruta.csv` desde la referencia 2048 × 2048 al ancho y alto de una imagen. La web aplica esta misma fórmula al cargar el mapa y muestra las coordenadas resultantes.

Para construir el ejecutable nativo de transposición:

```bash
make transponer
./bin/transponer ruta.csv ruta_adaptada.csv ANCHO ALTO 2048 2048 datos/posiciones.csv
```

La interfaz web carga automáticamente `mapa_2048.png` y permite descargar `ruta_adaptada.csv` con la salida correspondiente a ese mapa.
