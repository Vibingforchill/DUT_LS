const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { execFile, spawn, exec } = require("child_process");

const PORT = Number(process.env.PORT || 3000);
const RUST_PORT = Number(process.env.RUST_PORT || 4001);
const PYTHON_PORT = Number(process.env.PYTHON_PORT || 4002);
const IS_RENDER = Boolean(process.env.RENDER || process.env.RENDER_EXTERNAL_URL);
const ROOT_DIR = path.join(__dirname, "..");
const FRONTEND_DIR = path.join(ROOT_DIR, "frontend");
const SHARED_DATA_DIR = path.join(ROOT_DIR, "shared_data");
const DATA_DIR = process.env.SAVE_DIR ? path.resolve(process.env.SAVE_DIR) : path.join(__dirname, "data");

function loadSharedJson(rel, fallback) {
  try {
    return JSON.parse(fs.readFileSync(path.join(SHARED_DATA_DIR, rel), "utf8"));
  } catch {
    return fallback;
  }
}
const ORIGINS_DATA = loadSharedJson("origins.json", []);
const NPC_POOL_DATA = loadSharedJson("npc_pool.json", {});
const WORLD_ERAS_DATA = loadSharedJson("world_eras.json", []);
const ENDINGS_DATA = loadSharedJson("endings.json", []);
const ACHIEVEMENTS_DATA = loadSharedJson("achievements.json", []);
const SEED_CHALLENGES_DATA = loadSharedJson("seed_challenges.json", []);
const ENDINGS_BY_ID = Object.fromEntries(ENDINGS_DATA.map((e) => [e.id, e]));
const PARTNER_ONLY_DELAYED = new Set(["arc_romance_s2", "arc_romance_s3", "st_delayed_ued_thanks"]);
function prunePartnerDelayedEvents(player) {
  if (!player || player.partner_school) return;
  if (Array.isArray(player.delayed_events)) {
    player.delayed_events = player.delayed_events.filter((x) => x && !PARTNER_ONLY_DELAYED.has(x.storylet_id));
  }
}

function pushTimeline(player, icon, title, detail, kind = "milestone") {
  if (!Array.isArray(player.timeline)) player.timeline = [];
  const sem = Number(player.semester || 1);
  player.timeline.push({
    sem,
    year: Math.ceil(sem / 2),
    phase: Number(player.phase || 0),
    icon: icon || "📌",
    title: String(title || ""),
    detail: String(detail || ""),
    kind
  });
  if (player.timeline.length > 60) player.timeline = player.timeline.slice(-60);
}

function resolveEndingJS(player) {
  const status = String(player.status || "ACTIVE");
  const gpa = Number(player.gpa || 2.5);
  const money = Number(player.money || 0);
  const exp = Number(player.exp || 10);
  const extra = Number(player.extra_semesters || 0);
  const relT = Number(player.rel_teachers || 30);
  const relF = Number(player.rel_friends || 45);
  const relR = Number(player.rel_romance || 25);
  const partner = String(player.partner_school || "");
  const ued = isUedSpecialActive(player) || (partner.includes("UED") || (partner.includes("Sư phạm") && !partner.includes("Kỹ thuật")));
  const flags = new Set(player.story_flags || []);
  const soulmates = Object.values(player.npcs || {}).filter((n) => Number((n && n.bond) || 0) >= 75).length;
  const hasAny = (...arr) => arr.some((x) => flags.has(x));
  const pickE = (id) => ({ ...(ENDINGS_BY_ID[id] || { id, title: "Kết thúc hành trình DUT", icon: "🎓", rarity: "COMMON", badge: "TỔNG KẾT", desc: "" }) });

  if (status === "FARM_RETREAT") return pickE("farm_retreat_secret");
  if (status !== "GRADUATED") {
    if ((status === "EXPELLED" || status === "DROPPED_OUT") && (money >= 12000000 || hasAny("startup_core_member", "senior_freelancer"))) {
      return pickE("dropout_founder");
    }
    if (status === "EXPELLED_DEBT") return pickE("debt_expelled");
    if (status === "DROPPED_OUT") return pickE("burnout_pause");
    return pickE("academic_expelled");
  }
  const curMajor = String(player.major || "");
  if (gpa >= 3.6 && extra === 0 && hasAny("published_paper", "talent_scholarship", "arc_lab_champion")) return pickE("valedictorian_abroad");
  if (curMajor === "CNTT" && (flags.has("cntt_architect_master") || (flags.has("cntt_fpt_passed") && flags.has("cntt_icpc_medal")) || (gpa >= 3.3 && hasAny("cntt_fpt_passed", "cntt_icpc_medal", "cntt_oss_star")))) return pickE("cntt_software_architect");
  if (curMajor === "KTMT" && (flags.has("ktmt_silicon_master") || (flags.has("ktmt_vlsi_cert") && exp >= 100) || (gpa >= 3.3 && hasAny("ktmt_vlsi_cert", "ktmt_pcb_freelancer")))) return pickE("ktmt_silicon_engineer");
  if (curMajor === "DTVT" && (flags.has("dtvt_5g_master") || (flags.has("dtvt_bts_intern") && exp >= 100) || (gpa >= 3.3 && hasAny("dtvt_bts_intern", "dtvt_analog_ic_cert", "dtvt_analog_pro")))) return pickE("dtvt_5g_specialist");
  if (curMajor === "TDH" && (flags.has("tdh_robocon_champion") || (flags.has("tdh_factory_pro") && exp >= 100) || (gpa >= 3.3 && hasAny("tdh_factory_pro", "tdh_green_grid", "tdh_plc_master")))) return pickE("tdh_robocon_leader");
  if (curMajor === "CK" && (flags.has("ck_cnc_master") || (flags.has("ck_mold_designer") && exp >= 100) || (gpa >= 3.3 && hasAny("ck_mold_designer", "ck_3d_print_pro", "ck_gearbox_perfect")))) return pickE("ck_master_machinist");
  if (curMajor === "OT" && (flags.has("ot_ev_champion") || (flags.has("ot_showroom_pro") && exp >= 100) || (gpa >= 3.3 && hasAny("ot_showroom_pro", "ot_ev_specialist", "ot_ecu_master")))) return pickE("ot_ev_chief_engineer");
  if (curMajor === "XDDD" && (flags.has("xddd_storm_commander") || (flags.has("xddd_bim_freelancer") && exp >= 100) || (gpa >= 3.3 && hasAny("xddd_bim_freelancer", "xddd_uav_survey", "xddd_bim_ready")))) return pickE("xddd_storm_commander");
  if (curMajor === "KTHH" && (flags.has("kthh_process_master") || (flags.has("kthh_green_startup") && exp >= 100) || (gpa >= 3.3 && hasAny("kthh_green_startup", "kthh_haccp_cert", "kthh_hysys_master")))) return pickE("kthh_green_process_engineer");
  if (ued && partner && (relR >= 70 || flags.has("dut_ued_soulmate"))) return pickE("dut_ued_legend");
  if (relT >= 65 && hasAny("published_paper", "joined_lab", "arc_lab_champion")) return pickE("lab_prodigy");
  if (exp >= 120 && hasAny("early_engineer_offer", "early_intern_offer", "startup_core_member")) return pickE("early_senior_offer");
  if (hasAny("arc_pbl_master", "techshow_winner", "hackathon_champion")) return pickE("pbl_god");
  if (money >= 15000000 || hasAny("campus_entrepreneur", "senior_freelancer")) return pickE("campus_tycoon");
  if (partner && extra === 0 && (relR >= 65 || flags.has("campus_love_legend"))) return pickE("phoenix_flower_love");
  if (extra >= 2) return pickE("seven_year_warrior");
  if (soulmates >= 2 || relF >= 80) return pickE("soulmate_brotherhood");
  if (hasAny("hoa_khanh_guardian", "favorite_tenant", "ktx_legend")) return pickE("hoa_khanh_hero");
  if (gpa >= 3.2 && extra === 0) return pickE("honors_engineer");
  return pickE("steady_engineer");
}

async function finalizeEnding(player) {
  if (player.status === "ACTIVE" || player.status === "DELAYED") return;
  try {
    const fut = await callPython("/future-outcome", player);
    if (player.status === "GRADUATED") player.future_outcome = fut.future_outcome || "";
    player.ending_data = fut.ending || resolveEndingJS(player);
  } catch {
    player.ending_data = resolveEndingJS(player);
  }
  if (!player._ending_logged) {
    player._ending_logged = true;
    const ed = player.ending_data || resolveEndingJS(player);
    pushTimeline(player, ed.icon || "🏁", ed.title || "Kết thúc hành trình", ed.desc || "", player.status === "GRADUATED" ? "good" : (player.status === "FARM_RETREAT" ? "secret" : "warn"));
  }
}

function pickWorldEra(seed) {
  if (!WORLD_ERAS_DATA.length) return null;
  const rng = makeSeededPrng(seed, 7777);
  return { ...WORLD_ERAS_DATA[Math.floor(rng() * WORLD_ERAS_DATA.length)] };
}

function loadAllZoneStorylets() {
  const out = [];
  function walk(dir) {
    if (!fs.existsSync(dir)) return;
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) walk(full);
      else if (ent.name.endsWith(".json")) {
        try {
          const arr = JSON.parse(fs.readFileSync(full, "utf8"));
          if (Array.isArray(arr)) {
            for (const ev of arr) { if (ev && ev.zone_id) out.push(ev); }
          }
        } catch {}
      }
    }
  }
  walk(path.join(SHARED_DATA_DIR, "storylets"));
  return out;
}
const CAMPUS_2D_STORYLETS = loadAllZoneStorylets();
const WEATHER_PROFILES = {
  sunny:   { id: "sunny", name: "Nắng đẹp Đà Nẵng", icon: "☀️", desc: "Trời trong xanh, gió biển Nguyễn Tất Thành thổi mát rượi.", effect: "Cân bằng mọi hoạt động trong và ngoài khuôn viên DUT" },
  hot_lao: { id: "hot_lao", name: "Nắng nóng gió Lào", icon: "🌤️", desc: "Nhiệt độ Hòa Khánh chạm ngưỡng 37–39°C, sân Khu F nắng chang chang.", effect: "Thể thao ngoài trời tốn thêm -2 SK • Trung tâm Học liệu Khu L cực hút sinh viên" },
  rain:    { id: "rain", name: "Mưa rào Liên Chiểu", icon: "🌧️", desc: "Mưa rào rả rích quanh đường Nguyễn Lương Bằng — Ngô Sĩ Liên.", effect: "Hoạt động ngoài trời tốn thêm -3 SK • Tự học Khu L & Nghỉ KTX giảm thêm -3 Áp lực" },
  storm:   { id: "storm", name: "Mưa bão Hòa Khánh", icon: "⛈️", desc: "Gió giật mạnh và mưa lớn miền Trung, đường Mẹ Suốt dễ ngập nước!", effect: "Hoạt động ngoài trời tốn thêm -3 SK • Ở trong nhà/KTX giảm thêm -3 Áp lực" }
};
const TIME_PROFILES = {
  0: { id: "morning", name: "Buổi sáng", icon: "🌅", desc: "Giảng đường Khu F — Khu C rộn ràng tiếng chuông vào tiết" },
  1: { id: "sunset",  name: "Chiều hoàng hôn", icon: "🌇", desc: "Nắng chiều nhuộm vàng sân Khu A & bờ biển Nguyễn Tất Thành" },
  2: { id: "night",   name: "Đêm khuya", icon: "🌙", desc: "Khuôn viên lên đèn • Mở khóa điểm săn sự kiện đêm (KTX, Nhà S, Cổng phụ B, Khu L)" }
};

function fallbackComputeCampusEnv(player) {
  const seed = Number(player.world_seed || 1);
  const sem = Number(player.semester || 1);
  const phase = Number(player.phase || 0);
  const turn = Number(player.turn_count || 1);
  const rng = makeSeededPrng(seed, turn * 311 + sem * 43 + phase * 7);
  const isRainy = (sem % 2) === 1;
  const weights = player.world_era_id === "central_storm_season"
    ? [0.18, 0.10, 0.40, 0.32]
    : (isRainy ? [0.35, 0.15, 0.34, 0.16] : [0.44, 0.34, 0.16, 0.06]);
  const ids = ["sunny", "hot_lao", "rain", "storm"];
  let r = rng();
  let wid = "sunny";
  for (let i = 0; i < ids.length; i++) {
    r -= weights[i];
    if (r <= 0) { wid = ids[i]; break; }
  }
  const weather = { ...WEATHER_PROFILES[wid] };
  const time_of_day = { ...(TIME_PROFILES[phase % 3] || TIME_PROFILES[0]) };

  const rngH = makeSeededPrng(seed, turn * 521 + sem * 37 + phase * 11);
  const seen = new Set(player.seen_storylets || []);
  const curMaj = String(player.major || "");
  const eligible = CAMPUS_2D_STORYLETS.filter((ev) => {
    if (ev.night_only && time_of_day.id !== "night") return false;
    if (ev.once_only && seen.has(ev.id)) return false;
    const cond = ev.conditions || {};
    if (Array.isArray(cond.require_majors) && cond.require_majors.length && !cond.require_majors.includes(curMaj)) return false;
    if (Array.isArray(cond.forbid_majors) && cond.forbid_majors.includes(curMaj)) return false;
    return true;
  });
  const picked = [];
  const usedZones = new Set();
  for (let k = 0; k < 3; k++) {
    const avail = eligible.filter((ev) => !usedZones.has(ev.zone_id));
    if (!avail.length) break;
    const chosen = avail[Math.floor(rngH() * avail.length)];
    usedZones.add(chosen.zone_id);
    picked.push({
      id: `hs_${turn}_${chosen.zone_id}`,
      zone_id: chosen.zone_id,
      storylet_id: chosen.id,
      kind: chosen.hotspot_kind || "opportunity",
      night_only: Boolean(chosen.night_only),
      label: chosen.title || "Sự kiện khu vực",
      expires_turn: turn + 1,
      claimed: false
    });
  }
  const fbZones = [
    ["khu_a", "opportunity", "🟡 Tin tức Học bổng & CTSV tại Khu A"],
    ["khu_l", "opportunity", "🟡 Góc ôn thi năng suất tại Khu L"],
    ["khu_c", "trouble", "🔴 Thử thách phòng thí nghiệm Khu C"],
    ["can_tin", "opportunity", "🟡 Hội bàn tròn Căn tin Bách Khoa"],
    ["ktx", "secret", "🟣 Chuyện đêm khuya Ký túc xá DUT"],
    ["cong_ued", "secret", "🟣 Giao lưu phố DUT ↔ UED"]
  ];
  for (const [zid, kind, lbl] of fbZones) {
    if (picked.length >= 3) break;
    if (usedZones.has(zid)) continue;
    usedZones.add(zid);
    picked.push({ id: `hs_${turn}_${zid}`, zone_id: zid, storylet_id: "", kind, night_only: time_of_day.id === "night" && kind === "secret", label: lbl, expires_turn: turn + 1, claimed: false });
  }
  return { weather, time_of_day, map_hotspots: picked };
}

async function refreshCampusEnv(player) {
  try {
    const env = await callPython("/campus-env", { stats: player });
    if (env && env.weather && env.time_of_day) {
      player.weather = env.weather;
      player.time_of_day = env.time_of_day;
      player.map_hotspots = Array.isArray(env.map_hotspots) ? env.map_hotspots : [];
      return;
    }
  } catch {}
  const fb = fallbackComputeCampusEnv(player);
  player.weather = fb.weather;
  player.time_of_day = fb.time_of_day;
  player.map_hotspots = fb.map_hotspots;
}
const SAVE_FILE = path.join(DATA_DIR, "saves.json");

const CPP_BIN = path.join(
  ROOT_DIR,
  "rng_cpp",
  process.platform === "win32" ? "engine.exe" : "engine"
);
const RUST_BIN_CANDIDATES = [
  path.join(ROOT_DIR, "core_rust", "target", "release", process.platform === "win32" ? "dut_core.exe" : "dut_core"),
  path.join(ROOT_DIR, "core_rust", "target", "debug", process.platform === "win32" ? "dut_core.exe" : "dut_core"),
  path.join(ROOT_DIR, "core_rust", process.platform === "win32" ? "dut_core.exe" : "dut_core")
];
const PYTHON_SCRIPT = path.join(ROOT_DIR, "ai_python", "story_service.py");

const PARTNER_SCHOOLS = [
  { code: "UED",  name: "Đại học Sư phạm - ĐH Đà Nẵng (UED)",       special: true,  neighbor: true },
  { code: "DUE",  name: "Đại học Kinh tế - ĐH Đà Nẵng (DUE)",       special: false, neighbor: true },
  { code: "UFLS", name: "Đại học Ngoại ngữ - ĐH Đà Nẵng (UFLS)",    special: false, neighbor: true },
  { code: "DUT",  name: "Cùng trường Bách Khoa Đà Nẵng (khoa bạn)", special: false, neighbor: true },
  { code: "VKU",  name: "ĐH CNTT & Truyền thông Việt - Hàn (VKU)",  special: false, neighbor: false },
  { code: "UTE",  name: "ĐH Sư phạm Kỹ thuật - ĐH Đà Nẵng (UTE)",   special: false, neighbor: false },
  { code: "DTU",  name: "Đại học Duy Tân (DTU)",                    special: false, neighbor: false },
  { code: "UDA",  name: "Đại học Đông Á (UDA)",                     special: false, neighbor: false }
];

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2"
};

const ACTION_RANGES = {
  study:            { d_health: [-6, -2], d_happiness: [-3, 1], d_smarts: [4, 9], d_stress: [5, 10], d_money: [0, 0], d_gpa: [0, 0], d_exp: [3, 7] },
  rest:             { d_health: [8, 16], d_happiness: [5, 12], d_smarts: [0, 0], d_stress: [-18, -10], d_money: [0, 0], d_gpa: [0, 0] },
  exercise:         { d_health: [10, 17], d_happiness: [5, 10], d_smarts: [0, 1], d_stress: [-15, -8], d_money: [-90000, -40000], d_exp: [1, 3] },
  play_game:        { d_health: [-4, -1], d_happiness: [9, 16], d_smarts: [-3, -1], d_stress: [-17, -9], d_money: [0, 0], d_friends: [1, 4] },
  join_club:        { d_health: [-5, -2], d_happiness: [6, 12], d_smarts: [1, 3], d_stress: [-8, -3], d_money: [0, 0], d_friends: [6, 12], d_exp: [6, 12] },
  part_time:        { d_health: [-12, -6], d_happiness: [-4, 1], d_smarts: [0, 2], d_stress: [8, 14], d_money: [1800000, 2800000], d_gpa: [0, 0], d_exp: [6, 12] },
  hangout_friends:  { d_health: [-4, 1], d_happiness: [7, 14], d_smarts: [1, 3], d_stress: [-14, -6], d_money: [-160000, -70000], d_friends: [6, 12], d_exp: [2, 6] },
  visit_teacher:    { d_health: [-5, -2], d_happiness: [1, 5], d_smarts: [3, 6], d_stress: [3, 7], d_money: [0, 0], d_teachers: [7, 13], d_exp: [10, 20] },
  date_romance:     { d_health: [-3, 2], d_happiness: [9, 17], d_smarts: [0, 2], d_stress: [-15, -7], d_money: [-380000, -160000], d_romance: [8, 15], d_exp: [1, 4] },
  date_neighbor:    { d_health: [-1, 3], d_happiness: [10, 18], d_smarts: [2, 5], d_stress: [-16, -8], d_money: [-200000, -80000], d_romance: [10, 17], d_exp: [3, 6] },
  date_special_ued: { d_health: [1, 5], d_happiness: [13, 21], d_smarts: [4, 8], d_stress: [-22, -12], d_money: [-120000, -40000], d_romance: [14, 22], d_exp: [5, 10] },
  call_parents:     { d_health: [2, 5], d_happiness: [7, 13], d_smarts: [0, 0], d_stress: [-11, -5], d_money: [0, 0], d_parents: [8, 14] },
  ask_parents_high: { d_health: [0, 2], d_happiness: [3, 8], d_stress: [-6, -2], d_money: [700000, 1300000], d_parents: [-6, -3] },
  ask_parents_mid:  { d_health: [0, 1], d_happiness: [-2, 3], d_stress: [-2, 3], d_money: [350000, 700000], d_parents: [-9, -5] },
  ask_parents_low:  { d_health: [-2, 0], d_happiness: [-10, -4], d_stress: [5, 10], d_money: [0, 150000], d_parents: [-7, -2] },
  retake_pass:      { d_health: [-6, -2], d_happiness: [7, 14], d_smarts: [2, 5], d_stress: [-12, -5], d_money: [-1800000, -1300000], d_gpa: [0.10, 0.22], d_exp: [6, 12], d_credits: [2, 3] },
  retake_fail:      { d_health: [-8, -3], d_happiness: [-15, -8], d_smarts: [0, 2], d_stress: [9, 16], d_money: [-1800000, -1300000], d_gpa: [-0.08, -0.02], d_exp: [2, 5] },
  english_pass:     { d_health: [-4, 0], d_happiness: [12, 20], d_smarts: [3, 6], d_stress: [-16, -8], d_money: [-1400000, -1000000], d_gpa: [0, 0], d_exp: [10, 16] },
  english_fail:     { d_health: [-6, -2], d_happiness: [-14, -7], d_smarts: [1, 3], d_stress: [7, 14], d_money: [-1400000, -1000000], d_gpa: [0, 0], d_exp: [3, 6] },
  course_fail:      { d_health: [-6, -2], d_happiness: [-16, -9], d_smarts: [1, 3], d_stress: [10, 17], d_money: [0, 0], d_gpa: [-0.18, -0.08], d_exp: [2, 5] },
  breakup:          { d_health: [-5, -1], d_happiness: [-22, -12], d_smarts: [0, 2], d_stress: [8, 15], d_money: [0, 0], d_romance: [-30, -15] },
  taixiu_win:       { d_health: [-2, 0], d_happiness: [10, 18], d_stress: [-6, -2], d_money: [260000, 340000] },
  taixiu_lose:      { d_health: [-4, -1], d_happiness: [-16, -9], d_stress: [10, 18], d_money: [-300000, -300000] },
  lode_win:         { d_health: [-1, 1], d_happiness: [18, 26], d_stress: [-12, -5], d_money: [900000, 1400000] },
  lode_lose:        { d_health: [-3, -1], d_happiness: [-14, -8], d_stress: [8, 15], d_money: [-200000, -200000] },
  football_win:     { d_health: [-7, -3], d_happiness: [12, 20], d_stress: [-6, 0], d_money: [480000, 780000] },
  football_lose:    { d_health: [-8, -4], d_happiness: [-20, -12], d_stress: [14, 22], d_money: [-500000, -500000] },
  cards_win:        { d_health: [-3, 0], d_happiness: [8, 14], d_stress: [-5, -1], d_money: [130000, 220000], d_friends: [-2, 2] },
  cards_lose:       { d_health: [-4, -1], d_happiness: [-12, -6], d_stress: [6, 12], d_money: [-150000, -150000], d_parents: [-4, 0] },
  sell_items:       { d_health: [-1, 1], d_happiness: [-7, -2], d_smarts: [-2, 0], d_stress: [2, 6], d_money: [500000, 950000] },
  tutoring:         { d_health: [-10, -5], d_happiness: [0, 4], d_smarts: [2, 5], d_stress: [6, 12], d_money: [1200000, 1900000], d_exp: [6, 12] },
  borrow_friends:   { d_health: [0, 1], d_happiness: [-5, 0], d_stress: [5, 10], d_money: [600000, 1200000], d_friends: [-12, -6] }
};

const PAID_ACTIONS = new Set(["exercise", "hangout_friends", "date_romance", "retake_course", "take_english", "gamble_taixiu", "gamble_lode", "gamble_football", "gamble_cards"]);

try {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(SAVE_FILE)) fs.writeFileSync(SAVE_FILE, "{}", "utf8");
} catch (err) {
  console.warn("[Storage] Could not initialize SAVE_FILE on disk, using memory fallback:", err.message);
}

let memorySavesCache = null;
function loadSaves() {
  if (memorySavesCache !== null) return memorySavesCache;
  try {
    memorySavesCache = JSON.parse(fs.readFileSync(SAVE_FILE, "utf8") || "{}");
  } catch {
    memorySavesCache = {};
  }
  return memorySavesCache;
}
function writeSaves(data) {
  memorySavesCache = data;
  try {
    const tmpFile = `${SAVE_FILE}.tmp`;
    fs.writeFileSync(tmpFile, JSON.stringify(data, null, 2), "utf8");
    fs.renameSync(tmpFile, SAVE_FILE);
  } catch {
    try { fs.writeFileSync(SAVE_FILE, JSON.stringify(data, null, 2), "utf8"); } catch {}
  }
}

function httpJsonRequest({ port, path: reqPath, method = "GET", headers = {}, body = null, timeout = 4000 }) {
  return new Promise((resolve, reject) => {
    const payload = body !== null ? Buffer.from(body, "utf8") : null;
    const reqHeaders = { ...headers };
    if (payload) reqHeaders["Content-Length"] = payload.length;

    const req = http.request(
      { hostname: "127.0.0.1", port, path: reqPath, method, headers: reqHeaders, timeout },
      (res) => {
        let raw = "";
        res.on("data", (c) => (raw += c));
        res.on("end", () => {
          try { resolve(JSON.parse(raw || "{}")); }
          catch (e) { reject(new Error(`Invalid JSON from :${port}${reqPath}`)); }
        });
      }
    );
    req.on("timeout", () => req.destroy(new Error(`Timeout :${port}${reqPath}`)));
    req.on("error", reject);
    if (payload) req.write(payload);
    req.end();
  });
}

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
function randInt(a, b) {
  const lo = Math.min(a, b), hi = Math.max(a, b);
  return lo === hi ? lo : Math.floor(Math.random() * (hi - lo + 1)) + lo;
}
function randMoney(a, b) {
  const lo = Math.min(a, b), hi = Math.max(a, b);
  if (lo === hi) return lo;
  if (hi - lo >= 10000) {
    const sLo = Math.ceil(lo / 10000), sHi = Math.floor(hi / 10000);
    if (sLo <= sHi) return randInt(sLo, sHi) * 10000;
  }
  return randInt(lo, hi);
}
function randFloat2(a, b) {
  const lo = Math.min(a, b), hi = Math.max(a, b);
  if (Math.abs(hi - lo) < 1e-9) return Math.round(lo * 100) / 100;
  return clamp(Math.round((lo + Math.random() * (hi - lo)) * 100) / 100, lo, hi);
}

function isUedSpecialActive(p) {
  const partner = String((p && p.partner_school) || "");
  const isUed = partner.includes("UED") || (partner.includes("Sư phạm") && !partner.includes("Kỹ thuật"));
  return isUed && Number((p && p.rel_romance) ?? 0) >= 50;
}

function computeEnglishPassProb(p) {
  const expMod = Math.min(0.10, (p.exp ?? 10) * 0.0005);
  const fMod = (p.rel_friends ?? 45) >= 65 ? 0.03 : 0;
  const uedMod = isUedSpecialActive(p) ? 0.06 : 0;
  return clamp(0.14 + (p.smarts ?? 50) * 0.0058 - (p.stress ?? 20) * 0.0032 + expMod + fMod + uedMod, 0.08, 0.84);
}

function enrichComputedFields(player) {
  player.required_credits = 150;
  player.credits = clamp(Math.round(player.credits || 0), 0, player.required_credits);
  const pEng = computeEnglishPassProb(player);
  player.english_pass_rate = Math.round(pEng * 100);
  player.english_fail_rate = 100 - player.english_pass_rate;
  if (player.work_count_sem === undefined) player.work_count_sem = 0;
  player.max_work_per_sem = 3;
  if (player.study_count_sem === undefined) player.study_count_sem = 0;
  player.max_study_per_sem = 3;
  if (player.rest_count_sem === undefined) player.rest_count_sem = 0;
  player.max_rest_per_sem = 2;
  if (player.exercise_count_sem === undefined) player.exercise_count_sem = 0;
  player.max_exercise_per_sem = 2;
  if (player.play_game_count_sem === undefined) player.play_game_count_sem = 0;
  player.max_play_game_per_sem = 2;
  if (player.join_club_count_sem === undefined) player.join_club_count_sem = 0;
  player.max_join_club_per_sem = 2;
  if (player.date_count_sem === undefined) player.date_count_sem = 0;
  player.max_date_per_sem = 2;
  if (player.hangout_count_sem === undefined) player.hangout_count_sem = 0;
  player.max_hangout_per_sem = 2;
  if (player.visit_teacher_count_sem === undefined) player.visit_teacher_count_sem = 0;
  player.max_visit_teacher_per_sem = 2;
  if (player.call_parents_count_sem === undefined) player.call_parents_count_sem = 0;
  player.max_call_parents_per_sem = 2;
  if (player.partner_count === undefined) player.partner_count = player.partner_school ? 1 : 0;
  player.max_partners = 2;
  if (player.pregnancy_count === undefined) {
    const hadPreg = Array.isArray(player.log) && player.log.some((l) => String(l).includes("CÓ BẦU"));
    player.pregnancy_count = hadPreg ? 1 : 0;
  }
  player.max_pregnancies = 1;
  if (!Array.isArray(player.seen_events)) player.seen_events = [];
  if (player.ask_parents_count_sem === undefined) player.ask_parents_count_sem = 0;
  if (player.rel_parents === undefined) player.rel_parents = 60;
  if (!player.gender) player.gender = "male";
  if (!player.preferred_school) player.preferred_school = "UED";
  player.ued_special_active = isUedSpecialActive(player);
  if (player.daily_story_count_sem === undefined) player.daily_story_count_sem = 0;
  if (player.debt_warnings === undefined) player.debt_warnings = 0;
  if (player.max_debt_turns === undefined) player.max_debt_turns = 2;
  if (player.sell_items_sem === undefined) player.sell_items_sem = 0;
  if (player.tutoring_sem === undefined) player.tutoring_sem = 0;
  if (player.borrow_friends_sem === undefined) player.borrow_friends_sem = 0;
  if (player.money >= 0) player.debt_warnings = 0;
  // v18 Story Director, Seed, Origin & NPC defaults
  if (!player.world_seed) player.world_seed = Math.floor(100000000000 + Math.random() * 899999999999);
  if (player.turn_count === undefined) player.turn_count = 1;
  if (!Array.isArray(player.traits)) player.traits = [];
  if (!Array.isArray(player.story_flags)) player.story_flags = [];
  if (!Array.isArray(player.seen_storylets)) player.seen_storylets = [];
  if (!Array.isArray(player.delayed_events)) player.delayed_events = [];
  if (!player.npcs || typeof player.npcs !== "object") player.npcs = {};
  // v19: Story Arcs, World Era & Direct NPC Interaction limits
  if (!player.arc_progress || typeof player.arc_progress !== "object") player.arc_progress = {};
  if (player.npc_interact_count_sem === undefined) player.npc_interact_count_sem = 0;
  player.max_npc_interact_per_sem = 2;
  if (!player.world_era_id && WORLD_ERAS_DATA.length) {
    const eraObj = pickWorldEra(player.world_seed);
    if (eraObj) {
      player.world_era_id = eraObj.id;
      player.world_era_name = eraObj.name;
      player.world_era_short = eraObj.short || eraObj.name;
      player.world_era_icon = eraObj.icon || "🌏";
      player.world_era_desc = eraObj.desc || "";
      player.world_era_buff = eraObj.buff || "";
      player.world_era_debuff = eraObj.debuff || "";
    }
  }
  const activeEra = WORLD_ERAS_DATA.find((e) => e.id === player.world_era_id) || null;
  const tSet = new Set(player.traits);
  const yearNow = Math.ceil((player.semester || 1) / 2);
  let oExam = 0, oProj = 0;
  if (tSet.has("fast_self_study") && yearNow <= 2) oExam += 0.06;
  if (tSet.has("night_coder")) oProj += 0.08;
  if (tSet.has("engineering_legacy")) { oExam += 0.04; oProj += 0.04; }
  // v19 NPC Perks (threshold >= 75)
  const npcsObj = player.npcs || {};
  const activePerks = [];
  if (npcsObj.roommate && Number(npcsObj.roommate.bond || 0) >= 75) activePerks.push("roommate");
  if (npcsObj.advisor && Number(npcsObj.advisor.bond || 0) >= 75) { oProj += 0.04; oExam += 0.03; activePerks.push("advisor"); }
  if (npcsObj.teammate && Number(npcsObj.teammate.bond || 0) >= 75) { oProj += 0.05; activePerks.push("teammate"); }
  if (npcsObj.senior && Number(npcsObj.senior.bond || 0) >= 75) activePerks.push("senior");
  if (npcsObj.landlord && Number(npcsObj.landlord.bond || 0) >= 75) activePerks.push("landlord");
  player.active_npc_perks = activePerks;
  if (activeEra) {
    oExam += Number(activeEra.exam_mod || 0);
    oProj += Number(activeEra.proj_mod || 0);
  }
  player.origin_exam_mod = Math.round(oExam * 1000) / 1000;
  player.origin_proj_mod = Math.round(oProj * 1000) / 1000;
  // v20: Living 2D Campus fields (Weather, Time of Day, Map Hotspots & Mini-games)
  if (player.map_hotspot_count_sem === undefined) player.map_hotspot_count_sem = 0;
  player.max_map_hotspot_per_sem = 3;
  if (player.minigame_credit_sem === undefined) player.minigame_credit_sem = 0;
  if (player.minigame_pbl_sem === undefined) player.minigame_pbl_sem = 0;
  if (!Array.isArray(player.timeline)) player.timeline = [];
  if (player.butterflies_triggered === undefined) player.butterflies_triggered = 0;
  if (player.map_hotspots_total === undefined) player.map_hotspots_total = 0;
  if (player.night_hotspot_claimed === undefined) player.night_hotspot_claimed = false;
  if (player.minigame_credit_won === undefined) player.minigame_credit_won = false;
  if (player.minigame_pbl_won === undefined) player.minigame_pbl_won = false;
  const canFarmNow = (player.failed_courses && player.failed_courses.length >= 3) || ((player.stress || 0) >= 80 && player.failed_courses && player.failed_courses.length >= 2);
  player.can_farm_retreat = Boolean(canFarmNow);
  if (!player.weather || !player.time_of_day || !Array.isArray(player.map_hotspots)) {
    const fb = fallbackComputeCampusEnv(player);
    if (!player.weather) player.weather = fb.weather;
    if (!player.time_of_day) player.time_of_day = fb.time_of_day;
    if (!Array.isArray(player.map_hotspots)) player.map_hotspots = fb.map_hotspots;
  }
}

function makeSeededPrng(seed, salt = 0) {
  let s = (Number(seed) ^ (Number(salt) * 2654435761)) >>> 0;
  if (s === 0) s = 0x6D2B79F5;
  return function () {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function fallbackGenerateNpcs(seed, gender = "male") {
  const rng = makeSeededPrng(seed, 4242);
  const pickR = (arr) => arr[Math.floor(rng() * arr.length)];
  const p = NPC_POOL_DATA || {};
  const sn = p.surnames || ["Nguyễn", "Trần", "Lê", "Phạm", "Huỳnh", "Võ"];
  const mm = p.male_middle || ["Minh", "Hoàng", "Gia", "Quốc"];
  const mg = p.male_given || ["Khoa", "Huy", "Nam", "Phúc", "Long", "Đạt"];
  const fm = p.female_middle || ["Ngọc", "Minh", "Bảo", "Thanh"];
  const fg = p.female_given || ["Trâm", "Linh", "Thư", "Vy", "Nhi", "Hân"];
  const tm = p.teacher_male_given || ["Hùng", "Tuấn", "Dũng", "Quang"];
  const tf = p.teacher_female_given || ["Phương", "Hạnh", "Mai", "Thu"];
  const lm = p.landlord_male_given || ["Ba", "Bảy", "Hòa", "Tám"];
  const lf = p.landlord_female_given || ["Hương", "Lan", "Phượng", "Mai"];
  const tr = p.traits_by_role || {};
  const mkName = (isF) => `${pickR(sn)} ${pickR(isF ? fm : mm)} ${pickR(isF ? fg : mg)}`;
  const mkTr = (role) => pickR(tr[role] || [{ id: "normal", label: "Hòa đồng", hint: "Dễ gần" }]);
  const rmT = mkTr("roommate"), adT = mkTr("advisor"), tmT = mkTr("teammate"), srT = mkTr("senior"), llT = mkTr("landlord");
  return {
    roommate: { role: "Bạn cùng phòng", name: mkName(gender === "female"), trait: rmT.label, trait_id: rmT.id, hint: rmT.hint || "", bond: 55 },
    advisor:  { role: "Cố vấn / GV", name: rng() < 0.62 ? `Thầy ${pickR(tm)}` : `Cô ${pickR(tf)}`, trait: adT.label, trait_id: adT.id, hint: adT.hint || "", bond: 45 },
    teammate: { role: "Đồng đội PBL", name: mkName(rng() < 0.35), trait: tmT.label, trait_id: tmT.id, hint: tmT.hint || "", bond: 50 },
    senior:   { role: "Đàn anh/chị DUT", name: mkName(rng() < 0.30), trait: srT.label, trait_id: srT.id, hint: srT.hint || "", bond: 45 },
    landlord: { role: "Chủ trọ / KTX", name: rng() < 0.58 ? `Cô ${pickR(lf)}` : `Chú ${pickR(lm)}`, trait: llT.label, trait_id: llT.id, hint: llT.hint || "", bond: 50 }
  };
}

function fallbackCpp(args) {
  const mode = args[0];
  if (mode === "new_seed") {
    return { seed: Math.floor(100000000000 + Math.random() * 899999999999), _fallback: true };
  }
  if (mode === "weighted") {
    const seed = Number(args[1] || 1), salt = Number(args[2] || 1);
    const weights = args.slice(3).map((x) => Math.max(0, Number(x) || 0));
    const total = weights.reduce((a, b) => a + b, 0);
    if (total <= 0) return { index: -1, _fallback: true };
    const rng = makeSeededPrng(seed, salt);
    let r = rng() * total, acc = 0, picked = weights.length - 1;
    for (let i = 0; i < weights.length; i++) {
      acc += weights[i];
      if (r <= acc) { picked = i; break; }
    }
    return { index: picked, seed, salt, _fallback: true };
  }
  if (mode === "chance") {
    const seed = Number(args[1] || 1), salt = Number(args[2] || 1), prob = clamp(Number(args[3] || 0.5), 0, 1);
    const roll = makeSeededPrng(seed, salt + 777)();
    return { hit: roll < prob, roll: Math.round(roll * 10000) / 10000, _fallback: true };
  }
  if (mode === "roll_deltas") {
    return {
      d_health: randInt(Number(args[1] || 0), Number(args[2] || 0)),
      d_happiness: randInt(Number(args[3] || 0), Number(args[4] || 0)),
      d_smarts: randInt(Number(args[5] || 0), Number(args[6] || 0)),
      d_stress: randInt(Number(args[7] || 0), Number(args[8] || 0)),
      d_money: randMoney(Number(args[9] || 0), Number(args[10] || 0)),
      d_gpa: randFloat2(Number(args[11] || 0), Number(args[12] || 0)),
      d_friends: randInt(Number(args[13] || 0), Number(args[14] || 0)),
      d_teachers: randInt(Number(args[15] || 0), Number(args[16] || 0)),
      d_romance: randInt(Number(args[17] || 0), Number(args[18] || 0)),
      d_exp: randInt(Number(args[19] || 0), Number(args[20] || 0)),
      d_parents: randInt(Number(args[21] || 0), Number(args[22] || 0)),
      d_credits: randInt(Number(args[23] || 0), Number(args[24] || 0)),
      _fallback: true
    };
  }
  if (mode === "gamble") {
    const g = String(args[1] || "taixiu");
    const winP = g === "taixiu" ? 0.32 : g === "lode" ? 0.18 : g === "football" ? 0.28 : 0.35;
    return { won: Math.random() < winP, win_chance: winP, loss_chance: Math.round((1 - winP) * 10000) / 10000, _fallback: true };
  }
  if (mode === "course_roll") {
    const fail_rate = Number(args[1] || 0.25);
    const smarts = Number(args[2] || 50);
    const exp = Number(args[3] || 10);
    const adj_fail = clamp(fail_rate - (smarts - 50) * 0.0022 - Math.min(0.08, exp * 0.0004), 0.14, 0.90);
    return { passed: Math.random() >= adj_fail, fail_chance: Math.round(adj_fail * 10000) / 10000, _fallback: true };
  }

  const major = String(args[1] || "CNTT");
  const semester = Number(args[2] || 1);
  const phase = Number(args[3] || 0);
  const smarts = Number(args[4] || 50);
  const health = Number(args[5] || 80);
  const stress = Number(args[6] || 20);
  const english_passed = Number(args[7] || 0);
  const failed_count = Number(args[8] || 0);
  const rel_friends = Number(args[9] !== undefined ? args[9] : 45);
  const rel_teachers = Number(args[10] !== undefined ? args[10] : 30);
  const rel_romance = Number(args[11] !== undefined ? args[11] : 25);
  const exp = Number(args[12] !== undefined ? args[12] : 10);
  const max_semesters = Number(args[13] || 8);
  const has_partner = Number(args[14] || 0);
  const ued_special = Number(args[15] || 0);

  const hard = (major === "KTMT" || major === "DTVT" || major === "TDH" || major === "CK" || major === "OT" || major === "XDDD" || major === "KTHH") ? 0.11 : 0.05;
  let teacher_proj_mod = 0;
  if (rel_teachers < 25) teacher_proj_mod = -0.16;
  else if (rel_teachers < 40) teacher_proj_mod = -0.07;
  else if (rel_teachers >= 60) teacher_proj_mod = 0.10 + (rel_teachers - 60) * 0.003;
  else teacher_proj_mod = (rel_teachers - 40) * 0.0035;

  const teacher_exam_mod = rel_teachers >= 60 ? (0.04 + (rel_teachers - 60) * 0.0015) : (rel_teachers < 20 ? -0.05 : 0);
  const friend_exam_mod = (rel_friends - 40) * 0.0014;
  const romance_mod = rel_romance >= 70 ? 0.03 : (rel_romance >= 35 && rel_romance < 50 ? -0.03 : 0);
  const exp_proj_mod = Math.min(0.18, exp * 0.0009);
  const exp_exam_mod = Math.min(0.12, exp * 0.0006);
  const exp_eng_mod = Math.min(0.10, exp * 0.0005);

  const world_seed = Number(args[16] || 0);
  const turn_count = Number(args[17] || 0);
  const origin_exam_mod = Number(args[18] || 0);
  const origin_proj_mod = Number(args[19] || 0);
  const can_pregnancy = args[20] !== undefined ? Number(args[20]) : 1;
  const rngTurn = world_seed > 0 ? makeSeededPrng(world_seed, turn_count * 1009 + semester * 17 + phase * 3) : Math.random;
  const ued_exam_mod = ued_special === 1 ? 0.04 : 0;
  const ued_eng_mod = ued_special === 1 ? 0.06 : 0;
  const prob_exam = clamp(0.16 + smarts * 0.0060 - stress * 0.0045 + health * 0.0008 + teacher_exam_mod + friend_exam_mod + romance_mod + exp_exam_mod + ued_exam_mod + origin_exam_mod, 0.05, 0.86);
  const prob_project = clamp(0.22 + smarts * 0.0064 - stress * 0.0048 - hard + teacher_proj_mod + exp_proj_mod + origin_proj_mod, 0.05, 0.88);
  const prob_eng = clamp(0.14 + smarts * 0.0058 - stress * 0.0032 + exp_eng_mod + (rel_friends >= 65 ? 0.03 : 0) + ued_eng_mod, 0.08, 0.84);
  const fail_eng = 1 - prob_eng;
  const disrupt_p = clamp(0.09 + (100 - health) * 0.0030 + stress * 0.0014, 0.06, 0.42);
  const pregnancy_p = (rel_romance > 90 && has_partner === 1 && can_pregnancy === 1) ? 0.34 : 0;
  const breakup_p = (rel_romance <= 20 && has_partner === 1) ? 0.65 : 0;

  if (mode === "retake") {
    const retake_p = clamp(prob_exam + 0.06 + (rel_teachers >= 60 ? 0.04 : 0), 0.10, 0.86);
    return { passed: Math.random() < retake_p, chance: Math.round(retake_p * 10000) / 10000, fail_chance: Math.round((1 - retake_p) * 10000) / 10000, _fallback: true };
  }
  if (mode === "english") {
    return { passed: Math.random() < prob_eng, chance: Math.round(prob_eng * 10000) / 10000, fail_chance: Math.round(fail_eng * 10000) / 10000, _fallback: true };
  }

  const exam_passed = Math.random() < prob_exam;
  const project_passed = Math.random() < prob_project;
  const english_roll_passed = english_passed === 1 || Math.random() < prob_eng;
  const is_extra = semester > max_semesters;

  let event_type = "major_story";
  let severity = 1;
  if (phase === 0) {
    if (is_extra) event_type = "extra_semester_story";
    else if (semester === 1) event_type = "major_story";
    else {
      const r0 = Math.random();
      if (r0 < 0.34) event_type = "course_registration";
      else if (r0 < 0.68) event_type = "major_story";
      else if (r0 < 0.84) event_type = "daily_life";
      else if (r0 < 0.93) event_type = "relationship_event";
      else { event_type = "mishap_event"; severity = 2; }
    }
  } else if (phase === 1) {
    if (pregnancy_p > 0 && Math.random() < pregnancy_p) {
      event_type = "pregnancy_alert"; severity = 3;
    } else if (breakup_p > 0 && Math.random() < breakup_p) {
      event_type = "breakup_event"; severity = 2;
    } else {
      const r = Math.random();
      const projW = semester >= 3 ? 0.32 : (semester === 2 ? 0.20 : 0);
      if (r < disrupt_p) {
        event_type = Math.random() < 0.45 ? "mishap_event" : "exam_disruption";
        severity = health < 45 ? 3 : 2;
      } else if (projW > 0 && r < disrupt_p + projW) {
        event_type = project_passed ? "project_milestone" : "fail_project";
        severity = project_passed ? 1 : 3;
      } else if (r < disrupt_p + projW + 0.28) {
        event_type = "relationship_event";
      } else {
        event_type = "daily_life";
      }
    }
  } else {
    if (pregnancy_p > 0 && Math.random() < pregnancy_p * 0.65) {
      event_type = "pregnancy_alert"; severity = 3;
    } else if (!exam_passed) {
      event_type = "fail_course"; severity = failed_count >= 3 ? 3 : 2;
    } else if (semester >= 5 && english_passed === 0 && !english_roll_passed) {
      event_type = "fail_english"; severity = 2;
    } else if (Math.random() < disrupt_p * 0.55) {
      event_type = Math.random() < 0.28 ? "mishap_event" : "exam_disruption"; severity = 3;
    } else {
      event_type = "exam_pass";
    }
  }
  return {
    event_type, exam_passed, project_passed, english_roll_passed, severity,
    prob_exam: Math.round(prob_exam * 10000) / 10000,
    prob_project: Math.round(prob_project * 10000) / 10000,
    prob_english: Math.round(prob_eng * 10000) / 10000,
    fail_english_rate: Math.round(fail_eng * 10000) / 10000,
    pregnancy_chance: pregnancy_p,
    teacher_project_mod: Math.round(teacher_proj_mod * 10000) / 10000,
    exp_project_mod: Math.round(exp_proj_mod * 10000) / 10000,
    _fallback: true
  };
}

function fallbackRust(endpoint, p) {
  const num = (k, d = 0) => (p[k] !== undefined ? Number(p[k]) : d);
  if (endpoint === "/apply") {
    let health = clamp(num("health", 80) + num("d_health", 0), 0, 100);
    const happiness = clamp(num("happiness", 80) + num("d_happiness", 0), 0, 100);
    const smarts = clamp(num("smarts", 50) + num("d_smarts", 0), 0, 100);
    let stress = clamp(num("stress", 20) + num("d_stress", 0), 0, 100);
    let money = num("money", 3000000) + num("d_money", 0);
    const gpa = clamp(num("gpa", 2.5) + num("d_gpa", 0), 0, 4);
    const required_credits = Math.max(1, num("required_credits", 150));
    const credits = clamp(num("credits", 0) + num("d_credits", 0), 0, required_credits);
    const failed_count = Math.max(0, num("failed_count", 0) + num("d_failed", 0));
    const english = num("set_english", 0) > 0.5 || num("english_passed", 0) > 0.5;

    const rel_friends = clamp(num("rel_friends", 45) + num("d_friends", 0), 0, 100);
    const rel_teachers = clamp(num("rel_teachers", 30) + num("d_teachers", 0), 0, 100);
    const rel_romance = clamp(num("rel_romance", 25) + num("d_romance", 0), 0, 100);
    const rel_parents = clamp(num("rel_parents", 60) + num("d_parents", 0), 0, 100);
    const d_exp = num("d_exp", 0);
    const teacher_exp_bonus = (rel_teachers >= 60 && (d_exp > 0 || num("d_smarts", 0) > 0)) ? randInt(2, 6) : 0;
    const exp = Math.max(0, num("exp", 10) + d_exp + teacher_exp_bonus);

    let warning = "";
    let burnout_penalty = 0;
    if (stress >= 95) {
      burnout_penalty = randInt(-18, -10);
      health = clamp(health + burnout_penalty, 0, 100);
      stress = randInt(78, 86);
      warning = "BURNOUT";
    }
    let rank = "";
    let status = "ACTIVE";
    if (health <= 0) status = "DROPPED_OUT";
    else if (failed_count >= 6) status = "EXPELLED";
    else if (money <= -6000000) {
      warning = "DEBT_EXPELLED";
      status = "EXPELLED_DEBT";
    } else if (credits >= required_credits && failed_count === 0 && english && gpa >= 2.0) {
      rank = gpa >= 3.6 ? "Xuat sac" : gpa >= 3.2 ? "Gioi" : gpa >= 2.5 ? "Kha" : "Trung binh";
      status = "GRADUATED";
    } else if (money < 0) {
      warning = "IN_DEBT";
    }
    return {
      health: Math.round(health * 10) / 10,
      happiness: Math.round(happiness * 10) / 10,
      smarts: Math.round(smarts * 10) / 10,
      stress: Math.round(stress * 10) / 10,
      money: Math.round(money),
      gpa: Math.round(gpa * 100) / 100,
      credits: Math.round(credits),
      failed_count: Math.round(failed_count),
      english_passed: english,
      rel_friends: Math.round(rel_friends * 10) / 10,
      rel_teachers: Math.round(rel_teachers * 10) / 10,
      rel_romance: Math.round(rel_romance * 10) / 10,
      rel_parents: Math.round(rel_parents * 10) / 10,
      exp: Math.round(exp),
      teacher_exp_bonus,
      status, rank, warning, burnout_penalty, _fallback: true
    };
  }

  const semester = num("semester", 1) + 1;
  const max_semesters = num("max_semesters", 8);
  const required_credits = num("required_credits", 150);
  const smarts = num("smarts", 50);
  let stress = num("stress", 30);
  let happiness = num("happiness", 75);
  let money = num("money", 3000000);
  const old_gpa = num("gpa", 2.5);
  let credits = num("credits", 0);
  const failed_count = num("failed_count", 0);
  const english = num("english_passed", 0) > 0.5;
  const passed_finals = num("passed_finals", 1) > 0.5;
  const tuition = num("tuition", 7500000);
  const rel_friends = num("rel_friends", 45);
  const rel_teachers = num("rel_teachers", 30);
  const rel_romance = num("rel_romance", 25);
  const rel_parents = num("rel_parents", 60);
  let exp = num("exp", 10);

  const is_extra_semester = semester > max_semesters;
  const extra_semester_num = is_extra_semester ? (semester - max_semesters) : 0;
  const raw_sem_credits = is_extra_semester
    ? (passed_finals ? randInt(8, 12) : randInt(4, 7))
    : (max_semesters <= 8
      ? (passed_finals ? randInt(15, 17) : randInt(8, 11))
      : (passed_finals ? randInt(13, 15) : randInt(7, 10)));
  const old_credits = Math.min(required_credits, Math.max(0, credits));
  credits = clamp(old_credits + raw_sem_credits, 0, required_credits);
  const sem_credits = Math.max(0, credits - old_credits);

  let rel_hap = 0, rel_st = 0, dating_cost = 0, teacher_sem_exp = 0, teacher_gpa = 0;
  if (rel_friends >= 65) { rel_hap += 6; rel_st -= 5; exp += 4; }
  else if (rel_friends < 25) { rel_hap -= 8; rel_st += 5; }
  if (rel_teachers >= 60) { teacher_sem_exp = randInt(15, 28); exp += teacher_sem_exp; teacher_gpa = 0.06; }
  else if (rel_teachers < 25) { teacher_gpa = -0.06; }
  else { exp += randInt(4, 8); }
  if (rel_romance >= 65) { rel_hap += 8; rel_st -= 6; dating_cost = 0; }
  else if (rel_romance >= 35 && rel_romance < 55) { rel_hap -= 5; rel_st += 6; }
  if (rel_parents >= 75) { rel_hap += 4; }
  else if (rel_parents < 25) { rel_hap -= 5; rel_st += 4; }
  if (is_extra_semester) { rel_hap -= 6; rel_st += 5; }

  happiness = clamp(happiness + rel_hap, 0, 100);
  stress = clamp(stress + rel_st, 0, 100);

  const jitter = randFloat2(-0.12, 0.12);
  const sem_gpa = clamp((smarts / 25) - (stress / 120) + (passed_finals ? 0.3 : -0.5) + teacher_gpa + jitter, 1, 4);
  const new_gpa = clamp(((old_gpa * Math.max(1, semester - 2)) + sem_gpa) / Math.max(1, semester - 1), 0, 4);

  const living_allowance = 0;
  const actual_tuition = is_extra_semester ? Math.round(tuition * 0.5) : tuition;
  const misc_expense = 0;
  money -= actual_tuition;

  let rank = "";
  let status = "ACTIVE";
  if (failed_count >= 6 || new_gpa < 1.0) status = "EXPELLED";
  else if (credits >= required_credits && failed_count === 0 && english && new_gpa >= 2.0) {
    rank = new_gpa >= 3.6 ? "Xuat sac" : new_gpa >= 3.2 ? "Gioi" : new_gpa >= 2.5 ? "Kha" : "Trung binh";
    status = "GRADUATED";
  } else if (semester > max_semesters + 4) {
    status = "EXPELLED";
  } else if (semester > max_semesters) {
    status = "DELAYED";
  }
  return {
    semester, credits, sem_credits, gpa: Math.round(new_gpa * 100) / 100, money: Math.round(money),
    happiness: Math.round(happiness * 10) / 10, stress: Math.round(stress * 10) / 10, exp: Math.round(exp),
    teacher_sem_exp, dating_cost, living_allowance, actual_tuition, misc_expense,
    is_extra_semester, extra_semester_num, status, rank, _fallback: true
  };
}

function toRange(v) {
  if (Array.isArray(v) && v.length === 2) return [Number(v[0]) || 0, Number(v[1]) || 0];
  const n = Number(v) || 0;
  return [n, n];
}

function runCpp(args) {
  return new Promise((resolve) => {
    if (!fs.existsSync(CPP_BIN)) return resolve(fallbackCpp(args));
    execFile(CPP_BIN, args.map(String), { timeout: 3000 }, (err, stdout) => {
      if (err) return resolve(fallbackCpp(args));
      try { resolve(JSON.parse(stdout.trim())); } catch { resolve(fallbackCpp(args)); }
    });
  });
}

async function rollDeltas(spec) {
  const h = toRange(spec.d_health);
  const hap = toRange(spec.d_happiness);
  const sm = toRange(spec.d_smarts);
  const st = toRange(spec.d_stress);
  const m = toRange(spec.d_money);
  const g = toRange(spec.d_gpa);
  const fr = toRange(spec.d_friends);
  const tc = toRange(spec.d_teachers);
  const rm = toRange(spec.d_romance);
  const xp = toRange(spec.d_exp);
  const pa = toRange(spec.d_parents);
  const cr = toRange(spec.d_credits);

  return runCpp([
    "roll_deltas",
    h[0], h[1], hap[0], hap[1], sm[0], sm[1], st[0], st[1],
    m[0], m[1], g[0], g[1], fr[0], fr[1], tc[0], tc[1],
    rm[0], rm[1], xp[0], xp[1], pa[0], pa[1], cr[0], cr[1]
  ]);
}

function formatDeltaSummary(d) {
  const parts = [];
  if (d.d_health) parts.push(`SK ${d.d_health > 0 ? "+" : ""}${d.d_health}`);
  if (d.d_happiness) parts.push(`TT ${d.d_happiness > 0 ? "+" : ""}${d.d_happiness}`);
  if (d.d_smarts) parts.push(`HL ${d.d_smarts > 0 ? "+" : ""}${d.d_smarts}`);
  if (d.d_stress) parts.push(`AL ${d.d_stress > 0 ? "+" : ""}${d.d_stress}`);
  if (d.d_money) parts.push(`Tiền ${d.d_money > 0 ? "+" : ""}${d.d_money.toLocaleString("vi-VN")}đ`);
  if (d.d_gpa) parts.push(`GPA ${d.d_gpa > 0 ? "+" : ""}${d.d_gpa}`);
  if (d.d_credits) parts.push(`+${d.d_credits} TC`);
  if (d.d_friends) parts.push(`Bạn bè ${d.d_friends > 0 ? "+" : ""}${d.d_friends}`);
  if (d.d_teachers) parts.push(`Thầy cô ${d.d_teachers > 0 ? "+" : ""}${d.d_teachers}`);
  if (d.d_romance) parts.push(`Bồ bịch ${d.d_romance > 0 ? "+" : ""}${d.d_romance}`);
  if (d.d_parents) parts.push(`Ba mẹ ${d.d_parents > 0 ? "+" : ""}${d.d_parents}`);
  if (d.d_exp) parts.push(`EXP ${d.d_exp > 0 ? "+" : ""}${d.d_exp}`);
  return parts.join(", ");
}

async function callRust(endpoint, params) {
  const form = Object.entries(params).map(([k, v]) => `${k}=${v}`).join("&");
  try {
    return await httpJsonRequest({
      port: RUST_PORT, path: endpoint, method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: form
    });
  } catch {
    return fallbackRust(endpoint, params);
  }
}

function sleepMs(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function callPython(endpoint, body = null) {
  let lastErr;
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      return await httpJsonRequest({
        port: PYTHON_PORT, path: endpoint, method: body ? "POST" : "GET",
        headers: body ? { "Content-Type": "application/json" } : {},
        body: body ? JSON.stringify(body) : null, timeout: 10000
      });
    } catch (err) {
      lastErr = err;
      if (attempt < 3) await sleepMs(450 * (attempt + 1));
    }
  }
  throw lastErr;
}

function readBody(req) {
  return new Promise((resolve) => {
    let raw = "";
    req.on("data", (c) => (raw += c));
    req.on("end", () => { try { resolve(JSON.parse(raw || "{}")); } catch { resolve({}); } });
  });
}

function sendJson(res, code, data) {
  res.writeHead(code, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type"
  });
  res.end(JSON.stringify(data));
}

function serveStatic(reqPath, res) {
  let rel = decodeURIComponent(reqPath.split("?")[0]);
  if (rel.startsWith("/shared_data/")) {
    const sub = rel.slice("/shared_data/".length);
    const sPath = path.normalize(path.join(SHARED_DATA_DIR, sub));
    if (!sPath.startsWith(SHARED_DATA_DIR) || !fs.existsSync(sPath) || fs.statSync(sPath).isDirectory()) {
      res.writeHead(404); return res.end("Not found");
    }
    const extS = path.extname(sPath).toLowerCase();
    res.writeHead(200, { "Content-Type": MIME_TYPES[extS] || "application/json; charset=utf-8" });
    return fs.createReadStream(sPath).pipe(res);
  }
  if (rel === "/" || rel === "") rel = "/index.html";
  const safePath = path.normalize(path.join(FRONTEND_DIR, rel));
  if (!safePath.startsWith(FRONTEND_DIR)) { res.writeHead(403); return res.end("Forbidden"); }
  if (!fs.existsSync(safePath) || fs.statSync(safePath).isDirectory()) {
    const fallbackIndex = path.join(FRONTEND_DIR, "index.html");
    if (fs.existsSync(fallbackIndex)) {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      return fs.createReadStream(fallbackIndex).pipe(res);
    }
    res.writeHead(404); return res.end("Not found");
  }
  const ext = path.extname(safePath).toLowerCase();
  res.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "application/octet-stream" });
  fs.createReadStream(safePath).pipe(res);
}

function mergeRustStats(player, r) {
  player.health = r.health;
  player.happiness = r.happiness;
  player.smarts = r.smarts;
  player.stress = r.stress;
  player.money = r.money;
  player.gpa = r.gpa;
  const reqCr = player.required_credits || 150;
  player.credits = clamp(Math.round(r.credits || 0), 0, reqCr);
  player.english_passed = r.english_passed;
  if (r.rel_friends !== undefined) player.rel_friends = r.rel_friends;
  if (r.rel_teachers !== undefined) player.rel_teachers = r.rel_teachers;
  if (r.rel_romance !== undefined) player.rel_romance = r.rel_romance;
  if (r.rel_parents !== undefined) player.rel_parents = r.rel_parents;
  if (r.exp !== undefined) player.exp = r.exp;
  const canGradNow = (
    r.status !== "DROPPED_OUT" && r.status !== "EXPELLED" && r.status !== "EXPELLED_DEBT" &&
    player.credits >= reqCr && player.failed_courses.length === 0 && player.english_passed && player.gpa >= 2.0
  );
  if (r.status === "GRADUATED" || canGradNow) {
    player.status = "GRADUATED";
    player.rank = r.rank || (player.gpa >= 3.6 ? "Xuat sac" : player.gpa >= 3.2 ? "Gioi" : player.gpa >= 2.5 ? "Kha" : "Trung binh");
  } else {
    player.status = (player.semester > player.max_semesters && r.status === "ACTIVE") ? "DELAYED" : r.status;
  }
  if (r.teacher_exp_bonus > 0) {
    player.log.push(`[Thân thầy cô] Nhận thưởng thêm +${r.teacher_exp_bonus} EXP!`);
  }
  if (r.warning === "DEBT_EXPELLED" || player.status === "EXPELLED_DEBT") {
    player.status = "EXPELLED_DEBT";
    player.log.push("[ĐUỔI HỌC - VỠ NỢ] Số dư chạm mức âm 6.000.000đ, bị buộc thôi học vì không thể thanh toán học phí!");
  } else if (r.warning && r.warning !== "IN_DEBT") {
    const extra = r.burnout_penalty ? ` (SK ${r.burnout_penalty})` : "";
    player.log.push(`[Cảnh báo] ${r.warning}${extra}`);
  }
  enrichComputedFields(player);
}

const children = [];
async function isServiceAlive(port) {
  try { const r = await httpJsonRequest({ port, path: "/health", timeout: 800 }); return !!r.ok; } catch { return false; }
}
function findRustBinary() {
  for (const p of RUST_BIN_CANDIDATES) { if (fs.existsSync(p)) return p; }
  return null;
}
let pythonRespawnCount = 0;
let shuttingDown = false;
function spawnPythonService() {
  if (!fs.existsSync(PYTHON_SCRIPT) || shuttingDown) return;
  const cmds = process.platform === "win32" ? ["python", "py", "python3"] : ["python3", "python"];
  function tryIdx(i) {
    if (i >= cmds.length) {
      console.error("[Python] Khong tim thay trinh thong dich python3/python tren he thong!");
      return;
    }
    const cmd = cmds[i];
    const args = cmd === "py" ? ["-3", PYTHON_SCRIPT] : [PYTHON_SCRIPT];
    const proc = spawn(cmd, args, {
      cwd: ROOT_DIR,
      env: { ...process.env, PYTHONUNBUFFERED: "1", PYTHONIOENCODING: "utf-8", PYTHON_PORT: String(PYTHON_PORT) },
      stdio: ["ignore", "pipe", "pipe"]
    });
    let failedEarly = false;
    proc.on("error", () => { failedEarly = true; tryIdx(i + 1); });
    proc.on("exit", (code, sig) => {
      if (shuttingDown || failedEarly) return;
      console.warn(`[Python] Service exited (code=${code}, sig=${sig})`);
      if (pythonRespawnCount < 5) {
        pythonRespawnCount += 1;
        setTimeout(() => {
          isServiceAlive(PYTHON_PORT).then((alive) => { if (!alive) spawnPythonService(); });
        }, 1200 * pythonRespawnCount);
      }
    });
    proc.stdout.on("data", (d) => process.stdout.write(`[Python] ${d}`));
    proc.stderr.on("data", (d) => process.stderr.write(`[Python] ${d}`));
    setTimeout(() => { if (!failedEarly) children.push(proc); }, 300);
  }
  tryIdx(0);
}
async function ensureChildServices() {
  if (!(await isServiceAlive(RUST_PORT))) {
    const rustBin = findRustBinary();
    if (rustBin) {
      const proc = spawn(rustBin, [], { cwd: ROOT_DIR, env: { ...process.env, RUST_PORT: String(RUST_PORT) }, stdio: ["ignore", "pipe", "pipe"] });
      proc.stdout.on("data", (d) => process.stdout.write(`[Rust] ${d}`));
      proc.stderr.on("data", (d) => process.stderr.write(`[Rust] ${d}`));
      proc.on("error", () => {});
      children.push(proc);
    }
  }
  if (!(await isServiceAlive(PYTHON_PORT))) spawnPythonService();
}
function cleanupChildren() {
  shuttingDown = true;
  for (const proc of children) { try { if (!proc.killed) proc.kill(); } catch {} }
}
process.on("SIGINT", () => { cleanupChildren(); process.exit(0); });
process.on("SIGTERM", () => { cleanupChildren(); process.exit(0); });
process.on("exit", cleanupChildren);
function openBrowser(url) {
  if (process.platform === "win32") exec(`start "" "${url}"`);
  else if (process.platform === "darwin") exec(`open "${url}"`);
  else exec(`xdg-open "${url}"`);
}

const server = http.createServer(async (req, res) => {
  if (req.method === "OPTIONS") return sendJson(res, 200, { ok: true });
  const url = new URL(req.url, `http://127.0.0.1:${PORT}`);
  const p = url.pathname;
  if (p === "/healthz") {
    if (req.method === "HEAD") { res.writeHead(200); return res.end(); }
    const pyOk = await isServiceAlive(PYTHON_PORT);
    return sendJson(res, 200, { ok: true, status: "ready", version: "26.5", render: IS_RENDER, python_ai: pyOk });
  }
  if (req.method === "HEAD" && (p === "/" || p === "/index.html")) {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    return res.end();
  }
  if (!p.startsWith("/api/")) return serveStatic(p, res);

  try {
    if (req.method === "GET" && p === "/api/health") {
      const rustOk = await isServiceAlive(RUST_PORT);
      const pyOk = await isServiceAlive(PYTHON_PORT);
      const cppOk = fs.existsSync(CPP_BIN);
      return sendJson(res, 200, { gateway: true, rust_core: rustOk, python_ai: pyOk, cpp_rng: cppOk, render: IS_RENDER, version: "26.5", mode: (rustOk && pyOk && cppOk) ? "full" : "hybrid" });
    }

    if (req.method === "GET" && p === "/api/majors") {
      return sendJson(res, 200, await callPython("/majors"));
    }

    if (req.method === "GET" && p === "/api/origins") {
      try {
        return sendJson(res, 200, await callPython("/origins"));
      } catch {
        return sendJson(res, 200, { origins: ORIGINS_DATA });
      }
    }

    if (req.method === "POST" && p === "/api/game/new") {
      const body = await readBody(req);
      const { majors } = await callPython("/majors");
      const major = majors.find((m) => m.code === body.major) || majors[0];
      const id = crypto.randomBytes(6).toString("hex");
      const gender = body.gender === "female" ? "female" : "male";

      // v18: World Seed (custom numeric or generated via C++17 RNG)
      let rawSeed = Number(String(body.world_seed || "").replace(/[^0-9]/g, ""));
      if (!Number.isFinite(rawSeed) || rawSeed <= 0) {
        const sRes = await runCpp(["new_seed"]);
        rawSeed = Number(sRes.seed) || Math.floor(100000000000 + Math.random() * 899999999999);
      }
      const worldSeed = Math.floor(rawSeed % 9007199254740000);

      // v18: Origin selection & starting modifiers
      let origin = ORIGINS_DATA.find((o) => o.id === body.origin_id);
      if (!origin && ORIGINS_DATA.length > 0) {
        const oRng = makeSeededPrng(worldSeed, 101);
        origin = ORIGINS_DATA[Math.floor(oRng() * ORIGINS_DATA.length)];
      }
      const od = (origin && origin.start_deltas) || {};

      // v18/v19: Procedural NPCs & World Era from worldSeed
      let npcs;
      let worldEra = pickWorldEra(worldSeed);
      try {
        const npcResp = await callPython("/generate-npcs", { world_seed: worldSeed, gender });
        npcs = npcResp.npcs || fallbackGenerateNpcs(worldSeed, gender);
        if (npcResp.world_era) worldEra = npcResp.world_era;
      } catch {
        npcs = fallbackGenerateNpcs(worldSeed, gender);
      }

      const player = {
        id,
        name: body.name || "Sinh viên DUT",
        gender,
        major: major.code,
        major_name: major.name,
        world_seed: worldSeed,
        turn_count: 1,
        origin_id: origin ? origin.id : "standard",
        origin_name: origin ? origin.name : "Sinh viên tiêu chuẩn",
        origin_short: origin ? origin.short : "Tiêu chuẩn",
        origin_icon: origin ? origin.icon : "🎓",
        origin_buff: origin ? origin.buff : "",
        origin_debuff: origin ? origin.debuff : "",
        traits: origin ? [...(origin.traits || [])] : [],
        world_era_id: worldEra ? worldEra.id : "",
        world_era_name: worldEra ? worldEra.name : "",
        world_era_short: worldEra ? (worldEra.short || worldEra.name) : "",
        world_era_icon: worldEra ? (worldEra.icon || "🌏") : "🌏",
        world_era_desc: worldEra ? (worldEra.desc || "") : "",
        world_era_buff: worldEra ? (worldEra.buff || "") : "",
        world_era_debuff: worldEra ? (worldEra.debuff || "") : "",
        story_flags: [],
        seen_storylets: [],
        delayed_events: [],
        arc_progress: {},
        npc_interact_count_sem: 0,
        max_npc_interact_per_sem: 2,
        npcs,
        semester: 1,
        phase: 0,
        max_semesters: major.max_semesters,
        required_credits: major.required_credits,
        tuition: major.tuition,
        health: clamp(major.start_bonus.health + (od.health || 0), 20, 100),
        happiness: clamp(major.start_bonus.happiness + (od.happiness || 0), 20, 100),
        smarts: clamp(major.start_bonus.smarts + (od.smarts || 0), 20, 100),
        stress: clamp(15 + (od.stress || 0), 0, 90),
        money: Math.round(9500000 + (od.money || 0)),
        gpa: clamp(Math.round((2.8 + (od.gpa || 0)) * 100) / 100, 1.5, 4.0),
        credits: 0,
        english_passed: false,
        failed_courses: [],
        last_exam_passed: true,
        rel_friends: clamp(45 + (od.rel_friends || 0), 0, 100),
        rel_teachers: clamp(30 + (od.rel_teachers || 0), 0, 100),
        rel_romance: clamp(25 + (od.rel_romance || 0), 0, 100),
        rel_parents: clamp(60 + (od.rel_parents || 0), 0, 100),
        exp: Math.max(0, 10 + (od.exp || 0)),
        preferred_school: body.preferred_school || "UED",
        partner_school: "",
        partner_count: 0,
        max_partners: 2,
        pregnancy_count: 0,
        max_pregnancies: 1,
        seen_events: [],
        work_count_sem: 0,
        max_work_per_sem: 3,
        study_count_sem: 0,
        max_study_per_sem: 3,
        rest_count_sem: 0,
        max_rest_per_sem: 2,
        exercise_count_sem: 0,
        max_exercise_per_sem: 2,
        play_game_count_sem: 0,
        max_play_game_per_sem: 2,
        join_club_count_sem: 0,
        max_join_club_per_sem: 2,
        date_count_sem: 0,
        max_date_per_sem: 2,
        hangout_count_sem: 0,
        max_hangout_per_sem: 2,
        visit_teacher_count_sem: 0,
        max_visit_teacher_per_sem: 2,
        call_parents_count_sem: 0,
        max_call_parents_per_sem: 2,
        ask_parents_count_sem: 0,
        extra_semesters: 0,
        future_outcome: "",
        status: "ACTIVE",
        rank: "",
        pending_event: null,
        log: [
          `Nhập học ĐH Bách Khoa Đà Nẵng (DUT) ngành ${major.name} (${gender === "female" ? "Nữ" : "Nam"})`,
          `[Xuất thân] ${origin ? `${origin.icon} ${origin.name}` : "Tiêu chuẩn"} • Seed: #${worldSeed}${worldEra ? ` • Bối cảnh: ${worldEra.icon} ${worldEra.name}` : ""}`
        ]
      };
      enrichComputedFields(player);
      await refreshCampusEnv(player);
      pushTimeline(
        player,
        origin ? origin.icon : "🎓",
        `Nhập học DUT — Ngành ${major.code}`,
        `Xuất thân: ${origin ? origin.name : "Tiêu chuẩn"}${worldEra ? ` • Bối cảnh: ${worldEra.icon} ${worldEra.name}` : ""} • Seed #${worldSeed}`,
        "start"
      );

      const introEvent = await callPython("/generate-event", {
        major: player.major, semester: 1, max_semesters: player.max_semesters,
        roll: { event_type: "major_story" }, stats: player
      });
      player.pending_event = introEvent;
      if (introEvent && introEvent.title) player.seen_events.push(introEvent.title);

      const saves = loadSaves();
      saves[id] = player;
      writeSaves(saves);
      return sendJson(res, 200, { player_id: id, state: player, event: introEvent });
    }

    if (req.method === "GET" && p.startsWith("/api/game/")) {
      const id = p.split("/").pop();
      const saves = loadSaves();
      if (!saves[id]) return sendJson(res, 404, { error: "Player not found" });
      enrichComputedFields(saves[id]);
      return sendJson(res, 200, { state: saves[id] });
    }

    if (req.method === "POST" && p === "/api/game/restore") {
      const body = await readBody(req);
      const st = body && body.state;
      if (!st || typeof st !== "object" || !st.major) {
        return sendJson(res, 400, { error: "Dữ liệu hồ sơ khôi phục không hợp lệ!" });
      }
      const restored = JSON.parse(JSON.stringify(st));
      if (!restored.id || typeof restored.id !== "string") {
        restored.id = crypto.randomBytes(6).toString("hex");
      }
      if (!Array.isArray(restored.failed_courses)) restored.failed_courses = [];
      if (!Array.isArray(restored.log)) restored.log = [];
      enrichComputedFields(restored);
      const saves = loadSaves();
      saves[restored.id] = restored;
      writeSaves(saves);
      return sendJson(res, 200, { ok: true, restored: true, player_id: restored.id, state: restored });
    }

    if (req.method === "POST" && p === "/api/game/select-school") {
      const body = await readBody(req);
      const saves = loadSaves();
      const player = saves[body.player_id];
      if (!player) return sendJson(res, 404, { error: "Player not found" });
      const school = PARTNER_SCHOOLS.find((s) => s.code === body.school_code);
      if (!school) return sendJson(res, 400, { error: "Trường không hợp lệ" });
      player.preferred_school = school.code;
      player.log.push(`[Hẹn hò] Đặt mục tiêu ghép đôi sinh viên ${school.name}${school.neighbor ? " (Hàng xóm Bách-Kinh-Xây!)" : ""}`);
      enrichComputedFields(player);
      writeSaves(saves);
      return sendJson(res, 200, { state: player, school });
    }

    if (req.method === "POST" && p === "/api/game/choice") {
      const body = await readBody(req);
      const saves = loadSaves();
      const player = saves[body.player_id];
      if (!player) return sendJson(res, 404, { error: "Player not found" });
      if (!player.pending_event) return sendJson(res, 400, { error: "No pending event" });

      const choice = player.pending_event.choices[body.choice_index];
      if (!choice) return sendJson(res, 400, { error: "Invalid choice_index" });

      // Debt lock: cannot select choices that deduct money when money < 0
      const moneyRange = toRange(choice.d_money);
      if (player.money < 0 && (moneyRange[0] < 0 || moneyRange[1] < 0)) {
        return sendJson(res, 400, { error: "Đang nợ tiền! Không thể chọn phương án có trừ tiền." });
      }

      let rolled;
      let resultText = choice.result;

      if (choice.course_pick) {
        const cr = await runCpp(["course_roll", choice.course_fail_rate || 0.25, player.smarts, player.exp ?? 10]);
        if (cr.passed) {
          rolled = await rollDeltas(choice);
          resultText = `[ĐẬU MÔN • Tỉ lệ rớt ${Math.round((cr.fail_chance || 0.25) * 100)}%] ${choice.result}`;
        } else {
          player.failed_courses.push(choice.course_name);
          rolled = await rollDeltas(ACTION_RANGES.course_fail);
          resultText = `[RỚT MÔN • Tỉ lệ rớt ${Math.round((cr.fail_chance || 0.25) * 100)}%] Rất tiếc! Bạn đã rớt học phần ${choice.course_name} và phải ghi vào sổ nợ môn.`;
        }
      } else {
        if (choice.d_failed > 0 && choice.course_name) {
          player.failed_courses.push(choice.course_name);
        }
        if (choice.set_partner_school) {
          if (!player.partner_school) {
            if ((player.partner_count || 0) < (player.max_partners || 2)) {
              player.partner_school = choice.set_partner_school;
              player.partner_count = (player.partner_count || 0) + 1;
              resultText += ` (Mối tình ${player.partner_count}/${player.max_partners || 2})`;
            } else {
              resultText += " (Đã hết giới hạn tối đa 2 mối tình nên hai bạn chỉ dừng ở mức bạn bè)";
            }
          }
        }
        if (choice.clear_partner) {
          player.partner_school = "";
          prunePartnerDelayedEvents(player);
        }
        rolled = await rollDeltas(choice);
      }

      // v18: Origin passive modifiers on choice outcomes
      const pTraits = new Set(player.traits || []);
      if (pTraits.has("night_coder") && player.pending_event.event_type === "project_milestone") {
        rolled.d_exp = (rolled.d_exp || 0) + 4;
      }
      if (player.npcs && player.npcs.teammate && Number(player.npcs.teammate.bond || 0) >= 75 && player.pending_event.event_type === "project_milestone") {
        rolled.d_exp = (rolled.d_exp || 0) + 4;
      }
      if (choice.d_failed > 0 || (choice.course_pick && resultText.startsWith("[RỚT MÔN"))) {
        if (pTraits.has("perfectionist")) {
          rolled.d_stress = (rolled.d_stress || 0) + 6;
          rolled.d_happiness = (rolled.d_happiness || 0) - 5;
        }
        if (pTraits.has("family_expectation")) {
          rolled.d_parents = (rolled.d_parents || 0) - 5;
        }
      }

      // v18: Process Story Flags, Butterfly Delayed Events & NPC Bonds
      enrichComputedFields(player);
      if (player.pending_event.storylet_id && !player.seen_storylets.includes(player.pending_event.storylet_id)) {
        player.seen_storylets.push(player.pending_event.storylet_id);
      }
      if (player.pending_event.triggered_delayed_id) {
        player.delayed_events = player.delayed_events.filter((x) => x.storylet_id !== player.pending_event.triggered_delayed_id);
        player.butterflies_triggered = (player.butterflies_triggered || 0) + 1;
        pushTimeline(player, "🦋", player.pending_event.title, resultText, "butterfly");
      }
      if (Array.isArray(choice.set_flags)) {
        for (const fl of choice.set_flags) {
          if (fl && !player.story_flags.includes(fl)) player.story_flags.push(fl);
        }
      }
      if (Array.isArray(choice.clear_flags)) {
        player.story_flags = player.story_flags.filter((f) => !choice.clear_flags.includes(f));
      }
      if (Array.isArray(choice.schedule_delayed)) {
        for (const dl of choice.schedule_delayed) {
          if (dl && dl.storylet_id && !player.delayed_events.some((x) => x.storylet_id === dl.storylet_id)) {
            player.delayed_events.push({
              storylet_id: dl.storylet_id,
              trigger_turn: (player.turn_count || 1) + Math.max(1, Number(dl.delay_turns) || 3)
            });
          }
        }
      }
      // v19: Track Multi-Stage Story Arc progress
      if (player.pending_event.arc_id) {
        const aid = player.pending_event.arc_id;
        const stg = Number(player.pending_event.arc_stage || 1);
        const tot = Number(player.pending_event.arc_total || 3);
        const prev = player.arc_progress[aid] || { stage: 0, total: tot, completed: false };
        const newlyCompleted = !prev.completed && stg >= tot;
        player.arc_progress[aid] = {
          stage: Math.max(prev.stage || 0, stg),
          total: tot,
          completed: prev.completed || stg >= tot
        };
        if (newlyCompleted) {
          pushTimeline(player, "🏆", `Hoàn thành Chiến dịch: ${player.pending_event.title}`, resultText, "arc");
        }
      }
      if (choice.npc_bond && typeof choice.npc_bond === "object" && player.npcs) {
        const curEra = WORLD_ERAS_DATA.find((e) => e.id === player.world_era_id);
        const bMult = (curEra && curEra.bond_mult) ? Number(curEra.bond_mult) : 1.0;
        for (const [role, delta] of Object.entries(choice.npc_bond)) {
          if (player.npcs[role]) {
            const rawD = Number(delta || 0);
            const scaledD = rawD > 0 ? Math.round(rawD * bMult) : rawD;
            const before = Number(player.npcs[role].bond ?? 50);
            const after = clamp(before + scaledD, 0, 100);
            player.npcs[role].bond = after;
            if (before < 75 && after >= 75) {
              player.log.push(`[Tri kỷ NPC ★] Đạt độ thân ≥ 75 với ${player.npcs[role].name} (${player.npcs[role].role}) — Mở khóa đặc quyền nội tại!`);
              pushTimeline(player, "🤝", `Tri kỷ: ${player.npcs[role].name}`, `Đạt ♥ ≥ 75 với ${player.npcs[role].role}, mở khóa đặc quyền nội tại!`, "npc");
            }
          }
        }
      }

      const updated = await callRust("/apply", {
        health: player.health, happiness: player.happiness, smarts: player.smarts,
        stress: player.stress, money: player.money, gpa: player.gpa, credits: player.credits,
        required_credits: player.required_credits || 150,
        failed_count: player.failed_courses.length, english_passed: player.english_passed ? 1 : 0,
        rel_friends: player.rel_friends ?? 45, rel_teachers: player.rel_teachers ?? 30,
        rel_romance: player.rel_romance ?? 25, rel_parents: player.rel_parents ?? 60,
        exp: player.exp ?? 10,
        d_health: rolled.d_health || 0, d_happiness: rolled.d_happiness || 0,
        d_smarts: rolled.d_smarts || 0, d_stress: rolled.d_stress || 0,
        d_money: rolled.d_money || 0, d_gpa: rolled.d_gpa || 0,
        d_friends: rolled.d_friends || 0, d_teachers: rolled.d_teachers || 0,
        d_romance: rolled.d_romance || 0, d_parents: rolled.d_parents || 0,
        d_exp: rolled.d_exp || 0, d_credits: rolled.d_credits || 0
      });

      mergeRustStats(player, updated);
      const summary = formatDeltaSummary(rolled);
      player.log.push(`[Kỳ ${player.semester}] ${player.pending_event.title} -> ${resultText}${summary ? ` (${summary})` : ""}`);
      player.pending_event = null;
      if (player.status !== "ACTIVE" && player.status !== "DELAYED") {
        await finalizeEnding(player);
        if (player.status === "GRADUATED") {
          player.log.push(`🎓 Đạt đủ 150/150 tín chỉ! Tốt nghiệp ĐH Bách Khoa Đà Nẵng (DUT) loại ${player.rank} với GPA ${player.gpa}!`);
        }
      }
      writeSaves(saves);

      return sendJson(res, 200, { result: resultText, rolled_delta: rolled, state: player });
    }

    if (req.method === "POST" && p === "/api/game/next-turn") {
      const body = await readBody(req);
      const saves = loadSaves();
      const player = saves[body.player_id];
      if (!player) return sendJson(res, 404, { error: "Player not found" });
      if (player.status !== "ACTIVE" && player.status !== "DELAYED") {
        return sendJson(res, 400, { error: `Game ended with status ${player.status}`, state: player });
      }
      if (player.pending_event) {
        return sendJson(res, 400, { error: "Resolve pending_event first", event: player.pending_event });
      }

      enrichComputedFields(player);
      if (player.money < 0) {
        player.debt_warnings = (player.debt_warnings || 0) + 1;
        if (player.debt_warnings > player.max_debt_turns) {
          player.status = "EXPELLED_DEBT";
          player.log.push("[ĐUỔI HỌC - NỢ TIỀN] Quá hạn 2 lượt giai đoạn mà vẫn âm tiền, bạn bị buộc thôi học!");
          await finalizeEnding(player);
          writeSaves(saves);
          return sendJson(res, 200, { message: "EXPELLED_DEBT", state: player, event: null });
        } else {
          const left = player.max_debt_turns - player.debt_warnings + 1;
          player.log.push(`[Cảnh báo nợ tiền] Đang âm ${Math.abs(player.money).toLocaleString("vi-VN")}đ! Bạn còn ${left} lượt để hồi tiền trước khi bị đuổi học!`);
        }
      } else {
        player.debt_warnings = 0;
      }

      player.turn_count = (player.turn_count || 1) + 1;
      player.phase += 1;
      let semCreditGain = 0;

      if (player.phase > 2) {
        const adv = await callRust("/advance-semester", {
          semester: player.semester, max_semesters: player.max_semesters, required_credits: player.required_credits,
          smarts: player.smarts, stress: player.stress, happiness: player.happiness, money: player.money,
          gpa: player.gpa, credits: player.credits, failed_count: player.failed_courses.length,
          english_passed: player.english_passed ? 1 : 0, passed_finals: player.last_exam_passed ? 1 : 0,
          tuition: player.tuition, rel_friends: player.rel_friends ?? 45, rel_teachers: player.rel_teachers ?? 30,
          rel_romance: player.rel_romance ?? 25, rel_parents: player.rel_parents ?? 60, exp: player.exp ?? 10
        });

        semCreditGain = adv.sem_credits || 0;
        player.semester = adv.semester;
        player.credits = adv.credits;
        player.gpa = adv.gpa;
        player.money = adv.money;
        if (adv.happiness !== undefined) player.happiness = adv.happiness;
        if (adv.stress !== undefined) player.stress = adv.stress;
        if (adv.exp !== undefined) player.exp = adv.exp;
        player.extra_semesters = Math.max(0, player.semester - player.max_semesters);
        player.status = adv.status;
        player.rank = adv.rank;
        player.phase = 0;
        player.work_count_sem = 0;
        player.study_count_sem = 0;
        player.rest_count_sem = 0;
        player.exercise_count_sem = 0;
        player.play_game_count_sem = 0;
        player.join_club_count_sem = 0;
        player.date_count_sem = 0;
        player.hangout_count_sem = 0;
        player.visit_teacher_count_sem = 0;
        player.call_parents_count_sem = 0;
        player.ask_parents_count_sem = 0;
        player.daily_story_count_sem = 0;
        player.npc_interact_count_sem = 0;
        player.map_hotspot_count_sem = 0;
        player.minigame_credit_sem = 0;
        player.minigame_pbl_sem = 0;
        player.sell_items_sem = 0;
        player.tutoring_sem = 0;
        player.borrow_friends_sem = 0;
        if (player.money <= -6000000) {
          player.status = "EXPELLED_DEBT";
        }
        enrichComputedFields(player);

        const paidTuition = adv.actual_tuition || player.tuition;
        const semTraits = new Set(player.traits || []);
        if (semTraits.has("no_rent")) {
          player.money += 700000;
          player.log.push(`[Thổ địa Đà Nẵng] Ở nhà cùng ba mẹ tiết kiệm +700.000đ tiền trọ kỳ này!`);
        }
        if (semTraits.has("high_reputation") && player.gpa >= 3.3) {
          player.money += 400000;
          player.log.push(`[Thủ khoa đầu vào] Giữ vững GPA ≥ 3.30, nhận thêm +400.000đ thưởng khuyến khích!`);
        }
        if (player.npcs && player.npcs.landlord && Number(player.npcs.landlord.bond || 0) >= 75) {
          player.money += 400000;
          player.log.push(`[Tri kỷ Chủ trọ ★] ${player.npcs.landlord.name} giảm giá phòng kỳ này: +400.000đ!`);
        }
        const semEra = WORLD_ERAS_DATA.find((e) => e.id === player.world_era_id);
        if (semEra && semEra.gpa_bonus_money && player.gpa >= 3.2) {
          player.money += Number(semEra.gpa_bonus_money);
          player.log.push(`[${semEra.name}] Giữ GPA ≥ 3.20, nhận học bổng chuẩn đầu ra: +${Number(semEra.gpa_bonus_money).toLocaleString("vi-VN")}đ!`);
        }
        player.log.push(`[Tổng kết kỳ] Cộng +${semCreditGain} TC (Tổng ${player.credits}/${player.required_credits} TC) • GPA ${player.gpa}`);
        player.log.push(`[Học phí Kỳ ${player.semester}] Trừ đúng tiền học phí ngành ${player.major}: -${paidTuition.toLocaleString("vi-VN")}đ (Số dư còn: ${player.money.toLocaleString("vi-VN")}đ)`);
        if (adv.teacher_sem_exp > 0) {
          player.log.push(`[Tổng kết kỳ] Thân thiết thầy cô thưởng thêm +${adv.teacher_sem_exp} EXP!`);
        }

        if (player.status === "GRADUATED") {
          await finalizeEnding(player);
          player.log.push(`Tốt nghiệp ĐH Bách Khoa Đà Nẵng (DUT) loại ${player.rank} với GPA ${player.gpa}!`);
          writeSaves(saves);
          return sendJson(res, 200, { message: "GRADUATED", sem_credits: semCreditGain, state: player, event: null });
        }
        if (player.status === "EXPELLED") {
          player.log.push("Bị buộc thôi học do vượt mức cảnh báo học vụ/quá hạn 4 kỳ ngoài.");
          await finalizeEnding(player);
          writeSaves(saves);
          return sendJson(res, 200, { message: "EXPELLED", sem_credits: semCreditGain, state: player, event: null });
        }
        if (player.status === "EXPELLED_DEBT") {
          player.log.push("Bị buộc thôi học do nợ học phí vượt ngưỡng (-6.000.000đ)!");
          await finalizeEnding(player);
          writeSaves(saves);
          return sendJson(res, 200, { message: "EXPELLED_DEBT", sem_credits: semCreditGain, state: player, event: null });
        }
        if (player.status === "DELAYED") {
          player.log.push(`[Kỳ ngoài ${player.extra_semesters}/4] Chưa đủ điều kiện ra trường: TC ${player.credits}/${player.required_credits} • Nợ ${player.failed_courses.length} môn • TA: ${player.english_passed ? "Đạt" : "Chưa đạt"}.`);
        }
      }

      await refreshCampusEnv(player);

      const roll = await runCpp([
        "turn", player.major, player.semester, player.phase, player.smarts, player.health,
        player.stress, player.english_passed ? 1 : 0, player.failed_courses.length,
        player.rel_friends ?? 45, player.rel_teachers ?? 30, player.rel_romance ?? 25,
        player.exp ?? 10, player.max_semesters, player.partner_school ? 1 : 0, isUedSpecialActive(player) ? 1 : 0,
        player.world_seed || 0, player.turn_count || 1, player.origin_exam_mod || 0, player.origin_proj_mod || 0,
        (player.pregnancy_count || 0) < (player.max_pregnancies || 1) ? 1 : 0
      ]);

      if (player.phase === 2) player.last_exam_passed = roll.exam_passed;

      const event = await callPython("/generate-event", {
        major: player.major, semester: player.semester, max_semesters: player.max_semesters,
        roll, stats: player
      });

      player.pending_event = event;
      if (event && event.event_type === "pregnancy_alert") {
        player.pregnancy_count = (player.pregnancy_count || 0) + 1;
      }
      if (event && event.storylet_id && !player.seen_storylets.includes(event.storylet_id)) {
        player.seen_storylets.push(event.storylet_id);
      }
      if (event && event.triggered_delayed_id) {
        player.delayed_events = (player.delayed_events || []).filter((x) => x.storylet_id !== event.triggered_delayed_id);
      }
      if (event && event.title) {
        player.seen_events.push(event.title);
        if (player.seen_events.length > 16) player.seen_events = player.seen_events.slice(-16);
      }
      enrichComputedFields(player);
      writeSaves(saves);
      return sendJson(res, 200, { roll, event, sem_credits: semCreditGain, state: player });
    }

    if (req.method === "POST" && p === "/api/game/daily-story") {
      const body = await readBody(req);
      const saves = loadSaves();
      const player = saves[body.player_id];
      if (!player) return sendJson(res, 404, { error: "Player not found" });
      enrichComputedFields(player);
      if (player.status !== "ACTIVE" && player.status !== "DELAYED") {
        return sendJson(res, 400, { error: "Game đã kết thúc" });
      }
      if (player.pending_event) {
        return sendJson(res, 400, { error: "Hãy xử lý tình huống hiện tại trước!" });
      }
      if (player.daily_story_count_sem >= 2) {
        return sendJson(res, 400, { error: "Kỳ này bạn đã trải nghiệm đủ 2 sự kiện đời thường ngoài giờ!" });
      }
      player.daily_story_count_sem += 1;
      const evt = await callPython("/daily-story", { semester: player.semester, stats: player });
      player.pending_event = evt;
      if (evt && evt.storylet_id && !player.seen_storylets.includes(evt.storylet_id)) {
        player.seen_storylets.push(evt.storylet_id);
      }
      if (evt && evt.triggered_delayed_id) {
        player.delayed_events = (player.delayed_events || []).filter((x) => x.storylet_id !== evt.triggered_delayed_id);
      }
      if (evt && evt.title) {
        player.seen_events.push(evt.title);
        if (player.seen_events.length > 16) player.seen_events = player.seen_events.slice(-16);
      }
      writeSaves(saves);
      return sendJson(res, 200, { event: evt, state: player });
    }

    if (req.method === "POST" && p === "/api/game/npc-interact") {
      const body = await readBody(req);
      const saves = loadSaves();
      const player = saves[body.player_id];
      if (!player) return sendJson(res, 404, { error: "Player not found" });
      enrichComputedFields(player);
      if (player.status !== "ACTIVE" && player.status !== "DELAYED") {
        return sendJson(res, 400, { error: "Game đã kết thúc" });
      }
      if (player.pending_event) {
        return sendJson(res, 400, { error: "Hãy xử lý tình huống hiện tại trước khi gặp NPC!" });
      }
      if (player.npc_interact_count_sem >= player.max_npc_interact_per_sem) {
        return sendJson(res, 400, { error: `Kỳ này bạn đã dùng hết ${player.max_npc_interact_per_sem}/${player.max_npc_interact_per_sem} lượt gặp gỡ NPC!` });
      }
      const role = String(body.role || "roommate");
      if (!player.npcs || !player.npcs[role]) {
        return sendJson(res, 400, { error: "Không tìm thấy NPC này!" });
      }
      player.npc_interact_count_sem += 1;
      const evt = await callPython("/npc-interact", { role, semester: player.semester, stats: player });
      player.pending_event = evt;
      if (evt && evt.storylet_id && !player.seen_storylets.includes(evt.storylet_id)) {
        player.seen_storylets.push(evt.storylet_id);
      }
      writeSaves(saves);
      return sendJson(res, 200, { event: evt, state: player });
    }

    if (req.method === "POST" && p === "/api/game/map-hotspot") {
      const body = await readBody(req);
      const saves = loadSaves();
      const player = saves[body.player_id];
      if (!player) return sendJson(res, 404, { error: "Player not found" });
      enrichComputedFields(player);
      if (player.status !== "ACTIVE" && player.status !== "DELAYED") {
        return sendJson(res, 400, { error: "Game đã kết thúc" });
      }
      if (player.pending_event) {
        return sendJson(res, 400, { error: "Hãy xử lý tình huống hiện tại trước khi khám phá sự kiện 2D!" });
      }
      if (player.map_hotspot_count_sem >= player.max_map_hotspot_per_sem) {
        return sendJson(res, 400, { error: `Kỳ này bạn đã săn đủ ${player.max_map_hotspot_per_sem}/${player.max_map_hotspot_per_sem} điểm sự kiện Bản đồ 2D!` });
      }
      const zoneId = String(body.zone_id || "");
      const hs = (player.map_hotspots || []).find((h) => h.zone_id === zoneId && !h.claimed);
      if (!hs) {
        return sendJson(res, 400, { error: "Khu vực này hiện không có sự kiện đang mở hoặc bạn đã hoàn thành rồi!" });
      }
      hs.claimed = true;
      player.map_hotspot_count_sem += 1;
      player.map_hotspots_total = (player.map_hotspots_total || 0) + 1;
      if (hs.night_only || (player.time_of_day && player.time_of_day.id === "night" && hs.kind === "secret")) {
        player.night_hotspot_claimed = true;
      }
      const evt = await callPython("/map-hotspot-event", {
        zone_id: hs.zone_id,
        storylet_id: hs.storylet_id || "",
        semester: player.semester,
        stats: player
      });
      player.pending_event = evt;
      if (evt && evt.storylet_id && !player.seen_storylets.includes(evt.storylet_id)) {
        player.seen_storylets.push(evt.storylet_id);
      }
      writeSaves(saves);
      return sendJson(res, 200, { event: evt, state: player });
    }

    if (req.method === "POST" && p === "/api/game/minigame-reward") {
      const body = await readBody(req);
      const saves = loadSaves();
      const player = saves[body.player_id];
      if (!player) return sendJson(res, 404, { error: "Player not found" });
      enrichComputedFields(player);
      if (player.status !== "ACTIVE" && player.status !== "DELAYED") {
        return sendJson(res, 400, { error: "Game đã kết thúc" });
      }
      const gType = String(body.game_type || "");
      const won = Boolean(body.won);
      const score = Math.max(0, Math.min(10, Number(body.score || 0)));
      let spec, msg;
      if (gType === "credit_rush") {
        if (player.minigame_credit_sem >= 1) return sendJson(res, 400, { error: "Kỳ này bạn đã tham gia Mini-game Săn Tín Chỉ rồi (1/1)!" });
        player.minigame_credit_sem += 1;
        if (won) {
          player.minigame_credit_won = true;
          pushTimeline(player, "⚡", "Thắng Săn Tín Chỉ 00:00", `Chốt chuẩn ${score}/3 nhịp trên sv.dut.udn.vn!`, "good");
          const gotCredit = score >= 3 ? [1, 1] : [0, 0];
          spec = { d_health: [-3, -1], d_happiness: [7, 13], d_smarts: [3, 6], d_stress: [-8, -3], d_exp: [8, 14], d_credits: gotCredit };
          msg = `⚡ [Mini-game Săn Tín Chỉ sv.dut.udn.vn] THẮNG (${score}/3 nhịp chuẩn)! Giữ chỗ thành công lớp xịn!`;
        } else {
          spec = { d_health: [-4, -1], d_happiness: [-5, -1], d_smarts: [1, 2], d_stress: [4, 9], d_exp: [2, 4] };
          msg = `⚡ [Mini-game Săn Tín Chỉ sv.dut.udn.vn] Nghẽn mạng phút chót (${score}/3 nhịp) — rút kinh nghiệm kỳ sau!`;
        }
      } else if (gType === "pbl_debug") {
        if (player.minigame_pbl_sem >= 1) return sendJson(res, 400, { error: "Kỳ này bạn đã tham gia Mini-game Gỡ Bug / Nối Mạch PBL rồi (1/1)!" });
        player.minigame_pbl_sem += 1;
        if (won) {
          player.minigame_pbl_won = true;
          pushTimeline(player, "🔌", "Thắng Gỡ Bug / Nối Mạch PBL", `Sửa sạch ${score}/6 lỗi trước giờ bảo vệ!`, "good");
          spec = { d_health: [-4, -1], d_happiness: [8, 14], d_smarts: [5, 9], d_stress: [-6, -2], d_money: [250000, 450000], d_teachers: [5, 9], d_exp: [10, 18] };
          msg = `🔌 [Mini-game Gỡ Bug / Nối Mạch PBL] THẮNG (${score}/6 lỗi)! Mạch & code chạy mượt trước giờ bảo vệ!`;
        } else {
          spec = { d_health: [-5, -2], d_happiness: [-6, -2], d_smarts: [2, 4], d_stress: [5, 10], d_exp: [3, 6] };
          msg = `🔌 [Mini-game Gỡ Bug / Nối Mạch PBL] Chưa kịp xử lý hết lỗi (${score}/6) — vẫn kịp rút kinh nghiệm!`;
        }
      } else {
        return sendJson(res, 400, { error: "Loại mini-game không hợp lệ!" });
      }
      const rolled = await rollDeltas(spec);
      const updated = await callRust("/apply", {
        health: player.health, happiness: player.happiness, smarts: player.smarts,
        stress: player.stress, money: player.money, gpa: player.gpa, credits: player.credits,
        required_credits: player.required_credits || 150,
        failed_count: player.failed_courses.length, english_passed: player.english_passed ? 1 : 0,
        rel_friends: player.rel_friends, rel_teachers: player.rel_teachers,
        rel_romance: player.rel_romance, rel_parents: player.rel_parents, exp: player.exp,
        d_health: rolled.d_health || 0, d_happiness: rolled.d_happiness || 0,
        d_smarts: rolled.d_smarts || 0, d_stress: rolled.d_stress || 0,
        d_money: rolled.d_money || 0, d_gpa: rolled.d_gpa || 0,
        d_friends: rolled.d_friends || 0, d_teachers: rolled.d_teachers || 0,
        d_romance: rolled.d_romance || 0, d_parents: rolled.d_parents || 0,
        d_exp: rolled.d_exp || 0, d_credits: rolled.d_credits || 0
      });
      mergeRustStats(player, updated);
      const summary = formatDeltaSummary(rolled);
      const fullMsg = `${msg}${summary ? ` (${summary})` : ""}`;
      player.log.push(`[Mini-game] ${fullMsg}`);
      if (player.status !== "ACTIVE" && player.status !== "DELAYED") {
        player.pending_event = null;
        await finalizeEnding(player);
      }
      writeSaves(saves);
      return sendJson(res, 200, { message: fullMsg, rolled_delta: rolled, state: player });
    }

    if (req.method === "POST" && p === "/api/game/action") {
      const body = await readBody(req);
      const saves = loadSaves();
      const player = saves[body.player_id];
      if (!player) return sendJson(res, 404, { error: "Player not found" });
      enrichComputedFields(player);

      const act = body.action;
      if (player.money < 0 && PAID_ACTIONS.has(act)) {
        return sendJson(res, 400, { error: "Đang nợ tiền! Không thể thực hiện hoạt động có trừ tiền." });
      }

      let rangeKey = "";
      let setEnglish = 0;
      let msg = "";

      if (act === "study") {
        if (player.study_count_sem >= player.max_study_per_sem) {
          return sendJson(res, 400, { error: `Kỳ này bạn đã tự học đủ ${player.max_study_per_sem}/${player.max_study_per_sem} lượt!` });
        }
        player.study_count_sem += 1;
        rangeKey = "study"; msg = `Tự học tại Trung tâm Học liệu DUT (${player.study_count_sem}/${player.max_study_per_sem})`;
      } else if (act === "rest") {
        if (player.rest_count_sem >= player.max_rest_per_sem) {
          return sendJson(res, 400, { error: `Kỳ này bạn đã nghỉ ngơi đủ ${player.max_rest_per_sem}/${player.max_rest_per_sem} lượt!` });
        }
        player.rest_count_sem += 1;
        rangeKey = "rest"; msg = `Nghỉ ngơi hồi sức (${player.rest_count_sem}/${player.max_rest_per_sem})`;
      } else if (act === "exercise") {
        if (player.exercise_count_sem >= player.max_exercise_per_sem) {
          return sendJson(res, 400, { error: `Kỳ này bạn đã tập thể thao đủ ${player.max_exercise_per_sem}/${player.max_exercise_per_sem} lượt!` });
        }
        player.exercise_count_sem += 1;
        rangeKey = "exercise"; msg = `Tập gym / Đá bóng sân cỏ DUT (${player.exercise_count_sem}/${player.max_exercise_per_sem})`;
      } else if (act === "play_game") {
        if (player.play_game_count_sem >= player.max_play_game_per_sem) {
          return sendJson(res, 400, { error: `Kỳ này bạn đã giải trí đủ ${player.max_play_game_per_sem}/${player.max_play_game_per_sem} lượt!` });
        }
        player.play_game_count_sem += 1;
        rangeKey = "play_game"; msg = `Chơi game / Lướt mạng xả stress (${player.play_game_count_sem}/${player.max_play_game_per_sem})`;
      } else if (act === "join_club") {
        if (player.join_club_count_sem >= player.max_join_club_per_sem) {
          return sendJson(res, 400, { error: `Kỳ này bạn đã tham gia CLB đủ ${player.max_join_club_per_sem}/${player.max_join_club_per_sem} lượt!` });
        }
        player.join_club_count_sem += 1;
        rangeKey = "join_club"; msg = `Tham gia CLB / BKDN Techshow & Tình nguyện DUT (${player.join_club_count_sem}/${player.max_join_club_per_sem})`;
      } else if (act === "part_time") {
        if (player.work_count_sem >= player.max_work_per_sem) {
          return sendJson(res, 400, { error: `Đã hết lượt làm thêm trong kỳ này (${player.max_work_per_sem}/${player.max_work_per_sem})!` });
        }
        player.work_count_sem += 1;
        rangeKey = "part_time";
        msg = `Đi làm thêm lương cao (${player.work_count_sem}/${player.max_work_per_sem} kỳ này)`;
      } else if (act === "hangout_friends") {
        if (player.hangout_count_sem >= player.max_hangout_per_sem) {
          return sendJson(res, 400, { error: `Kỳ này bạn đã tụ tập cùng hội bạn đủ ${player.max_hangout_per_sem}/${player.max_hangout_per_sem} lượt!` });
        }
        player.hangout_count_sem += 1;
        rangeKey = "hangout_friends"; msg = `Tụ tập trà tắc / chạy PBL cùng hội bạn DUT (${player.hangout_count_sem}/${player.max_hangout_per_sem})`;
      } else if (act === "visit_teacher") {
        if (player.visit_teacher_count_sem >= player.max_visit_teacher_per_sem) {
          return sendJson(res, 400, { error: `Kỳ này bạn đã lên gặp thầy cô đủ ${player.max_visit_teacher_per_sem}/${player.max_visit_teacher_per_sem} lượt!` });
        }
        player.visit_teacher_count_sem += 1;
        rangeKey = "visit_teacher"; msg = `Lên văn phòng khoa trao đổi & phụ việc lab thầy cô (${player.visit_teacher_count_sem}/${player.max_visit_teacher_per_sem})`;
      } else if (act === "call_parents") {
        if (player.call_parents_count_sem >= player.max_call_parents_per_sem) {
          return sendJson(res, 400, { error: `Kỳ này bạn đã gọi hỏi thăm ba mẹ đủ ${player.max_call_parents_per_sem}/${player.max_call_parents_per_sem} lượt!` });
        }
        player.call_parents_count_sem += 1;
        rangeKey = "call_parents"; msg = `Gọi điện tâm sự hỏi thăm ba mẹ ở quê (${player.call_parents_count_sem}/${player.max_call_parents_per_sem})`;
      } else if (act === "ask_parents_money") {
        if (player.ask_parents_count_sem >= 2) {
          return sendJson(res, 400, { error: "Kỳ này bạn đã vòi tiền ba mẹ 2 lần rồi, chờ sang kỳ sau nhé!" });
        }
        player.ask_parents_count_sem += 1;
        if (player.rel_parents >= 65) {
          rangeKey = "ask_parents_high"; msg = "Vòi tiền ba mẹ thành công! Ba mẹ thương nên chuyển khoản dư dả";
        } else if (player.rel_parents >= 35) {
          rangeKey = "ask_parents_mid"; msg = "Vòi tiền ba mẹ: Ba mẹ cằn nhằn chút nhưng vẫn gửi thêm";
        } else {
          rangeKey = "ask_parents_low"; msg = "Vòi tiền ba mẹ thất bại: Ít gọi về nên bị ba mẹ mắng cho một trận";
        }
      } else if (act === "date_romance") {
        if (player.date_count_sem >= player.max_date_per_sem) {
          return sendJson(res, 400, { error: `Kỳ này bạn đã đi hẹn hò đủ ${player.max_date_per_sem}/${player.max_date_per_sem} lượt!` });
        }
        const targetCode = body.school_code || player.preferred_school || "UED";
        const schoolObj = PARTNER_SCHOOLS.find((s) => s.code === targetCode) || PARTNER_SCHOOLS[0];
        player.preferred_school = schoolObj.code;
        if (!player.partner_school) {
          if ((player.partner_count || 0) >= (player.max_partners || 2)) {
            return sendJson(res, 400, { error: "Bạn đã đạt giới hạn tối đa 2 lần có người yêu trong đời sinh viên (2/2)!" });
          }
          player.partner_school = schoolObj.name;
          player.partner_count = (player.partner_count || 0) + 1;
          player.date_count_sem += 1;
          const isSpecialUed = !!schoolObj.special;
          const isNeighbor = !!schoolObj.neighbor;
          rangeKey = isSpecialUed ? "date_special_ued" : (isNeighbor ? "date_neighbor" : "date_romance");
          msg = isSpecialUed
            ? `💖 Bắt đầu mối tình ${player.partner_count}/${player.max_partners}: Hẹn hò ĐẶC BIỆT Bách Khoa x Sư Phạm (${schoolObj.name})!`
            : `Ghép đôi mối tình ${player.partner_count}/${player.max_partners} cùng sinh viên ${schoolObj.name}${isNeighbor ? " (Cụm ĐH Đà Nẵng!)" : ""}`;
        } else {
          player.date_count_sem += 1;
          const curUed = String(player.partner_school).includes("UED");
          const curNb = curUed || ["DUE", "UFLS", "DUT"].some((k) => String(player.partner_school).includes(k));
          rangeKey = curUed ? "date_special_ued" : (curNb ? "date_neighbor" : "date_romance");
          msg = curUed
            ? `💖 Hẹn hò ĐẶC BIỆT Bách Khoa x Sư Phạm cùng người yêu (${player.partner_school}) — Lượt ${player.date_count_sem}/${player.max_date_per_sem}`
            : `Đi hẹn hò hâm nóng tình cảm với người yêu (${player.partner_school}) — Lượt ${player.date_count_sem}/${player.max_date_per_sem}`;
        }
      } else if (act === "retake_course") {
        if (player.failed_courses.length === 0) return sendJson(res, 400, { error: "Không có môn nợ" });
        const r = await runCpp([
          "retake", player.major, player.semester, player.phase, player.smarts, player.health,
          player.stress, player.english_passed ? 1 : 0, player.failed_courses.length,
          player.rel_friends, player.rel_teachers, player.rel_romance, player.exp, player.max_semesters, player.partner_school ? 1 : 0, isUedSpecialActive(player) ? 1 : 0
        ]);
        const failPct = Math.round((r.fail_chance ?? 0.3) * 100);
        if (r.passed) {
          const cleared = player.failed_courses.shift();
          rangeKey = "retake_pass";
          msg = `Trả nợ thành công môn ${cleared} (Tỉ lệ rớt ${failPct}%)`;
        } else {
          rangeKey = "retake_fail";
          msg = `Thi lại vẫn rớt môn ${player.failed_courses[0]} (Tỉ lệ rớt ${failPct}%)`;
        }
      } else if (act === "take_english") {
        if (player.english_passed) return sendJson(res, 400, { error: "Đã đạt chuẩn đầu ra Tiếng Anh" });
        const r = await runCpp([
          "english", player.major, player.semester, player.phase, player.smarts, player.health,
          player.stress, 0, player.failed_courses.length,
          player.rel_friends, player.rel_teachers, player.rel_romance, player.exp, player.max_semesters, player.partner_school ? 1 : 0, isUedSpecialActive(player) ? 1 : 0
        ]);
        const failPct = Math.round((r.fail_chance ?? (1 - (r.chance || 0.5))) * 100);
        if (r.passed) {
          rangeKey = "english_pass"; setEnglish = 1;
          pushTimeline(player, "🌐", "Đạt chuẩn Tiếng Anh VSTEP", "Vượt qua kỳ thi chuẩn đầu ra Tiếng Anh ĐH Đà Nẵng!", "good");
          msg = `Đạt chuẩn đầu ra Tiếng Anh VSTEP — DUT! (Tỉ lệ rớt lượt này: ${failPct}%)`;
        } else {
          rangeKey = "english_fail";
          msg = `Tạch chuẩn đầu ra Tiếng Anh! (Tỉ lệ rớt lượt này: ${failPct}%)`;
        }
      } else if (act === "sell_items") {
        if (player.sell_items_sem >= 1) return sendJson(res, 400, { error: "Kỳ này bạn đã thanh lý hết đồ dùng có thể bán rồi!" });
        player.sell_items_sem += 1;
        rangeKey = "sell_items";
        msg = "Thanh lý giáo trình cũ & đồ dùng cá nhân để hồi tiền";
      } else if (act === "tutoring") {
        if (player.tutoring_sem >= 1) return sendJson(res, 400, { error: "Kỳ này bạn đã nhận kín lịch gia sư rồi (1/1)!" });
        if (player.smarts < 45) return sendJson(res, 400, { error: "Cần Học lực ≥ 45 mới đủ trình nhận gia sư khóa dưới!" });
        player.tutoring_sem += 1;
        rangeKey = "tutoring";
        msg = "Nhận gia sư cấp tốc / kèm đồ án cho khóa dưới";
      } else if (act === "borrow_friends") {
        if (player.borrow_friends_sem >= 1) return sendJson(res, 400, { error: "Kỳ này bạn đã vay nóng bạn bè rồi (1/1)!" });
        if ((player.rel_friends ?? 45) < 40) return sendJson(res, 400, { error: "Cần độ thân Bạn bè ≥ 40 họ mới tin tưởng cho vay nóng!" });
        player.borrow_friends_sem += 1;
        rangeKey = "borrow_friends";
        msg = "Vay nóng hội bạn thân xoay xở tiền học phí";
      } else if (act === "breakup") {
        if (!player.partner_school) return sendJson(res, 400, { error: "Bạn đang độc thân, chưa có người yêu để chia tay!" });
        const ex = player.partner_school;
        player.partner_school = "";
        prunePartnerDelayedEvents(player);
        rangeKey = "breakup";
        msg = `Chủ động chia tay người yêu bên ${ex}`;
      } else if (act === "gamble_taixiu" || act === "gamble_lode" || act === "gamble_football" || act === "gamble_cards") {
        const gType = act.replace("gamble_", "");
        const gNames = { taixiu: "Tài Xỉu online", lode: "Đánh lô đề", football: "Cá độ bóng đá đêm", cards: "Đánh bài / Bầu cua khu trọ" };
        const gr = await runCpp(["gamble", gType]);
        const lossPct = Math.round((gr.loss_chance ?? 0.7) * 100);
        if (gr.won) {
          rangeKey = `${gType}_win`;
          msg = `🎲 Trúng lớn ${gNames[gType]}! (Tỉ lệ thua ${lossPct}%)`;
        } else {
          rangeKey = `${gType}_lose`;
          msg = `💸 Cháy túi vì ${gNames[gType]}! (Tỉ lệ thua ${lossPct}%)`;
        }
      } else if (act === "farm_retreat") {
        const canFarm = (player.failed_courses.length >= 3) || (player.stress >= 80 && player.failed_courses.length >= 2);
        if (!canFarm) {
          return sendJson(res, 400, { error: "Cần nợ ≥ 3 môn (hoặc Áp lực ≥ 80 và nợ ≥ 2 môn) mới mở quyết định rút hồ sơ về quê trồng rau nuôi cá!" });
        }
        player.status = "FARM_RETREAT";
        player.pending_event = null;
        if (!player.story_flags.includes("farm_retreat_chosen")) player.story_flags.push("farm_retreat_chosen");
        await finalizeEnding(player);
        player.log.push("🌾 [ENDING ẨN] Nợ môn đại học quá nhiều, bạn quyết định rút hồ sơ về quê trồng rau nuôi cá!");
        writeSaves(saves);
        return sendJson(res, 200, { message: "🌾 Bạn đã quyết định gấp laptop, về quê mở trang trại trồng rau nuôi cá!", rolled_delta: {}, state: player });
      } else {
        return sendJson(res, 400, { error: "Unknown action" });
      }

      const rolled = await rollDeltas(ACTION_RANGES[rangeKey]);
      const actTraits = new Set(player.traits || []);
      if (act === "study" && actTraits.has("fast_self_study")) {
        rolled.d_smarts = (rolled.d_smarts || 0) + 2;
      }
      if ((act === "part_time" || act === "tutoring") && actTraits.has("street_smart")) {
        rolled.d_money = (rolled.d_money || 0) + 350000;
      }
      if ((act === "study" || act === "rest") && player.npcs && player.npcs.roommate && Number(player.npcs.roommate.bond || 0) >= 75) {
        rolled.d_stress = (rolled.d_stress || 0) - 4;
      }
      if ((act === "part_time" || act === "tutoring") && player.npcs && player.npcs.senior && Number(player.npcs.senior.bond || 0) >= 75) {
        rolled.d_money = (rolled.d_money || 0) + 250000;
      }
      const actEra = WORLD_ERAS_DATA.find((e) => e.id === player.world_era_id);
      if ((act === "part_time" || act === "tutoring") && actEra && actEra.work_mult && actEra.work_mult !== 1 && rolled.d_money > 0) {
        rolled.d_money = Math.round((rolled.d_money * Number(actEra.work_mult)) / 10000) * 10000;
      }
      const curWeatherId = (player.weather && player.weather.id) || "sunny";
      if ((curWeatherId === "rain" || curWeatherId === "storm") && (act === "exercise" || act === "part_time")) {
        rolled.d_health = (rolled.d_health || 0) - 3;
      }
      if ((curWeatherId === "rain" || curWeatherId === "storm") && (act === "study" || act === "rest")) {
        rolled.d_stress = (rolled.d_stress || 0) - 3;
      }
      if (curWeatherId === "hot_lao" && act === "exercise") {
        rolled.d_health = (rolled.d_health || 0) - 2;
        rolled.d_happiness = (rolled.d_happiness || 0) + 2;
      }
      const updated = await callRust("/apply", {
        health: player.health, happiness: player.happiness, smarts: player.smarts,
        stress: player.stress, money: player.money, gpa: player.gpa, credits: player.credits,
        required_credits: player.required_credits || 150,
        failed_count: player.failed_courses.length, english_passed: player.english_passed ? 1 : 0,
        set_english: setEnglish,
        rel_friends: player.rel_friends, rel_teachers: player.rel_teachers,
        rel_romance: player.rel_romance, rel_parents: player.rel_parents, exp: player.exp,
        d_health: rolled.d_health || 0, d_happiness: rolled.d_happiness || 0,
        d_smarts: rolled.d_smarts || 0, d_stress: rolled.d_stress || 0,
        d_money: rolled.d_money || 0, d_gpa: rolled.d_gpa || 0,
        d_friends: rolled.d_friends || 0, d_teachers: rolled.d_teachers || 0,
        d_romance: rolled.d_romance || 0, d_parents: rolled.d_parents || 0,
        d_exp: rolled.d_exp || 0, d_credits: rolled.d_credits || 0
      });

      mergeRustStats(player, updated);
      const summary = formatDeltaSummary(rolled);
      const fullMsg = `${msg}${summary ? ` (${summary})` : ""}`;
      player.log.push(`[Hành động] ${fullMsg}`);
      if (player.status !== "ACTIVE" && player.status !== "DELAYED") {
        player.pending_event = null;
        await finalizeEnding(player);
        if (player.status === "GRADUATED") {
          player.log.push(`🎓 Đạt đủ 150/150 tín chỉ! Tốt nghiệp ĐH Bách Khoa Đà Nẵng (DUT) loại ${player.rank} với GPA ${player.gpa}!`);
        }
      }
      writeSaves(saves);
      return sendJson(res, 200, { message: fullMsg, rolled_delta: rolled, state: player });
    }

    sendJson(res, 404, { error: "Not found" });
  } catch (err) {
    sendJson(res, 500, { error: err.message });
  }
});

(async () => {
  await ensureChildServices();
  const HOST = process.env.HOST || "0.0.0.0";
  server.listen(PORT, HOST, () => {
    const appUrl = `http://127.0.0.1:${PORT}`;
    console.log("====================================================");
    console.log(`  DUT LIFE SIMULATOR (Bach Khoa Da Nang) dang chay tai: ${appUrl}`);
    console.log("  Giu cua so nay mo trong luc choi (Ctrl+C de tat)");
    console.log("====================================================");
    setTimeout(async () => {
      const rustOk = await isServiceAlive(RUST_PORT);
      const pyOk = await isServiceAlive(PYTHON_PORT);
      const cppOk = fs.existsSync(CPP_BIN);
      console.log(`[Status] Node Gateway :${PORT} = ONLINE${IS_RENDER ? " (RENDER)" : ""}`);
      console.log(`[Status] Rust Core    :${RUST_PORT} = ${rustOk ? "ONLINE" : "FALLBACK (JS)"}`);
      console.log(`[Status] C++17 RNG          = ${cppOk ? "ONLINE" : "FALLBACK (JS)"}`);
      console.log(`[Status] Python AI    :${PYTHON_PORT} = ${pyOk ? "ONLINE" : "OFFLINE"}`);
      if (process.argv.includes("--open") && !IS_RENDER) openBrowser(appUrl);
    }, 1200);
  });
})();
