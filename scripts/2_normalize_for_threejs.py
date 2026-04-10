"""
Three.js Scale Normalizer
Converts real astronomical distances to Three.js-friendly coordinates
Uses logarithmic scaling to make the solar system visually comprehensible
"""

import json
import math
import sys
from pathlib import Path


class ThreeJSScaleNormalizer:
    """
    Normalizes real solar system data for Three.js visualization
    
    Real distances are too large to visualize directly, so we use:
    - Logarithmic distance scaling
    - Relative size normalization
    - Orbital speed normalization
    """
    
    def __init__(self, config=None):
        # Three.js scene configuration
        self.config = config or {
            "scene_radius": 500,          # Total scene radius in Three.js units
            "sun_radius": 10,             # Sun mesh radius
            "min_planet_radius": 0.5,     # Smallest planet (Mercury)
            "max_planet_radius": 5,       # Largest planet (Jupiter)
            "min_orbit_radius": 20,       # Innermost orbit distance
            "max_orbit_radius": 450,      # Outermost orbit distance
            "base_orbital_speed": 0.001,  # Base speed for animation
            "au_in_km": 149597870.7,      # 1 AU in kilometers
        }
    
    def normalize_distance(self, distance_km):
        """
        Convert real distance (km) to Three.js scene units
        Uses logarithmic scaling for better visualization
        """
        if not distance_km or distance_km <= 0:
            return self.config["min_orbit_radius"]
        
        # Convert to AU first
        distance_au = distance_km / self.config["au_in_km"]
        
        # Logarithmic scaling
        log_distance = math.log10(distance_au + 1)  # +1 to avoid log(0)
        
        # Map to scene range
        min_log = math.log10(0.387 + 1)  # Mercury: 0.387 AU
        max_log = math.log10(30.07 + 1)  # Neptune: 30.07 AU
        
        if max_log == min_log:
            normalized = 0.5
        else:
            normalized = (log_distance - min_log) / (max_log - min_log)
        
        # Clamp to [0, 1]
        normalized = max(0, min(1, normalized))
        
        # Map to scene range
        scene_distance = (
            self.config["min_orbit_radius"] +
            normalized * (self.config["max_orbit_radius"] - self.config["min_orbit_radius"])
        )
        
        return round(scene_distance, 2)
    
    def normalize_radius(self, radius_km):
        """
        Convert real radius (km) to Three.js mesh radius
        Uses power scaling to preserve relative sizes while keeping them visible
        """
        if not radius_km or radius_km <= 0:
            return self.config["min_planet_radius"]
        
        # Known planet radii range (km)
        min_real_radius = 2439.7    # Mercury
        max_real_radius = 69911.0   # Jupiter
        
        # Logarithmic scaling for better visual distribution
        log_radius = math.log10(radius_km)
        min_log = math.log10(min_real_radius)
        max_log = math.log10(max_real_radius)
        
        if max_log == min_log:
            normalized = 0.5
        else:
            normalized = (log_radius - min_log) / (max_log - min_log)
        
        # Clamp to [0, 1]
        normalized = max(0, min(1, normalized))
        
        # Map to Three.js radius range
        scene_radius = (
            self.config["min_planet_radius"] +
            normalized * (self.config["max_planet_radius"] - self.config["min_planet_radius"])
        )
        
        return round(scene_radius, 2)
    
    def normalize_orbital_period(self, orbital_period_days):
        """
        Convert real orbital period to normalized animation speed
        Shorter periods = faster animation
        """
        if not orbital_period_days or orbital_period_days <= 0:
            return self.config["base_orbital_speed"]
        
        # Earth's orbital period as reference (365.25 days)
        earth_period = 365.25
        
        # Speed is inversely proportional to period
        # Use square root for better visual distribution
        relative_speed = math.sqrt(earth_period / orbital_period_days)
        
        # Scale to base speed
        animation_speed = self.config["base_orbital_speed"] * relative_speed
        
        return round(animation_speed, 6)
    
    def calculate_orbital_positions(self, distance, orbital_period, num_points=100):
        """
        Calculate elliptical orbit path points for Three.js LineLoop
        Returns array of {x, z} coordinates (y=0 for flat solar system)
        """
        positions = []
        
        # Slight eccentricity for more realistic orbits
        eccentricity = 0.05  # Small eccentricity for visual interest
        
        for i in range(num_points):
            angle = (2 * math.pi * i) / num_points
            
            # Elliptical orbit calculation
            r = distance * (1 - eccentricity**2) / (1 + eccentricity * math.cos(angle))
            
            x = r * math.cos(angle)
            z = r * math.sin(angle)
            
            positions.append({
                "x": round(x, 2),
                "y": 0,
                "z": round(z, 2)
            })
        
        return positions
    
    def normalize_planet(self, planet_data):
        """
        Normalize a single planet's data for Three.js
        """
        distance_km = float(planet_data.get("distance_from_sun", 0))
        radius_km = float(planet_data.get("radius", 0))
        orbital_period = float(planet_data.get("orbital_period", 365.25))
        tilt_angle = float(planet_data.get("tilt_angle", 0))
        
        # Normalize values
        scene_distance = self.normalize_distance(distance_km)
        scene_radius = self.normalize_radius(radius_km)
        orbital_speed = self.normalize_orbital_period(orbital_period)
        
        # Calculate orbit path
        orbit_path = self.calculate_orbital_positions(scene_distance, orbital_period)
        
        # Return normalized data
        return {
            **planet_data,
            # Three.js specific fields
            "scene_distance": scene_distance,
            "scene_radius": scene_radius,
            "orbital_speed": orbital_speed,
            "tilt_angle_degrees": tilt_angle,
            "tilt_angle_radians": round(math.radians(tilt_angle), 4),
            "orbit_path": orbit_path,
            # Starting position (on the orbit path at angle 0)
            "start_position": {
                "x": scene_distance,
                "y": 0,
                "z": 0
            }
        }
    
    def normalize_moon(self, moon_data, parent_planet=None):
        """
        Normalize a moon's data for Three.js
        Moons orbit their parent planet, not the Sun
        """
        distance_km = float(moon_data.get("distance_from_sun", 0))  # Actually distance from planet
        radius_km = float(moon_data.get("radius", 0))
        orbital_period = float(moon_data.get("orbital_period", 27.32))
        
        # Moons use different scale - they're much closer to their planet
        moon_orbit_radius = self.normalize_distance(distance_km) * 0.05  # Scale down for moon orbits
        moon_orbit_radius = max(2, min(moon_orbit_radius, 15))  # Clamp to reasonable range
        
        # Moon radius (smaller than planets)
        moon_radius = self.normalize_radius(radius_km) * 0.3  # Moons are smaller
        moon_radius = max(0.2, min(moon_radius, 2))
        
        # Orbital speed (moons orbit faster than planets)
        orbital_speed = self.normalize_orbital_period(orbital_period) * 10
        
        # Calculate moon orbit path (around parent planet)
        orbit_path = self.calculate_orbital_positions(moon_orbit_radius, orbital_period, num_points=50)
        
        return {
            **moon_data,
            "scene_orbit_radius": round(moon_orbit_radius, 2),
            "scene_radius": round(moon_radius, 2),
            "orbital_speed": round(orbital_speed, 6),
            "orbit_path": orbit_path,
            "start_position": {
                "x": moon_orbit_radius,
                "y": 0,
                "z": 0
            }
        }
    
    def normalize_all(self, input_file, output_file="threejs_solar_system.json"):
        """
        Load NASA data and normalize everything for Three.js
        """
        print("\n🎨 Normalizing Data for Three.js...")
        print("=" * 60)
        
        # Load input data
        with open(input_file, "r") as f:
            data = json.load(f)
        
        planets = data.get("planets", [])
        moons = data.get("moons", [])
        
        # Normalize planets
        print("  🌍 Normalizing planets...")
        normalized_planets = []
        for planet in planets:
            print(f"    ✨ {planet['name']}")
            normalized = self.normalize_planet(planet)
            normalized_planets.append(normalized)
        
        # Normalize moons
        print("  🌙 Normalizing moons...")
        normalized_moons = []
        for moon in moons:
            print(f"    ✨ {moon['name']}")
            normalized = self.normalize_moon(moon)
            normalized_moons.append(normalized)
        
        # Build output
        output_data = {
            "planets": normalized_planets,
            "moons": normalized_moons,
            "scene_config": {
                "sun": {
                    "radius": self.config["sun_radius"],
                    "position": {"x": 0, "y": 0, "z": 0}
                },
                "camera": {
                    "initial_position": {"x": 0, "y": 200, "z": 400},
                    "look_at": {"x": 0, "y": 0, "z": 0},
                    "fov": 60,
                    "near": 0.1,
                    "far": 2000
                },
                "lighting": {
                    "ambient_intensity": 0.3,
                    "sun_intensity": 2.0,
                    "sun_distance": 100
                }
            },
            "metadata": {
                "source": "NASA JPL Horizons API (Normalized for Three.js)",
                "normalized_at": __import__("datetime").datetime.now().isoformat(),
                "scene_radius": self.config["scene_radius"],
                "planet_count": len(normalized_planets),
                "moon_count": len(normalized_moons)
            }
        }
        
        # Save output
        with open(output_file, "w") as f:
            json.dump(output_data, f, indent=2)
        
        print(f"\n💾 Normalized data saved to {output_file}")
        print(f"  📊 Planets: {len(normalized_planets)}")
        print(f"  📊 Moons: {len(normalized_moons)}")
        
        return output_file


def main():
    """
    Main function to normalize NASA data for Three.js
    """
    input_file = sys.argv[1] if len(sys.argv) > 1 else "nasa_solar_system_data.json"
    output_file = sys.argv[2] if len(sys.argv) > 2 else "threejs_solar_system.json"
    
    if not Path(input_file).exists():
        print(f"❌ Input file not found: {input_file}")
        print("   Run 1_fetch_nasa_data.py first")
        sys.exit(1)
    
    normalizer = ThreeJSScaleNormalizer()
    normalizer.normalize_all(input_file, output_file)


if __name__ == "__main__":
    main()
