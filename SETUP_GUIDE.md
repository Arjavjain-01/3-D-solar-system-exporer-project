# Quick Setup Guide - Solar System Explorer

## Prerequisites Installation

### 1. Install PostgreSQL (5 minutes)

**Download:**
- Go to: https://www.postgresql.org/download/windows/
- Click the **EnterpriseDB** link
- Download **postgresql-16.x-x-windows-x64.exe** (latest version)

**Install:**
1. Run the installer as Administrator
2. Keep default path: `C:\Program Files\PostgreSQL\16`
3. **Set password for postgres user**: Remember this! (e.g., `postgres`)
4. Keep port: `5432`
5. Keep default locale
6. Install all components (PostgreSQL Server, pgAdmin, Command Line Tools)
7. Finish installation

**Verify:**
```cmd
"C:\Program Files\PostgreSQL\16\bin\psql.exe" --version
```

### 2. Install Redis/Memurai (3 minutes)

**Option A: Memurai (Recommended for Windows)**
1. Download: https://www.memurai.com/get-memurai
2. Install with default settings
3. It starts automatically as a service

**Option B: Redis via Chocolatey (if you have Chocolatey)**
```cmd
choco install redis-64
redis-server --service-start
```

**Verify:**
```cmd
redis-cli ping
# Should respond: PONG
```

---

## Setup This Project

### Step 1: Set Environment Variables

Open Command Prompt in the project directory and set your PostgreSQL password:

```cmd
set POSTGRES_PASSWORD=your_postgres_password
```

**Or** edit `config/database.yml` directly and replace the password.

### Step 2: Run Setup Check

```cmd
setup_check.bat
```

This will verify PostgreSQL and Redis are accessible.

### Step 3: Create Database

```cmd
rails db:create
```

You should see:
```
Created database 'solar_system_explorer_development'
```

### Step 4: Run Migrations

```cmd
rails db:migrate
```

This will create the `planets` and `moons` tables.

### Step 5: Start Rails Server

```cmd
rails server -p 3001
```

The server will start on port 3001.

### Step 6: Test the API

Open another Command Prompt and test:

```cmd
curl http://localhost:3001/api/v1/planets
```

You should get an empty array: `[]`

---

## Troubleshooting

### PostgreSQL Connection Error

**Error:** `connection to server at "localhost" (::1), port 5432 failed`

**Solution:**
1. Check if PostgreSQL service is running:
   ```cmd
   sc query postgresql-x64
   ```
2. If not running, start it:
   ```cmd
   net start postgresql-x64
   ```
3. Verify password in `config/database.yml`

### Redis Connection Error

**Error:** `Errno::ECONNREFUSED: Connection refused - connect(2) for 127.0.0.1:6379`

**Solution:**
1. Start Redis/Memurai:
   ```cmd
   redis-server
   ```
2. Or update `config/initializers/redis_cache.rb` with correct Redis path

### Bundle Install Issues

If you still have bundle install issues, the app can run without it since all gems are already installed. Just use:

```cmd
rails server -p 3001
```

---

## API Endpoints (Once Running)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/planets` | List all planets |
| POST | `/api/v1/planets` | Create a planet |
| GET | `/api/v1/moons` | List all moons |
| POST | `/api/v1/moons` | Create a moon |

### Example: Create a Planet

```cmd
curl -X POST http://localhost:3001/api/v1/planets ^
  -H "Content-Type: application/json" ^
  -d "{\"planet\":{\"name\":\"Earth\",\"mass\":\"5.972e24\",\"radius\":\"6371\",\"orbital_period\":\"365.25\",\"distance_from_sun\":\"149600000\",\"tilt_angle\":\"23.44\"}}"
```

---

## What's Already Complete ✅

- ✅ Planet & Moon models with validations
- ✅ Database migrations ready
- ✅ REST API routes (`/api/v1/planets`, `/api/v1/moons`)
- ✅ Full CRUD controllers
- ✅ Redis caching with 1-hour TTL
- ✅ CORS enabled for localhost:3000
- ✅ PostgreSQL configuration

---

## Need Help?

Run the setup check script to diagnose issues:
```cmd
setup_check.bat
```

This will tell you exactly what's missing.
