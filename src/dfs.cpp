#include "dfs.h"
#include "distancia.h"
#include <algorithm>

// Visita 'u', y después, uno a uno, todos sus hijos (del más cercano al más lejano).
static void visitar(const Cofres& c, std::vector<std::vector<int>>& hijos,
                    std::vector<int>& orden, int u) {
    orden.push_back(u);
    std::sort(hijos[u].begin(), hijos[u].end(), [&](int a, int b) {
        double da = distancia(c, u, a), db = distancia(c, u, b);
        if (da != db) return da < db;
        return a < b;
    });
    for (int h : hijos[u]) visitar(c, hijos, orden, h);
}

std::vector<int> recorridoDFS(const Cofres& c, const std::vector<int>& padre, int inicio) {
    int n = c.cantidad();

    // Damos la vuelta a "quién cuelga de quién": para cada punto, la lista de sus hijos.
    std::vector<std::vector<int>> hijos(n);
    for (int i = 0; i < n; i++)
        if (padre[i] != -1) hijos[padre[i]].push_back(i);

    std::vector<int> orden;
    orden.reserve(n);
    visitar(c, hijos, orden, inicio);
    return orden;
}
