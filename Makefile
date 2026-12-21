CC = g++
override FLAGS += -O3 -Wextra -Wall -Wpedantic -Werror -MMD -MP -std=c++17 -Isrc

SRCS := $(wildcard src/*.cpp)
ROUTE_SRCS := $(filter-out src/transponer_coordenadas.cpp,$(SRCS))
ROUTE_OBJS := $(patsubst src/%.cpp,obj/%.o,$(ROUTE_SRCS))
TRANSPOSER_OBJ := obj/transponer_coordenadas.o
DEPS := $(wildcard obj/*.d)

TARGET := bin/ruta
TRANSPOSER_TARGET := bin/transponer

# Prueba de Prim: usa todos los objetos salvo main.o (la prueba trae su propio main)
TEST_SRC := test/prueba_prim.cpp
TEST_BIN := bin/prueba_prim
LIB_OBJS := $(filter-out obj/main.o,$(ROUTE_OBJS))

# ifndef VERBOSE
# .SILENT:
# endif

$(TARGET): $(ROUTE_OBJS) | bin
	$(CC) $(FLAGS) $^ -o $(TARGET)

$(TRANSPOSER_TARGET): $(TRANSPOSER_OBJ) | bin
	$(CC) $(FLAGS) $^ -o $(TRANSPOSER_TARGET)

obj/%.o: src/%.cpp | obj
	$(CC) $(FLAGS) -c $< -o $@

$(TEST_BIN): $(TEST_SRC) $(LIB_OBJS) | bin
	$(CC) $(FLAGS) $^ -o $@

obj bin:
	mkdir -p $@

.PHONY: all run transponer prueba clean

all: $(TARGET) $(TRANSPOSER_TARGET)

# ARGS="X Y [fichero.csv]"
run: $(TARGET)
	$(TARGET) $(ARGS)

transponer: $(TRANSPOSER_TARGET)

prueba: $(TEST_BIN)
	$(TEST_BIN)

clean:
	rm -f $(ROUTE_OBJS) $(TRANSPOSER_OBJ) $(DEPS) $(TARGET) $(TRANSPOSER_TARGET) $(TEST_BIN) bin/*.d ruta.csv

# TODO: añadir recetas de descarga de los datos que elijamos

# esto incluye las dependencias que genera el compilador al hacer los .o automaticamente
-include $(DEPS)