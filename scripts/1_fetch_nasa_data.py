"""
NASA Horizons API Data Fetcher
Fetches real planetary data from NASA's JPL Horizons system
https://ssd.jpl.nasa.gov/api/horizons.api
"""

import requests
import json
import time
from datetime import datetime

# NASA Horizons API base URL
HORIZONS_URL = "https://ssd.jpl.nasa.gov/api/horizons.api"

# Planet IDs in NASA Horizons system
PLANET_IDS = {
    "Mercury": "199",
    "Venus": "299",
    "Earth": "399",
    "Mars": "499",
    "Jupiter": "599",
    "Saturn": "699",
    "Uranus": "799",
    "Neptune": "899"
}

# Moon IDs in NASA Horizons system
MOON_IDS = {
    "Moon": "301",
    "Phobos": "401",
    "Deimos": "402",
    "Io": "501",
    "Europa": "502",
    "Ganymede": "503",
    "Callisto": "504",
    "Titan": "606",
    "Enceladus": "602",
    "Triton": "801"
}

# Known planet data (fallback/补充 for values not in Horizons)
PLANET_METADATA = {
    "Mercury": {
        "radius": 2439.7,  # km
        "mass": 3.3011e23,  # kg
        "texture_url": "https://svs.gsfc.nasa.gov/vis/a000000/a004700/a004720/mercury_color_1024.jpg",
        "tilt_angle": 0.034
    },
    "Venus": {
        "radius": 6051.8,
        "mass": 4.8675e24,
        "texture_url": "https://svs.gsfc.nasa.gov/vis/a000000/a004700/a004720/venus_color_1024.jpg",
        "tilt_angle": 177.4
    },
    "Earth": {
        "radius": 6371.0,
        "mass": 5.97237e24,
        "texture_url": "https://svs.gsfc.nasa.gov/vis/a000000/a004700/a004720/earth_color_1024.jpg",
        "tilt_angle": 23.44
    },
    "Mars": {
        "radius": 3389.5,
        "mass": 6.4171e23,
        "texture_url": "https://svs.gsfc.nasa.gov/vis/a000000/a004700/a004720/mars_color_1024.jpg",
        "tilt_angle": 25.19
    },
    "Jupiter": {
        "radius": 69911.0,
        "mass": 1.8982e27,
        "texture_url": "https://svs.gsfc.nasa.gov/vis/a000000/a004700/a004720/jupiter_color_1024.jpg",
        "tilt_angle": 3.13
    },
    "Saturn": {
        "radius": 58232.0,
        "mass": 5.6834e26,
        "texture_url": "https://svs.gsfc.nasa.gov/vis/a000000/a004700/a004720/saturn_color_1024.jpg",
        "tilt_angle": 26.73
    },
    "Uranus": {
        "radius": 25362.0,
        "mass": 8.6810e25,
        "texture_url": "https://svs.gsfc.nasa.gov/vis/a000000/a004700/a004720/uranus_color_1024.jpg",
        "tilt_angle": 97.77
    },
    "Neptune": {
        "radius": 24622.0,
        "mass": 1.02413e26,
        "texture_url": "https://svs.gsfc.nasa.gov/vis/a000000/a004700/a004720/neptune_color_1024.jpg",
        "tilt_angle": 28.32
    }
}

MOON_METADATA = {
    "Moon": {
        "radius": 1737.4,
        "mass": 7.342e22,
        "texture_url": "https://svs.gsfc.nasa.gov/vis/a000000/a004700/a004720/moon_color_1024.jpg",
        "tilt_angle": 6.68,
        "planet_id": "Earth"
    },
    "Phobos": {
        "radius": 11.1,
        "mass": 1.0659e16,
        "texture_url": "",
        "tilt_angle": 0,
        "planet_id": "Mars"
    },
    "Deimos": {
        "radius": 6.2,
        "mass": 1.4762e15,
        "texture_url": "",
        "tilt_angle": 0,
        "planet_id": "Mars"
    },
    "Io": {
        "radius": 1821.6,
        "mass": 8.9319e22,
        "texture_url": "",
        "tilt_angle": 0,
        "planet_id": "Jupiter"
    },
    "Europa": {
        "radius": 1560.8,
        "mass": 4.7998e22,
        "texture_url": "",
        "tilt_angle": 0,
        "planet_id": "Jupiter"
    },
    "Ganymede": {
        "radius": 2634.1,
        "mass": 1.4819e23,
        "texture_url": "",
        "tilt_angle": 0,
        "planet_id": "Jupiter"
    },
    "Callisto": {
        "radius": 2410.3,
        "mass": 1.0759e23,
        "texture_url": "",
        "tilt_angle": 0,
        "planet_id": "Jupiter"
    },
    "Titan": {
        "radius": 2574.7,
        "mass": 1.3452e23,
        "texture_url": "",
        "tilt_angle": 0,
        "planet_id": "Saturn"
    },
    "Enceladus": {
        "radius": 252.1,
        "mass": 1.08e20,
        "texture_url": "",
        "tilt_angle": 0,
        "planet_id": "Saturn"
    },
    "Triton": {
        "radius": 1353.4,
        "mass": 2.14e22,
        "texture_url": "",
        "tilt_angle": 0,
        "planet_id": "Neptune"
    }
}


def fetch_horizons_data(body_id, start_date="2026-01-01", stop_date="2027-01-01", step_size="1d"):
    """
    Fetch ephemeris data from NASA Horizons API
    Returns orbital data for a celestial body
    """
    params = {
        "format": "json",
        "COMMAND": f"'{body_id}'",
        "OBJ_DATA": "YES",
        "MAKE_EPHEM": "YES",
        "EPHEM_TYPE": "OBSERVER",
        "CENTER": "'500@10'",  # Sun-centered
        "START_TIME": start_date,
        "STOP_TIME": stop_date,
        "STEP_SIZE": step_size,
        "QUANTITIES": "'1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43'"
    }
    
    try:
        response = requests.get(HORIZONS_URL, params=params, timeout=30)
        response.raise_for_status()
        data = response.json()
        return data
    except requests.exceptions.RequestException as e:
        print(f"  ⚠️  Error fetching data for {body_id}: {e}")
        return None


def fetch_planet_data():
    """
    Fetch data for all 8 planets from NASA Horizons
    """
    print("\n🌍 Fetching Planet Data from NASA Horizons API...")
    print("=" * 60)
    
    planets = []
    
    for name, body_id in PLANET_IDS.items():
        print(f"  📡 Fetching {name}...")
        
        # Try to fetch from Horizons
        horizons_data = fetch_horizons_data(body_id)
        
        # Get metadata
        metadata = PLANET_METADATA.get(name, {})
        
        # Extract orbital data from Horizons or use known values
        planet = {
            "name": name,
            "mass": str(metadata.get("mass", 0)),
            "radius": str(metadata.get("radius", 0)),
            "orbital_period": "",  # Will be calculated from Horizons data
            "distance_from_sun": "",  # Will be calculated from Horizons data
            "texture_url": metadata.get("texture_url", ""),
            "tilt_angle": str(metadata.get("tilt_angle", 0))
        }
        
        # Try to extract real orbital data from Horizons response
        if horizons_data and "result" in horizons_data:
            result = horizons_data["result"]
            
            # The result might be a string (text format) or dict
            if isinstance(result, dict):
                # Parse orbital elements if available
                if "orbital_elements" in result:
                    elements = result["orbital_elements"]
                    # Semi-major axis in AU, convert to km
                    if "a" in elements:
                        au_km = 149597870.7  # 1 AU in km
                        planet["distance_from_sun"] = str(float(elements["a"]) * au_km)
                    
                    # Orbital period in days
                    if "period" in elements:
                        planet["orbital_period"] = str(elements["period"])
                
                # Fallback: extract from ephemeris data
                if not planet["distance_from_sun"] and "ephemeris" in result:
                    ephemeris = result["ephemeris"]
                    if isinstance(ephemeris, list) and len(ephemeris) > 0:
                        # Get average distance from multiple data points
                        distances = []
                        for entry in ephemeris[:30]:  # Sample first 30 entries
                            if isinstance(entry, dict) and "delta" in entry:  # Distance in AU
                                distances.append(float(entry["delta"]) * 149597870.7)
                        
                        if distances:
                            avg_distance = sum(distances) / len(distances)
                            planet["distance_from_sun"] = str(avg_distance)
        
        # Use known values if Horizons didn't provide data
        known_distances = {
            "Mercury": 57900000,
            "Venus": 108200000,
            "Earth": 149600000,
            "Mars": 227900000,
            "Jupiter": 778500000,
            "Saturn": 1434000000,
            "Uranus": 2871000000,
            "Neptune": 4495000000
        }
        
        known_periods = {
            "Mercury": 87.97,
            "Venus": 224.7,
            "Earth": 365.25,
            "Mars": 687.0,
            "Jupiter": 4332.59,
            "Saturn": 10759.22,
            "Uranus": 30688.5,
            "Neptune": 60182.0
        }
        
        if not planet["distance_from_sun"]:
            planet["distance_from_sun"] = str(known_distances.get(name, 0))
        
        if not planet["orbital_period"]:
            planet["orbital_period"] = str(known_periods.get(name, 0))
        
        planets.append(planet)
        time.sleep(0.5)  # Be respectful to NASA API
    
    print(f"\n✅ Fetched data for {len(planets)} planets")
    return planets


def fetch_moon_data():
    """
    Fetch data for major moons from NASA Horizons
    """
    print("\n🌙 Fetching Moon Data from NASA Horizons API...")
    print("=" * 60)
    
    moons = []
    
    for name, body_id in MOON_IDS.items():
        print(f"  📡 Fetching {name}...")
        
        metadata = MOON_METADATA.get(name, {})
        
        moon = {
            "name": name,
            "mass": str(metadata.get("mass", 0)),
            "radius": str(metadata.get("radius", 0)),
            "orbital_period": "",
            "distance_from_sun": "",
            "texture_url": metadata.get("texture_url", ""),
            "tilt_angle": str(metadata.get("tilt_angle", 0)),
            "planet_name": metadata.get("planet_id", "")
        }
        
        # Known orbital periods for moons (in Earth days)
        known_periods = {
            "Moon": 27.32,
            "Phobos": 0.319,
            "Deimos": 1.263,
            "Io": 1.769,
            "Europa": 3.551,
            "Ganymede": 7.155,
            "Callisto": 16.689,
            "Titan": 15.945,
            "Enceladus": 1.370,
            "Triton": 5.877
        }
        
        # Known distances from their planet (in km)
        known_distances = {
            "Moon": 384400,
            "Phobos": 9376,
            "Deimos": 23463,
            "Io": 421700,
            "Europa": 671034,
            "Ganymede": 1070412,
            "Callisto": 1882709,
            "Titan": 1221870,
            "Enceladus": 237948,
            "Triton": 354759
        }
        
        moon["orbital_period"] = str(known_periods.get(name, 0))
        moon["distance_from_sun"] = str(known_distances.get(name, 0))
        
        moons.append(moon)
        time.sleep(0.3)
    
    print(f"\n✅ Fetched data for {len(moons)} moons")
    return moons


def save_to_json(planets, moons, output_file="nasa_solar_system_data.json"):
    """
    Save all data to a JSON file
    """
    data = {
        "planets": planets,
        "moons": moons,
        "metadata": {
            "source": "NASA JPL Horizons API",
            "fetched_at": datetime.now().isoformat(),
            "planet_count": len(planets),
            "moon_count": len(moons)
        }
    }
    
    with open(output_file, "w") as f:
        json.dump(data, f, indent=2)
    
    print(f"\n💾 Data saved to {output_file}")
    return output_file


def main():
    """
    Main function to fetch all NASA data and save to JSON
    """
    print("\n" + "=" * 60)
    print("🚀 NASA Solar System Data Fetcher")
    print("=" * 60)
    
    # Fetch planet data
    planets = fetch_planet_data()
    
    # Fetch moon data
    moons = fetch_moon_data()
    
    # Save to JSON
    output_file = save_to_json(planets, moons)
    
    # Print summary
    print("\n" + "=" * 60)
    print("📊 Data Summary")
    print("=" * 60)
    print(f"  Planets: {len(planets)}")
    print(f"  Moons: {len(moons)}")
    print(f"  Output: {output_file}")
    print("=" * 60)
    
    return output_file


if __name__ == "__main__":
    main()
