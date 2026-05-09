# OPTIPY - Linear Programming Optimization Platform

A complete web platform implementing a Linear Programming optimization model using the Simplex method, with a fully interactive frontend.

## 🎯 Objective

Optimize the number of packages sold by three types of marketing employees to maximize total incentives:

- **X1**: Senior (Incentive: 5000)
- **X2**: Junior (Incentive: 2500)
- **X3**: Aprendiz (Incentive: 1000)

## 📐 Mathematical Model

### Decision Variables

- **X1** = Packages sold by Senior
- **X2** = Packages sold by Junior
- **X3** = Packages sold by Aprendiz

### Objective Function

```
Maximize: Z = 5000*X1 + 2500*X2 + 1000*X3
```

### Constraints

1. **Capacity Constraint**:
   ```
   X1 + X2 + X3 ≤ max_total (default: 3000)
   ```

2. **Hierarchy Constraints**:
   ```
   X1 ≥ X2
   X1 ≥ 2*X3
   X2 ≥ 2*X3
   ```

3. **Non-negativity**:
   ```
   X1, X2, X3 ≥ 0
   ```

## 🧱 Architecture

```
OPTIPY/
├── backend/
│   ├── main.py          # FastAPI application
│   └── service.py       # Business logic
│
├── solver/
│   └── model.py         # PuLP optimization model
│
├── Frontend/
│   ├── index.html       # HTML structure
│   ├── styles.css       # Styling
│   └── app.js           # JavaScript logic
│
├── requirements.txt     # Python dependencies
└── README.md           # This file
```

## ⚙️ Tech Stack

### Backend
- **FastAPI** - Modern web framework
- **PuLP** - Linear programming solver
- **Python 3.8+**

### Frontend
- **HTML5** - Structure
- **CSS3** - Modern styling with gradients and animations
- **Vanilla JavaScript** - No frameworks
- **Chart.js** - Interactive charts

## 🚀 Installation

### 1. Install Python Dependencies

```bash
pip install -r requirements.txt
```

### 2. Verify Files Structure

Ensure all files are in their correct locations as shown in the architecture above.

## ▶️ Running the Application

### Start the Backend

```bash
cd "path\to\OPTIPY"
uvicorn backend.main:app --reload
```

The backend will run on `http://localhost:8000`

### Start the Frontend

Using VS Code Live Server extension:
1. Right-click on `Frontend/index.html`
2. Select "Open with Live Server"
3. The application will open at `http://127.0.0.1:5500`

Or use any HTTP server:
```bash
# Using Python
python -m http.server 8001 --directory Frontend
```

## 📊 API Endpoints

### 1. POST `/optimize`

Runs a single optimization with specified coefficients and capacity.

**Request:**
```json
{
    "c1": 5000,
    "c2": 2500,
    "c3": 1000,
    "max_total": 3000
}
```

**Response:**
```json
{
    "X1": 1500.0,
    "X2": 1500.0,
    "X3": 0.0,
    "Z": 10500000.0,
    "status": "optimal"
}
```

### 2. POST `/sensitivity`

Performs sensitivity analysis by varying total capacity.

**Request:**
```json
{
    "c1": 5000,
    "c2": 2500,
    "c3": 1000,
    "min_total": 500,
    "max_total": 3000,
    "step": 250
}
```

**Response:**
```json
[
    {
        "total": 500,
        "Z": 2500000.0
    },
    {
        "total": 750,
        "Z": 3750000.0
    },
    ...
]
```

### 3. GET `/health`

Health check endpoint.

**Response:**
```json
{
    "status": "healthy"
}
```

## 🎛️ Frontend Features

### Input Controls

- **Senior Incentive (c1)**: Coefficient for X1
- **Junior Incentive (c2)**: Coefficient for X2
- **Aprendiz Incentive (c3)**: Coefficient for X3
- **Max Total Capacity**: Constraint on total packages

### Buttons

- **🚀 Run Optimization**: Solves the model with current parameters
- **📈 Run Sensitivity Analysis**: Analyzes how results change with capacity variation

### Results Display

1. **Solution Table**: Shows X1, X2, X3, and Z values
2. **Distribution Chart**: Bar chart showing package distribution
3. **Sensitivity Chart**: Line chart showing Z vs. total capacity

## 🔄 Workflow

1. **Set Parameters**: Adjust incentive coefficients and capacity
2. **Run Optimization**: Click "Run Optimization" to solve
3. **View Results**: See the optimal distribution and total incentives
4. **Sensitivity Analysis**: Click "Run Sensitivity Analysis" to see how results change with capacity
5. **Modify & Analyze**: Change parameters and run again for different scenarios

## 🧪 Code Quality

- ✅ Modular structure separating concerns
- ✅ Clear comments and documentation
- ✅ No hardcoded values - all parameters are dynamic
- ✅ Proper error handling
- ✅ CORS enabled for frontend-backend communication
- ✅ Responsive design for mobile and desktop

## 📋 Features

- ✅ Interactive optimization solver
- ✅ Dynamic parameter adjustment
- ✅ Sensitivity analysis with variable ranges
- ✅ Real-time chart updates
- ✅ Loading indicators during computation
- ✅ Professional dashboard UI
- ✅ Complete mathematical model implementation
- ✅ RESTful API design
- ✅ Responsive mobile design

## 🐛 Troubleshooting

### Backend won't start

```bash
# Make sure you're in the correct directory
cd "path\to\OPTIPY"

# Try with python module
python -m uvicorn backend.main:app --reload

# Check if port 8000 is available
```

### Frontend can't connect to backend

1. Ensure backend is running on `http://localhost:8000`
2. Check browser console for CORS errors
3. Verify network connectivity

### PuLP solver issues

```bash
# Reinstall PuLP
pip uninstall pulp
pip install pulp==2.7.0
```

## 📝 Notes

- The solver uses PuLP's default solver (CBC)
- All constraints must be satisfied for a feasible solution
- The sensitivity analysis creates multiple model instances for efficiency
- Frontend uses vanilla JavaScript (no build step required)

## 📞 Support

For issues or improvements, check:
1. Backend logs in terminal
2. Browser console (F12)
3. API responses in network tab

## 📄 License

This project is provided as-is for educational purposes.

## 👨‍💻 Author

Senior Full-Stack Developer & Operations Research Expert

---

**Last Updated**: May 4, 2024
**Version**: 1.0.0
