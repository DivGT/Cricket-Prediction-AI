import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score
import joblib
import os

class CricketPredictor:
    def __init__(self):
        self.model = None
        self.accuracy = 0
        self.data_path = os.path.join(os.path.dirname(__file__), 'data', 'cricket_matches.csv')
        self.model_path = os.path.join(os.path.dirname(__file__), 'cricket_model.pkl')

    def load_data(self):
        self.df = pd.read_csv(self.data_path)
        # Encode categorical variables
        self.df['toss_decision'] = self.df['toss_decision'].map({'bat': 1, 'bowl': 0})
        self.df['format'] = self.df['format'].map({'T20': 0, 'ODI': 1, 'Test': 2, 'IPL': 3})
        # For simplicity, assume winner is team1 or team2
        self.df['winner_encoded'] = (self.df['winner'] == self.df['team1']).astype(int)

    def train_model(self):
        self.load_data()
        features = ['toss_decision', 'format', 'team1_recent_win_pct', 'team2_recent_win_pct', 
                   'head_to_head_win_ratio', 'venue_avg_score', 'team1_avg_runs', 'team2_avg_runs']
        X = self.df[features]
        y = self.df['winner_encoded']
        X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
        self.model = RandomForestClassifier(n_estimators=100, random_state=42)
        self.model.fit(X_train, y_train)
        y_pred = self.model.predict(X_test)
        self.accuracy = accuracy_score(y_test, y_pred)
        joblib.dump(self.model, self.model_path)
        return self.accuracy

    def load_model(self):
        if os.path.exists(self.model_path):
            self.model = joblib.load(self.model_path)
        else:
            self.train_model()

    def predict(self, team1, team2, venue, toss_winner, toss_decision, format_type):
        if self.model is None:
            self.load_model()
        # For simplicity, use dummy values for features, in real app, fetch from DB
        features = {
            'toss_decision': 1 if toss_decision == 'bat' else 0,
            'format': {'T20': 0, 'ODI': 1, 'Test': 2, 'IPL': 3}[format_type],
            'team1_recent_win_pct': 0.6,  # dummy
            'team2_recent_win_pct': 0.5,
            'head_to_head_win_ratio': 0.5,
            'venue_avg_score': 200,
            'team1_avg_runs': 150,
            'team2_avg_runs': 140
        }
        input_df = pd.DataFrame([features])
        prob = self.model.predict_proba(input_df)[0]
        winner = team1 if prob[1] > prob[0] else team2
        probability = max(prob) * 100
        return winner, probability