@echo off
chcp 65001 >nul
cd /d "%~dp0"
title DUT Life Simulator - Dai Hoc Bach Khoa Da Nang

if exist "C:\msys64\ucrt64\bin" set "PATH=C:\msys64\ucrt64\bin;%PATH%"
if exist "C:\msys64\mingw64\bin" set "PATH=C:\msys64\mingw64\bin;%PATH%"
if exist "%USERPROFILE%\.cargo\bin" set "PATH=%USERPROFILE%\.cargo\bin;%PATH%"

echo ============================================================
echo   DUT LIFE SIMULATOR - DAI HOC BACH KHOA DA NANG
echo ============================================================

where node >nul 2>nul
if errorlevel 1 (
    echo [LOI] Khong tim thay Node.js! Hay cai Node.js tu https://nodejs.org
    pause
    exit /b 1
)

if not exist "rng_cpp\engine.exe" (
    where g++ >nul 2>nul
    if not errorlevel 1 (
        echo [1/3] Dang bien dich C++17 RNG Engine...
        g++ -O2 -std=c++17 rng_cpp\engine.cpp -o rng_cpp\engine.exe
    ) else (
        echo [1/3] Khong thay g++, se dung bo RNG du phong trong Gateway.
    )
) else (
    echo [1/3] C++17 RNG Engine da san sang.
)

if not exist "core_rust\target\release\dut_core.exe" (
    where cargo >nul 2>nul
    if not errorlevel 1 (
        echo [2/3] Dang bien dich Rust Core Engine ^(chi mat thoi gian lan dau^)...
        pushd core_rust
        cargo build --release
        popd
        if not exist "core_rust\target\release\dut_core.exe" (
            where rustc >nul 2>nul
            if not errorlevel 1 (
                if not exist "core_rust\target\release" mkdir "core_rust\target\release"
                rustc --edition 2021 -O core_rust\src\main.rs -o core_rust\target\release\dut_core.exe
            )
        )
    ) else (
        echo [2/3] Khong thay Rust/Cargo, se dung Core du phong trong Gateway.
    )
) else (
    echo [2/3] Rust Core Engine da san sang.
)

echo [3/3] Dang khoi dong Node Gateway + Rust + Python va mo trinh duyet...
echo.
node gateway\server.js --open
pause
