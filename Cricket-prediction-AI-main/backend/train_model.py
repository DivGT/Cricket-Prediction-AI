import pandas as pd
import joblib
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.ensemble import RandomForestClassifier
from sklearn.pipeline import Pipeline

# Load dataset
df = pd.read_csv("data/cricket_5000_dataset.csv")

# ============================
# 🔥 ENCODING
# ============================

le_team = LabelEncoder()
le_venue = LabelEncoder()
le_format = LabelEncoder()

# Fit on all team columns
all_teams = pd.concat([df['team1'], df['team2'], df['toss_winner'], df['winner']])
le_team.fit(all_teams)

df['team1'] = le_team.transform(df['team1'])
df['team2'] = le_team.transform(df['team2'])
df['toss_winner'] = le_team.transform(df['toss_winner'])
df['winner'] = le_team.transform(df['winner'])

df['venue'] = le_venue.fit_transform(df['venue'])
df['format'] = le_format.fit_transform(df['format'])

df['toss_decision'] = df['toss_decision'].map({'bat':1, 'bowl':0})

# ============================
# 🔥 FEATURES
# ============================

X = df[[
    'team1','team2','venue','toss_winner','toss_decision','format',
    'team1_recent_win_pct','team2_recent_win_pct',
    'head_to_head_win_ratio','venue_avg_score',
    'team1_avg_runs','team2_avg_runs'
]]

y = df['winner']

# Split
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2)

# ============================
# 🔥 MODEL
# ============================

pipeline = Pipeline([
    ('scaler', StandardScaler()),
    ('model', RandomForestClassifier(n_estimators=500))
])

pipeline.fit(X_train, y_train)

print("Accuracy:", pipeline.score(X_test, y_test))

# After model evaluation
test_acc = pipeline.score(X_test, y_test) * 100
joblib.dump(test_acc, "model_test_accuracy.pkl")
print(f"✅ Test accuracy saved: {test_acc:.2f}%")

# Save
joblib.dump(pipeline, "model.pkl")
joblib.dump(le_team, "team_encoder.pkl")
joblib.dump(le_venue, "venue_encoder.pkl")
joblib.dump(le_format, "format_encoder.pkl")
joblib.dump(test_acc, "model_test_accuracy.pkl")

print(" Model Ready!")