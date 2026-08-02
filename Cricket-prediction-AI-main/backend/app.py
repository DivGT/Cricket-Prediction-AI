from pathlib import Path
from datetime import date, timedelta

from flask import Flask, request, jsonify, render_template
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
import joblib
import numpy as np
import pandas as pd
import random

# APP CONFIG

BASE_DIR = Path(__file__).resolve().parent
TRAINING_DATA_PATH = BASE_DIR / "data" / "cricket_5000_dataset.csv"

app = Flask(__name__,
            template_folder="../frontend/templates",
            static_folder="../frontend/static")

CORS(app)

app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///cricket.db"
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

db = SQLAlchemy(app)

# LOAD MODEL + DATA

try:
    model = joblib.load(BASE_DIR / "model.pkl")
    team_encoder = joblib.load(BASE_DIR / "team_encoder.pkl")
    venue_encoder = joblib.load(BASE_DIR / "venue_encoder.pkl")
    format_encoder = joblib.load(BASE_DIR / "format_encoder.pkl")
    print("✅ Models loaded successfully!")
except Exception as e:
    print(f"❌ Model loading error: {e}")
    model = None

try:
    training_df = pd.read_csv(TRAINING_DATA_PATH)
    print(f"✅ Dataset loaded: {len(training_df)} rows")
except Exception as e:
    print(f"❌ Dataset error: {e}")
    training_df = pd.DataFrame()

# Load model test accuracy (pre-computed during training)
try:
    MODEL_ACCURACY = joblib.load(BASE_DIR / "model_test_accuracy.pkl")
    print(f"📊 Model test accuracy: {MODEL_ACCURACY:.2f}%")
except:
    MODEL_ACCURACY = 0.0
    print("⚠️ model_test_accuracy.pkl not found. Run train_model.py first.")

# DATABASE MODEL

class Match(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    team1 = db.Column(db.String(50))
    team2 = db.Column(db.String(50))
    venue = db.Column(db.String(100))
    toss_winner = db.Column(db.String(50))
    toss_decision = db.Column(db.String(10))
    match_format = db.Column(db.String(10))
    predicted_winner = db.Column(db.String(50))
    probability = db.Column(db.Float)

# FEATURE ENGINEERING

def prepare_features(data):
    df = pd.DataFrame([{
        "team1": team_encoder.transform([data["team1"]])[0],
        "team2": team_encoder.transform([data["team2"]])[0],
        "venue": venue_encoder.transform([data["venue"]])[0],
        "toss_winner": team_encoder.transform([data["toss_winner"]])[0],
        "toss_decision": 1 if data["toss_decision"] == "bat" else 0,
        "format": format_encoder.transform([data["format"]])[0],
        "team1_recent_win_pct": random.uniform(0.4, 0.9),
        "team2_recent_win_pct": random.uniform(0.4, 0.9),
        "head_to_head_win_ratio": random.uniform(0.4, 0.9),
        "venue_avg_score": random.randint(150, 220),
        "team1_avg_runs": random.randint(130, 200),
        "team2_avg_runs": random.randint(130, 200)
    }])

    return df

def prepare_features_from_dataset_row(row):
    df = pd.DataFrame([{
        "team1": team_encoder.transform([row["team1"]])[0],
        "team2": team_encoder.transform([row["team2"]])[0],
        "venue": venue_encoder.transform([row["venue"]])[0],
        "toss_winner": team_encoder.transform([row["toss_winner"]])[0],
        "toss_decision": 1 if row["toss_decision"] == "bat" else 0,
        "format": format_encoder.transform([row["format"]])[0],
        "team1_recent_win_pct": row["team1_recent_win_pct"],
        "team2_recent_win_pct": row["team2_recent_win_pct"],
        "head_to_head_win_ratio": row["head_to_head_win_ratio"],
        "venue_avg_score": row["venue_avg_score"],
        "team1_avg_runs": row["team1_avg_runs"],
        "team2_avg_runs": row["team2_avg_runs"]
    }])

    return df

# DATA GENERATION (10 ITEMS FIX)

def get_dataset_matches(limit=10):
    if training_df.empty or model is None:
        return []

    sample = training_df.sample(n=min(10, len(training_df)))
    matches = []

    for row in sample.to_dict(orient="records"):
        features = prepare_features_from_dataset_row(row)
        pred = model.predict(features)[0]
        prob = model.predict_proba(features).max()

        matches.append({
            "team1": row["team1"],
            "team2": row["team2"],
            "predicted_winner": team_encoder.inverse_transform([pred])[0],
            "actual_winner": row["winner"],
            "confidence": round(prob * 100, 2),
            "status": "Correct" if row["winner"] == team_encoder.inverse_transform([pred])[0] else "Incorrect"
        })

    return matches

def get_player_for_team(team):
    """Return a random player name from matches where 'team' was the winner."""
    if training_df.empty:
        return "Unknown"
    team_wins = training_df[training_df["winner"] == team]
    if not team_wins.empty:
        return team_wins["Player Name"].sample(1).iloc[0]
    # Fallback: pick any player who played for that team
    team_matches = training_df[(training_df["team1"] == team) | (training_df["team2"] == team)]
    if not team_matches.empty:
        return team_matches["Player Name"].sample(1).iloc[0]
    return "Unknown"

def compute_model_accuracy():
    global MODEL_ACCURACY
    try:
        acc = joblib.load(BASE_DIR / "model_test_accuracy.pkl")
        MODEL_ACCURACY = acc
        print(f"📊 Loaded test accuracy from training: {MODEL_ACCURACY:.2f}%")
    except Exception as e:
        print(f"⚠️ Could not load model_test_accuracy.pkl: {e}")
        MODEL_ACCURACY = 0.0

# SAMPLE BUNDLE (MAIN FIX)

def build_sample_bundle():
    sample = training_df.sample(n=min(10, len(training_df)))
    matches = get_dataset_matches(10)

    # Get unique players from the dataset
    all_players = training_df["Player Name"].dropna().unique().tolist()
    random_players = random.sample(all_players, min(20, len(all_players)))

    batsmen_sample = random_players[:10]
    bowlers_sample = random_players[10:20] if len(random_players) >= 20 else random_players[:10]

    teams = list(set(sample["team1"]).union(set(sample["team2"])))

    return {
        "matches": matches,
        "dashboard": {
            "total_matches": len(training_df),
            "accuracy": round(MODEL_ACCURACY, 2),
            "teams_count": len(team_encoder.classes_),
            "players_count": len(team_encoder.classes_) * 2,
            "accuracy_trend": [random.randint(60, 100) for _ in range(10)],
            "format_distribution": sample["format"].value_counts().to_dict()
        },
        "team_form": {
            team: {
                "recent": [
                    {
                        "date": str(date.today() - timedelta(days=i * 2)),
                        "opponent": random.choice(teams),
                        "result": random.choice(["W", "L"]),
                        "runs": random.randint(120, 220),
                        "wickets": random.randint(3, 10),
                        "target": random.randint(120, 220)
                    } for i in range(10)
                ],
                "win_rate": round(random.uniform(40, 80), 2),
                "avg_runs": random.randint(130, 200),
                "avg_conceded": random.randint(130, 200),
                "wins": random.randint(3, 7),
                "losses": random.randint(3, 7),
                "trend": [random.randint(0, 1) for _ in range(10)]
            } for team in teams[:10]
        },
        "players": {
            "batsmen": [
                {"player": p, "runs": random.randint(200, 800),
                 "form": random.randint(30, 80), "strike_rate": random.randint(110, 160)}
                for p in batsmen_sample
            ],
            "bowlers": [
                {"player": p, "wickets": random.randint(5, 30),
                 "economy": round(random.uniform(5, 9), 1), "form": random.randint(20, 70)}
                for p in bowlers_sample
            ]
        },
        "venues": {
            v: {
                "average_score": random.randint(150, 250),
                "matches_played": random.randint(10, 100),
                "pitch_type": random.choice(["Batting", "Bowling", "Balanced"]),
                "first_innings_avg": random.randint(140, 220),
                "second_innings_avg": random.randint(130, 210),
                "highest_score": random.randint(200, 300),
                "lowest_score": random.randint(80, 140),
                "bat_first": random.randint(5, 20),
                "chasing": random.randint(5, 20)
            } for v in sample["venue"].unique()[:10]
        },
        "head_to_head": {
            "team1": teams[0],
            "team2": teams[1],
            "team1_wins": random.randint(3, 10),
            "team2_wins": random.randint(3, 10),
            "total_matches": 10,
            "ratio": random.randint(40, 60),
            "recent": [
                {"date": str(date.today() - timedelta(days=i)),
                 "winner": random.choice(teams[:2]),
                 "margin": f"{random.randint(5, 50)} runs"}
                for i in range(10)
            ]
        },
        "ball_by_ball": {
            "summary": {
                "batting_team": teams[0],
                "batting_team_runs": random.randint(140, 220),
                "total_wickets": random.randint(5, 10),
                "overs_played": 20,
                "target": random.randint(150, 230),
                "current_run_rate": round(random.uniform(6, 10), 2),
                "required_rate": round(random.uniform(6, 12), 2)
            },
            "overs": [
                {
                    "over": i,
                    "runs": random.randint(4, 15),
                    "wickets": random.randint(0, 2),
                    "extras": random.randint(0, 2),
                    "run_rate": round(random.uniform(5, 10), 2),
                    "required_rate": round(random.uniform(6, 12), 2)
                } for i in range(1, 21)
            ]
        }
    }

def compute_per_team_accuracy():
    if training_df.empty:
        return {}
    # Use a test split (or a separate test CSV)
    from sklearn.model_selection import train_test_split
    _, test_df = train_test_split(training_df, test_size=0.2, random_state=42)
    
    accuracies = {}
    for team in team_encoder.classes_:
        team_matches = test_df[(test_df['team1'] == team) | (test_df['team2'] == team)]
        if len(team_matches) == 0:
            continue
        correct = 0
        for _, row in team_matches.iterrows():
            features = prepare_features_from_dataset_row(row)
            pred = model.predict(features)[0]
            pred_winner = team_encoder.inverse_transform([pred])[0]
            if pred_winner == row['winner']:
                correct += 1
        accuracies[team] = round(correct / len(team_matches) * 100, 2)
    return accuracies

if MODEL_ACCURACY == 0.0:
    compute_model_accuracy()

@app.route("/api/search")
def search():
    query = request.args.get("q", "").lower()

    if not query or training_df.empty:
        return jsonify({"results": []})

    results = []

    # Search in dataset
    filtered = training_df[
        training_df["team1"].str.lower().str.contains(query) |
        training_df["team2"].str.lower().str.contains(query) |
        training_df["venue"].str.lower().str.contains(query)
    ].head(10)

    for _, row in filtered.iterrows():
        results.append({
            "team1": row["team1"],
            "team2": row["team2"],
            "venue": row["venue"],
            "winner": row["winner"]
        })

    return jsonify({"results": results})

# ROUTES

@app.route("/")
def home():
    return render_template("index.html")

@app.route("/api/sample_bundle")
def sample_bundle():
    return jsonify(build_sample_bundle())

@app.route("/api/predict", methods=["POST"])
def predict():
    data = request.get_json()
    features = prepare_features(data)

    pred = model.predict(features)[0]
    prob = model.predict_proba(features).max()

    winner = team_encoder.inverse_transform([pred])[0]
    player = get_player_for_team(winner)

    if data["toss_winner"] not in (data["team1"], data["team2"]):
        return jsonify({"error": "Toss winner must be either Team 1 or Team 2"}), 400
    return jsonify({
        "winner": winner,
        "confidence": round(prob * 100, 2)
    })

@app.route("/api/teams")
def teams():
    return jsonify({"teams": list(team_encoder.classes_)})

@app.route("/api/venues")
def venues():
    return jsonify({"venues": list(venue_encoder.classes_)})

# RUN

if __name__ == "__main__":
    with app.app_context():
        db.create_all()
    app.run(debug=True)
