#!/usr/bin/env node
"use strict";

const { spawnSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const isWin = process.platform === "win32";

function runCmd(cmd, args, opts = {}) {
  const res = spawnSync(cmd, args, {
    cwd: ROOT,
    stdio: "inherit",
    shell: false,
    ...opts
  });
  return res.status === 0;
}

function hasCmd(cmd) {
  const check = spawnSync(isWin ? "where" : "which", [cmd], { stdio: "ignore" });
  return check.status === 0;
}

console.log("====================================================");
console.log("  DUT LIFE SIMULATOR v26.5 — BUILD SCRIPT");
console.log("====================================================");

// 1. Sync shared_data JSON -> frontend/js/shared_story_bundle.js
const pyCmd = hasCmd("python3") ? "python3" : (hasCmd("python") ? "python" : null);
if (pyCmd) {
  console.log(`[1/4] Syncing shared_data using ${pyCmd}...`);
  runCmd(pyCmd, [path.join("tools", "sync_shared_data.py")]);
} else {
  console.log("[1/4] Python not found during build; using pre-synced shared_story_bundle.js.");
}

// 2. Compile C++17 RNG Engine
const cppSrc = path.join(ROOT, "rng_cpp", "engine.cpp");
const cppOut = path.join(ROOT, "rng_cpp", isWin ? "engine.exe" : "engine");
if (fs.existsSync(cppSrc) && hasCmd("g++")) {
  console.log("[2/4] Compiling C++17 RNG Engine...");
  const ok = runCmd("g++", ["-O2", "-std=c++17", cppSrc, "-o", cppOut]);
  console.log(ok ? `[OK] Compiled ${path.relative(ROOT, cppOut)}` : "[WARN] C++ compile failed; JS RNG fallback will be used.");
} else {
  console.log("[2/4] g++ not available; JS RNG fallback will be used at runtime.");
}

// 3. Compile Rust Core Engine (zero external crates -> fast rustc compile)
const rustSrc = path.join(ROOT, "core_rust", "src", "main.rs");
const rustOutDir = path.join(ROOT, "core_rust", "target", "release");
const rustOut = path.join(rustOutDir, isWin ? "dut_core.exe" : "dut_core");
if (fs.existsSync(rustSrc) && hasCmd("rustc")) {
  console.log("[3/4] Compiling Rust Core Engine (rustc --edition 2021 -O)...");
  fs.mkdirSync(rustOutDir, { recursive: true });
  const ok = runCmd("rustc", ["--edition", "2021", "-O", rustSrc, "-o", rustOut]);
  console.log(ok ? `[OK] Compiled ${path.relative(ROOT, rustOut)}` : "[WARN] Rust compile failed; JS Core fallback will be used.");
} else {
  console.log("[3/4] rustc not available; JS Core fallback will be used at runtime.");
}

// 4. Ensure data directory & saves.json exist
const dataDir = process.env.SAVE_DIR || path.join(ROOT, "gateway", "data");
fs.mkdirSync(dataDir, { recursive: true });
const saveFile = path.join(dataDir, "saves.json");
if (!fs.existsSync(saveFile)) {
  fs.writeFileSync(saveFile, "{}", "utf8");
}
console.log(`[4/4] Save storage ready at: ${saveFile}`);
console.log("Build complete! Start command: node gateway/server.js");
