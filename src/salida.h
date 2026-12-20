#pragma once
#include <string>
#include <vector>
#include "datos.h"

// Longitud total de la ruta: suma de las distancias entre puntos consecutivos (sin volver al inicio).
double longitudRuta(const Cofres& c, const std::vector<int>& orden);

// Guarda la ruta en un CSV con las columnas orden,id (sin incluir el punto inicial).
void guardarRuta(const Cofres& c, const std::vector<int>& orden, const std::string& fichero);
