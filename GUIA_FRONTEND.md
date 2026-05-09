# 🎯 OPTIPY - GUÍA COMPLETA DEL FRONTEND

## 📋 ÍNDICE
1. [Instalación y Ejecución](#instalación-y-ejecución)
2. [Estructura del Frontend](#estructura-del-frontend)
3. [Secciones de la Interfaz](#secciones-de-la-interfaz)
4. [Características Principales](#características-principales)
5. [Flujo de Uso](#flujo-de-uso)
6. [Explicaciones Automáticas](#explicaciones-automáticas)

---

## 🚀 INSTALACIÓN Y EJECUCIÓN

### PASO 1: Asegúrate que el Backend esté ejecutándose

```powershell
# En una terminal
cd c:\Users\USUARIO\Desktop\OPTIPY (1)
uvicorn backend.main:app --reload
```

**Debe mostrar:**
```
Uvicorn running on http://127.0.0.1:8000
```

### PASO 2: Ejecuta el Frontend

```powershell
# En otra terminal
cd c:\Users\USUARIO\Desktop\OPTIPY (1)\Frontend
python -m http.server 8080
```

### PASO 3: Abre en el navegador

```
http://localhost:8080/index_new.html
```

---

## 📁 ESTRUCTURA DEL FRONTEND

```
Frontend/
├── index_new.html          # HTML con 4 secciones principales
├── styles_new.css          # Estilos modernos y responsivos
└── app_new.js             # Lógica JavaScript e integraciones
```

### Archivos Antiguos (Mantener para compatibilidad)
```
Frontend/
├── index.html             # Frontend anterior
├── styles.css             # Estilos anteriores
└── app.js                 # JavaScript anterior
```

---

## 🎨 SECCIONES DE LA INTERFAZ

### 🔵 SECCIÓN 1: MODELO MATEMÁTICO

**¿Qué muestra?**
- Función objetivo con coeficientes REALES del CSV
- Variables de decisión explicadas
- Restricciones del problema
- Datos reales cargados (ganancias y transacciones por categoría)
- Explicación automática del modelo

**Ejemplo:**
```
FUNCIÓN OBJETIVO:
Maximizar: Z = 8234.56·X1 + 5123.45·X2 + 3456.78·X3

VARIABLES:
X1 = Paquetes optimizados para Senior
X2 = Paquetes optimizados para Junior
X3 = Paquetes optimizados para Aprendiz

DATOS REALES DEL CSV:
- Senior: $8234.56 ganancia promedio, 234 transacciones
- Junior: $5123.45 ganancia promedio, 156 transacciones
- Aprendiz: $3456.78 ganancia promedio, 89 transacciones
```

---

### 🟢 SECCIÓN 2: RESULTADO ÓPTIMO

**¿Qué muestra?**
- Punto óptimo (X1, X2, X3)
- Solución óptima (Z máximo)
- Gráfico de distribución (dona interactiva)
- Verificación de restricciones
- Interpretación automática

**Ejemplo de Salida:**
```
PUNTO ÓPTIMO:
X1 (Senior):   1600.5
X2 (Junior):    800.25
X3 (Aprendiz):  446.25

SOLUCIÓN ÓPTIMA:
Z = $18,567,845.23

FÓRMULA:
Z = 8234.56×1600.5 + 5123.45×800.25 + 3456.78×446.25 = $18,567,845.23

VERIFICACIÓN:
✓ Capacidad: 2847 ≤ 2847
✓ Senior ≥ Junior: 1600.5 ≥ 800.25
✓ Senior ≥ 2×Aprendiz: 1600.5 ≥ 892.5
✗ Junior ≥ 2×Aprendiz: 800.25 < 892.5
```

**Interpretación Automática:**
- Si un rol domina: "El modelo asigna la mayoría de recursos al rol más rentable (Senior)."
- Si es diversificado: "La solución es diversificada entre múltiples roles."
- Estado de capacidad: "La capacidad está completamente utilizada"

---

### 🟣 SECCIÓN 3: SIMULADOR (ANÁLISIS DE SENSIBILIDAD)

**¿Qué permite?**
- Modificar coeficientes (c1, c2, c3)
- Modificar capacidad total (max_total)
- Simular el nuevo escenario
- Ver comparación antes/después
- Recibir retroalimentación automática

**Ejemplo de Uso:**

1. **Cambia los parámetros:**
   ```
   Ganancia Senior: 5000 → 6000
   Ganancia Junior: 2500 → 3000
   Capacidad Total: 3000 → 4000
   ```

2. **Haz clic en "Simular Cambios"**

3. **Obtendrás:**
   - Nuevos valores: X1, X2, X3, Z
   - Tabla de comparación antes/después
   - Retroalimentación automática

**Ejemplo de Retroalimentación:**
- ✅ "¡Excelente! La ganancia total aumentó un 15.3%"
- 🔄 "La estrategia óptima cambió debido a los nuevos parámetros"
- ⚠️ "La capacidad es el recurso limitante"

---

### 📈 SECCIÓN 4: ANÁLISIS DE SENSIBILIDAD AVANZADO

**¿Qué muestra?**
- **Precios Sombra (Dual Values):** Cambio en Z por aumento unitario de capacidad
- **Costos Reducidos (Reduced Costs):** Penalización de hacer una variable no-básica
- **Gráfico de Sensibilidad:** Z vs Capacidad Total
- **Rangos de Sensibilidad:** Información por variable

**Interpretación:**

```
PRECIOS SOMBRA:
- Capacidad Total: 4567.89
  → Si aumentas capacidad en 1 unidad, Z aumenta en $4567.89
  
- Senior vs Junior: 0
  → Esta restricción no es limitante

COSTOS REDUCIDOS:
- X1: 0 (✓ En la base)
  → X1 está en la solución óptima
  
- X2: 234.56 (✗ Fuera base)
  → Para incluir X2, necesitarías reducir su costo en $234.56
```

---

## ⚙️ CARACTERÍSTICAS PRINCIPALES

### 1. **Carga de Datos Automática del CSV**
```javascript
- Carga sales_data_classified_2.csv automáticamente
- Calcula ganancias reales por categoría
- Cuenta transacciones registradas
- Usa estos valores en el modelo
```

### 2. **Gráficos Interactivos**
- **Distribución (Dona):** Muestra % de asignación
- **Sensibilidad (Línea):** Z vs Capacidad

### 3. **Interpretación en Lenguaje Natural**
```javascript
- Analiza puntos dominantes vs diversificación
- Explica si la capacidad es limitante
- Interpreta precios sombra
- Comunica cambios de sensibilidad
```

### 4. **Retroalimentación Automática**
```javascript
- Compara soluciones antes/después
- Calcula cambios porcentuales
- Genera mensajes según reglas definidas
```

---

## 🎯 FLUJO DE USO

### Opción A: **Usuario que quiere entender el modelo**

```
1. Abre la página
2. Ve SECCIÓN 1 (Modelo Matemático)
   → Lee qué es cada variable
   → Ve datos reales del CSV
   → Lee explicación automática
3. Ve SECCIÓN 2 (Resultado)
   → Entiende la solución óptima
   → Lee interpretación
   → Mira el gráfico
```

### Opción B: **Usuario que quiere explorar escenarios**

```
1. Abre la página
2. Ve SECCIÓN 2 (resultado inicial)
3. Baja a SECCIÓN 3 (Simulador)
4. Modifica parámetros
5. Haz clic "Simular Cambios"
6. Mira tabla de comparación
7. Lee retroalimentación automática
```

### Opción C: **Analista que estudia sensibilidad**

```
1. Ve SECCIÓN 4 (Análisis Avanzado)
2. Lee precios sombra
3. Estudia costos reducidos
4. Analiza gráfico de sensibilidad
5. Entiende qué restricción es cuello de botella
```

---

## 💡 EXPLICACIONES AUTOMÁTICAS

### Modelo Matemático

**Reglas:**
```javascript
if (c1 > c2 && c1 > c3) {
  → "Senior es el más rentable"
} else if (c2 > c1 && c2 > c3) {
  → "Junior es el más rentable"
}
```

### Resultado Óptimo

**Interpretación de Distribución:**
```javascript
if (X1 > 50% && X1 > X2 && X1 > X3) {
  → "El modelo asigna la mayoría de recursos a Senior"
} else if (X1+X2+X3 ≈ max_total) {
  → "La capacidad está completamente utilizada"
}
```

### Simulador

**Retroalimentación:**
```javascript
if (Z_nuevo > Z_anterior) {
  → "¡Excelente! La ganancia aumentó un X%"
}

if (X1_nuevo !== X1_anterior) {
  → "La estrategia óptima cambió"
}

if (total ≥ 0.95 × max_total) {
  → "La capacidad es el cuello de botella"
}
```

---

## 📊 EJEMPLO COMPLETO DE USO

### Escenario: Analizar Impacto de Cambio Salarial

**Situación:**
- La empresa aumenta el incentivo de Junior de $2500 a $3500
- Quiere saber si cambia la distribución óptima

**Pasos:**

1. **Abre la página** → Ves solución original
   ```
   X1: 1600.5
   X2: 800.25
   X3: 446.25
   Z: $18,567,845.23
   ```

2. **Baja a Simulador**

3. **Cambia c2** de 2500 a 3500

4. **Haz clic "Simular"**

5. **Obtendrás:**
   ```
   RESULTADOS SIMULADOS:
   X1: 1400.0 (↓ 200.5)
   X2: 1200.0 (↑ 399.75)
   X3: 400.0 (↓ 46.25)
   Z: $19,234,567.89 (↑ $666,722.66)
   
   TABLA DE COMPARACIÓN:
   Variable | Antes | Después | Cambio | Variación
   X1       | 1600  | 1400    | -200   | -12.5%
   X2       | 800   | 1200    | +400   | +50%
   X3       | 446   | 400     | -46    | -10.3%
   Z        | $18.5M| $19.2M  | +$667K | +3.6%
   
   RETROALIMENTACIÓN:
   🔄 La estrategia óptima cambió - ahora asigna más a Junior
   📈 ¡Excelente! La ganancia aumentó un 3.6%
   ⚖️ La distribución se concentra más en Junior (50% más)
   ```

6. **Conclusión:** El aumento de incentivo a Junior lo hace más atractivo, aumentando su participación y la ganancia total.

---

## 🔧 TROUBLESHOOTING

### "Error: Cannot fetch from localhost:8000"
**Solución:** Asegúrate que el backend esté corriendo
```powershell
uvicorn backend.main:app --reload
```

### "Los datos del CSV no cargan"
**Solución:** Verifica que `sales_data_classified_2.csv` existe en `data/`

### "Los gráficos no se muestran"
**Solución:** Recarga la página (Ctrl+R o F5)

### "CORS error"
**Solución:** El backend ya tiene CORS habilitado, pero puedes verificar en `backend/main.py`

---

## 📚 REFERENCIAS TÉCNICAS

### Métodos del Backend Utilizados

| Endpoint | Propósito |
|----------|-----------|
| `GET /solve-complete` | Carga solución inicial con modelo |
| `POST /optimize` | Simula con parámetros custom |
| `GET /data` | Obtiene datos del CSV |

### Algoritmo Simplex
- Implementado con **PuLP**
- Maximiza: `Z = c1*X1 + c2*X2 + c3*X3`
- Respeta todas las restricciones de jerarquía y capacidad

### Análisis de Sensibilidad
- **Shadow Prices (π):** Dual values de restricciones
- **Reduced Costs (dj):** Costos reducidos de variables
- **Rango de validez:** Cambios que mantienen la solución

---

## 🎓 CASOS DE USO

### Caso 1: Planeación de Recursos
> "¿Cuántos vendedores de cada tipo necesito si tengo una capacidad de 5000?"

**Solución:** Modifica `max_total` a 5000 en el simulador

### Caso 2: Análisis de Rentabilidad
> "¿Qué pasa si Junior se vuelve más rentable que Senior?"

**Solución:** Aumenta c2 > c1 en el simulador

### Caso 3: Identificar Cuello de Botella
> "¿Qué restricción limita más el crecimiento?"

**Solución:** Mira precios sombra en Sección 4

### Caso 4: Planificación Sensible
> "¿Qué rango de variación de ingresos no cambia la solución?"

**Solución:** Lee rangos de sensibilidad en Sección 4

---

## 📞 CONTACTO Y SOPORTE

Para reportar issues o sugerencias:
- Revisa `backend/main.py` y `app_new.js`
- Verifica logs en la consola del navegador (F12)
- Revisa logs del backend en terminal

---

**Versión:** 1.0.0  
**Última actualización:** Mayo 6, 2026  
**Desarrollador:** OPTIPY Team
