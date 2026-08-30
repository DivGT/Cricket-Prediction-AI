# Cricket Prediction AI

A full-stack cricket match prediction web application built with Flask, SQLite, and scikit-learn. The application predicts match outcomes, displays comprehensive dashboard analytics, and provides match insights through an interactive web interface.

## What this project does

- **Predicts match winners** for different formats: T20, ODI, Test, and IPL
- **Displays analytics dashboard** with match statistics, trends, and model performance
- **Shows player, venue, and team insights** including form, head-to-head records, and performance metrics
- **Provides interactive features** including match search, ball-by-ball analysis, and venue statistics
- **Uses machine learning** trained on 5,000+ cricket match records with scikit-learn's RandomForestClassifier
- **Stores predictions** in SQLite database for historical tracking

## Tech Stack

- **Backend**: Python 3.11+, Flask, Flask-SQLAlchemy, Flask-CORS
- **Database**: SQLite (auto-created)
- **Frontend**: HTML5, CSS3, JavaScript, Bootstrap 5, Chart.js
- **Machine Learning**: scikit-learn, pandas, numpy, joblib
- **Model Accuracy**: 57% (test set) on cricket match prediction task

## Project Structure

```
Cricket-prediction-AI-main/
├── backend/
│   ├── app.py                 # Flask application & API routes
│   ├── ml_model.py            # Legacy ML model class (reference)
│   ├── train_model.py         # Model training script
│   ├── model.pkl              # Trained RandomForest model
│   ├── team_encoder.pkl       # Team name encoder
│   ├── venue_encoder.pkl      # Venue name encoder
│   ├── format_encoder.pkl     # Match format encoder
│   ├── model_test_accuracy.pkl # Model performance metrics
│   ├── data/
│   │   └── cricket_5000_dataset.csv  # Training dataset (5000 matches)
│   └── instance/              # Runtime database (auto-created)
│       └── cricket.db         # SQLite database
│
├── frontend/
│   ├── templates/
│   │   └── index.html         # Main web interface
│   └── static/
│       ├── css/
│       │   └── style.css      # Application styling
│       └── js/
│           └── app.js         # Frontend logic & API calls
│
├── .venv/                      # Python virtual environment
├── requirements.txt            # Python dependencies
├── README.md                   # This file
├── generate_dataset.py         # Dataset generation script
└── verify_setup.py             # Component verification script
```

## Setup Instructions

### Prerequisites
- Python 3.11+ (already installed on your machine)
- Windows, macOS, or Linux
- ~1.5 GB disk space for virtual environment and data

### One-Time Setup

1. **Open the project folder** in VS Code or your terminal:
   ```powershell
   cd "d:\My Space\GitHub Projects\Cricket-prediction-AI\Cricket-prediction-AI-main"
   ```

2. **Verify the virtual environment exists**:
   ```powershell
   # Check if .venv folder exists
   dir .venv
   ```
   If it doesn't exist, create it:
   ```powershell
   python -m venv .venv
   ```

3. **Activate the virtual environment**:
   ```powershell
   # On Windows (PowerShell)
   .\.venv\Scripts\Activate.ps1
   
   # If you get an execution policy error, use:
   .\.venv\Scripts\python.exe -m pip install --upgrade pip
   ```

4. **Install dependencies** (only if not already installed):
   ```powershell
   pip install -r requirements.txt
   ```
   
   Expected packages:
   - Flask (3.1.3+)
   - Flask-SQLAlchemy (3.1.1+)
   - Flask-CORS (6.0.5+)
   - scikit-learn (1.9.0+)
   - pandas (3.0.5+)
   - numpy (2.4.6+)
   - joblib (1.5.3+)

5. **Verify the setup** (optional but recommended):
   ```powershell
   python verify_setup.py
   ```
   
   Expected output:
   ```
   ✅ model.pkl (269,233,258 bytes)
   ✅ team_encoder.pkl 
   ✅ venue_encoder.pkl
   ✅ format_encoder.pkl
   ✅ model_test_accuracy.pkl - 57.00%
   ✅ Dataset found - 5000 rows, 13 columns
   ✅ ALL COMPONENTS VERIFIED SUCCESSFULLY
   ```

### Normal Usage (After Setup)

1. **Activate the virtual environment**:
   ```powershell
   .\.venv\Scripts\Activate.ps1
   ```

2. **Start the Flask application**:
   ```powershell
   python backend/app.py
   ```
   
   Expected output:
   ```
   ✅ Models loaded successfully!
   ✅ Dataset loaded: 5000 rows
   📊 Model test accuracy: 57.00%
   * Running on http://127.0.0.1:5000
   ```

3. **Open in your browser**:
   - Navigate to: **http://localhost:5000**
   - Click through the Dashboard, Prediction, Team Form, and other sections
   - Use the search bar to find teams or venues

4. **To make predictions**:
   - Click the "Prediction" tab
   - Select Team 1, Team 2, Venue, Toss Winner, Toss Decision, and Format
   - Click "Predict" to get the match winner and confidence score

5. **Stop the server**:
   - Press `Ctrl + C` in the terminal

6. **Deactivate the environment** (when finished):
   ```powershell
   deactivate
   ```

## API Endpoints

The Flask backend provides these REST API endpoints:

### Core Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/` | GET | Homepage (HTML) |
| `/api/teams` | GET | List all available teams |
| `/api/venues` | GET | List all available venues |
| `/api/predict` | POST | Predict match winner |
| `/api/sample_bundle` | GET | Get dashboard data & analytics |
| `/api/search` | GET | Search teams/venues/matches |

### Example API Calls

**Get Teams:**
```bash
curl http://localhost:5000/api/teams
```

**Make a Prediction:**
```bash
curl -X POST http://localhost:5000/api/predict \
  -H "Content-Type: application/json" \
  -d '{
    "team1": "India",
    "team2": "Australia",
    "venue": "MCG",
    "toss_winner": "India",
    "toss_decision": "bat",
    "format": "ODI"
  }'
```

**Expected prediction response:**
```json
{
  "winner": "India",
  "confidence": 65.43
}
```

## Features

### Dashboard
- Total matches analyzed
- Model accuracy percentage
- Teams and players count
- Accuracy trend chart (last 10 predictions)
- Match format distribution
- Recent predictions table

### Prediction Engine
- Input: Two teams, venue, toss info, match format
- Output: Predicted winner with confidence score
- Uses 12 features for decision-making
- ML Model: RandomForestClassifier with 500 estimators

### Team Form Analysis
- Win/loss records
- Average runs scored and conceded
- Recent match history
- Win rate percentage
- Performance trends

### Venue Insights
- Average scores at each venue
- Pitch type analysis
- Home advantage metrics
- Historical performance data

### Head-to-Head (H2H)
- Historical matchups between teams
- Head-to-head win ratios
- Recent encounters
- Trend analysis

### Ball-by-Ball Analysis
- Over-by-over breakdown
- Run rates and required rates
- Wicket loss tracking
- Match progression visualization

## Troubleshooting

### Issue: `.venv\Scripts\Activate.ps1 cannot be loaded`
**Solution**: Your execution policy may restrict scripts. Try:
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteS igned -Scope CurrentUser
```
Or use Python directly:
```powershell
.\.venv\Scripts\python.exe
```

### Issue: `ModuleNotFoundError: No module named 'flask'`
**Solution**: Ensure virtual environment is activated and dependencies are installed:
```powershell
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

### Issue: `Port 5000 already in use`
**Solution**: Change the port in `backend/app.py` last line:
```python
app.run(debug=True, port=5001)  # Use 5001 instead
```

### Issue: Dataset not found
**Solution**: Regenerate it:
```powershell
python generate_dataset.py
```

### Issue: Models not loading
**Solution**: Retrain the model:
```powershell
python backend/train_model.py
```

## Important Notes

- **Virtual Environment**: The `.venv` folder contains Python dependencies for this project only. It does NOT modify your global Python installation.
- **Database**: SQLite database (`cricket.db`) is created automatically in `backend/instance/` on first run.
- **Development Server**: Flask's debug server is for development only. Use a production WSGI server (Gunicorn, Waitress) for production deployment.
- **Model Accuracy**: 57% accuracy reflects the complexity of cricket prediction with limited features. Real predictions should use additional data (player stats, weather, pitch reports, etc.).
- **Dataset**: Contains synthetic but realistic cricket match records with team performance metrics.

## Team Collaboration

Originally developed collaboratively during Semester 4:

- **Divyanshu Gupta** – Core Developer (Architecture, Logic, & Modules)
- **Joel Koshy** – Co-Developer ([GitHub](https://github.com/Joel1234-cpu))
- **Gaurav Pal** – Frontend Developer
- **Gopal Nai** – Data Analyst

## Git & GitHub Notes

This repository has `.gitignore` rules that exclude:
- Virtual environment (`.venv/`)
- Python cache files (`__pycache__/`, `*.pyc`)
- Database files (`*.db`, `*.sqlite`)
- Model artifacts (`*.pkl` files) - except if you want to commit pre-trained models
- Instance folder (`backend/instance/`)

To version control the project:
```bash
git add .
git commit -m "Initial project setup"
git push origin main
```

## Future Enhancements

- Add weather and pitch condition data
- Integrate player performance statistics
- Implement user authentication
- Add match live-score integration
- Use deep learning models (LSTMs, Transformers)
- Create mobile app
- Deploy to cloud (AWS, Azure, Heroku)
- Add more cricket formats and leagues

## License

This is an educational project created for learning purposes.

---

**Last Updated**: August 30, 2026  
**Python Version**: 3.11.5  
**Status**: ✅ Fully Operational

