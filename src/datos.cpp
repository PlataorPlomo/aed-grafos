#include "datos.h"
#include <fstream>
#include <iostream>
#include <sstream>

Cofres cargarCofres(const std::string& fichero, double xInicial, double yInicial) {
    Cofres c;
    c.id.push_back(0);
    c.x.push_back(xInicial);
    c.y.push_back(yInicial);

    std::ifstream f(fichero);
    if (!f) {
        std::cerr << "No se pudo abrir " << fichero << "\n";
        return c;
    }
    std::string linea;
    std::getline(f, linea);  // primera línea: nombres de las columnas
    while (std::getline(f, linea)) {
        if (linea.empty()) continue;
        std::stringstream ss(linea);
        std::string id, x, y;
        std::getline(ss, id, ',');
        std::getline(ss, x, ',');
        std::getline(ss, y, ',');
        try {
            int idv = std::stoi(id);
            double xv = std::stod(x), yv = std::stod(y);
            c.id.push_back(idv);
            c.x.push_back(xv);
            c.y.push_back(yv);
        } catch (const std::exception&) {
            std::cerr << "Linea ignorada (mal formada): " << linea << "\n";
        }
    }
    return c;
}
