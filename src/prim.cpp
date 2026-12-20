#include "prim.h"
#include "distancia.h"

ArbolPrim prim(const Cofres& c, int inicio) {
    int n = c.cantidad();

    std::vector<bool> conectado(n, false);         // ¿ya está en la red?
    std::vector<double> mejorDistancia(n, 1e18);   // lo cerca que está de la red
    ArbolPrim r;
    r.padre.assign(n, -1);                         // de quién cuelga
    r.total = 0;

    mejorDistancia[inicio] = 0;

    for (int vuelta = 0; vuelta < n; vuelta++) {
        // 1) el cofre de fuera más cercano a la red
        int elegido = -1;
        for (int i = 0; i < n; i++) {
            if (!conectado[i] && (elegido == -1 || mejorDistancia[i] < mejorDistancia[elegido]))
                elegido = i;
        }
        // 2) lo metemos en la red
        conectado[elegido] = true;
        r.total += mejorDistancia[elegido];

        // 3) actualizamos a los de fuera: ¿están más cerca gracias al nuevo?
        for (int i = 0; i < n; i++) {
            if (conectado[i]) continue;
            double d = distancia(c, elegido, i);
            if (d < mejorDistancia[i]) {
                mejorDistancia[i] = d;
                r.padre[i] = elegido;
            }
        }
    }
    return r;
}
