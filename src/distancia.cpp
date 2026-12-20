#include "distancia.h"
#include <cmath>

double distancia(const Cofres& c, int a, int b) {
    double dx = c.x[a] - c.x[b];
    double dy = c.y[a] - c.y[b];
    return std::sqrt(dx * dx + dy * dy);
}
