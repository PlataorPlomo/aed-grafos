// Ruta por todos los cofres desde una posición inicial (camino abierto, sin volver al inicio).
// Usa Prim (árbol de expansión mínimo) y DFS (recorrido en profundidad).
//
// Uso:  ./ruta X Y [cofres_nodos_43_10.csv]
#include <cstdlib>
#include <iostream>
#include <string>
#include "datos.h"
#include "dfs.h"
#include "prim.h"
#include "salida.h"

int main(int argc, char** argv) {
    if (argc < 3) {
        std::cerr << "Uso: ruta X Y [fichero.csv]\n";
        return 1;
    }
    char *finX, *finY;
    double xInicial = std::strtod(argv[1], &finX);
    double yInicial = std::strtod(argv[2], &finY);
    if (*finX != '\0' || *finY != '\0') {
        std::cerr << "X e Y deben ser numeros\n";
        return 1;
    }
    std::string fichero = (argc > 3) ? argv[3] : "cofres_nodos_43_10.csv";

    // 1) leer datos (el punto inicial queda en la posición 0)
    Cofres c = cargarCofres(fichero, xInicial, yInicial);

    if (c.cantidad() < 2) {
        std::cerr << "No hay cofres que visitar\n";
        return 1;
    }

    // 2) Prim desde el punto inicial
    ArbolPrim arbol = prim(c, 0);

    // 3) DFS sobre el árbol: ese orden es la ruta
    std::vector<int> orden = recorridoDFS(c, arbol.padre, 0);

    // 4) resultado
    std::cout << "Cofres visitados: " << orden.size() - 1 << "\n"
              << "Longitud de la ruta: " << longitudRuta(c, orden) << " px\n"
              << "Cable total del arbol de Prim: " << arbol.total << " px\n";
    guardarRuta(c, orden, "ruta.csv");
    return 0;
}
