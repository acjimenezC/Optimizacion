// ============================================
// OPTIPY - JavaScript Principal
// ============================================

const API_URL = 'http://localhost:8000';

let currentSolution = null;
let previousSolution = null;
let charts = {};

// ============================================
// INICIALIZACIÓN
// ============================================

document.addEventListener('DOMContentLoaded', async () => {
    console.log('OPTIPY inicializándose...');
    updateStatusBar('Cargando datos iniciales...');
    
    // Cargar solución inicial
    await loadInitialSolution();
    
    // Configurar event listeners
    setupEventListeners();
    
    updateStatusBar('Listo para usar');
});

// ============================================
// CARGAR SOLUCIÓN INICIAL
// ============================================

async function loadInitialSolution() {
    try {
        const response = await fetch(`${API_URL}/solve-complete`);
        if (!response.ok) throw new Error('Error al cargar la solución inicial');
        
        const data = await response.json();
        currentSolution = data;
        
        // Mostrar sección 1: Modelo Matemático
        displayMathematicalModel(data);
        
        // Mostrar sección 2: Resultados
        displayResults(data);
        
        // Mostrar sección 4: Sensibilidad
        if (data.sensibilidad) {
            displaySensitivityAnalysis(data);
        }
        
    } catch (error) {
        console.error('Error:', error);
        updateStatusBar('Error al cargar datos iniciales');
        showError('No se pudo conectar con el servidor. Asegúrate que el backend está ejecutándose.');
    }
}

// ============================================
// SECCIÓN 1: MODELO MATEMÁTICO
// ============================================

function displayMathematicalModel(data) {
    const modelData = data.modelo_matematico;
    
    // Función Objetivo
    const objectiveHTML = `
        <p><strong>Z = ${modelData.coeficientes['c1 (Senior)']}·X1 + ${modelData.coeficientes['c2 (Junior)']}·X2 + ${modelData.coeficientes['c3 (Aprendiz)']}·X3</strong></p>
    `;
    document.getElementById('modelo-objetivo').innerHTML = objectiveHTML;
    
    // Variables de Decisión
    let variablesHTML = '';
    for (const [key, value] of Object.entries(modelData.variables_decision)) {
        variablesHTML += `
            <p><strong>${key}:</strong> ${value}</p>
        `;
    }
    document.getElementById('modelo-variables').innerHTML = variablesHTML;
    
    // Restricciones
    let restrictionsHTML = '';
    for (const [key, value] of Object.entries(modelData.restricciones)) {
        restrictionsHTML += `
            <p><strong>${key.replace(/_/g, ' ')}:</strong> ${value}</p>
        `;
    }
    document.getElementById('modelo-restricciones').innerHTML = restrictionsHTML;
    
    // Datos Reales del CSV
    if (modelData.datos_reales_csv) {
        const csvData = modelData.datos_reales_csv;
        const csvHTML = `
            <div style="display: grid; gap: 1rem;">
                <div>
                    <h4>Ganancias Promedio (del CSV)</h4>
                    <ul style="margin-left: 1.5rem; margin-top: 0.5rem;">
                        <li>Senior: <strong>$${csvData.ganancias_promedio.senior.toLocaleString()}</strong></li>
                        <li>Junior: <strong>$${csvData.ganancias_promedio.junior.toLocaleString()}</strong></li>
                        <li>Aprendiz: <strong>$${csvData.ganancias_promedio.aprendiz.toLocaleString()}</strong></li>
                    </ul>
                </div>
                <div>
                    <h4>Transacciones Registradas</h4>
                    <ul style="margin-left: 1.5rem; margin-top: 0.5rem;">
                        <li>Senior: <strong>${csvData.transacciones_registradas.senior}</strong> transacciones</li>
                        <li>Junior: <strong>${csvData.transacciones_registradas.junior}</strong> transacciones</li>
                        <li>Aprendiz: <strong>${csvData.transacciones_registradas.aprendiz}</strong> transacciones</li>
                        <li><strong>Total:</strong> ${csvData.total_transacciones} transacciones</li>
                    </ul>
                </div>
            </div>
        `;
        document.getElementById('modelo-datos-csv').innerHTML = csvHTML;
    }
    
    // Explicación automática
    const explanation = generateModelExplanation(modelData);
    document.getElementById('modelo-explicacion').textContent = explanation;
}

function generateModelExplanation(modelData) {
    const c1 = modelData.coeficientes['c1 (Senior)'];
    const c2 = modelData.coeficientes['c2 (Junior)'];
    const c3 = modelData.coeficientes['c3 (Aprendiz)'];
    
    let explanation = 'El modelo busca maximizar la ganancia total distribuyendo la capacidad entre tres roles: ';
    
    if (c1 > c2 && c1 > c3) {
        explanation += 'Senior (más rentable), Junior y Aprendiz. Dadas las restricciones de jerarquía, el modelo debe equilibrar la asignación respetando que Senior debe tener mayor o igual participación que Junior y Aprendiz.';
    } else if (c2 > c1 && c2 > c3) {
        explanation += 'Junior (más rentable), Senior y Aprendiz. ';
    } else {
        explanation += 'balanceando la rentabilidad de cada rol. ';
    }
    
    explanation += ' Los datos reales del CSV muestran la ganancia promedio y cantidad de transacciones de cada categoría.';
    
    return explanation;
}

// ============================================
// SECCIÓN 2: RESULTADOS ÓPTIMOS
// ============================================

function displayResults(data) {
    const punto = data.punto_optimo;
    const solucion = data.solucion_optima;
    const verificacion = data.verificacion_restricciones;
    
    // Punto Óptimo
    document.getElementById('result-x1').textContent = punto.X1_Senior.toLocaleString();
    document.getElementById('result-x2').textContent = punto.X2_Junior.toLocaleString();
    document.getElementById('result-x3').textContent = punto.X3_Aprendiz.toLocaleString();
    
    // Solución Óptima
    document.getElementById('result-z').textContent = `$${solucion.Z.toLocaleString()}`;
    document.getElementById('result-formula').textContent = solucion.formula;
    
    // Gráfico de Distribución
    createDistributionChart(punto);
    
    // Verificación de Restricciones
    let verificacionHTML = '';
    for (const [key, value] of Object.entries(verificacion)) {
        const isViolated = value.includes('✗');
        const html = `
            <div class="verification-item ${isViolated ? 'violated' : ''}">
                <span class="verification-text">${key.replace(/_/g, ' ')}</span>
                <span class="verification-status">${value}</span>
            </div>
        `;
        verificacionHTML += html;
    }
    document.getElementById('verification-list').innerHTML = verificacionHTML;
    
    // Interpretación Automática
    const interpretation = generateInterpretation(punto, solucion);
    document.getElementById('auto-interpretation').innerHTML = interpretation;
}

function createDistributionChart(punto) {
    const ctx = document.getElementById('distributionChart').getContext('2d');
    
    if (charts.distribution) {
        charts.distribution.destroy();
    }
    
    charts.distribution = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Senior (X1)', 'Junior (X2)', 'Aprendiz (X3)'],
            datasets: [{
                data: [punto.X1_Senior, punto.X2_Junior, punto.X3_Aprendiz],
                backgroundColor: [
                    '#2563eb',
                    '#7c3aed',
                    '#06b6d4'
                ],
                borderColor: '#ffffff',
                borderWidth: 2,
                hoverBorderWidth: 3
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        font: { size: 12, weight: 'bold' },
                        padding: 15,
                        usePointStyle: true
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const total = punto.X1_Senior + punto.X2_Junior + punto.X3_Aprendiz;
                            const percentage = ((context.parsed / total) * 100).toFixed(1);
                            return `${context.label}: ${context.parsed.toLocaleString()} (${percentage}%)`;
                        }
                    }
                }
            }
        }
    });
}

function generateInterpretation(punto, solucion) {
    const total = punto.X1_Senior + punto.X2_Junior + punto.X3_Aprendiz;
    const x1Percent = (punto.X1_Senior / total * 100).toFixed(1);
    const x2Percent = (punto.X2_Junior / total * 100).toFixed(1);
    const x3Percent = (punto.X3_Aprendiz / total * 100).toFixed(1);
    
    let interpretation = '<div style="display: flex; flex-direction: column; gap: 1rem;">';
    
    // Análisis de distribución
    if (punto.X1_Senior > punto.X2_Junior && punto.X1_Senior > punto.X3_Aprendiz) {
        interpretation += `<p>✅ <strong>La solución asigna la mayoría de recursos (${x1_Percent}%) al rol Senior</strong>, que es el más rentable según los datos. Esto maximiza la ganancia total.</p>`;
    } else if (punto.X2_Junior > punto.X1_Senior) {
        interpretation += `<p>✅ <strong>La solución asigna más recursos a Junior (${x2_Percent}%)</strong>, lo que refleja su mayor rentabilidad relativa.</p>`;
    } else {
        interpretation += `<p>✅ <strong>La solución es diversificada</strong>, distribuyendo recursos entre múltiples roles para maximizar la ganancia.</p>`;
    }
    
    // Capacidad utilizada
    if (total >= 0.95 * (punto.X1_Senior + punto.X2_Junior + punto.X3_Aprendiz + 100)) {
        interpretation += `<p><strong>La capacidad está completamente utilizada (${(total).toLocaleString()} unidades)</strong>, sugiriendo que es el cuello de botella.</p>`;
    }
    
    // Ganancia
    interpretation += `<p><strong>La ganancia máxima es de $${solucion.Z.toLocaleString()}</strong>, representando el mejor retorno posible bajo las restricciones dadas.</p>`;
    
    interpretation += '</div>';
    return interpretation;
}

// ============================================
// SECCIÓN 3: SIMULADOR
// ============================================

function setupEventListeners() {
    // Actualizadores de parámetros del simulador
    document.getElementById('sim-c1').addEventListener('input', (e) => {
        document.getElementById('sim-c1-display').textContent = e.target.value;
    });
    document.getElementById('sim-c2').addEventListener('input', (e) => {
        document.getElementById('sim-c2-display').textContent = e.target.value;
    });
    document.getElementById('sim-c3').addEventListener('input', (e) => {
        document.getElementById('sim-c3-display').textContent = e.target.value;
    });
    document.getElementById('sim-max-total').addEventListener('input', (e) => {
        document.getElementById('sim-max-total-display').textContent = e.target.value;
    });
    
    // Botón Simular
    document.getElementById('simulate-btn').addEventListener('click', runSimulation);
}

async function runSimulation() {
    const c1 = parseFloat(document.getElementById('sim-c1').value);
    const c2 = parseFloat(document.getElementById('sim-c2').value);
    const c3 = parseFloat(document.getElementById('sim-c3').value);
    const maxTotal = parseFloat(document.getElementById('sim-max-total').value);
    
    if (isNaN(c1) || isNaN(c2) || isNaN(c3) || isNaN(maxTotal)) {
        showError('Por favor, ingresa valores numéricos válidos');
        return;
    }
    
    updateStatusBar('Ejecutando simulación...');
    
    try {
        const response = await fetch(`${API_URL}/optimize`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                c1: c1,
                c2: c2,
                c3: c3,
                max_total: maxTotal
            })
        });
        
        if (!response.ok) throw new Error('Error en la simulación');
        
        const simulatedSolution = await response.json();
        previousSolution = currentSolution;
        currentSolution = simulatedSolution;
        
        // Mostrar resultados simulados
        displaySimulationResults(simulatedSolution);
        
        // Mostrar comparación
        displayComparison(previousSolution, simulatedSolution);
        
        // Actualizar sensibilidad si viene en la respuesta
        if (simulatedSolution.sensibilidad) {
            // Adaptar estructura para displaySensitivityAnalysis
            const adaptedData = {
                ...simulatedSolution,
                punto_optimo: {
                    X1_Senior: simulatedSolution.X1,
                    X2_Junior: simulatedSolution.X2,
                    X3_Aprendiz: simulatedSolution.X3
                },
                solucion_optima: {
                    Z: simulatedSolution.Z
                }
            };
            displaySensitivityAnalysis(adaptedData);
        }
        
        // Generar retroalimentación automática
        generateFeedback(previousSolution, simulatedSolution);
        
        updateStatusBar('Simulación completada');
        
    } catch (error) {
        console.error('Error:', error);
        updateStatusBar('Error durante la simulación');
        showError('Error al ejecutar la simulación');
    }
}

function displaySimulationResults(data) {
    document.getElementById('sim-result-x1').textContent = data.X1.toLocaleString();
    document.getElementById('sim-result-x2').textContent = data.X2.toLocaleString();
    document.getElementById('sim-result-x3').textContent = data.X3.toLocaleString();
    document.getElementById('sim-result-z').textContent = `$${data.Z.toLocaleString()}`;
}

function displayComparison(before, after) {
    const fields = ['X1', 'X2', 'X3', 'Z'];
    
    for (const field of fields) {
        const beforeVal = before[field] || 0;
        const afterVal = after[field] || 0;
        const change = afterVal - beforeVal;
        const percent = beforeVal !== 0 ? ((change / beforeVal) * 100).toFixed(1) : 0;
        
        document.getElementById(`comp-${field.toLowerCase()}-before`).textContent = beforeVal.toLocaleString();
        document.getElementById(`comp-${field.toLowerCase()}-after`).textContent = afterVal.toLocaleString();
        document.getElementById(`comp-${field.toLowerCase()}-change`).textContent = 
            `${change >= 0 ? '+' : ''}${change.toLocaleString()}`;
        document.getElementById(`comp-${field.toLowerCase()}-percent`).textContent = 
            `${percent >= 0 ? '+' : ''}${percent}%`;
    }
}

function generateFeedback(before, after) {
    const feedbackContainer = document.getElementById('auto-feedback');
    let feedbackHTML = '';
    
    const messages = [];
    
    // Cambio en solución
    const solutionChanged = before.X1 !== after.X1 || before.X2 !== after.X2 || before.X3 !== after.X3;
    if (solutionChanged) {
        messages.push({
            type: 'info',
            text: '🔄 La estrategia óptima cambió debido a los nuevos parámetros.'
        });
    }
    
    // Cambio en utilidad
    if (after.Z > before.Z) {
        const increase = ((after.Z - before.Z) / before.Z * 100).toFixed(1);
        messages.push({
            type: 'success',
            text: `📈 ¡Excelente! La ganancia total aumentó un ${increase}%.`
        });
    } else if (after.Z < before.Z) {
        const decrease = ((before.Z - after.Z) / before.Z * 100).toFixed(1);
        messages.push({
            type: 'danger',
            text: `📉 La ganancia disminuyó un ${decrease}%.`
        });
    } else {
        messages.push({
            type: 'warning',
            text: '➡️ La ganancia se mantiene sin cambios dentro del rango de sensibilidad.'
        });
    }
    
    // Cambio en distribución
    if (after.X1 > after.X2 && after.X1 > after.X3 && before.X2 > before.X3) {
        messages.push({
            type: 'info',
            text: '⚖️ La distribución se concentra más en el rol Senior.'
        });
    }
    
    // Capacidad limitante
    const total = after.X1 + after.X2 + after.X3;
    if (total >= after.max_total * 0.95) {
        messages.push({
            type: 'warning',
            text: '⚠️ La capacidad es el recurso limitante (precio sombra alto).'
        });
    }
    
    if (messages.length === 0) {
        messages.push({
            type: 'info',
            text: 'No hay cambios significativos con los nuevos parámetros.'
        });
    }
    
    // Renderizar mensajes
    feedbackHTML = messages.map(msg => 
        `<div class="feedback-message ${msg.type}">${msg.text}</div>`
    ).join('');
    
    feedbackContainer.innerHTML = feedbackHTML;
}

// ============================================
// SECCIÓN 4: SENSIBILIDAD AVANZADA
// ============================================

function displaySensitivityAnalysis(data) {
    const sensitivity = data.sensibilidad;
    
    // Precios Sombra
    let shadowPricesHTML = '';
    for (const [constraint, price] of Object.entries(sensitivity.precios_sombra)) {
        shadowPricesHTML += `
            <div class="sensitivity-item">
                <span class="sensitivity-item-label">${constraint.replace(/_/g, ' ')}</span>
                <span class="sensitivity-item-value">${price.toFixed(4)}</span>
            </div>
        `;
    }
    document.getElementById('shadow-prices-list').innerHTML = shadowPricesHTML;
    
    // Costos Reducidos
    let reducedCostsHTML = '';
    for (const [variable, cost] of Object.entries(sensitivity.costos_reducidos)) {
        const status = cost === 0 ? '✓ En la base' : '✗ No en la base';
        reducedCostsHTML += `
            <div class="sensitivity-item">
                <span class="sensitivity-item-label">${variable} <small>(${status})</small></span>
                <span class="sensitivity-item-value">${cost.toFixed(4)}</span>
            </div>
        `;
    }
    document.getElementById('reduced-costs-list').innerHTML = reducedCostsHTML;
    
    // Crear gráfico de sensibilidad
    createSensitivityChart(data);
    
    // Rangos de sensibilidad
    displaySensitivityRanges(sensitivity.variables);
    
    // Generar feedback de sensibilidad
    generateSensitivityFeedback(sensitivity);
}

function createSensitivityChart(data) {
    // Simular análisis de sensibilidad
    const capacities = [];
    const objectives = [];
    
    for (let cap = 500; cap <= 5000; cap += 500) {
        capacities.push(cap);
        // Aproximación: Z es aproximadamente proporcional a capacidad
        objectives.push(data.solucion_optima.Z * (cap / (data.punto_optimo.X1_Senior + data.punto_optimo.X2_Junior + data.punto_optimo.X3_Aprendiz)));
    }
    
    const ctx = document.getElementById('sensitivityChart').getContext('2d');
    
    if (charts.sensitivity) {
        charts.sensitivity.destroy();
    }
    
    charts.sensitivity = new Chart(ctx, {
        type: 'line',
        data: {
            labels: capacities.map(c => c.toLocaleString()),
            datasets: [{
                label: 'Ganancia Total (Z)',
                data: objectives,
                borderColor: '#2563eb',
                backgroundColor: 'rgba(37, 99, 235, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointRadius: 5,
                pointBackgroundColor: '#2563eb',
                pointBorderColor: '#ffffff',
                pointBorderWidth: 2,
                hoverPointRadius: 7
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    labels: { font: { size: 12, weight: 'bold' } }
                },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    titleFont: { size: 12, weight: 'bold' },
                    bodyFont: { size: 11 }
                }
            },
            scales: {
                x: {
                    title: { display: true, text: 'Capacidad Total', font: { weight: 'bold' } },
                    ticks: { font: { size: 10 } }
                },
                y: {
                    title: { display: true, text: 'Ganancia ($)', font: { weight: 'bold' } },
                    ticks: { 
                        font: { size: 10 },
                        callback: value => `$${value.toLocaleString()}`
                    }
                }
            }
        }
    });
}

function displaySensitivityRanges(variables) {
    let rangesHTML = '';
    
    for (const [variable, info] of Object.entries(variables)) {
        rangesHTML += `
            <div class="sensitivity-item">
                <span class="sensitivity-item-label">
                    <strong>${variable}</strong><br>
                    Valor actual: ${info.valor.toLocaleString()}
                </span>
                <span class="sensitivity-item-value">
                    Costo reducido: ${info.costo_reducido.toFixed(4)}
                    <br>
                    ${info.en_base ? '✓ En base' : '✗ Fuera base'}
                </span>
            </div>
        `;
    }
    
    document.getElementById('sensitivity-ranges').innerHTML = rangesHTML;
}

function generateSensitivityFeedback(sensitivity) {
    // Llamar a la IA del backend para generar feedback
    const feedbackContainer = document.querySelector('.sensitivity-feedback') || document.createElement('div');
    feedbackContainer.className = 'sensitivity-feedback';
    feedbackContainer.innerHTML = '<p>Analizando sensibilidad con IA...</p>';
    
    // Insertar después de rangos de sensibilidad si existe
    const rangesDiv = document.getElementById('sensitivity-ranges');
    if (rangesDiv && !rangesDiv.nextElementSibling?.classList.contains('sensitivity-feedback')) {
        rangesDiv.parentElement.appendChild(feedbackContainer);
    }
    
    fetch(`${API_URL}/ai-feedback-sensitivity`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(sensitivity)
    })
    .then(response => response.json())
    .then(data => {
        if (!data.success) {
            // Si falla la IA, usar feedback local
            console.warn(`IA no disponible: ${data.error}`);
            generateLocalSensitivityFeedback(sensitivity, feedbackContainer, data.error);
        } else {
            const feedback = data.ai_sensitivity_feedback || data.feedback;
            feedbackContainer.innerHTML = `
                <h4>Análisis Automático con IA</h4>
                <div class="ai-feedback-content">${feedback}</div>
            `;
        }
    })
    .catch(error => {
        console.error('Error al generar feedback de IA:', error);
        generateLocalSensitivityFeedback(sensitivity, feedbackContainer, error.message);
    });
}

function generateLocalSensitivityFeedback(sensitivity, container, errorReason = null) {
    const messages = [];
    
    // Mostrar razón del error de IA
    if (errorReason) {
        messages.push({
            type: 'info',
            text: `⚠️ ${errorReason}. Mostrando análisis local.`
        });
    }
    
    // Analizar precios sombra
    const precios = sensitivity.precios_sombra;
    const maxPrice = Math.max(...Object.values(precios));
    const bottleneck = Object.entries(precios).find(([_, price]) => price === maxPrice)?.[0];
    
    if (maxPrice > 1000) {
        messages.push({
            type: 'success',
            text: `🎯 La restricción "${bottleneck.replace(/_/g, ' ')}" es muy limitante (precio sombra: ${maxPrice.toFixed(2)}). Aumentarla generaría alta ganancia.`
        });
    } else if (maxPrice > 100) {
        messages.push({
            type: 'info',
            text: `⚠️ La restricción "${bottleneck.replace(/_/g, ' ')}" es moderadamente limitante (precio sombra: ${maxPrice.toFixed(2)}).`
        });
    } else {
        messages.push({
            type: 'info',
            text: `ℹ️ Ninguna restricción es muy limitante. Hay flexibilidad en el sistema.`
        });
    }
    
    // Analizar costos reducidos
    const costos = sensitivity.costos_reducidos;
    const variablesNoBasicas = Object.entries(costos).filter(([_, cost]) => cost !== 0);
    
    if (variablesNoBasicas.length > 0) {
        const maxCost = Math.min(...variablesNoBasicas.map(([_, cost]) => cost));
        const varMasLejana = variablesNoBasicas.find(([_, cost]) => cost === maxCost)?.[0];
        
        messages.push({
            type: 'warning',
            text: `❌ ${varMasLejana} NO está en la base (costo reducido: ${maxCost.toFixed(2)}). Incluirla requeriría modificar la solución.`
        });
    } else {
        messages.push({
            type: 'success',
            text: `✓ Todas las variables decisivas están en la base óptima.`
        });
    }
    
    // Recomendación estratégica
    const enBase = Object.entries(costos).filter(([_, cost]) => cost === 0).map(([var_, _]) => var_);
    if (enBase.length > 0) {
        const varsPrincipales = enBase.slice(0, 2).join(' y ');
        messages.push({
            type: 'info',
            text: `💡 Enfócate en optimizar ${varsPrincipales}, que son las variables clave en esta solución.`
        });
    }
    
    // Renderizar feedback
    const feedbackHTML = messages.map(msg => 
        `<div class="feedback-message ${msg.type}">${msg.text}</div>`
    ).join('');
    
    container.innerHTML = `<h4>Análisis Automático</h4>${feedbackHTML}`;
}

// ============================================
// UTILIDADES
// ============================================

function updateStatusBar(message) {
    document.getElementById('status-message').textContent = message;
    document.getElementById('status-timestamp').textContent = new Date().toLocaleTimeString('es-ES');
}

function showError(message) {
    const feedbackContainer = document.getElementById('auto-feedback');
    feedbackContainer.innerHTML = `<div class="feedback-message danger">❌ ${message}</div>`;
}
