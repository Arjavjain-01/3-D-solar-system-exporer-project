/**
 * Realistic Planet Texture Generator
 * Creates detailed procedural textures for each planet
 */

class PlanetTextureGenerator {
    static createPlanetTexture(type, size = 512) {
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size / 2;
        const ctx = canvas.getContext('2d');

        switch(type) {
            case 'Sun': return this.createSunTexture(ctx, canvas);
            case 'Mercury': return this.createMercuryTexture(ctx, canvas);
            case 'Venus': return this.createVenusTexture(ctx, canvas);
            case 'Earth': return this.createEarthTexture(ctx, canvas);
            case 'Mars': return this.createMarsTexture(ctx, canvas);
            case 'Jupiter': return this.createJupiterTexture(ctx, canvas);
            case 'Saturn': return this.createSaturnTexture(ctx, canvas);
            case 'Uranus': return this.createUranusTexture(ctx, canvas);
            case 'Neptune': return this.createNeptuneTexture(ctx, canvas);
            default: return this.createGenericTexture(ctx, canvas);
        }
    }

    static createSunTexture(ctx, canvas) {
        const w = canvas.width, h = canvas.height;
        
        // Base gradient
        const grad = ctx.createRadialGradient(w/2, h/2, 0, w/2, h/2, w/2);
        grad.addColorStop(0, '#ffff88');
        grad.addColorStop(0.3, '#ffcc00');
        grad.addColorStop(0.6, '#ff8800');
        grad.addColorStop(1, '#cc4400');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);

        // Surface turbulence
        for (let i = 0; i < 5000; i++) {
            const x = Math.random() * w;
            const y = Math.random() * h;
            const r = Math.random() * 8 + 2;
            const brightness = Math.random();
            
            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            if (brightness > 0.7) {
                ctx.fillStyle = `rgba(255, 255, 200, ${Math.random() * 0.5})`;
            } else if (brightness > 0.4) {
                ctx.fillStyle = `rgba(255, 150, 50, ${Math.random() * 0.4})`;
            } else {
                ctx.fillStyle = `rgba(200, 80, 0, ${Math.random() * 0.3})`;
            }
            ctx.fill();
        }

        // Granulation pattern
        for (let i = 0; i < 2000; i++) {
            const x = Math.random() * w;
            const y = Math.random() * h;
            ctx.beginPath();
            ctx.arc(x, y, Math.random() * 3 + 1, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 200, 100, ${Math.random() * 0.3})`;
            ctx.fill();
        }

        return new THREE.CanvasTexture(canvas);
    }

    static createMercuryTexture(ctx, canvas) {
        const w = canvas.width, h = canvas.height;
        
        // Base gray-brown
        ctx.fillStyle = '#8c7e6d';
        ctx.fillRect(0, 0, w, h);

        // Craters
        for (let i = 0; i < 200; i++) {
            const x = Math.random() * w;
            const y = Math.random() * h;
            const r = Math.random() * 20 + 3;
            
            // Crater rim
            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(120, 110, 95, ${Math.random() * 0.5 + 0.3})`;
            ctx.fill();
            
            // Crater interior
            ctx.beginPath();
            ctx.arc(x, y, r * 0.7, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(90, 80, 70, ${Math.random() * 0.4 + 0.2})`;
            ctx.fill();
        }

        // Surface detail
        for (let i = 0; i < 1000; i++) {
            const x = Math.random() * w;
            const y = Math.random() * h;
            ctx.fillStyle = `rgba(${100 + Math.random() * 60}, ${90 + Math.random() * 50}, ${70 + Math.random() * 40}, 0.3)`;
            ctx.fillRect(x, y, 2, 2);
        }

        return new THREE.CanvasTexture(canvas);
    }

    static createVenusTexture(ctx, canvas) {
        const w = canvas.width, h = canvas.height;
        
        // Base yellowish
        const grad = ctx.createLinearGradient(0, 0, 0, h);
        grad.addColorStop(0, '#e8d4a0');
        grad.addColorStop(0.5, '#d8c090');
        grad.addColorStop(1, '#c8b080');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);

        // Cloud bands
        for (let i = 0; i < 50; i++) {
            const y = Math.random() * h;
            const bandHeight = Math.random() * 15 + 5;
            
            ctx.fillStyle = `rgba(${220 + Math.random() * 35}, ${200 + Math.random() * 30}, ${150 + Math.random() * 30}, ${Math.random() * 0.4 + 0.2})`;
            ctx.fillRect(0, y, w, bandHeight);
        }

        // Atmospheric swirl
        for (let i = 0; i < 3000; i++) {
            const x = Math.random() * w;
            const y = Math.random() * h;
            ctx.beginPath();
            ctx.arc(x, y, Math.random() * 5 + 1, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(230, 210, 170, ${Math.random() * 0.3})`;
            ctx.fill();
        }

        return new THREE.CanvasTexture(canvas);
    }

    static createEarthTexture(ctx, canvas) {
        const w = canvas.width, h = canvas.height;
        
        // Ocean base
        const oceanGrad = ctx.createLinearGradient(0, 0, 0, h);
        oceanGrad.addColorStop(0, '#1a4d8c');
        oceanGrad.addColorStop(0.3, '#2266aa');
        oceanGrad.addColorStop(0.5, '#1e5599');
        oceanGrad.addColorStop(0.7, '#2266aa');
        oceanGrad.addColorStop(1, '#1a4d8c');
        ctx.fillStyle = oceanGrad;
        ctx.fillRect(0, 0, w, h);

        // Continents (simplified shapes)
        const continents = [
            { x: 0.25, y: 0.35, w: 0.15, h: 0.25, color: '#3d8c40' }, // Americas
            { x: 0.22, y: 0.25, w: 0.12, h: 0.15, color: '#4a9c4d' },
            { x: 0.5, y: 0.3, w: 0.08, h: 0.2, color: '#5a9c3d' },  // Europe/Africa
            { x: 0.52, y: 0.45, w: 0.1, h: 0.25, color: '#6a8c3d' },
            { x: 0.65, y: 0.3, w: 0.2, h: 0.2, color: '#4d8c40' },  // Asia
            { x: 0.75, y: 0.55, w: 0.08, h: 0.1, color: '#8c7c3d' }, // Australia
        ];

        continents.forEach(c => {
            ctx.fillStyle = c.color;
            ctx.beginPath();
            ctx.ellipse(c.x * w, c.y * h, c.w * w / 2, c.h * h / 2, Math.random() * 0.5, 0, Math.PI * 2);
            ctx.fill();
            
            // Add terrain variation
            for (let i = 0; i < 50; i++) {
                const x = (c.x + (Math.random() - 0.5) * c.w) * w;
                const y = (c.y + (Math.random() - 0.5) * c.h) * h;
                ctx.fillStyle = `rgba(${60 + Math.random() * 80}, ${100 + Math.random() * 80}, ${40 + Math.random() * 60}, 0.6)`;
                ctx.beginPath();
                ctx.arc(x, y, Math.random() * 15 + 5, 0, Math.PI * 2);
                ctx.fill();
            }
        });

        // Ice caps
        ctx.fillStyle = 'rgba(240, 248, 255, 0.8)';
        ctx.fillRect(0, 0, w, h * 0.08);
        ctx.fillRect(0, h * 0.92, w, h * 0.08);

        // Clouds
        for (let i = 0; i < 100; i++) {
            const x = Math.random() * w;
            const y = Math.random() * h;
            ctx.fillStyle = `rgba(255, 255, 255, ${Math.random() * 0.3 + 0.1})`;
            ctx.beginPath();
            ctx.ellipse(x, y, Math.random() * 40 + 10, Math.random() * 15 + 5, 0, 0, Math.PI * 2);
            ctx.fill();
        }

        return new THREE.CanvasTexture(canvas);
    }

    static createMarsTexture(ctx, canvas) {
        const w = canvas.width, h = canvas.height;
        
        // Base red-orange
        const grad = ctx.createLinearGradient(0, 0, 0, h);
        grad.addColorStop(0, '#c1440e');
        grad.addColorStop(0.3, '#b84010');
        grad.addColorStop(0.5, '#a83810');
        grad.addColorStop(0.7, '#b84010');
        grad.addColorStop(1, '#c1440e');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);

        // Surface features
        for (let i = 0; i < 2000; i++) {
            const x = Math.random() * w;
            const y = Math.random() * h;
            const r = Math.random() * 10 + 2;
            
            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${150 + Math.random() * 50}, ${50 + Math.random() * 30}, ${10 + Math.random() * 20}, ${Math.random() * 0.4})`;
            ctx.fill();
        }

        // Polar ice cap
        ctx.fillStyle = 'rgba(240, 230, 220, 0.7)';
        ctx.beginPath();
        ctx.ellipse(w / 2, h * 0.05, w * 0.15, h * 0.08, 0, 0, Math.PI * 2);
        ctx.fill();

        // Dark regions (volcanic plains)
        for (let i = 0; i < 20; i++) {
            const x = Math.random() * w;
            const y = Math.random() * h;
            ctx.fillStyle = `rgba(80, 30, 10, ${Math.random() * 0.3 + 0.1})`;
            ctx.beginPath();
            ctx.ellipse(x, y, Math.random() * 50 + 20, Math.random() * 30 + 10, 0, 0, Math.PI * 2);
            ctx.fill();
        }

        return new THREE.CanvasTexture(canvas);
    }

    static createJupiterTexture(ctx, canvas) {
        const w = canvas.width, h = canvas.height;
        
        // Base tan
        ctx.fillStyle = '#d8ca9d';
        ctx.fillRect(0, 0, w, h);

        // Atmospheric bands
        const bands = [
            { y: 0.05, h: 0.08, color: '#c8b888' },
            { y: 0.15, h: 0.1, color: '#e8d8b8' },
            { y: 0.28, h: 0.12, color: '#c8a878' },
            { y: 0.42, h: 0.08, color: '#d8c8a8' },
            { y: 0.52, h: 0.15, color: '#b89868' },
            { y: 0.7, h: 0.1, color: '#d8c8a8' },
            { y: 0.82, h: 0.08, color: '#c8b888' },
            { y: 0.92, h: 0.06, color: '#e8d8b8' },
        ];

        bands.forEach(band => {
            ctx.fillStyle = band.color;
            ctx.fillRect(0, band.y * h, w, band.h * h);
            
            // Band turbulence
            for (let i = 0; i < 200; i++) {
                const x = Math.random() * w;
                const y = (band.y + Math.random() * band.h) * h;
                ctx.fillStyle = `rgba(${180 + Math.random() * 60}, ${150 + Math.random() * 60}, ${100 + Math.random() * 50}, ${Math.random() * 0.3})`;
                ctx.fillRect(x, y, Math.random() * 15 + 3, Math.random() * 5 + 1);
            }
        });

        // Great Red Spot
        const grsX = w * 0.6, grsY = h * 0.58;
        const grsGrad = ctx.createRadialGradient(grsX, grsY, 0, grsX, grsY, 40);
        grsGrad.addColorStop(0, '#c84020');
        grsGrad.addColorStop(0.5, '#b83818');
        grsGrad.addColorStop(1, 'rgba(180, 120, 80, 0)');
        ctx.fillStyle = grsGrad;
        ctx.beginPath();
        ctx.ellipse(grsX, grsY, 45, 30, 0.2, 0, Math.PI * 2);
        ctx.fill();

        // Storm details
        for (let i = 0; i < 500; i++) {
            const x = Math.random() * w;
            const y = Math.random() * h;
            ctx.fillStyle = `rgba(${200 + Math.random() * 55}, ${170 + Math.random() * 50}, ${120 + Math.random() * 50}, ${Math.random() * 0.2})`;
            ctx.beginPath();
            ctx.arc(x, y, Math.random() * 4 + 1, 0, Math.PI * 2);
            ctx.fill();
        }

        return new THREE.CanvasTexture(canvas);
    }

    static createSaturnTexture(ctx, canvas) {
        const w = canvas.width, h = canvas.height;
        
        // Base golden
        ctx.fillStyle = '#ead6b8';
        ctx.fillRect(0, 0, w, h);

        // Subtle bands
        const bands = [
            { y: 0.1, h: 0.15, color: '#d8c8a8' },
            { y: 0.3, h: 0.1, color: '#e8d8b8' },
            { y: 0.45, h: 0.12, color: '#c8b898' },
            { y: 0.6, h: 0.1, color: '#d8c8a8' },
            { y: 0.75, h: 0.12, color: '#e8d8b8' },
        ];

        bands.forEach(band => {
            ctx.fillStyle = band.color;
            ctx.globalAlpha = 0.4;
            ctx.fillRect(0, band.y * h, w, band.h * h);
            ctx.globalAlpha = 1;
        });

        // Atmospheric detail
        for (let i = 0; i < 1500; i++) {
            const x = Math.random() * w;
            const y = Math.random() * h;
            ctx.fillStyle = `rgba(${210 + Math.random() * 45}, ${190 + Math.random() * 40}, ${150 + Math.random() * 40}, ${Math.random() * 0.2})`;
            ctx.fillRect(x, y, Math.random() * 10 + 2, Math.random() * 3 + 1);
        }

        return new THREE.CanvasTexture(canvas);
    }

    static createUranusTexture(ctx, canvas) {
        const w = canvas.width, h = canvas.height;
        
        // Base cyan
        const grad = ctx.createLinearGradient(0, 0, 0, h);
        grad.addColorStop(0, '#7de8e8');
        grad.addColorStop(0.5, '#6dd8d8');
        grad.addColorStop(1, '#7de8e8');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);

        // Very subtle bands
        for (let i = 0; i < 10; i++) {
            const y = Math.random() * h;
            ctx.fillStyle = `rgba(100, 220, 220, ${Math.random() * 0.2})`;
            ctx.fillRect(0, y, w, Math.random() * 20 + 10);
        }

        // Atmospheric haze
        for (let i = 0; i < 1000; i++) {
            const x = Math.random() * w;
            const y = Math.random() * h;
            ctx.fillStyle = `rgba(150, 240, 240, ${Math.random() * 0.15})`;
            ctx.beginPath();
            ctx.arc(x, y, Math.random() * 6 + 2, 0, Math.PI * 2);
            ctx.fill();
        }

        return new THREE.CanvasTexture(canvas);
    }

    static createNeptuneTexture(ctx, canvas) {
        const w = canvas.width, h = canvas.height;
        
        // Base deep blue
        const grad = ctx.createLinearGradient(0, 0, 0, h);
        grad.addColorStop(0, '#3355cc');
        grad.addColorStop(0.5, '#4466dd');
        grad.addColorStop(1, '#3355cc');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);

        // Cloud bands
        for (let i = 0; i < 15; i++) {
            const y = Math.random() * h;
            ctx.fillStyle = `rgba(100, 150, 255, ${Math.random() * 0.3 + 0.1})`;
            ctx.fillRect(0, y, w, Math.random() * 15 + 5);
        }

        // Great Dark Spot
        const gdsX = w * 0.4, gdsY = h * 0.45;
        ctx.fillStyle = 'rgba(30, 50, 120, 0.5)';
        ctx.beginPath();
        ctx.ellipse(gdsX, gdsY, 35, 20, 0.3, 0, Math.PI * 2);
        ctx.fill();

        // Bright clouds
        for (let i = 0; i < 30; i++) {
            const x = Math.random() * w;
            const y = Math.random() * h;
            ctx.fillStyle = `rgba(180, 200, 255, ${Math.random() * 0.4 + 0.2})`;
            ctx.beginPath();
            ctx.ellipse(x, y, Math.random() * 20 + 5, Math.random() * 8 + 3, 0, 0, Math.PI * 2);
            ctx.fill();
        }

        // Atmospheric detail
        for (let i = 0; i < 1000; i++) {
            const x = Math.random() * w;
            const y = Math.random() * h;
            ctx.fillStyle = `rgba(${50 + Math.random() * 50}, ${80 + Math.random() * 60}, ${200 + Math.random() * 55}, ${Math.random() * 0.2})`;
            ctx.fillRect(x, y, Math.random() * 8 + 2, Math.random() * 3 + 1);
        }

        return new THREE.CanvasTexture(canvas);
    }

    static createGenericTexture(ctx, canvas) {
        ctx.fillStyle = '#888888';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        return new THREE.CanvasTexture(canvas);
    }
}
