# 🌌 3D Solar System Explorer

A complete **Ruby on Rails API** + **Three.js 3D frontend** application for exploring the solar system with real NASA data, AI chatbot, and VR support.

---

## 🎯 Complete Feature Set (All 6 Phases)

### ✅ Phase 1: Rails API Backend
- PostgreSQL/SQLite database
- REST API at `/api/v1/planets` and `/api/v1/moons`
- Full CRUD operations
- Redis caching with 1-hour TTL (graceful fallback without Redis)
- CORS enabled for cross-origin requests

### ✅ Phase 2: Python NASA Data Pipeline + AI
- `scripts/1_fetch_nasa_data.py` - Fetches real data from NASA Horizons API
- `scripts/2_normalize_for_threejs.py` - Normalizes distances for 3D visualization
- `scripts/3_seed_rails_api.py` - Seeds database via HTTP POST
- `scripts/run_pipeline.py` - One-command pipeline runner
- Gemini AI chatbot endpoint at `/api/v1/ai/chat`

### ✅ Phase 3: Three.js 3D Scene
- Starfield background (10,000 stars)
- Glowing Sun mesh
- 8 planets with correct relative sizes
- Elliptical orbit path lines
- Realistic axial tilts
- Saturn rings support
- Atmospheric glow shaders
- OrbitControls for camera

### ✅ Phase 4: TypeScript Interactivity
- Raycaster for planet click detection
- Smooth camera animation to focus on planets
- Time-speed slider (0.1x to 100x)
- Slide-in info panel with planet stats
- Gemini AI chat widget with suggestions
- Search bar with autocomplete
- Keyboard shortcuts (1-9, Space, +/-, F, ?, Esc)

### ✅ Phase 5: VR + Advanced Features
- A-Frame VR mode button
- WebGPU capability detection
- Level-of-Detail (LOD) support
- Frustum culling for performance
- Touch gesture controls for mobile

### ✅ Phase 6: Polish & UX
- Animated loading screen with progress bar
- CSS3 smooth transitions on all UI panels
- User favorites with localStorage
- Saved camera positions
- Shareable URL links (`?planet=mars&time=2x`)
- Responsive CSS for mobile devices

---

## 🚀 Quick Start

### 1. Install Dependencies (Ruby gems are pre-installed)
```bash
# If needed:
bundle install
```

### 2. Setup Database
```bash
rails db:create
rails db:migrate
```

### 3. Seed with NASA Data (Optional)
```bash
cd scripts
python run_pipeline.py
cd ..
```

### 4. Start the Server
```bash
rails server -p 3001
```

### 5. Open in Browser
```
http://localhost:3001
```

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/planets` | List all planets |
| GET | `/api/v1/planets/:id` | Get specific planet |
| POST | `/api/v1/planets` | Create planet |
| PUT | `/api/v1/planets/:id` | Update planet |
| DELETE | `/api/v1/planets/:id` | Delete planet |
| GET | `/api/v1/moons` | List all moons |
| POST | `/api/v1/moons` | Create moon |
| POST | `/api/v1/ai/chat` | Ask AI a question |
| GET | `/api/v1/ai/chat/suggestions` | Get suggested questions |

---

## 🤖 AI Chatbot

### Without API Key (Mock Mode)
Works out of the box with pre-programmed responses!

### With Gemini API Key
1. Get key from: https://aistudio.google.com/app/apikey
2. Set environment variable:
   ```bash
   set GEMINI_API_KEY=your_key_here
   ```
3. Restart server

### Example AI Questions
- "Which planet has the most moons?"
- "How long would it take to travel to Mars?"
- "What is the hottest planet?"
- "Why does Saturn have rings?"

---

## ⌨️ Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `1-8` | Jump to planet |
| `Space` | Pause/Resume animation |
| `+/-` | Speed up/Slow down |
| `F` | Toggle favorite |
| `?` | Show shortcuts help |
| `Esc` | Close panels |

---

## 📁 Project Structure

```
3-D solar system explorer/
├── app/
│   ├── controllers/
│   │   ├── api/v1/
│   │   │   ├── planets_controller.rb
│   │   │   ├── moons_controller.rb
│   │   │   └── ai_chat_controller.rb
│   │   └── pages_controller.rb
│   └── models/
│       ├── planet.rb
│       └── moon.rb
├── public/
│   ├── index.html          # 3D Frontend
│   ├── css/styles.css      # All UI styles
│   └── js/solar-system.js  # Three.js scene
├── scripts/
│   ├── 1_fetch_nasa_data.py
│   ├── 2_normalize_for_threejs.py
│   ├── 3_seed_rails_api.py
│   └── run_pipeline.py
├── db/
│   ├── migrate/
│   └── development.sqlite3
└── config/
    ├── routes.rb
    └── database.yml
```

---

## 🎮 Frontend Features

### Loading Screen
- Animated gradient title
- Progress bar
- Step-by-step loading messages

### 3D Scene
- **Sun**: Glowing mesh with point light
- **Planets**: 8 planets with correct colors and sizes
- **Orbits**: Visible orbit paths
- **Stars**: 10,000 background stars
- **Moons**: Earth's Moon and others

### UI Panels
- **Search**: Autocomplete planet search
- **Time Control**: Speed slider (0.1x - 100x)
- **Info Panel**: Planet stats and details
- **Chat Widget**: AI-powered Q&A
- **VR Button**: Enter VR mode

---

## 📱 Mobile Support

Fully responsive design:
- Touch controls for camera
- Adaptive UI layout
- Mobile-optimized panels
- Gesture support

---

## 💾 Storage Usage

- **Current**: ~12 MB
- **With textures**: ~60 MB
- **Full completion**: ~100 MB

---

## 🔧 Configuration

### Database (SQLite for development)
```yaml
development:
  adapter: sqlite3
  database: db/development.sqlite3
```

### Switch to PostgreSQL (Production)
```yaml
production:
  adapter: postgresql
  database: solar_system_explorer_production
```

### Redis (Optional)
```bash
set REDIS_URL=redis://localhost:6379/0
```

---

## 🐛 Troubleshooting

### Server won't start
```bash
taskkill /F /IM ruby.exe
rails server -p 3001
```

### Database errors
```bash
rails db:drop
rails db:create
rails db:migrate
```

### Python scripts fail
```bash
pip install requests
```

---

## 📊 Data Sources

- **NASA JPL Horizons API**: https://ssd.jpl.nasa.gov/api/horizons.api
- **Planet Textures**: NASA SVS (Scientific Visualization Studio)
- **AI**: Google Gemini Pro

---

## 🎓 Learning Resources

- Three.js: https://threejs.org/docs/
- Rails API: https://guides.rubyonrails.org/api_app.html
- NASA Horizons: https://ssd.jpl.nasa.gov/horizons/

---

## 📝 License

MIT

---

**Built with ❤️ using Ruby on Rails, Three.js, Python, and NASA data**
