"""
Solar System Data Pipeline Runner
Orchestrates the complete data pipeline:
1. Fetch NASA Horizons data
2. Normalize for Three.js
3. Seed Rails database
"""

import subprocess
import sys
import time
from pathlib import Path


def run_script(script_name, *args):
    """Run a Python script and return success status"""
    print(f"\n{'='*60}")
    print(f"▶️  Running: {script_name}")
    print(f"{'='*60}\n")
    
    cmd = [sys.executable, script_name] + list(args)
    
    try:
        result = subprocess.run(cmd, check=True, capture_output=False)
        return result.returncode == 0
    except subprocess.CalledProcessError as e:
        print(f"\n❌ Script failed: {script_name}")
        print(f"   Error: {e}")
        return False
    except FileNotFoundError:
        print(f"\n❌ Script not found: {script_name}")
        return False


def main():
    """Run the complete data pipeline"""
    print("\n" + "="*60)
    print("🚀 SOLAR SYSTEM DATA PIPELINE")
    print("="*60)
    print("\nThis will:")
    print("  1. Fetch real data from NASA Horizons API")
    print("  2. Normalize distances for Three.js visualization")
    print("  3. Seed the Rails database via API")
    print("\n" + "="*60)
    
    # Check if Rails server is running
    print("\n🔍 Checking Rails API...")
    try:
        import requests
        response = requests.get("http://localhost:3001/up", timeout=3)
        if response.status_code != 200:
            print("⚠️  Rails API may not be running. Start it with: rails server -p 3001")
    except:
        print("⚠️  Cannot connect to Rails API. Start it with: rails server -p 3001")
        response = input("\nContinue anyway? (y/n): ")
        if response.lower() != 'y':
            print("Aborting pipeline.")
            sys.exit(1)
    
    # Step 1: Fetch NASA data
    success = run_script("1_fetch_nasa_data.py")
    if not success:
        print("\n❌ Pipeline failed at Step 1: Fetch NASA Data")
        sys.exit(1)
    
    time.sleep(1)
    
    # Step 2: Normalize for Three.js
    success = run_script("2_normalize_for_threejs.py")
    if not success:
        print("\n❌ Pipeline failed at Step 2: Normalize Data")
        sys.exit(1)
    
    time.sleep(1)
    
    # Step 3: Seed Rails database
    success = run_script("3_seed_rails_api.py")
    if not success:
        print("\n❌ Pipeline failed at Step 3: Seed Database")
        sys.exit(1)
    
    # Success!
    print("\n" + "="*60)
    print("✅ DATA PIPELINE COMPLETE!")
    print("="*60)
    print("\n📊 Your solar system data is now in the Rails database!")
    print("\n🌐 Test the API:")
    print("   curl http://localhost:3001/api/v1/planets")
    print("   curl http://localhost:3001/api/v1/moons")
    print("\n🤖 Test the AI chatbot:")
    print('   curl -X POST http://localhost:3001/api/v1/ai/chat -H "Content-Type: application/json" -d \'{"question": "Which planet has the most moons?"}\'')
    print("="*60)


if __name__ == "__main__":
    main()
