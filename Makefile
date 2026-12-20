CC = g++
override FLAGS += -O3 -Wextra -Wall -Wpedantic -Werror -MMD -MP -std=c++17 -Isrc

SRCS := $(wildcard src/*.cpp)
OBJS := $(patsubst src/%.cpp,obj/%.o,$(SRCS))
DEPS := $(wildcard obj/*.d)

TARGET := bin/ruta

# Prueba de Prim: usa todos los objetos salvo main.o (la prueba trae su propio main)
TEST_SRC := test/prueba_prim.cpp
TEST_BIN := bin/prueba_prim
LIB_OBJS := $(filter-out obj/main.o,$(OBJS))

# ifndef VERBOSE
# .SILENT:
# endif

$(TARGET): $(OBJS) | bin
	$(CC) $(FLAGS) $^ -o $(TARGET)

obj/%.o: src/%.cpp | obj
	$(CC) $(FLAGS) -c $< -o $@

$(TEST_BIN): $(TEST_SRC) $(LIB_OBJS) | bin
	$(CC) $(FLAGS) $^ -o $@

obj bin:
	mkdir -p $@

.PHONY: run prueba clean

# ARGS="X Y [fichero.csv]"
run: $(TARGET)
	$(TARGET) $(ARGS)

prueba: $(TEST_BIN)
	$(TEST_BIN)

clean:
	rm -f $(OBJS) $(DEPS) $(TARGET) $(TEST_BIN) bin/*.d ruta.csv

# TODO: añadir recetas de descarga de los datos que elijamos

# esto incluye las dependencias que genera el compilador al hacer los .o automaticamente
-include $(DEPS)