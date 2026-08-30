#!/usr/bin/env python3
import sys
import os
from pathlib import Path

# Add backend directory to path
backend_dir = Path(__file__).parent / "backend"
sys.path.insert(0, str(backend_dir))
os.chdir(str(backend_dir))

# Now run the training
print("Starting model training...")
exec(open("train_model.py").read())
print("✅ Training complete!")
