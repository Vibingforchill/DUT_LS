@echo off
chcp 65001 >nul
cd /d "%~dp0"
if exist "C:\msys64\ucrt64\bin" set "PATH=C:\msys64\ucrt64\bin;%PATH%"
if exist "C:\msys64\mingw64\bin" set "PATH=C:\msys64\mingw64\bin;%PATH%"
if exist "%USERPROFILE%\.cargo\bin" set "PATH=%USERPROFILE%\.cargo\bin;%PATH%"

echo [1/3] Syncing shared_data JSON -> frontend/js/shared_story_bundle.js ...
where python >nul 2>nul
if not errorlevel 1 (
    python tools\sync_shared_data.py
) else (
    where py >nul 2>nul
    if not errorlevel 1 py -3 tools\sync_shared_data.py
)

echo [2/3] Compiling C++17 RNG Engine (v18 Seeded PRNG)...
g++ -O2 -std=c++17 rng_cpp\engine.cpp -o rng_cpp\engine.exe

echo [3/3] Building Rust Core Engine...
pushd core_rust
cargo build --release
popd

echo Hoan tat! Bay gio chay START_GAME.bat de choi.
pause
