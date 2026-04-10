/**
 * 3D Solar System Explorer - Realistic Version
 * Features: Realistic Sun with glow, visible planets, proper lighting
 */

class SolarSystemExplorer {
    constructor() {
        this.planets = [];
        this.moons = [];
        this.timeSpeed = 1;
        this.isPaused = false;
        this.selectedPlanet = null;
        this.clock = new THREE.Clock();
        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();
        this.targetCameraPosition = null;
        this.isAnimating = false;
        this.textureLoader = new THREE.TextureLoader();
        this.loadingProgress = 0;
        
        this.init();
    }

    async init() {
        this.createScene();
        this.createCamera();
        this.createRenderer();
        this.createControls();
        this.createLighting();
        
        this.updateLoading('Creating realistic Sun...', 10);
        this.createRealisticSun();
        
        this.updateLoading('Creating starfield...', 20);
        this.createStarfield();
        
        this.updateLoading('Loading planet data...', 30);
        await this.loadPlanetData();
        
        this.updateLoading('Creating planets...', 40);
        this.createRealisticPlanets();
        
        this.updateLoading('Creating Saturn rings...', 60);
        this.createSaturnRings();
        
        this.updateLoading('Creating moons...', 70);
        this.createMoons();
        
        this.updateLoading('Setting up controls...', 80);
        this.setupEventListeners();
        this.setupKeyboardShortcuts();
        this.setupSearchAutocomplete();
        this.setupTimeSlider();
        this.setupChatWidget();
        
        this.updateLoading('Almost ready...', 95);
        
        setTimeout(() => {
            this.updateLoading('Ready! Launching...', 100);
            setTimeout(() => this.hideLoadingScreen(), 500);
        }, 500);
        
        this.animate();
    }

    updateLoading(text, progress) {
        const loadingText = document.getElementById('loading-text');
        const progressFill = document.getElementById('progress-fill');
        if (loadingText) loadingText.textContent = text;
        if (progressFill) progressFill.style.width = progress + '%';
    }

    hideLoadingScreen() {
        const loadingScreen = document.getElementById('loading-screen');
        if (loadingScreen) {
            loadingScreen.style.opacity = '0';
            setTimeout(() => loadingScreen.style.display = 'none', 500);
        }
    }

    createScene() {
        this.scene = new THREE.Scene();
    }

    createCamera() {
        this.camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 5000);
        this.camera.position.set(100, 80, 200);
    }

    createRenderer() {
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(window.devicePixelRatio);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.2;
        document.getElementById('canvas-container').appendChild(this.renderer.domElement);
    }

    createControls() {
        this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.05;
        this.controls.minDistance = 15;
        this.controls.maxDistance = 1000;
    }

    createLighting() {
        // Ambient light for base visibility
        const ambientLight = new THREE.AmbientLight(0x404040, 0.5);
        this.scene.add(ambientLight);
        
        // Sun point light (main light source)
        this.sunLight = new THREE.PointLight(0xffffff, 2.5, 1000);
        this.sunLight.position.set(0, 0, 0);
        this.sunLight.castShadow = true;
        this.scene.add(this.sunLight);
        
        // Secondary fill light
        const fillLight = new THREE.PointLight(0x4444ff, 0.3, 500);
        fillLight.position.set(0, 50, 0);
        this.scene.add(fillLight);
    }

    createRealisticSun() {
        // Main Sun sphere
        const sunGeometry = new THREE.SphereGeometry(12, 128, 128);
        const sunMaterial = new THREE.MeshBasicMaterial({
            color: 0xffaa00,
        });
        this.sun = new THREE.Mesh(sunGeometry, sunMaterial);
        this.scene.add(this.sun);
        
        // Sun surface detail - inner glow
        const innerGlowGeometry = new THREE.SphereGeometry(13, 64, 64);
        const innerGlowMaterial = new THREE.MeshBasicMaterial({
            color: 0xffcc00,
            transparent: true,
            opacity: 0.4
        });
        const innerGlow = new THREE.Mesh(innerGlowGeometry, innerGlowMaterial);
        this.scene.add(innerGlow);
        
        // Outer glow layer 1
        const glow1Geometry = new THREE.SphereGeometry(16, 64, 64);
        const glow1Material = new THREE.MeshBasicMaterial({
            color: 0xff8800,
            transparent: true,
            opacity: 0.2,
            side: THREE.BackSide
        });
        const glow1 = new THREE.Mesh(glow1Geometry, glow1Material);
        this.scene.add(glow1);
        
        // Outer glow layer 2
        const glow2Geometry = new THREE.SphereGeometry(20, 64, 64);
        const glow2Material = new THREE.MeshBasicMaterial({
            color: 0xff6600,
            transparent: true,
            opacity: 0.1,
            side: THREE.BackSide
        });
        const glow2 = new THREE.Mesh(glow2Geometry, glow2Material);
        this.scene.add(glow2);
        
        // Outer glow layer 3 (corona)
        const glow3Geometry = new THREE.SphereGeometry(25, 64, 64);
        const glow3Material = new THREE.MeshBasicMaterial({
            color: 0xff4400,
            transparent: true,
            opacity: 0.05,
            side: THREE.BackSide
        });
        const glow3 = new THREE.Mesh(glow3Geometry, glow3Material);
        this.scene.add(glow3);
        
        // Sun sprite glow (billboard)
        const spriteMaterial = new THREE.SpriteMaterial({
            map: this.createGlowTexture(),
            color: 0xffaa00,
            transparent: true,
            opacity: 0.6,
            blending: THREE.AdditiveBlending
        });
        const sunGlowSprite = new THREE.Sprite(spriteMaterial);
        sunGlowSprite.scale.set(80, 80, 1);
        this.sun.add(sunGlowSprite);
    }

    createGlowTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 256;
        canvas.height = 256;
        const context = canvas.getContext('2d');
        
        const gradient = context.createRadialGradient(128, 128, 0, 128, 128, 128);
        gradient.addColorStop(0, 'rgba(255, 200, 100, 1)');
        gradient.addColorStop(0.2, 'rgba(255, 150, 50, 0.8)');
        gradient.addColorStop(0.5, 'rgba(255, 100, 0, 0.3)');
        gradient.addColorStop(1, 'rgba(255, 50, 0, 0)');
        
        context.fillStyle = gradient;
        context.fillRect(0, 0, 256, 256);
        
        const texture = new THREE.CanvasTexture(canvas);
        return texture;
    }

    createStarfield() {
        const starsGeometry = new THREE.BufferGeometry();
        const starCount = 15000;
        const positions = new Float32Array(starCount * 3);
        const colors = new Float32Array(starCount * 3);
        const sizes = new Float32Array(starCount);

        for (let i = 0; i < starCount; i++) {
            const i3 = i * 3;
            const radius = 1000 + Math.random() * 1000;
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);

            positions[i3] = radius * Math.sin(phi) * Math.cos(theta);
            positions[i3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
            positions[i3 + 2] = radius * Math.cos(phi);

            // Star colors (white, blue-white, yellow, orange)
            const colorType = Math.random();
            if (colorType < 0.6) { // White
                colors[i3] = 1; colors[i3 + 1] = 1; colors[i3 + 2] = 1;
            } else if (colorType < 0.8) { // Blue-white
                colors[i3] = 0.7; colors[i3 + 1] = 0.8; colors[i3 + 2] = 1;
            } else if (colorType < 0.95) { // Yellow
                colors[i3] = 1; colors[i3 + 1] = 0.9; colors[i3 + 2] = 0.7;
            } else { // Orange
                colors[i3] = 1; colors[i3 + 1] = 0.7; colors[i3 + 2] = 0.5;
            }
            
            sizes[i] = Math.random() * 2 + 0.5;
        }

        starsGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        starsGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        starsGeometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

        const starsMaterial = new THREE.PointsMaterial({
            size: 2,
            vertexColors: true,
            transparent: true,
            opacity: 0.9,
            sizeAttenuation: true
        });

        this.starfield = new THREE.Points(starsGeometry, starsMaterial);
        this.scene.add(this.starfield);
    }

    async loadPlanetData() {
        try {
            const response = await fetch('/api/v1/planets');
            if (response.ok) {
                this.planetData = await response.json();
            } else {
                this.planetData = this.getDefaultPlanetData();
            }
        } catch (error) {
            console.warn('Using default planet data');
            this.planetData = this.getDefaultPlanetData();
        }
    }

    getDefaultPlanetData() {
        return [
            { name: "Mercury", scene_distance: 35, scene_radius: 1.2, orbital_speed: 0.004, tilt_angle_radians: 0.0006, mass: "3.30e23", radius: "2439.7", orbital_period: "87.97", distance_from_sun: "57900000", tilt_angle: "0.034" },
            { name: "Venus", scene_distance: 55, scene_radius: 2.0, orbital_speed: 0.0015, tilt_angle_radians: 3.096, mass: "4.87e24", radius: "6051.8", orbital_period: "224.7", distance_from_sun: "108200000", tilt_angle: "177.4" },
            { name: "Earth", scene_distance: 75, scene_radius: 2.1, orbital_speed: 0.001, tilt_angle_radians: 0.409, mass: "5.97e24", radius: "6371.0", orbital_period: "365.25", distance_from_sun: "149600000", tilt_angle: "23.44" },
            { name: "Mars", scene_distance: 95, scene_radius: 1.5, orbital_speed: 0.0005, tilt_angle_radians: 0.439, mass: "6.42e23", radius: "3389.5", orbital_period: "687.0", distance_from_sun: "227900000", tilt_angle: "25.19" },
            { name: "Jupiter", scene_distance: 150, scene_radius: 6.0, orbital_speed: 0.00008, tilt_angle_radians: 0.055, mass: "1.90e27", radius: "69911.0", orbital_period: "4332.59", distance_from_sun: "778500000", tilt_angle: "3.13" },
            { name: "Saturn", scene_distance: 220, scene_radius: 5.0, orbital_speed: 0.00003, tilt_angle_radians: 0.466, mass: "5.68e26", radius: "58232.0", orbital_period: "10759.22", distance_from_sun: "1434000000", tilt_angle: "26.73", hasRings: true },
            { name: "Uranus", scene_distance: 300, scene_radius: 3.5, orbital_speed: 0.00001, tilt_angle_radians: 1.706, mass: "8.68e25", radius: "25362.0", orbital_period: "30688.5", distance_from_sun: "2871000000", tilt_angle: "97.77" },
            { name: "Neptune", scene_distance: 380, scene_radius: 3.4, orbital_speed: 0.000006, tilt_angle_radians: 0.494, mass: "1.02e26", radius: "24622.0", orbital_period: "60182.0", distance_from_sun: "4495000000", tilt_angle: "28.32" }
        ];
    }

    createRealisticPlanets() {
        const planetConfigs = {
            "Mercury": { color: 0x8c7e6d, emissive: 0x111111 },
            "Venus": { color: 0xe8cda0, emissive: 0x221100 },
            "Earth": { color: 0x4488ff, emissive: 0x112244 },
            "Mars": { color: 0xc1440e, emissive: 0x220000 },
            "Jupiter": { color: 0xd8ca9d, emissive: 0x221100 },
            "Saturn": { color: 0xead6b8, emissive: 0x221100 },
            "Uranus": { color: 0x7de8e8, emissive: 0x001111 },
            "Neptune": { color: 0x4466ff, emissive: 0x000022 }
        };

        this.planetData.forEach((data, index) => {
            const config = planetConfigs[data.name] || { color: 0x888888, emissive: 0x111111 };
            
            // Planet sphere
            const geometry = new THREE.SphereGeometry(data.scene_radius, 64, 64);
            const material = new THREE.MeshPhongMaterial({
                color: config.color,
                emissive: config.emissive,
                shininess: 30,
                specular: 0x333333
            });

            const planet = new THREE.Mesh(geometry, material);
            planet.castShadow = true;
            planet.receiveShadow = true;
            
            // Random starting angle
            const angle = Math.random() * Math.PI * 2;
            planet.userData = { ...data, index, angle };
            
            // Set position
            planet.position.x = Math.cos(angle) * data.scene_distance;
            planet.position.z = Math.sin(angle) * data.scene_distance;
            
            // Apply axial tilt
            planet.rotation.z = data.tilt_angle_radians || 0;

            // Create orbit path
            this.createOrbitPath(data.scene_distance);

            this.scene.add(planet);
            this.planets.push(planet);
        });
    }

    createOrbitPath(radius) {
        const points = [];
        const segments = 256;
        
        for (let i = 0; i <= segments; i++) {
            const angle = (i / segments) * Math.PI * 2;
            points.push(new THREE.Vector3(
                Math.cos(angle) * radius,
                0,
                Math.sin(angle) * radius
            ));
        }

        const geometry = new THREE.BufferGeometry().setFromPoints(points);
        const material = new THREE.LineBasicMaterial({ 
            color: 0x666666, 
            transparent: true, 
            opacity: 0.4 
        });
        const orbit = new THREE.Line(geometry, material);
        this.scene.add(orbit);
    }

    createSaturnRings() {
        const saturn = this.planets.find(p => p.userData.name === "Saturn");
        if (!saturn) return;

        // Inner ring
        const innerRingGeo = new THREE.RingGeometry(7, 10, 128);
        const innerRingMat = new THREE.MeshBasicMaterial({
            color: 0xc8b090,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.8
        });
        const innerRing = new THREE.Mesh(innerRingGeo, innerRingMat);
        innerRing.rotation.x = Math.PI / 2;
        saturn.add(innerRing);

        // Middle ring
        const midRingGeo = new THREE.RingGeometry(10.5, 13, 128);
        const midRingMat = new THREE.MeshBasicMaterial({
            color: 0xd8c8a8,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.6
        });
        const midRing = new THREE.Mesh(midRingGeo, midRingMat);
        midRing.rotation.x = Math.PI / 2;
        saturn.add(midRing);

        // Outer ring
        const outerRingGeo = new THREE.RingGeometry(13.5, 16, 128);
        const outerRingMat = new THREE.MeshBasicMaterial({
            color: 0xb8a888,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.4
        });
        const outerRing = new THREE.Mesh(outerRingGeo, outerRingMat);
        outerRing.rotation.x = Math.PI / 2;
        saturn.add(outerRing);
    }

    createMoons() {
        // Earth's Moon
        const moonGeo = new THREE.SphereGeometry(0.6, 32, 32);
        const moonMat = new THREE.MeshPhongMaterial({ color: 0xaaaaaa, shininess: 5 });
        const moon = new THREE.Mesh(moonGeo, moonMat);
        
        const earth = this.planets.find(p => p.userData.name === "Earth");
        if (earth) {
            moon.userData = { parentPlanet: earth, orbitRadius: 6, angle: 0, speed: 0.015 };
            this.scene.add(moon);
            this.moons.push(moon);
        }

        // Mars moons (Phobos and Deimos)
        const mars = this.planets.find(p => p.userData.name === "Mars");
        if (mars) {
            const phobosGeo = new THREE.SphereGeometry(0.2, 16, 16);
            const phobosMat = new THREE.MeshPhongMaterial({ color: 0x888888 });
            const phobos = new THREE.Mesh(phobosGeo, phobosMat);
            phobos.userData = { parentPlanet: mars, orbitRadius: 3, angle: 0, speed: 0.03 };
            this.scene.add(phobos);
            this.moons.push(phobos);
        }

        // Jupiter's 4 Galilean moons
        const jupiter = this.planets.find(p => p.userData.name === "Jupiter");
        if (jupiter) {
            const galileanMoons = [
                { name: "Io", radius: 0.5, orbitRadius: 10, speed: 0.02, color: 0xddaa44 },
                { name: "Europa", radius: 0.45, orbitRadius: 13, speed: 0.015, color: 0xccbbaa },
                { name: "Ganymede", radius: 0.6, orbitRadius: 16, speed: 0.01, color: 0x998877 },
                { name: "Callisto", radius: 0.55, orbitRadius: 20, speed: 0.007, color: 0x665544 }
            ];

            galileanMoons.forEach(moonData => {
                const geo = new THREE.SphereGeometry(moonData.radius, 32, 32);
                const mat = new THREE.MeshPhongMaterial({ color: moonData.color });
                const mesh = new THREE.Mesh(geo, mat);
                mesh.userData = { 
                    parentPlanet: jupiter, 
                    orbitRadius: moonData.orbitRadius, 
                    angle: Math.random() * Math.PI * 2, 
                    speed: moonData.speed 
                };
                this.scene.add(mesh);
                this.moons.push(mesh);
            });
        }
    }

    setupEventListeners() {
        window.addEventListener('resize', () => this.onWindowResize());
        this.renderer.domElement.addEventListener('click', (event) => this.onPlanetClick(event));
        this.renderer.domElement.addEventListener('mousemove', (event) => this.onMouseMove(event));
        
        document.getElementById('close-panel')?.addEventListener('click', () => this.closeInfoPanel());
        document.getElementById('favorite-btn')?.addEventListener('click', () => this.toggleFavorite());
        document.getElementById('share-btn')?.addEventListener('click', () => this.sharePlanet());
    }

    onWindowResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }

    onMouseMove(event) {
        this.mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
        this.mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

        this.raycaster.setFromCamera(this.mouse, this.camera);
        const intersects = this.raycaster.intersectObjects(this.planets);

        this.renderer.domElement.style.cursor = intersects.length > 0 ? 'pointer' : 'default';
    }

    onPlanetClick(event) {
        this.mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
        this.mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

        this.raycaster.setFromCamera(this.mouse, this.camera);
        const intersects = this.raycaster.intersectObjects(this.planets);

        if (intersects.length > 0) {
            const planet = intersects[0].object;
            this.selectPlanet(planet);
        }
    }

    selectPlanet(planet) {
        this.selectedPlanet = planet;
        this.showInfoPanel(planet.userData);
        this.animateCameraTo(planet);
    }

    animateCameraTo(planet) {
        this.isAnimating = true;
        const targetPos = planet.position.clone();
        const offset = Math.max(planet.userData.scene_radius * 6, 15);
        
        this.targetCameraPosition = {
            position: new THREE.Vector3(
                targetPos.x + offset,
                targetPos.y + offset * 0.6,
                targetPos.z + offset
            ),
            lookAt: targetPos
        };
    }

    showInfoPanel(data) {
        const panel = document.getElementById('info-panel');
        document.getElementById('planet-name').textContent = data.name;
        document.getElementById('stat-mass').textContent = data.mass ? `${data.mass} kg` : 'N/A';
        document.getElementById('stat-radius').textContent = data.radius ? `${data.radius} km` : 'N/A';
        document.getElementById('stat-orbital-period').textContent = data.orbital_period ? `${data.orbital_period} days` : 'N/A';
        document.getElementById('stat-distance').textContent = data.distance_from_sun ? `${Number(data.distance_from_sun).toExponential(2)} km` : 'N/A';
        document.getElementById('stat-tilt').textContent = data.tilt_angle ? `${data.tilt_angle}°` : 'N/A';
        
        const moonCount = this.moons.filter(m => m.userData.parentPlanet === this.planets[data.index]).length;
        document.getElementById('stat-moons').textContent = moonCount;
        
        panel.classList.remove('hidden');
        panel.classList.add('visible');
    }

    closeInfoPanel() {
        const panel = document.getElementById('info-panel');
        panel.classList.add('hidden');
        panel.classList.remove('visible');
        this.selectedPlanet = null;
    }

    setupKeyboardShortcuts() {
        window.addEventListener('keydown', (event) => {
            const key = event.key.toLowerCase();
            
            if (key >= '1' && key <= '8') {
                const index = parseInt(key) - 1;
                if (this.planets[index]) this.selectPlanet(this.planets[index]);
            }
            
            if (key === ' ') {
                this.isPaused = !this.isPaused;
                event.preventDefault();
            }
            
            if (key === '+' || key === '=') {
                this.timeSpeed = Math.min(this.timeSpeed * 1.5, 100);
                this.updateSpeedDisplay();
            }
            if (key === '-') {
                this.timeSpeed = Math.max(this.timeSpeed / 1.5, 0.1);
                this.updateSpeedDisplay();
            }
            
            if (key === 'f') this.toggleFavorite();
            if (key === '?') document.getElementById('shortcuts-help')?.classList.toggle('hidden');
            if (key === 'escape') {
                this.closeInfoPanel();
                document.getElementById('chat-panel')?.classList.add('hidden');
                document.getElementById('shortcuts-help')?.classList.add('hidden');
            }
        });
    }

    setupSearchAutocomplete() {
        const searchInput = document.getElementById('search-input');
        const searchResults = document.getElementById('search-results');
        
        if (!searchInput || !searchResults) return;
        
        searchInput.addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase();
            if (query.length < 1) {
                searchResults.classList.add('hidden');
                return;
            }
            
            const matches = this.planets.filter(p => p.userData.name.toLowerCase().includes(query));
            
            searchResults.innerHTML = matches.map(p => 
                `<div class="search-result-item" data-index="${p.userData.index}">${p.userData.name}</div>`
            ).join('');
            
            searchResults.classList.remove('hidden');
            
            searchResults.querySelectorAll('.search-result-item').forEach(item => {
                item.addEventListener('click', () => {
                    const index = parseInt(item.dataset.index);
                    this.selectPlanet(this.planets[index]);
                    searchResults.classList.add('hidden');
                    searchInput.value = '';
                });
            });
        });
    }

    setupTimeSlider() {
        const slider = document.getElementById('time-speed');
        if (slider) {
            slider.addEventListener('input', (e) => {
                this.timeSpeed = parseFloat(e.target.value);
                this.updateSpeedDisplay();
            });
        }
    }

    updateSpeedDisplay() {
        const speedValue = document.getElementById('speed-value');
        if (speedValue) speedValue.textContent = `${this.timeSpeed.toFixed(1)}x`;
    }

    setupChatWidget() {
        const toggleBtn = document.getElementById('chat-toggle');
        const closeBtn = document.getElementById('chat-close');
        const chatPanel = document.getElementById('chat-panel');
        const sendBtn = document.getElementById('chat-send');
        const chatInput = document.getElementById('chat-input');
        
        toggleBtn?.addEventListener('click', () => {
            chatPanel?.classList.toggle('hidden');
            this.loadSuggestions();
        });
        
        closeBtn?.addEventListener('click', () => chatPanel?.classList.add('hidden'));
        sendBtn?.addEventListener('click', () => this.sendChatMessage());
        chatInput?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.sendChatMessage();
        });
    }

    async loadSuggestions() {
        try {
            const response = await fetch('/api/v1/ai/chat/suggestions');
            if (response.ok) {
                const data = await response.json();
                const container = document.getElementById('chat-suggestions');
                if (container) {
                    container.innerHTML = data.suggestions.map(s => 
                        `<span class="suggestion-chip">${s}</span>`
                    ).join('');
                    
                    container.querySelectorAll('.suggestion-chip').forEach(chip => {
                        chip.addEventListener('click', () => {
                            document.getElementById('chat-input').value = chip.textContent;
                            this.sendChatMessage();
                        });
                    });
                }
            }
        } catch (error) {
            console.warn('Failed to load suggestions');
        }
    }

    async sendChatMessage() {
        const input = document.getElementById('chat-input');
        const messages = document.getElementById('chat-messages');
        const question = input?.value.trim();
        
        if (!question || !messages) return;
        
        messages.innerHTML += `<div class="chat-message user">${question}</div>`;
        input.value = '';
        messages.innerHTML += `<div class="chat-message ai" id="ai-loading">🤖 Thinking...</div>`;
        messages.scrollTop = messages.scrollHeight;
        
        try {
            const response = await fetch('/api/v1/ai/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ question })
            });
            
            const data = await response.json();
            const aiLoading = document.getElementById('ai-loading');
            if (aiLoading) {
                aiLoading.textContent = data.answer || data.error || 'Sorry, I could not process your request.';
            }
        } catch (error) {
            const aiLoading = document.getElementById('ai-loading');
            if (aiLoading) aiLoading.textContent = '❌ Error connecting to AI service.';
        }
        
        messages.scrollTop = messages.scrollHeight;
    }

    toggleFavorite() {
        if (!this.selectedPlanet) return;
        const name = this.selectedPlanet.userData.name;
        let favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
        
        const index = favorites.indexOf(name);
        if (index > -1) {
            favorites.splice(index, 1);
            alert(`${name} removed from favorites`);
        } else {
            favorites.push(name);
            alert(`${name} added to favorites! ⭐`);
        }
        
        localStorage.setItem('favorites', JSON.stringify(favorites));
    }

    sharePlanet() {
        if (!this.selectedPlanet) return;
        const name = this.selectedPlanet.userData.name;
        const url = `${window.location.origin}?planet=${name.toLowerCase()}&time=${this.timeSpeed}x`;
        
        navigator.clipboard.writeText(url).then(() => {
            alert(`Share link copied! 🔗\n${url}`);
        }).catch(() => {
            prompt('Copy this link:', url);
        });
    }

    animate() {
        requestAnimationFrame(() => this.animate());
        
        const delta = this.clock.getDelta();
        const elapsed = this.clock.getElapsedTime();
        
        // Animate Sun (pulsing glow)
        if (this.sun) {
            this.sun.rotation.y += 0.001;
            const pulse = 1 + Math.sin(elapsed * 2) * 0.02;
            this.sun.scale.set(pulse, pulse, pulse);
        }
        
        if (!this.isPaused) {
            // Update planet positions
            this.planets.forEach(planet => {
                const data = planet.userData;
                data.angle += data.orbital_speed * this.timeSpeed * delta * 10;
                
                planet.position.x = Math.cos(data.angle) * data.scene_distance;
                planet.position.z = Math.sin(data.angle) * data.scene_distance;
                
                // Self-rotation
                planet.rotation.y += 0.005 * this.timeSpeed;
            });
            
            // Update moon positions
            this.moons.forEach(moon => {
                const data = moon.userData;
                data.angle += data.speed * this.timeSpeed * delta * 10;
                
                const parentPos = data.parentPlanet.position;
                moon.position.x = parentPos.x + Math.cos(data.angle) * data.orbitRadius;
                moon.position.z = parentPos.z + Math.sin(data.angle) * data.orbitRadius;
                moon.position.y = Math.sin(data.angle * 0.5) * 0.5; // Slight vertical oscillation
            });
        }
        
        // Smooth camera animation
        if (this.isAnimating && this.targetCameraPosition) {
            this.camera.position.lerp(this.targetCameraPosition.position, 0.05);
            this.controls.target.lerp(this.targetCameraPosition.lookAt, 0.05);
            
            if (this.camera.position.distanceTo(this.targetCameraPosition.position) < 1) {
                this.isAnimating = false;
            }
        }
        
        // Rotate starfield slowly
        if (this.starfield) {
            this.starfield.rotation.y += 0.00005;
        }
        
        this.controls.update();
        this.renderer.render(this.scene, this.camera);
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.solarSystem = new SolarSystemExplorer();
});
