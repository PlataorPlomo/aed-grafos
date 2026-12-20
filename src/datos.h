#pragma once
#include <string>
#include <vector>

// Todos los puntos del problema. La posición 0 es el punto inicial; el resto son los cofres.
struct Cofres {
    std::vector<int> id;       // id del cofre (0 para el punto inicial)
    std::vector<double> x, y;  // coordenadas en píxeles del mapa
    int cantidad() const { return (int)x.size(); }
};

// Lee el CSV (id,x,y,tipo,zona) y añade el punto inicial como primer elemento.
Cofres cargarCofres(const std::string& fichero, double xInicial, double yInicial);
