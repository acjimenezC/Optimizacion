# =========================
# APLICACIÓN FASTAPI
# =========================
# API REST para Optimización de Programación Lineal

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from backend.service import OptimizationService
from backend.ai_service import AIService

# Inicializa la aplicación FastAPI
app = FastAPI(
    title="OPTIPY - Optimización de Programación Lineal",
    description="API para Optimización de Ventas usando Método Simplex",
    version="1.0.0"
)

# Habilita CORS para comunicación con frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Permite todos los orígenes para desarrollo
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ===========================
# MODELOS DE SOLICITUD/RESPUESTA
# ===========================

class OptimizeRequest(BaseModel):
    """Modelo de solicitud para endpoint de optimización"""
    c1: float = 5000  # Coeficiente para X1 (Senior)
    c2: float = 2500  # Coeficiente para X2 (Junior)
    c3: float = 1000  # Coeficiente para X3 (Aprendiz)
    max_total: float = 3000  # Capacidad total máxima


class OptimizeResponse(BaseModel):
    """Modelo de respuesta para resultados de optimización"""
    X1: float  # Paquetes vendidos por Senior
    X2: float  # Paquetes vendidos por Junior
    X3: float  # Paquetes vendidos por Aprendiz
    Z: float   # Incentivos totales (valor objetivo)
    status: str = "optimo"


class SensitivityRequest(BaseModel):
    """Modelo de solicitud para análisis de sensibilidad"""
    c1: float = 5000
    c2: float = 2500
    c3: float = 1000
    min_total: float = 500
    max_total: float = 3000
    step: float = 250


class SensitivityDataPoint(BaseMode l):
    """Punto de datos individual en análisis de sensibilidad"""
    total: float
    Z: float


# ===========================
# ENDPOINTS DE LA API
# ===========================

@app.get("/", tags=["info"])
async def root():
    """Endpoint raíz - Información de la API"""
    return {
        "name": "OPTIPY - Optimización de Programación Lineal",
        "version": "1.0.0",
        "endpoints": {
            "optimize": "POST /optimize - Ejecuta una única optimización",
            "sensitivity": "POST /sensitivity - Ejecuta análisis de sensibilidad"
        }
    }


@app.post("/optimize", tags=["optimization"])
async def optimize(request: OptimizeRequest):
    """
    Ejecuta optimización con los coeficientes y capacidad especificados
    PLUS retorna análisis de sensibilidad actualizado
    
    **Modelo Matemático:**
    
    Maximizar: Z = c1*X1 + c2*X2 + c3*X3
    
    Sujeto a:
    - X1 + X2 + X3 ≤ max_total
    - X1 ≥ X2
    - X1 ≥ 2*X3
    - X2 ≥ 2*X3
    - X1, X2, X3 ≥ 0
    
    **Respuesta incluye:**
    - X1, X2, X3: Valores optimizados
    - Z: Valor objetivo
    - sensibilidad: Precios sombra y costos reducidos
    """
    from solver.model import OptimizationModel
    
    # Obtener optimización
    result = OptimizationService.optimize(
        c1=request.c1,
        c2=request.c2,
        c3=request.c3,
        max_total=request.max_total
    )
    
    # Calcular sensibilidad con el modelo actual
    model_obj = OptimizationModel(request.c1, request.c2, request.c3, request.max_total)
    model_obj.create_model()
    model_obj.model.solve()
    result["sensibilidad"] = model_obj.get_sensitivity_analysis()
    
    return result


@app.post("/sensitivity", tags=["analysis"])
async def sensitivity_analysis(request: SensitivityRequest):
    """
    Ejecuta análisis de sensibilidad variando la capacidad total
    
    Analiza cómo el valor objetivo cambia mientras la capacidad total varía
    entre min_total y max_total en intervalos de step
    """
    results = OptimizationService.sensitivity_analysis(
        c1=request.c1,
        c2=request.c2,
        c3=request.c3,
        min_total=request.min_total,
        max_total=request.max_total,
        step=request.step
    )
    return results


@app.get("/solve-complete", tags=["optimization"])
async def solve_complete():
    """
    Resuelve el problema de optimización COMPLETAMENTE mostrando:
    
    1. **MODELO MATEMÁTICO** con datos reales del CSV:
       - Función objetivo con coeficientes reales
       - Restricciones de capacidad y jerarquía
       - Datos reales cargados (ganancias y transacciones)
    
    2. **PUNTO ÓPTIMO** (X1, X2, X3):
       - Valores optimizados para cada categoría
    
    3. **SOLUCIÓN ÓPTIMA** (Z):
       - Ganancia máxima total
       - Fórmula con valores específicos
    
    4. **VERIFICACIÓN DE RESTRICCIONES**:
       - Confirma que la solución cumple todas las restricciones
    
    **Respuesta incluye estructura completa:**
    ```json
    {
      "status": "optimo",
      "modelo_matematico": { ... },
      "punto_optimo": { X1, X2, X3 },
      "solucion_optima": { Z, formula },
      "verificacion_restricciones": { ... }
    }
    ```
    """
    result = OptimizationService.get_complete_solution()
    return result


@app.get("/optimize-from-csv", tags=["optimization"])
async def optimize_from_csv():
    """
    Ejecuta optimización usando datos REALES cargados desde el CSV
    
    Automáticamente:
    - Carga sales_data_classified_2.csv
    - Calcula ganancia promedio por categoría (Senior, Junior, Aprendiz)
    - Cuenta cantidad de transacciones por categoría
    - Usa esos valores para optimizar
    
    **Respuesta incluye:**
    - X1, X2, X3: Valores optimizados
    - Z: Valor objetivo (ganancias máximas)
    - coeficientes: Ganancias reales cargadas del CSV
    - datos_reales: Cantidad de transacciones por categoría en el CSV
    - from_csv: True si se cargaron datos del CSV exitosamente
    """
    result = OptimizationService.optimize_with_defaults()
    return result


@app.get("/data", tags=["data"])
async def get_csv_data():
    """
    Retorna los datos extraídos del CSV
    
    Incluye:
    - Ganancias promedio por categoría
    - Cantidad de transacciones por categoría
    """
    from solver.model import OptimizationModel
    
    try:
        data = OptimizationModel.load_data_from_csv()
        return {
            "success": data['from_csv'],
            "coeficientes": {
                "senior (c1)": data['c1'],
                "junior (c2)": data['c2'],
                "aprendiz (c3)": data['c3']
            },
            "transacciones": {
                "senior": data['x1'],
                "junior": data['x2'],
                "aprendiz": data['x3']
            },
            "total_transacciones": (data['x1'] or 0) + (data['x2'] or 0) + (data['x3'] or 0)
        }
    except Exception as e:
        return {
            "success": False,
            "error": str(e)
        }


# ===========================
# VERIFICACIÓN DE SALUD
# ===========================

@app.get("/health", tags=["system"])
async def health_check():
    """Endpoint de verificación de salud"""
    return {"status": "healthy"}




@app.get("/ai-feedback", tags=["ai"])
async def ai_feedback():
    """
    Genera retroalimentación con IA a partir de la solución
    de optimización usando datos reales del CSV.
    """
    optimization_result = OptimizationService.optimize_with_defaults()
    feedback = AIService.generate_feedback(optimization_result)

    return {
        "optimization_result": optimization_result,
        "ai_feedback": feedback
    }


@app.post("/ai-feedback-sensitivity", tags=["ai"])
async def ai_feedback_sensitivity(request: dict):
    """
    Genera análisis de sensibilidad con IA o feedback local si falla
    
    Acepta los datos de sensibilidad y retorna análisis generado por IA.
    Si no hay clave de OpenAI o hay error, retorna indicador para usar feedback local.
    """
    result = AIService.generate_sensitivity_feedback(request)
    
    return {
        "success": result.get("success", False),
        "error": result.get("error"),
        "ai_sensitivity_feedback": result.get("feedback"),
        "feedback": result.get("feedback")
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
