#include "salida.h"
#include "distancia.h"
#include <fstream>

double longitudRuta(const Cofres &c, const std::vector<int> &orden)
{
    double total = 0;
    for (size_t i = 0; i + 1 < orden.size(); i++)
        total += distancia(c, orden[i], orden[i + 1]);
    return total;
}

void guardarRuta(const Cofres &c, const std::vector<int> &orden, const std::string &fichero)
{
    std::ofstream f(fichero);
    f << "orden,id\n";
    for (size_t i = 1; i < orden.size(); i++) // el 0 es el punto inicial, no se escribe
        f << i << "," << c.id[orden[i]] << "\n";
}
