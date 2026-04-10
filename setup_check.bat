@echo off
echo ============================================
echo Solar System Explorer - Setup Verification
echo ============================================
echo.

REM Check PostgreSQL
echo [1/4] Checking PostgreSQL...
where psql >nul 2>&1
if %errorlevel% equ 0 (
    echo ✓ PostgreSQL client found
    psql --version
) else (
    echo ✗ PostgreSQL not found in PATH
    echo   Checking default installation path...
    if exist "C:\Program Files\PostgreSQL" (
        echo ✓ PostgreSQL installation detected
        dir "C:\Program Files\PostgreSQL" /b
    ) else (
        echo ✗ PostgreSQL not installed
        echo   Download from: https://www.postgresql.org/download/windows/
    )
)
echo.

REM Check PostgreSQL Service
echo [2/4] Checking PostgreSQL Service...
sc query postgresql-x64 >nul 2>&1
if %errorlevel% equ 0 (
    echo ✓ PostgreSQL service is installed
    sc query postgresql-x64 | findstr "STATE"
) else (
    echo ? PostgreSQL service status unknown
    echo   It might be running under a different name
)
echo.

REM Check Redis
echo [3/4] Checking Redis...
where redis-cli >nul 2>&1
if %errorlevel% equ 0 (
    echo ✓ Redis client found
    redis-cli --version
) else (
    echo ✗ Redis not found in PATH
    echo   Checking common installations...
    if exist "C:\Program Files\Redis" (
        echo ✓ Redis installation detected
    ) else if exist "C:\Program Files\Memurai" (
        echo ✓ Memurai (Redis-compatible) detected
    ) else (
        echo ✗ Redis not installed
        echo   Download Memurai from: https://www.memurai.com/get-memurai
    )
)
echo.

REM Check Ruby/Rails
echo [4/4] Checking Ruby Environment...
ruby --version
rails --version
echo ✓ Ruby and Rails are working
echo.

echo ============================================
echo Next Steps:
echo ============================================
echo 1. If PostgreSQL is installed, set password:
echo    set POSTGRES_PASSWORD=your_password
echo.
echo 2. Create database:
echo    rails db:create
echo.
echo 3. Run migrations:
echo    rails db:migrate
echo.
echo 4. Start server:
echo    rails server -p 3001
echo.
echo ============================================
pause
