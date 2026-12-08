# Cricket Prediction AI

A full-stack cricket match prediction web app built with Flask, SQLite, and scikit-learn. The application predicts match outcomes, shows dashboard analytics, and provides match insights through a simple frontend interface.

## What this project does
- Predicts match winners for different formats such as T20, ODI, Test, and IPL
- Displays a dashboard with match analytics and team performance trends
- Shows player, venue, and head-to-head insights
- Uses a lightweight machine learning model trained from cricket match data

## Tech stack
- Backend: Python, Flask
- Database: SQLite
- Frontend: HTML, CSS, JavaScript
- Machine learning: scikit-learn, pandas, joblib

## Project structure
- backend/: Flask app, model loading logic, training script, local data files
- frontend/: HTML templates, CSS, and JavaScript for the UI
- instance/: local database and runtime artifacts

## Setup locally
1. Create and activate a virtual environment
   - `python -m venv .venv`
   - `.venv\Scripts\Activate.ps1`
2. Install dependencies
   - `pip install -r requirements.txt`
3. Train or regenerate the model files if they are missing
   - `python backend/train_model.py`
4. Start the app
   - `python backend/app.py`
5. Open your browser at `http://localhost:5000`


## Team Collaboration
Developed collaboratively during Semester 4:
* **Divyanshu Gupta** – Core Developer (Architecture, Logic, & Modules)
* **Joel Koshy** – Co-Developer ([Joel's GitHub Profile](https://github.com/Joel1234-cpu))
* **Gaurav Pal** – Frontend Developer ([Gaurav's GitHub Profile](https://github.com/Gpal4246-cpu))
* **Gopal Nai** – Data Anylist

## Important note for GitHub
This project contains local runtime files such as the SQLite database, trained model files, and dataset files. Those are excluded from Git by the ignore rules in this repository so they are not published to GitHub.





















