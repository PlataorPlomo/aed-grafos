#pragma once
#include <vector>
#include "datos.h"

struct ArbolPrim {
    std::vector<int> padre;  // padre[i] = punto al que se engancha i (-1 para el inicio)
    double total;            // suma de todas las conexiones (cable total)
};

// Algoritmo de Prim: árbol de expansión mínimo empezando en 'inicio'.
ArbolPrim prim(const Cofres& c, int inicio);
