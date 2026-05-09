# =========================
# SOLUCIONADOR DE PROGRAMACIÓN LINEAL
# =========================
# Implementa el método simplex usando PuLP
# Objetivo: Maximizar Z = 5000*X1 + 2500*X2 + 1000*X3
# Sujeto a restricciones de capacidad y jerarquía

import pandas as pd
import os
from pulp import LpMaximize, LpProblem, LpVariable, value


class OptimizationModel:
    """Modelo de Programación Lineal para Optimización de Ventas"""
    
    @staticmethod
    def load_data_from_csv():
        """
        Carga datos del CSV y calcula coeficientes reales
        
        Returns:
            dict: Con claves 'c1', 'c2', 'c3' (ganancias promedio por categoría)
                  y 'x1', 'x2', 'x3' (cantidad de transacciones por categoría)
        """
        try:
            # Busca el CSV en diferentes rutas
            csv_paths = [
                "data/sales_data_classified_2.csv",
                "../data/sales_data_classified_2.csv",
                "../../data/sales_data_classified_2.csv"
            ]
            
            df = None
            for path in csv_paths:
                if os.path.exists(path):
                    df = pd.read_csv(path)
                    break
            
            if df is None:
                # Si no encuentra el CSV, retorna valores por defecto
                return {
                    'c1': 5000, 'c2': 2500, 'c3': 1000,
                    'x1': None, 'x2': None, 'x3': None,
                    'from_csv': False
                }
            
            # Calcula ganancia promedio por categoría
            profit_by_category = df.groupby("Category")["Transaction_Profit"].mean()
            
            # Cuenta transacciones por categoría
            count_by_category = df.groupby("Category").size()
            
            # Extrae valores
            c1 = profit_by_category.get("Senior", 5000)
            c2 = profit_by_category.get("Junior", 2500)
            c3 = profit_by_category.get("Aprendiz", 1000)
            
            x1 = count_by_category.get("Senior", 0)
            x2 = count_by_category.get("Junior", 0)
            x3 = count_by_category.get("Aprendiz", 0)
            
            return {
                'c1': round(float(c1), 2),
                'c2': round(float(c2), 2),
                'c3': round(float(c3), 2),
                'x1': int(x1),
                'x2': int(x2),
                'x3': int(x3),
                'from_csv': True
            }
        except Exception as e:
            print(f"Error cargando CSV: {e}")
            return {
                'c1': 5000, 'c2': 2500, 'c3': 1000,
                'x1': None, 'x2': None, 'x3': None,
                'from_csv': False
            }
    
    def __init__(self, c1=None, c2=None, c3=None, max_total=None):
        """
        Inicializa el modelo de optimización
        
        Si no se proporcionan c1, c2, c3 o max_total, los carga automáticamente del CSV
        
        Args:
            c1: Coeficiente para X1 (Senior), si None carga del CSV
            c2: Coeficiente para X2 (Junior), si None carga del CSV
            c3: Coeficiente para X3 (Aprendiz), si None carga del CSV
            max_total: Restricción de capacidad total máxima, si None usa suma de datos reales
        """
        # Si no se proporcionan parámetros, carga del CSV
        if c1 is None or c2 is None or c3 is None:
            data = self.load_data_from_csv()
            self.c1 = c1 if c1 is not None else data['c1']
            self.c2 = c2 if c2 is not None else data['c2']
            self.c3 = c3 if c3 is not None else data['c3']
            
            # Usa la suma de todas las transacciones como max_total por defecto
            if max_total is None:
                total = (data['x1'] or 0) + (data['x2'] or 0) + (data['x3'] or 0)
                self.max_total = max(total, 3000)  # Mínimo 3000
            else:
                self.max_total = max_total
            
            self.data_from_csv = data
        else:
            self.c1 = c1
            self.c2 = c2
            self.c3 = c3
            self.max_total = max_total or 3000
            self.data_from_csv = None
        
        self.model = None
        self.x1_var = None
        self.x2_var = None
        self.x3_var = None
    
    def create_model(self):
        """Crea el modelo de optimización con PuLP"""
        self.model = LpProblem(name="sales_optimization", sense=LpMaximize)
        
        # Variables de decisión (no negativas)
        self.x1_var = LpVariable(name="X1_Senior", lowBound=0)
        self.x2_var = LpVariable(name="X2_Junior", lowBound=0)
        self.x3_var = LpVariable(name="X3_Aprendiz", lowBound=0)
        
        # Función objetivo: Maximizar Z = c1*X1 + c2*X2 + c3*X3
        self.model += (
            self.c1 * self.x1_var + self.c2 * self.x2_var + self.c3 * self.x3_var,
            "Total_Incentivos"
        )
        
        # Restricción 1: Restricción de capacidad
        self.model += (
            self.x1_var + self.x2_var + self.x3_var <= self.max_total,
            "Restriccion_Capacidad"
        )
        
        # Restricción 2: Restricción de jerarquía - Senior >= Junior
        self.model += (
            self.x1_var >= self.x2_var,
            "Senior_vs_Junior"
        )
        
        # Restricción 3: Restricción de jerarquía - Senior >= 2*Aprendiz
        self.model += (
            self.x1_var >= 2 * self.x3_var,
            "Senior_vs_Aprendiz"
        )
        
        # Restricción 4: Restricción de jerarquía - Junior >= 2*Aprendiz
        self.model += (
            self.x2_var >= 2 * self.x3_var,
            "Junior_vs_Aprendiz"
        )
    
    def get_mathematical_model(self):
        """
        Retorna el modelo matemático completo con los datos cargados
        
        Returns:
            dict: Modelo matemático formateado con coeficientes y restricciones
        """
        model_info = {
            "funcion_objetivo": f"Maximizar: Z = {self.c1}*X1 + {self.c2}*X2 + {self.c3}*X3",
            "coeficientes": {
                "c1 (Senior)": self.c1,
                "c2 (Junior)": self.c2,
                "c3 (Aprendiz)": self.c3
            },
            "restricciones": {
                "capacidad_total": f"X1 + X2 + X3 ≤ {self.max_total}",
                "senior_vs_junior": "X1 ≥ X2",
                "senior_vs_aprendiz": "X1 ≥ 2*X3",
                "junior_vs_aprendiz": "X2 ≥ 2*X3",
                "no_negatividad": "X1, X2, X3 ≥ 0"
            },
            "variables_decision": {
                "X1": "Paquetes/transacciones optimizadas para Senior",
                "X2": "Paquetes/transacciones optimizadas para Junior",
                "X3": "Paquetes/transacciones optimizadas para Aprendiz"
            }
        }
        
        # Agrega datos reales si vinieron del CSV
        if self.data_from_csv:
            model_info["datos_reales_csv"] = {
                "ganancias_promedio": {
                    "senior": self.c1,
                    "junior": self.c2,
                    "aprendiz": self.c3
                },
                "transacciones_registradas": {
                    "senior": self.data_from_csv.get('x1'),
                    "junior": self.data_from_csv.get('x2'),
                    "aprendiz": self.data_from_csv.get('x3')
                },
                "total_transacciones": (self.data_from_csv.get('x1') or 0) + 
                                      (self.data_from_csv.get('x2') or 0) + 
                                      (self.data_from_csv.get('x3') or 0)
            }
        
        return model_info
    
    def solve_complete(self):
        """
        Resuelve el modelo y retorna toda la información:
        1. Modelo matemático
        2. Punto óptimo (X1, X2, X3)
        3. Solución óptima (Z)
        
        Returns:
            dict: Con estructura modelo + punto_optimo + solucion_optima
        """
        if self.model is None:
            self.create_model()
        
        # Resuelve el problema
        self.model.solve()
        
        # Verifica el estado de la solución
        status = self.model.status
        
        if status != 1:  # 1 = solución óptima encontrada
            return {
                "status": "infactible",
                "mensaje": "No se encontró solución óptima",
                "modelo_matematico": self.get_mathematical_model(),
                "punto_optimo": None,
                "solucion_optima": None
            }
        
        # Obtiene valores optimizados
        x1_val = round(value(self.x1_var), 2)
        x2_val = round(value(self.x2_var), 2)
        x3_val = round(value(self.x3_var), 2)
        z_val = round(value(self.model.objective), 2)
        
        # Extrae análisis de sensibilidad
        sensitivity_info = self.get_sensitivity_analysis()
        
        # Retorna información completa
        return {
            "status": "optimo",
            "modelo_matematico": self.get_mathematical_model(),
            "punto_optimo": {
                "X1_Senior": x1_val,
                "X2_Junior": x2_val,
                "X3_Aprendiz": x3_val,
                "descripcion": "Valores optimizados de transacciones/paquetes por categoría"
            },
            "solucion_optima": {
                "Z": z_val,
                "descripcion": "Ganancia máxima total",
                "formula": f"Z = {self.c1}×{x1_val} + {self.c2}×{x2_val} + {self.c3}×{x3_val} = {z_val}"
            },
            "verificacion_restricciones": {
                "capacidad_total": f"{x1_val} + {x2_val} + {x3_val} = {x1_val + x2_val + x3_val} ≤ {self.max_total}",
                "senior_vs_junior": f"{x1_val} ≥ {x2_val} ✓" if x1_val >= x2_val else f"{x1_val} < {x2_val} ✗",
                "senior_vs_aprendiz": f"{x1_val} ≥ 2×{x3_val} ({2*x3_val}) ✓" if x1_val >= 2*x3_val else f"{x1_val} < {2*x3_val} ✗",
                "junior_vs_aprendiz": f"{x2_val} ≥ 2×{x3_val} ({2*x3_val}) ✓" if x2_val >= 2*x3_val else f"{x2_val} < {2*x3_val} ✗"
            },
            "sensibilidad": sensitivity_info
        }
    
    def solve(self):
        """
        Resuelve el problema de optimización
        
        Returns:
            dict: Solución con valores de X1, X2, X3 y valor objetivo Z
                  Incluye datos reales del CSV si están disponibles
        """
        if self.model is None:
            self.create_model()
        
        # Resuelve el problema
        self.model.solve()
        
        # Verifica el estado de la solución
        status = self.model.status
        
        if status != 1:  # 1 = solución óptima encontrada
            return {
                "X1": 0,
                "X2": 0,
                "X3": 0,
                "Z": 0,
                "status": "infactible"
            }
        
        # Extrae los resultados
        result = {
            "X1": round(value(self.x1_var), 2),
            "X2": round(value(self.x2_var), 2),
            "X3": round(value(self.x3_var), 2),
            "Z": round(value(self.model.objective), 2),
            "status": "optimo",
            "coeficientes": {
                "c1": self.c1,
                "c2": self.c2,
                "c3": self.c3
            },
            "from_csv": self.data_from_csv is not None
        }
        
        # Si se cargaron datos del CSV, incluye información adicional
        if self.data_from_csv:
            result["datos_reales"] = {
                "senior_transacciones": self.data_from_csv.get('x1'),
                "junior_transacciones": self.data_from_csv.get('x2'),
                "aprendiz_transacciones": self.data_from_csv.get('x3')
            }
        
        return result
    
    def get_sensitivity_analysis(self):
        """
        Extrae información de análisis de sensibilidad del modelo resuelto
        
        Incluye:
        - Precios sombra (shadow prices / dual values)
        - Costos reducidos (reduced costs)
        
        Returns:
            dict: Información completa de sensibilidad
        """
        if self.model is None or self.model.status != 1:
            return {"error": "Modelo no resuelto o infactible"}
        
        sensitivity = {
            "precios_sombra": {},
            "costos_reducidos": {},
            "variables": {}
        }
        
        # Extrae precios sombra (shadow prices) de las restricciones
        for constraint in self.model.constraints.values():
            constraint_name = constraint.name
            shadow_price = constraint.pi
            sensitivity["precios_sombra"][constraint_name] = round(shadow_price, 4) if shadow_price else 0
        
        # Extrae costos reducidos (reduced costs) de las variables
        sensitivity["costos_reducidos"]["X1"] = round(self.x1_var.dj, 4) if self.x1_var.dj else 0
        sensitivity["costos_reducidos"]["X2"] = round(self.x2_var.dj, 4) if self.x2_var.dj else 0
        sensitivity["costos_reducidos"]["X3"] = round(self.x3_var.dj, 4) if self.x3_var.dj else 0
        
        # Información de variables
        sensitivity["variables"]["X1"] = {
            "valor": round(value(self.x1_var), 2),
            "costo_reducido": round(self.x1_var.dj, 4) if self.x1_var.dj else 0,
            "en_base": self.x1_var.dj == 0 or abs(self.x1_var.dj) < 0.0001
        }
        sensitivity["variables"]["X2"] = {
            "valor": round(value(self.x2_var), 2),
            "costo_reducido": round(self.x2_var.dj, 4) if self.x2_var.dj else 0,
            "en_base": self.x2_var.dj == 0 or abs(self.x2_var.dj) < 0.0001
        }
        sensitivity["variables"]["X3"] = {
            "valor": round(value(self.x3_var), 2),
            "costo_reducido": round(self.x3_var.dj, 4) if self.x3_var.dj else 0,
            "en_base": self.x3_var.dj == 0 or abs(self.x3_var.dj) < 0.0001
        }
        
        return sensitivity
    
    def sensitivity_analysis(self, min_total, max_total, step):
        """
        Realiza análisis de sensibilidad variando la capacidad total
        
        Args:
            min_total: Valor de capacidad mínima
            max_total: Valor de capacidad máxima
            step: Tamaño del paso para la iteración
        
        Returns:
            list: Lista de resultados para cada valor de capacidad
        """
        results = []
        
        # Itera a través del rango de capacidad
        current_total = min_total
        while current_total <= max_total:
            # Crea y resuelve el modelo para esta capacidad
            model = OptimizationModel(self.c1, self.c2, self.c3, current_total)
            solution = model.solve()
            
            results.append({
                "total": round(current_total, 2),
                "Z": solution["Z"]
            })
            
            current_total += step
        
        return results
