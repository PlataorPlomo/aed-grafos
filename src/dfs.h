#pragma once
#include <vector>
#include "datos.h"

// Recorre en profundidad (DFS) el árbol dado por 'padre' empezando en 'inicio'.
// Devuelve los puntos en el orden en que se visitan (el primero es 'inicio').
std::vector<int> recorridoDFS(const Cofres& c, const std::vector<int>& padre, int inicio);
