"""
Rails API Database Seeder
Posts normalized NASA data to the Rails API endpoints
"""

import requests
import json
import sys
import time
from pathlib import Path


class RailsAPISeeder:
    """
    Seeds the Rails PostgreSQL database via HTTP POST to API endpoints
    """
    
    def __init__(self, base_url="http://localhost:3001"):
        self.base_url = base_url.rstrip("/")
        self.planets_endpoint = f"{self.base_url}/api/v1/planets"
        self.moons_endpoint = f"{self.base_url}/api/v1/moons"
        self.session = requests.Session()
        self.session.headers.update({
            "Content-Type": "application/json",
            "Accept": "application/json"
        })
        
        # Track created resources
        self.created_planets = {}  # name -> {id, data}
        self.created_moons = []
        self.errors = []
    
    def check_api_health(self):
        """
        Check if the Rails API is running and accessible
        """
        try:
            response = self.session.get(f"{self.base_url}/up", timeout=5)
            if response.status_code == 200:
                print(f"  ✅ Rails API is running at {self.base_url}")
                return True
            else:
                print(f"  ⚠️  API returned status {response.status_code}")
                return False
        except requests.exceptions.ConnectionError:
            print(f"  ❌ Cannot connect to Rails API at {self.base_url}")
            print(f"     Make sure the server is running: rails server -p 3001")
            return False
        except requests.exceptions.Timeout:
            print(f"  ❌ Connection timed out")
            return False
    
    def get_existing_planets(self):
        """
        Fetch existing planets from the API to avoid duplicates
        """
        try:
            response = self.session.get(self.planets_endpoint, timeout=5)
            if response.status_code == 200:
                planets = response.json()
                print(f"  📋 Found {len(planets)} existing planet(s) in database")
                
                # Build lookup by name
                for planet in planets:
                    self.created_planets[planet["name"]] = {
                        "id": planet["id"],
                        "data": planet
                    }
                
                return planets
            return []
        except Exception as e:
            print(f"  ⚠️  Error fetching existing planets: {e}")
            return []
    
    def create_planet(self, planet_data):
        """
        Create a single planet via API POST
        """
        name = planet_data.get("name", "Unknown")
        
        # Check if already exists
        if name in self.created_planets:
            print(f"    ⏭️  {name} already exists (ID: {self.created_planets[name]['id']})")
            return self.created_planets[name]
        
        # Prepare payload
        payload = {
            "planet": {
                "name": name,
                "mass": planet_data.get("mass", "0"),
                "radius": planet_data.get("radius", "0"),
                "orbital_period": planet_data.get("orbital_period", "0"),
                "distance_from_sun": planet_data.get("distance_from_sun", "0"),
                "texture_url": planet_data.get("texture_url", ""),
                "tilt_angle": planet_data.get("tilt_angle", "0")
            }
        }
        
        try:
            response = self.session.post(
                self.planets_endpoint,
                json=payload,
                timeout=10
            )
            
            if response.status_code in [200, 201]:
                data = response.json()
                planet_id = data.get("id")
                self.created_planets[name] = {"id": planet_id, "data": data}
                print(f"    ✅ Created {name} (ID: {planet_id})")
                return self.created_planets[name]
            else:
                error_msg = f"Failed to create {name}: {response.status_code} - {response.text}"
                print(f"    ❌ {error_msg}")
                self.errors.append(error_msg)
                return None
        
        except requests.exceptions.RequestException as e:
            error_msg = f"Error creating {name}: {e}"
            print(f"    ❌ {error_msg}")
            self.errors.append(error_msg)
            return None
    
    def create_moon(self, moon_data, planet_id):
        """
        Create a single moon via API POST
        """
        name = moon_data.get("name", "Unknown")
        
        # Prepare payload
        payload = {
            "moon": {
                "name": name,
                "mass": moon_data.get("mass", "0"),
                "radius": moon_data.get("radius", "0"),
                "orbital_period": moon_data.get("orbital_period", "0"),
                "distance_from_sun": moon_data.get("distance_from_sun", "0"),
                "texture_url": moon_data.get("texture_url", ""),
                "tilt_angle": moon_data.get("tilt_angle", "0"),
                "planet_id": planet_id
            }
        }
        
        try:
            response = self.session.post(
                self.moons_endpoint,
                json=payload,
                timeout=10
            )
            
            if response.status_code in [200, 201]:
                data = response.json()
                moon_id = data.get("id")
                self.created_moons.append({"id": moon_id, "name": name, "planet_id": planet_id})
                print(f"    ✅ Created {name} (ID: {moon_id})")
                return data
            else:
                error_msg = f"Failed to create {name}: {response.status_code} - {response.text}"
                print(f"    ❌ {error_msg}")
                self.errors.append(error_msg)
                return None
        
        except requests.exceptions.RequestException as e:
            error_msg = f"Error creating {name}: {e}"
            print(f"    ❌ {error_msg}")
            self.errors.append(error_msg)
            return None
    
    def seed_from_json(self, input_file):
        """
        Load data from JSON file and seed the database
        """
        print(f"\n📥 Loading data from {input_file}...")
        
        with open(input_file, "r") as f:
            data = json.load(f)
        
        planets = data.get("planets", [])
        moons = data.get("moons", [])
        
        print(f"  📊 Planets to seed: {len(planets)}")
        print(f"  📊 Moons to seed: {len(moons)}")
        
        # Seed planets
        print(f"\n🌍 Seeding Planets...")
        print("=" * 60)
        
        for planet in planets:
            result = self.create_planet(planet)
            time.sleep(0.2)  # Be gentle on the server
        
        # Seed moons
        print(f"\n🌙 Seeding Moons...")
        print("=" * 60)
        
        for moon in moons:
            planet_name = moon.get("planet_name", "")
            
            # Find parent planet ID
            if planet_name in self.created_planets:
                planet_id = self.created_planets[planet_name]["id"]
                self.create_moon(moon, planet_id)
            else:
                print(f"    ⚠️  Skipping {moon['name']}: parent planet '{planet_name}' not found")
            
            time.sleep(0.2)
    
    def print_summary(self):
        """
        Print seeding summary
        """
        print("\n" + "=" * 60)
        print("📊 Seeding Summary")
        print("=" * 60)
        print(f"  ✅ Planets created/verified: {len(self.created_planets)}")
        print(f"  ✅ Moons created: {len(self.created_moons)}")
        
        if self.errors:
            print(f"  ❌ Errors: {len(self.errors)}")
            for error in self.errors[:5]:  # Show first 5 errors
                print(f"     - {error}")
            if len(self.errors) > 5:
                print(f"     ... and {len(self.errors) - 5} more errors")
        else:
            print(f"  ✅ No errors!")
        
        print("=" * 60)
        
        return {
            "planets": len(self.created_planets),
            "moons": len(self.created_moons),
            "errors": len(self.errors)
        }


def main():
    """
    Main function to seed Rails database
    """
    print("\n" + "=" * 60)
    print("🚀 Rails API Database Seeder")
    print("=" * 60)
    
    # Parse arguments
    input_file = sys.argv[1] if len(sys.argv) > 1 else "threejs_solar_system.json"
    base_url = sys.argv[2] if len(sys.argv) > 2 else "http://localhost:3001"
    
    if not Path(input_file).exists():
        print(f"❌ Input file not found: {input_file}")
        print("   Run the normalization script first")
        sys.exit(1)
    
    # Initialize seeder
    seeder = RailsAPISeeder(base_url)
    
    # Check API health
    if not seeder.check_api_health():
        print("\n❌ Rails API is not accessible. Aborting.")
        sys.exit(1)
    
    # Get existing planets
    seeder.get_existing_planets()
    
    # Seed database
    seeder.seed_from_json(input_file)
    
    # Print summary
    summary = seeder.print_summary()
    
    # Exit with error code if there were errors
    if summary["errors"] > 0:
        sys.exit(1)


if __name__ == "__main__":
    main()
