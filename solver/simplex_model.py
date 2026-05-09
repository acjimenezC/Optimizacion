# =========================
# MODELO DE OPTIMIZACIÓN (SIMPLEX)
# =========================

import pandas as pd
from pulp import LpMaximize, LpProblem, LpVariable

# =========================
# 1. CARGAR DATOS CLASIFICADOS
# =========================
df = pd.read_csv("sales_data_classified.csv")

# =========================
# 2. CALCULAR GANANCIA PROMEDIO POR CATEGORÍA
# =========================
profit_by_category = df.groupby("Category")["Profit"].mean()

print("\nGanancia promedio por categoría:")
print(profit_by_category)

# Extraer valores
p_senior = profit_by_category["Senior"]
p_junior = profit_by_category["Junior"]
p_aprendiz = profit_by_category["Aprendiz"]

# =========================
# 3. CREAR MODELO
# =========================
model = LpProblem(name="optimizacion_ventas", sense=LpMaximize)

# Variables
x1 = LpVariable(name="Senior", lowBound=0)
x2 = LpVariable(name="Junior", lowBound=0)
x3 = LpVariable(name="Aprendiz", lowBound=0)

# =========================
# 4. FUNCIÓN OBJETIVO (REAL)
# =========================
model += (
    p_senior * x1 +
    p_junior * x2 +
    p_aprendiz * x3
)

# =========================
# 5. RESTRICCIONES
# =========================
model += (x1 + x2 + x3 <= 3000, "Total_Ventas")

model += (x1 >= x2, "Senior_vs_Junior")
model += (x1 >= 2 * x3, "Senior_vs_Aprendiz")
model += (x2 >= 2 * x3, "Junior_vs_Aprendiz")

# =========================
# 6. RESOLVER MODELO
# =========================
model.solve()

# =========================
# 7. RESULTADOS
# =========================
print("\nEstado:", model.status)

print("\nDistribución óptima:")
print(f"Senior: {x1.value()}")
print(f"Junior: {x2.value()}")
print(f"Aprendiz: {x3.value()}")

print("\nGanancia máxima:")
print(model.objective.value())