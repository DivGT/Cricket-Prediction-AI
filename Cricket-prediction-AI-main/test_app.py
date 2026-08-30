#!/usr/bin/env python3
"""Test Cricket Prediction AI - Verify all functionality"""
import urllib.request
import json
import time

BASE_URL = "http://localhost:5000"
tests_passed = 0
tests_failed = 0

def test_homepage():
    """Test if homepage loads successfully"""
    global tests_passed, tests_failed
    try:
        response = urllib.request.urlopen(f"{BASE_URL}/", timeout=5)
        html = response.read().decode('utf-8')
        if response.status == 200 and "Cricket" in html:
            print("✅ TEST: Homepage loads successfully")
            tests_passed += 1
            return True
        else:
            print("❌ TEST: Homepage returned unexpected content")
            tests_failed += 1
            return False
    except Exception as e:
        print(f"❌ TEST: Homepage failed - {e}")
        tests_failed += 1
        return False

def test_sample_bundle():
    """Test if sample bundle API works"""
    global tests_passed, tests_failed
    try:
        response = urllib.request.urlopen(f"{BASE_URL}/api/sample_bundle", timeout=5)
        data = json.loads(response.read().decode('utf-8'))
        if response.status == 200 and "dashboard" in data:
            accuracy = data.get("dashboard", {}).get("accuracy", "N/A")
            print(f"✅ TEST: Sample Bundle API works - Model accuracy: {accuracy}%")
            tests_passed += 1
            return True
        else:
            print("❌ TEST: Sample Bundle API returned unexpected format")
            tests_failed += 1
            return False
    except Exception as e:
        print(f"❌ TEST: Sample Bundle API failed - {e}")
        tests_failed += 1
        return False

def test_predict():
    """Test prediction API"""
    global tests_passed, tests_failed
    try:
        payload = json.dumps({
            "team1": "India",
            "team2": "Australia",
            "venue": "MCG",
            "toss_winner": "India",
            "toss_decision": "bat",
            "format": "ODI"
        }).encode('utf-8')
        
        req = urllib.request.Request(
            f"{BASE_URL}/api/predict",
            data=payload,
            headers={"Content-Type": "application/json"},
            method="POST"
        )
        response = urllib.request.urlopen(req, timeout=5)
        data = json.loads(response.read().decode('utf-8'))
        
        if response.status == 200 and "winner" in data and "probability" in data:
            print(f"✅ TEST: Prediction API works - Predicted winner: {data['winner']} ({data['probability']:.1f}%)")
            tests_passed += 1
            return True
        else:
            print("❌ TEST: Prediction API returned unexpected format")
            tests_failed += 1
            return False
    except Exception as e:
        print(f"❌ TEST: Prediction API failed - {e}")
        tests_failed += 1
        return False

def test_database():
    """Test teams and venues API endpoints"""
    global tests_passed, tests_failed
    try:
        response = urllib.request.urlopen(f"{BASE_URL}/api/teams", timeout=5)
        data = json.loads(response.read().decode('utf-8'))
        
        if response.status == 200 and "teams" in data:
            team_count = len(data.get("teams", []))
            print(f"✅ TEST: Teams API works - {team_count} teams available")
            tests_passed += 1
            return True
        else:
            print("❌ TEST: Teams API returned unexpected format")
            tests_failed += 1
            return False
    except Exception as e:
        print(f"❌ TEST: Teams API failed - {e}")
        tests_failed += 1
        return False

def main():
    """Run all tests"""
    print("=" * 60)
    print("CRICKET PREDICTION AI - FUNCTIONALITY TEST")
    print("=" * 60)
    print()
    
    # Give server time to start if needed
    time.sleep(1)
    
    print("Testing core functionality...")
    print()
    
    test_homepage()
    test_sample_bundle()
    test_predict()
    test_database()
    
    print()
    print("=" * 60)
    print(f"Tests Passed: {tests_passed}")
    print(f"Tests Failed: {tests_failed}")
    print("=" * 60)
    
    if tests_failed == 0:
        print("✅ ALL TESTS PASSED - Application is working correctly!")
    else:
        print(f"⚠️  {tests_failed} test(s) failed")

if __name__ == "__main__":
    main()
