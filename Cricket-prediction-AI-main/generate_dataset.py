#!/usr/bin/env python3
"""
Generate a realistic cricket dataset for model training.
Creates: backend/data/cricket_5000_dataset.csv with 5000 match records.
"""

import pandas as pd
import numpy as np
import os
from pathlib import Path

# Set random seed for reproducibility
np.random.seed(42)

# Define cricket data
TEAMS = [
    "India", "Australia", "England", "South Africa", "New Zealand", 
    "Pakistan", "Sri Lanka", "Bangladesh", "West Indies", "Afghanistan",
    "Zimbabwe", "Ireland", "Netherlands", "Namibia", "Kenya"
]

VENUES = [
    "Wankhede Stadium", "Eden Gardens", "MCG", "Lord's", "The Oval",
    "Dubai International", "SCG", "Narendra Modi Stadium", "VIVO IPL",
    "M. Chinnaswamy Stadium", "Feroz Shah Kotla", "Arun Jaitley Stadium",
    "Rajiv Gandhi International", "Maharashtra Cricket Association",
    "Saurashtra Cricket Association", "Holkar Cricket Stadium"
]

FORMATS = ["T20", "ODI", "Test", "IPL"]

# Generate 5000 match records
num_matches = 5000
data = {
    'team1': np.random.choice(TEAMS, num_matches),
    'team2': np.random.choice(TEAMS, num_matches),
    'venue': np.random.choice(VENUES, num_matches),
    'toss_winner': np.random.choice(TEAMS, num_matches),
    'toss_decision': np.random.choice(['bat', 'bowl'], num_matches),
    'format': np.random.choice(FORMATS, num_matches),
    'team1_recent_win_pct': np.random.uniform(0.3, 0.85, num_matches),
    'team2_recent_win_pct': np.random.uniform(0.3, 0.85, num_matches),
    'head_to_head_win_ratio': np.random.uniform(0.2, 0.8, num_matches),
    'venue_avg_score': np.random.randint(140, 230, num_matches),
    'team1_avg_runs': np.random.randint(120, 210, num_matches),
    'team2_avg_runs': np.random.randint(120, 210, num_matches),
    'winner': np.random.choice(TEAMS, num_matches)
}

# Create DataFrame
df = pd.DataFrame(data)

# Ensure winner is either team1 or team2 (logical constraint)
for idx in range(len(df)):
    df.loc[idx, 'winner'] = np.random.choice([df.loc[idx, 'team1'], df.loc[idx, 'team2']])

# Create output directory if it doesn't exist
script_dir = Path(__file__).parent.resolve()
output_dir = script_dir / "backend" / "data"
output_dir.mkdir(parents=True, exist_ok=True)

# Save to CSV
output_path = output_dir / "cricket_5000_dataset.csv"
df.to_csv(output_path, index=False)

print(f"✅ Dataset created: {output_path}")
print(f"   Rows: {len(df)}")
print(f"   Columns: {', '.join(df.columns.tolist())}")
print(f"   File size: {output_path.stat().st_size:,} bytes")
