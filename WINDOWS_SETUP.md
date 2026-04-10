# Windows Setup Fix for Solar System Explorer

## Problem
The `psych` gem (Ruby YAML parser) is failing to compile because it needs the libyaml development library, and your MSYS2 installation has a corrupted package database.

## Solution

### Option 1: Fix MSYS2 Package Database (Recommended)

1. **Update MSYS2 keyring:**
   ```bash
   # Open MSYS2 terminal (not MinGW64, use the plain MSYS2)
   pacman -Sy archlinux-keyring msys2-keyring
   pacman -Syu
   ```

2. **Install libyaml:**
   ```bash
   pacman -S mingw-w64-x86_64-libyaml
   ```

3. **Then in your project directory:**
   ```bash
   bundle install
   rails db:create
   rails db:migrate
   rails server
   ```

### Option 2: Use Ruby+DevKit Installer (Easier)

1. **Download Ruby+DevKit from:**
   https://github.com/oneclick/rubyinstaller2/releases/download/RubyInstaller-3.3.7-1/rubyinstaller-devkit-3.3.7-1-x64.exe

2. **Install it** (this will replace your current Ruby installation)

3. **During installation, MSYS2 will be set up correctly**

4. **After installation:**
   ```bash
   gem install bundler
   bundle install
   rails db:create
   rails db:migrate
   rails server
   ```

### Option 3: Use Docker (Easiest, No Windows Issues)

1. **Install Docker Desktop for Windows:**
   https://www.docker.com/products/docker-desktop/

2. **Build and run:**
   ```bash
   docker-compose up --build
   ```

## Quick Test

After fixing the gem installation, verify everything works:

```bash
# Check if gems are installed
bundle check

# Start Rails server
rails server -p 3001
```

The API should be accessible at: http://localhost:3001/api/v1/planets

## What's Already Set Up

✅ Models: Planet, Moon (with all required fields)
✅ Migrations ready to run
✅ REST API routes: `/api/v1/planets` and `/api/v1/moons`
✅ Controllers with full CRUD operations
✅ Redis caching with 1-hour TTL
✅ CORS enabled for localhost:3000
✅ PostgreSQL database configuration

## Next Steps After Setup

Once the server is running, you can:
1. Create planets and moons via API
2. Test endpoints with Postman or curl
3. Connect your 3D frontend to the API
