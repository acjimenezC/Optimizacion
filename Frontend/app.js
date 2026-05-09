// ============================
// OPTIPY - JavaScript del Frontend
// ============================

const API_BASE_URL = 'http://localhost:8000';

// Instancias de gráficos
let distributionChart = null;
let sensitivityChart = null;

// ============================
// INICIALIZACIÓN
// ============================

document.addEventListener('DOMContentLoaded', function() {
    setupEventListeners();
    console.log('Plataforma OPTIPY Inicializada');
});

// ============================
// ESCUCHADORES DE EVENTOS
// ============================

function setupEventListeners() {
    // Entradas de coeficientes
    document.getElementById('c1').addEventListener('input', updateDisplay);
    document.getElementById('c2').addEventListener('input', updateDisplay);
    document.getElementById('c3').addEventListener('input', updateDisplay);
    document.getElementById('max-total').addEventListener('input', updateDisplay);

    // Botones
    document.getElementById('optimize-btn').addEventListener('click', runOptimization);
    document.getElementById('sensitivity-btn').addEventListener('click', runSensitivityAnalysis);

    // Inicializa pantalla
    updateDisplay();
}

function updateDisplay() {
    document.getElementById('c1-display').textContent = document.getElementById('c1').value;
    document.getElementById('c2-display').textContent = document.getElementById('c2').value;
    document.getElementById('c3-display').textContent = document.getElementById('c3').value;
    document.getElementById('max-total-display').textContent = document.getElementById('max-total').value;
}

// ============================
// OPTIMIZACIÓN
// ============================

async function runOptimization() {
    const btn = document.getElementById('optimize-btn');
    const spinner = document.getElementById('optimize-spinner');
    
    // Desactiva botón y muestra spinner
    btn.disabled = true;
    spinner.style.display = 'inline-block';

    try {
        const c1 = parseFloat(document.getElementById('c1').value);
        const c2 = parseFloat(document.getElementById('c2').value);
        const c3 = parseFloat(document.getElementById('c3').value);
        const max_total = parseFloat(document.getElementById('max-total').value);

        // Valida entradas
        if (!validateInputs(c1, c2, c3, max_total)) {
            alert('Por favor ingresa números positivos válidos');
            return;
        }

        // Llama a la API
        const response = await fetch(`${API_BASE_URL}/optimize`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                c1: c1,
                c2: c2,
                c3: c3,
                max_total: max_total
            })
        });

        if (!response.ok) {
            throw new Error(`Error en API: ${response.status}`);
        }

        const data = await response.json();
        displayResults(data);
        updateDistributionChart(data);

    } catch (error) {
        console.error('Error en optimización:', error);
        alert('Error al ejecutar optimización. Verifica que el backend esté en ejecución.');
    } finally {
        // Reactiva botón y oculta spinner
        btn.disabled = false;
        spinner.style.display = 'none';
    }
}

function displayResults(data) {
    document.getElementById('result-x1').textContent = data.X1.toFixed(2);
    document.getElementById('result-x2').textContent = data.X2.toFixed(2);
    document.getElementById('result-x3').textContent = data.X3.toFixed(2);
    document.getElementById('result-z').textContent = data.Z.toFixed(2);
}

// ============================
// ANÁLISIS DE SENSIBILIDAD
// ============================

async function runSensitivityAnalysis() {
    const btn = document.getElementById('sensitivity-btn');
    const spinner = document.getElementById('sensitivity-spinner');
    
    // Desactiva botón y muestra spinner
    btn.disabled = true;
    spinner.style.display = 'inline-block';

    try {
        const c1 = parseFloat(document.getElementById('c1').value);
        const c2 = parseFloat(document.getElementById('c2').value);
        const c3 = parseFloat(document.getElementById('c3').value);
        const min_total = parseFloat(document.getElementById('sens-min').value);
        const max_total = parseFloat(document.getElementById('sens-max').value);
        const step = parseFloat(document.getElementById('sens-step').value);

        // Valida entradas
        if (!validateSensitivityInputs(c1, c2, c3, min_total, max_total, step)) {
            alert('Por favor ingresa parámetros válidos para el análisis de sensibilidad');
            return;
        }

        // Llama a la API
        const response = await fetch(`${API_BASE_URL}/sensitivity`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                c1: c1,
                c2: c2,
                c3: c3,
                min_total: min_total,
                max_total: max_total,
                step: step
            })
        });

        if (!response.ok) {
            throw new Error(`Error en API: ${response.status}`);
        }

        const data = await response.json();
        updateSensitivityChart(data);

    } catch (error) {
        console.error('Error en análisis de sensibilidad:', error);
        alert('Error al ejecutar análisis de sensibilidad. Verifica que el backend esté en ejecución.');
    } finally {
        // Reactiva botón y oculta spinner
        btn.disabled = false;
        spinner.style.display = 'none';
    }
}

// ============================
// GRÁFICOS
// ============================

function updateDistributionChart(data) {
    const ctx = document.getElementById('distributionChart').getContext('2d');
    
    // Destruye gráfico anterior si existe
    if (distributionChart) {
        distributionChart.destroy();
    }

    const total = data.X1 + data.X2 + data.X3;
    
    distributionChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Senior (X1)', 'Junior (X2)', 'Aprendiz (X3)'],
            datasets: [{
                label: 'Paquetes Vendidos',
                data: [data.X1, data.X2, data.X3],
                backgroundColor: [
                    'rgba(102, 126, 234, 0.8)',
                    'rgba(245, 87, 108, 0.8)',
                    'rgba(248, 197, 34, 0.8)'
                ],
                borderColor: [
                    'rgba(102, 126, 234, 1)',
                    'rgba(245, 87, 108, 1)',
                    'rgba(248, 197, 34, 1)'
                ],
                borderWidth: 2,
                borderRadius: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            indexAxis: 'y',
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    padding: 12,
                    titleFont: { size: 14, weight: 'bold' },
                    bodyFont: { size: 13 },
                    displayColors: false,
                    callbacks: {
                        label: function(context) {
                            return 'Paquetes: ' + context.parsed.x.toFixed(2);
                        }
                    }
                }
            },
            scales: {
                x: {
                    beginAtZero: true,
                    grid: {
                        color: 'rgba(0, 0, 0, 0.05)'
                    },
                    ticks: {
                        font: { size: 11 }
                    }
                },
                y: {
                    ticks: {
                        font: { size: 12, weight: 'bold' }
                    }
                }
            }
        }
    });
}

function updateSensitivityChart(data) {
    const ctx = document.getElementById('sensitivityChart').getContext('2d');
    
    // Destruye gráfico anterior si existe
    if (sensitivityChart) {
        sensitivityChart.destroy();
    }

    // Extrae datos para gráfico
    const totals = data.map(point => point.total);
    const zValues = data.map(point => point.Z);

    sensitivityChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: totals.map(t => t.toFixed(0)),
            datasets: [{
                label: 'Incentivos Totales (Z)',
                data: zValues,
                borderColor: 'rgba(102, 126, 234, 1)',
                backgroundColor: 'rgba(102, 126, 234, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointRadius: 5,
                pointBackgroundColor: 'rgba(102, 126, 234, 1)',
                pointBorderColor: '#fff',
                pointBorderWidth: 2,
                pointHoverRadius: 7
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    display: true,
                    labels: {
                        font: { size: 12, weight: 'bold' },
                        padding: 15
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    padding: 12,
                    titleFont: { size: 13, weight: 'bold' },
                    bodyFont: { size: 12 },
                    callbacks: {
                        title: function(context) {
                            return 'Capacidad: ' + context[0].label;
                        },
                        label: function(context) {
                            return 'Z = ' + context.parsed.y.toFixed(2);
                        }
                    }
                }
            },
            scales: {
                x: {
                    title: {
                        display: true,
                        text: 'Capacidad Total (max_total)',
                        font: { size: 12, weight: 'bold' }
                    },
                    grid: {
                        color: 'rgba(0, 0, 0, 0.05)'
                    },
                    ticks: {
                        font: { size: 11 }
                    }
                },
                y: {
                    title: {
                        display: true,
                        text: 'Valor del Objetivo (Z)',
                        font: { size: 12, weight: 'bold' }
                    },
                    beginAtZero: true,
                    grid: {
                        color: 'rgba(0, 0, 0, 0.05)'
                    },
                    ticks: {
                        font: { size: 11 }
                    }
                }
            }
        }
    });
}

// ============================
// VALIDACIÓN
// ============================

function validateInputs(c1, c2, c3, max_total) {
    return (
        !isNaN(c1) && c1 > 0 &&
        !isNaN(c2) && c2 > 0 &&
        !isNaN(c3) && c3 > 0 &&
        !isNaN(max_total) && max_total > 0
    );
}

function validateSensitivityInputs(c1, c2, c3, min_total, max_total, step) {
    return (
        validateInputs(c1, c2, c3, max_total) &&
        !isNaN(min_total) && min_total > 0 &&
        !isNaN(step) && step > 0 &&
        min_total <= max_total
    );
}

// ============================
// FUNCIONES DE UTILIDAD
// ============================

function formatNumber(num) {
    return num.toFixed(2);
}

console.log('Frontend OPTIPY cargado exitosamente');
