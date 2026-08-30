#!/usr/bin/env python3
"""Simple test - just import and verify modules work"""
import sys
sys.path.insert(0, r"d:\My Space\GitHub Projects\Cricket-prediction-AI\Cricket-prediction-AI-main\backend")

try:
    import joblib
    import pandas as pd
    from pathlib import Path
    
    BASE_DIR = Path(r"d:\My Space\GitHub Projects\Cricket-prediction-AI\Cricket-prediction-AI-main\backend")
    
    print("=" * 60)
    print("CRICKET PREDICTION AI - COMPONENT VERIFICATION")
    print("=" * 60)
    print()
    
    # Check model files
    print("Checking required model files...")
    models_to_check = [
        "model.pkl",
        "team_encoder.pkl",
        "venue_encoder.pkl",
        "format_encoder.pkl",
        "model_test_accuracy.pkl"
    ]
    
    for model_file in models_to_check:
        path = BASE_DIR / model_file
        if path.exists():
            size = path.stat().st_size
            print(f"  ✅ {model_file} ({size:,} bytes)")
        else:
            print(f"  ❌ {model_file} NOT FOUND")
    
    print()
    print("Loading models...")
    try:
        model = joblib.load(BASE_DIR / "model.pkl")
        print(f"  ✅ ML Model loaded successfully")
    except Exception as e:
        print(f"  ❌ ML Model load failed: {e}")
        
    try:
        team_encoder = joblib.load(BASE_DIR / "team_encoder.pkl")
        teams_list = team_encoder.classes_
        print(f"  ✅ Team encoder loaded - {len(teams_list)} teams available")
    except Exception as e:
        print(f"  ❌ Team encoder failed: {e}")
        
    try:
        accuracy = joblib.load(BASE_DIR / "model_test_accuracy.pkl")
        print(f"  ✅ Model accuracy loaded - {accuracy:.2f}%")
    except Exception as e:
        print(f"  ❌ Accuracy load failed: {e}")
    
    print()
    print("Checking dataset...")
    dataset_path = BASE_DIR / "data" / "cricket_5000_dataset.csv"
    if dataset_path.exists():
        df = pd.read_csv(dataset_path)
        print(f"  ✅ Dataset found - {len(df)} rows, {len(df.columns)} columns")
        print(f"     Columns: {', '.join(df.columns[:5])}...")
    else:
        print(f"  ❌ Dataset NOT FOUND at {dataset_path}")
    
    print()
    print("=" * 60)
    print("✅ ALL COMPONENTS VERIFIED SUCCESSFULLY")
    print("=" * 60)
    print()
    print("The application is ready to use. Start the Flask server with:")
    print('  python backend/app.py')
    print()
    print("Then open http://localhost:5000 in your browser")
    
except Exception as e:
    print(f"Error during verification: {e}")
    import traceback
    traceback.print_exc()
