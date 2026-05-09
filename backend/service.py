# =========================
# SERVICIO DE OPTIMIZACIÓN
# =========================
# Capa de lógica de negocios para operaciones de optimización
# Ahora integrada con datos del CSV

from solver.model import OptimizationModel


class OptimizationService:
    """Clase de servicio para manejar operaciones de optimización"""
    
    @staticmethod
    def optimize(c1: float = None, c2: float = None, c3: float = None, max_total: float = None) -> dict:
        """
        Ejecuta la optimización con los coeficientes y capacidad dados
        Si no se proporcionan parámetros, carga automáticamente del CSV
        
        Args:
            c1: Coeficiente para X1 (incentivo Senior), si None carga del CSV
            c2: Coeficiente para X2 (incentivo Junior), si None carga del CSV
            c3: Coeficiente para X3 (incentivo Aprendiz), si None carga del CSV
            max_total: Capacidad total máxima, si None carga del CSV
        
        Returns:
            dict: Resultado de optimización con valores X1, X2, X3 y Z
                  Incluye información sobre si se usaron datos del CSV
        """
        try:
            model = OptimizationModel(c1, c2, c3, max_total)
            solution = model.solve()
            return solution
        except Exception as e:
            return {
                "error": str(e),
                "X1": 0,
                "X2": 0,
                "X3": 0,
                "Z": 0,
                "from_csv": False
            }
    
    @staticmethod
    def optimize_with_defaults() -> dict:
        """
        Ejecuta la optimización cargando todos los datos del CSV
        
        Returns:
            dict: Resultado de optimización con datos reales
        """
        try:
            model = OptimizationModel()
            solution = model.solve()
            return solution
        except Exception as e:
            return {
                "error": str(e),
                "X1": 0,
                "X2": 0,
                "X3": 0,
                "Z": 0,
                "from_csv": False
            }
    
    @staticmethod
    def get_complete_solution() -> dict:
        """
        Retorna la solución completa incluyendo:
        1. Modelo matemático con datos reales del CSV
        2. Punto óptimo (X1, X2, X3)
        3. Solución óptima (Z)
        4. Verificación de restricciones
        
        Returns:
            dict: Solución completa con modelo + punto + solución
        """
        try:
            model = OptimizationModel()
            solution = model.solve_complete()
            return solution
        except Exception as e:
            return {
                "error": str(e),
                "status": "error"
            }
    
    
    @staticmethod
    def sensitivity_analysis(c1: float = None, c2: float = None, c3: float = None,
                            min_total: float = None, max_total: float = None, step: float = 100) -> list:
        """
        Ejecuta análisis de sensibilidad variando la capacidad total
        Si no se proporcionan c1, c2, c3, los carga del CSV
        
        Args:
            c1: Coeficiente para X1, si None carga del CSV
            c2: Coeficiente para X2, si None carga del CSV
            c3: Coeficiente para X3, si None carga del CSV
            min_total: Capacidad total mínima
            max_total: Capacidad total máxima
            step: Tamaño del paso para iteración
        
        Returns:
            list: Resultados para cada valor de capacidad
        """
        try:
            if min_total is None or max_total is None:
                # Si no se proporciona rango, crea un rango automático
                model_temp = OptimizationModel(c1, c2, c3, None)
                if min_total is None:
                    min_total = 100
                if max_total is None:
                    max_total = model_temp.max_total
            
            model = OptimizationModel(c1, c2, c3, max_total)
            results = model.sensitivity_analysis(min_total, max_total, step)
            return results
        except Exception as e:
            return []
