// Transpone (reescala) las coordenadas de una ruta a otra resolución de imagen.
//
// Admite dos tipos de entrada:
//   a) un CSV que ya tiene columnas "x" e "y"  -> se escalan esas columnas.
//   b) un CSV con solo "orden,id" (como el ruta.csv del programa de rutas)
//      -> se buscan las coordenadas de cada id en el CSV de cofres y se añaden ya escaladas.
//
// Fórmula:  x_nueva = x * ANCHO_NUEVO / ANCHO_ORIGINAL
//           y_nueva = y * ALTO_NUEVO  / ALTO_ORIGINAL
//
// Compilar:  g++ -O2 -std=c++17 transponer_coordenadas.cpp -o transponer
// Uso:       ./transponer ENTRADA.csv SALIDA.csv ANCHO_NUEVO ALTO_NUEVO [ANCHO_ORIGINAL] [ALTO_ORIGINAL] [COFRES.csv]
// Ejemplo:   ./transponer ruta.csv ruta_1200.csv 1200 1200
//            (por defecto el original es 2048x2048 y los cofres están en cofres_nodos_43_10.csv)
#include <cstdlib>
#include <fstream>
#include <iomanip>
#include <iostream>
#include <map>
#include <sstream>
#include <string>
#include <utility>
#include <vector>
using namespace std;

// Parte una línea en campos separados por comas.
vector<string> separar(const string& linea) {
    vector<string> campos;
    string campo;
    stringstream ss(linea);
    while (getline(ss, campo, ',')) campos.push_back(campo);
    if (!linea.empty() && linea.back() == ',') campos.push_back("");
    return campos;
}

// Quita el \r de los finales de línea de Windows.
void limpiar(string& s) {
    while (!s.empty() && (s.back() == '\r' || s.back() == '\n')) s.pop_back();
}

int buscarColumna(const vector<string>& cabecera, const string& nombre) {
    for (size_t i = 0; i < cabecera.size(); i++)
        if (cabecera[i] == nombre) return (int)i;
    return -1;
}

int main(int argc, char** argv) {
    if (argc < 5) {
        cerr << "Uso: transponer ENTRADA.csv SALIDA.csv ANCHO_NUEVO ALTO_NUEVO "
                "[ANCHO_ORIGINAL=2048] [ALTO_ORIGINAL=2048] [COFRES.csv]\n";
        return 1;
    }
    string entrada = argv[1], salida = argv[2];
    double anchoNuevo = atof(argv[3]), altoNuevo = atof(argv[4]);
    double anchoOrig = argc > 5 ? atof(argv[5]) : 2048;
    double altoOrig  = argc > 6 ? atof(argv[6]) : 2048;
    string cofres = argc > 7 ? argv[7] : "cofres_nodos_43_10.csv";

    if (anchoNuevo <= 0 || altoNuevo <= 0 || anchoOrig <= 0 || altoOrig <= 0) {
        cerr << "Las dimensiones deben ser mayores que 0.\n";
        return 1;
    }
    double escalaX = anchoNuevo / anchoOrig;
    double escalaY = altoNuevo / altoOrig;

    ifstream in(entrada);
    if (!in) { cerr << "No se pudo abrir " << entrada << "\n"; return 1; }
    string linea;
    getline(in, linea);
    limpiar(linea);
    vector<string> cabecera = separar(linea);
    int colX = buscarColumna(cabecera, "x");
    int colY = buscarColumna(cabecera, "y");
    int colId = buscarColumna(cabecera, "id");

    ofstream out(salida);
    out << fixed << setprecision(2);
    int filas = 0, perdidas = 0;

    if (colX >= 0 && colY >= 0) {
        // Caso a): el CSV ya trae x e y
        out << linea << "\n";
        while (getline(in, linea)) {
            limpiar(linea);
            if (linea.empty()) continue;
            vector<string> c = separar(linea);
            if ((int)c.size() <= max(colX, colY)) { perdidas++; continue; }
            double x = stod(c[colX]) * escalaX;
            double y = stod(c[colY]) * escalaY;
            for (size_t i = 0; i < c.size(); i++) {
                if ((int)i == colX) out << x;
                else if ((int)i == colY) out << y;
                else out << c[i];
                out << (i + 1 < c.size() ? "," : "");
            }
            out << "\n";
            filas++;
        }
    } else if (colId >= 0) {
        // Caso b): solo hay ids, buscamos las coordenadas en el CSV de cofres
        ifstream fc(cofres);
        if (!fc) { cerr << "No se pudo abrir " << cofres << "\n"; return 1; }
        map<int, pair<double, double>> pos;
        string l;
        getline(fc, l);
        limpiar(l);
        vector<string> cab = separar(l);
        int ci = buscarColumna(cab, "id"), cx = buscarColumna(cab, "x"), cy = buscarColumna(cab, "y");
        if (ci < 0 || cx < 0 || cy < 0) { cerr << "El CSV de cofres necesita columnas id, x, y.\n"; return 1; }
        while (getline(fc, l)) {
            limpiar(l);
            if (l.empty()) continue;
            vector<string> c = separar(l);
            pos[stoi(c[ci])] = {stod(c[cx]), stod(c[cy])};
        }
        out << linea << ",x,y\n";
        while (getline(in, linea)) {
            limpiar(linea);
            if (linea.empty()) continue;
            vector<string> c = separar(linea);
            if ((int)c.size() <= colId) { perdidas++; continue; }
            auto it = pos.find(stoi(c[colId]));
            if (it == pos.end()) { cerr << "Aviso: id " << c[colId] << " no esta en " << cofres << "\n"; perdidas++; continue; }
            out << linea << "," << it->second.first * escalaX << "," << it->second.second * escalaY << "\n";
            filas++;
        }
    } else {
        cerr << "El CSV de entrada necesita columnas x,y o una columna id.\n";
        return 1;
    }

    cout << "Listo: " << filas << " filas escritas en " << salida << " (" << anchoOrig << "x" << altoOrig
         << " -> " << anchoNuevo << "x" << altoNuevo << ")";
    if (perdidas) cout << " | filas omitidas: " << perdidas;
    cout << "\n";
    return 0;
}
