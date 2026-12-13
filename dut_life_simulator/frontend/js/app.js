(function () {
  const IS_HTTP_ORIGIN = window.location.protocol === "http:" || window.location.protocol === "https:";
  const IS_LOCALHOST = !IS_HTTP_ORIGIN || ["localhost", "127.0.0.1", "0.0.0.0"].includes(window.location.hostname);
  const DEFAULT_API = IS_HTTP_ORIGIN ? window.location.origin : "http://127.0.0.1:3000";
  const CFG_KEY = "dut_frontend_cfg_v1";
  const THEME_KEY = "dut_theme_v3";
  const SESSION_KEY = "dut_active_session_v1";
  const STATE_SNAPSHOT_KEY = "dut_active_state_snapshot_v26";
  const SAVE_SLOTS_KEY = "dut_save_slots_v26";
  const CODEX_KEY = "dut_codex_v21";

  const DUT_SVG_FALLBACK = `
    <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
      <circle cx="60" cy="60" r="56" fill="#0A254D" stroke="#FBBF24" stroke-width="4"/>
      <circle cx="60" cy="60" r="46" fill="none" stroke="#93C5FD" stroke-width="1.5" stroke-dasharray="3 3"/>
      <path d="M60 20 L88 78 L78 78 L60 40 L42 78 L32 78 Z" fill="#FBBF24"/>
      <rect x="44" y="62" width="32" height="6" rx="2" fill="#FFFFFF"/>
      <rect x="34" y="81" width="52" height="5" rx="2" fill="#60A5FA"/>
      <text x="60" y="101" text-anchor="middle" fill="#FFFFFF" font-family="sans-serif" font-size="13" font-weight="800" letter-spacing="2">DUT</text>
    </svg>
  `;

  let cfg = loadConfig();
  let modePreference = "auto"; // "auto" | "offline"
  let backendOnline = false;
  let healthData = { gateway: false, rust_core: false, cpp_rng: false, python_ai: false };
  let majorsList = [];
  let originsList = [];
  let activeCodexTab = "endings";
  let activeCodexStoryFilter = "all";
  let activeLogFilter = "all";
  let logSearchQuery = "";
  let displayedOrigins = [];
  let selectedOriginId = "";
  let selectedMajorCode = "CNTT";
  let selectedGender = "male";

  const FLAG_LABELS = {
    shared_notes_y1: "🤝 Cho mượn đề cương Y1",
    early_intern_offer: "💼 Thực tập sớm",
    pbl_carried_solo: "⚡ Chiến thần gánh PBL",
    techshow_winner: "🏆 Giải BKDN Techshow",
    joined_lab: "🔬 Thành viên Lab Nhà S",
    published_paper: "📄 Bài báo Khoa học",
    got_exam_vault: "📚 Kho đề đàn anh",
    startup_core_member: "🚀 Team Startup ĐN",
    honest_exam: "✨ Thi cử trung thực",
    hackathon_champion: "🦉 Giải Hackathon 24h",
    talent_scholarship: "🏅 Học bổng Tài năng",
    storm_helper: "⛈️ Chống bão Hòa Khánh",
    favorite_tenant: "🏠 Khách trọ cưng",
    ktx_legend: "🎸 Huyền thoại KTX",
    freelance_reputation: "💻 Freelancer uy tín",
    senior_freelancer: "💰 Hợp đồng bảo trì",
    campus_entrepreneur: "📦 Khởi nghiệp cổng B",
    trusted_tutor: "🧑‍🏫 Gia sư tín nhiệm",
    ued_umbrella_met: "☔ Áo mưa cổng UED",
    dut_ued_soulmate: "💖 Tri kỷ DUT x UED",
    survived_ldr: "💌 Vượt ải yêu xa",
    danang_promise: "🔒 Lời hứa Cầu Tình Yêu",
    arc_pbl_master: "⚡ Chiến thần PBL 9.5/10",
    arc_lab_champion: "🔬 Quán quân Đội tuyển DUT",
    hoa_khanh_guardian: "⛈️ Anh hùng Xóm trọ",
    early_engineer_offer: "💼 Pre-Offer Kỹ sư sớm",
    campus_love_legend: "💖 Hoa phượng đỏ Khu F",
    mini_ta_dut: "🧪 Trợ giảng mini Khu C",
    pro_cv_ready: "📄 CV chuẩn doanh nghiệp",
    roommate_study_pact: "📚 Giao kèo không rớt môn",
    m2d_khua_scholar: "🟡 Học bổng bảng tin Khu A",
    m2d_night_lab_secret: "🟣 Đêm Lab Nhà S",
    cntt_architect_master: "💻 Kiến trúc sư CNTT (A+)",
    cntt_icpc_medal: "🏆 Huy chương ICPC Miền Trung",
    cntt_fpt_passed: "🏢 Pass Live Coding FPT",
    cntt_oss_star: "⭐ Repo 1.000 Stars GitHub",
    cntt_git_master: "🔀 Bậc thầy Git Reflog",
    ktmt_silicon_master: "🧩 Chuyên gia SoC / Vi mạch",
    ktmt_vlsi_cert: "🏛️ Chứng nhận VLSI Đà Nẵng",
    ktmt_pcb_freelancer: "🔌 Kỹ sư Layout PCB 2 lớp",
    ktmt_hand_solder_pro: "🛠️ Tay hàn mạch Proteus 8",
    ktmt_diode_lesson: "⚡ Bài học Diode chống ngược",
    dtvt_5g_master: "📡 Chuyên gia 5G & Anten RF",
    dtvt_bts_intern: "🗼 Thực tập Trạm BTS ĐN",
    dtvt_analog_ic_cert: "🔬 Hội thảo Analog IC",
    dtvt_analog_pro: "🎚️ Mạch Khuếch Đại Chuẩn",
    dtvt_scope_fixed: "⚡ Cứu Oscilloscope Khu C",
    tdh_robocon_champion: "🤖 Vô địch Robocon DUT",
    tdh_factory_pro: "🏭 Bảo trì KCN Hòa Khánh",
    tdh_green_grid: "☀️ Lưới Điện Thông Minh",
    tdh_plc_master: "🎛️ Bậc thầy PLC & SCADA",
    tdh_safe_wiring: "🔌 Đấu Tủ Điện Chuẩn Khu H",
    ck_cnc_master: "⚙️ Bậc thầy CNC 5 trục THACO",
    ck_mold_designer: "🔩 Thiết kế Khuôn SolidWorks",
    ck_3d_print_pro: "🖨️ In 3D & Thiết kế Ngược",
    ck_gearbox_perfect: "📐 Bản vẽ Hộp Giảm Tốc A0",
    ck_workshop_craft: "🔨 Tay nghề Xưởng Khu H",
    ck_sbvl_survivor: "📊 Vượt ải Sức Bền Vật Liệu",
    ot_ev_champion: "🏎️ Phá kỷ lục Xe Sinh Thái & EV",
    ot_showroom_pro: "🔧 Cố vấn Xưởng Showroom ĐN",
    ot_ev_specialist: "🔋 Chuyên đề Pin Xe Điện EV",
    ot_ecu_master: "📟 Bắt bệnh ECU / OBD-II",
    ot_engine_pro: "🛠️ Bổ máy Động cơ 4 kỳ",
    xddd_storm_commander: "🏗️ Chỉ huy trưởng Mỹ Khê",
    xddd_bim_freelancer: "📐 Chuyên gia BIM Revit",
    xddd_uav_survey: "🛸 Khảo sát UAV-BIM 3D",
    xddd_bim_ready: "🏢 Mô hình ETABS & BIM",
    xddd_survey_exact: "🧭 Trắc địa chuẩn < 2mm",
    xddd_mechanics_ace: "📏 Bậc thầy Cơ học Kết cấu",
    kthh_process_master: "🧪 Tối ưu Lọc dầu Dung Quất",
    kthh_green_startup: "🍵 Top Khởi nghiệp Thực phẩm Xanh",
    kthh_haccp_cert: "📋 Chứng chỉ HACCP / ISO",
    kthh_hysys_master: "⚗️ Tháp Chưng cất Aspen HYSYS",
    kthh_titration_ace: "🧫 Chuẩn độ Hồng phớt 10đ",
    dut_interdisciplinary_star: "🤝 Cầu nối Liên ngành 8 Khoa"
  };

  const ROLE_PERKS_FALLBACK = {
    roommate: { threshold: 75, title: "Cạ cứng cùng phòng", desc: "Giảm -4 AL mỗi lần Tự học / Nghỉ ngơi" },
    advisor:  { threshold: 75, title: "Bảo chứng GV", desc: "+4% đậu PBL & +3% đậu thi cuối kỳ" },
    teammate: { threshold: 75, title: "Đồng đội ăn ý", desc: "+5% đậu PBL & +4 EXP milestone" },
    senior:   { threshold: 75, title: "Kèo ngon Đàn anh", desc: "+250k mỗi lượt Làm thêm / Gia sư" },
    landlord: { threshold: 75, title: "Khách trọ ruột", desc: "Giảm 400k tiền phòng mỗi khi sang kỳ" }
  };

  const ARCS_META_FALLBACK = {
    arc_pbl_squad: { name: "Đội Đồ Án Tử Thần", icon: "⚡", total: 3 },
    arc_lab_olympiad: { name: "Phòng Lab & Đua Giải", icon: "🔬", total: 3 },
    arc_hoa_khanh_storm: { name: "Bão Lớn Hòa Khánh", icon: "⛈️", total: 3 },
    arc_early_career: { name: "Thực Tập & Tiền Tươi", icon: "💼", total: 3 },
    arc_danang_romance: { name: "Tình Duyên Cụm ĐHĐN", icon: "💖", total: 3 },
    arc_cntt_sprint: { name: "CNTT: Sprint & Production", icon: "💻", total: 3 },
    arc_ktmt_silicon: { name: "KTMT: PCB → Vi Mạch", icon: "🧩", total: 3 },
    arc_dtvt_5g: { name: "ĐT-VT: Anten RF → 5G", icon: "📡", total: 3 },
    arc_tdh_robocon: { name: "TĐH: PLC → Robocon", icon: "🤖", total: 3 },
    arc_ck_precision: { name: "Cơ khí: Xưởng H → CNC", icon: "⚙️", total: 3 },
    arc_ot_eco_ev: { name: "Ô tô: Động cơ → Xe EV", icon: "🏎️", total: 3 },
    arc_xddd_storm_tower: { name: "XDDD: Trắc địa → Chống bão", icon: "🏗️", total: 3 },
    arc_kthh_process: { name: "Hóa/TP: Chuẩn độ → Dung Quất", icon: "🧪", total: 3 }
  };

  const PBL_MODULES_BY_MAJOR = {
    CNTT: { title: "💻 Gỡ Bug Production & Server PBL (CNTT)", modules: ["DOCKER", "SQL-DB", "API-GW", "AUTH", "REDIS", "REACT", "CI/CD", "NGINX", "GIT"] },
    KTMT: { title: "🧩 Gỡ Lỗi Mạch PCB & STM32/FPGA (KTMT)", modules: ["STM32", "LM358", "UART", "PCB-12V", "CLOCK", "VERILOG", "PWM", "DIODE", "SPI"] },
    DTVT: { title: "📡 Hiệu Chỉnh Mạch RF & Tín Hiệu (ĐT-VT)", modules: ["ANTEN", "DSP", "RF-AMP", "SCOPE", "5G-TX", "FILTER", "MODEM", "OPTIC", "PLL"] },
    TDH:  { title: "🤖 Sửa Lỗi Tủ Điện PLC & SCADA (TĐH)", modules: ["PLC-S7", "SCADA", "HMI", "RELAY", "SENSOR", "SERVO", "PID", "INVERT", "MOTOR"] },
    CK:   { title: "⚙️ Hiệu Chỉnh Bản Vẽ & Máy CNC (Cơ khí)", modules: ["CNC-5X", "CAD-A0", "TRỤC", "BÁNH RĂNG", "Ổ BI", "ANSYS", "KHUÔN", "MỐI HÀN", "PHÔI"] },
    OT:   { title: "🏎️ Chẩn Đoán ECU & Động Cơ OBD-II (Ô tô)", modules: ["ECU", "OBD-II", "PISTON", "XUPÁP", "ABS", "CAN-BUS", "PIN-EV", "BUGI", "LY HỢP"] },
    XDDD: { title: "🏗️ Kiểm Định Kết Cấu & BIM Revit (Xây dựng)", modules: ["ETABS", "DẦM", "CỘT", "MÓNG", "BIM-3D", "SÀN", "THÉP", "MÁC-BT", "GIÓ BÃO"] },
    KTHH: { title: "🧪 Kiểm Soát Tháp Chưng Cất & Lab (Hóa/TP)", modules: ["pH-LAB", "NHIỆT", "ÁP SUẤT", "CHƯNG", "XÚC TÁC", "HACCP", "HYSYS", "DUNG MÔI", "MẪU"] }
  };
  let currentState = null;
  let currentPlayerId = null;
  let activeUseBackend = false;
  let busy = false;

  const $ = (id) => document.getElementById(id);

  function loadConfig() {
    try {
      const saved = JSON.parse(localStorage.getItem(CFG_KEY) || "{}");
      let apiUrl = (saved.apiUrl || DEFAULT_API).replace(/\/+$/, "");
      if (!IS_LOCALHOST && /^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/i.test(apiUrl)) {
        apiUrl = DEFAULT_API;
      }
      return {
        apiUrl,
        logoUrl: saved.logoUrl || "",
        showTelemetry: !!saved.showTelemetry
      };
    } catch {
      return { apiUrl: DEFAULT_API, logoUrl: "", showTelemetry: false };
    }
  }

  function applyTelemetryVisibility() {
    const tele = $("telemetry-panel");
    if (tele) tele.classList.toggle("hidden", !cfg.showTelemetry);
  }

  function applyTheme(theme) {
    const isDark = theme !== "light";
    document.body.classList.toggle("dark-theme", isDark);
    localStorage.setItem(THEME_KEY, isDark ? "dark" : "light");
    const btn = $("btn-toggle-theme");
    if (btn) {
      btn.textContent = isDark ? "🌙 Nền tối" : "☀️ Nền sáng";
      btn.classList.toggle("active", isDark);
    }
  }

  function saveConfig(next) {
    cfg = {
      apiUrl: (next.apiUrl || DEFAULT_API).replace(/\/+$/, ""),
      logoUrl: (next.logoUrl || "").trim(),
      showTelemetry: !!next.showTelemetry
    };
    localStorage.setItem(CFG_KEY, JSON.stringify(cfg));
    applyLogos();
    applyTelemetryVisibility();
  }

  function loadCodex() {
    try {
      const c = JSON.parse(localStorage.getItem(CODEX_KEY) || "{}");
      return {
        endings: Array.isArray(c.endings) ? c.endings : [],
        achievements: Array.isArray(c.achievements) ? c.achievements : [],
        storylets: Array.isArray(c.storylets) ? c.storylets : []
      };
    } catch {
      return { endings: [], achievements: [], storylets: [] };
    }
  }

  function saveCodex(c) {
    localStorage.setItem(CODEX_KEY, JSON.stringify(c));
    updateCodexTopBadge();
  }

  function getCatalogData() {
    const sd = (typeof window !== "undefined" && window.DUT_SHARED_DATA) || {};
    return {
      endings: Array.isArray(sd.endings) ? sd.endings : [],
      achievements: Array.isArray(sd.achievements) ? sd.achievements : [],
      storylets: Array.isArray(sd.storylets) ? sd.storylets : [],
      seed_challenges: Array.isArray(sd.seed_challenges) ? sd.seed_challenges : []
    };
  }

  function updateCodexTopBadge() {
    const el = $("codex-top-count");
    if (!el) return;
    const c = loadCodex();
    const cat = getCatalogData();
    const totEnd = cat.endings.length || 25;
    el.textContent = `${c.endings.length}/${totEnd}`;
  }

  function syncCodexFromState(st) {
    if (!st) return;
    const codex = loadCodex();
    const cat = getCatalogData();
    const newlyUnlocked = [];

    const addUnique = (arr, val) => {
      if (val && !arr.includes(val)) { arr.push(val); return true; }
      return false;
    };

    // 1. Track seen storylets
    for (const sid of (st.seen_storylets || [])) {
      addUnique(codex.storylets, sid);
    }
    if (st.pending_event && st.pending_event.storylet_id) {
      addUnique(codex.storylets, st.pending_event.storylet_id);
    }

    // 2. Track ending unlocked
    if (st.ending_data && st.ending_data.id) {
      if (addUnique(codex.endings, st.ending_data.id)) {
        newlyUnlocked.push(`🏁 Kết cục mới: ${st.ending_data.title}`);
      }
    }

    // 3. Evaluate all 20 achievements
    const achById = Object.fromEntries(cat.achievements.map((a) => [a.id, a]));
    const unlockAch = (aid) => {
      if (addUnique(codex.achievements, aid)) {
        const info = achById[aid];
        newlyUnlocked.push(`🏅 Thành tựu: ${info ? info.title : aid}`);
      }
    };

    const arcs = st.arc_progress || {};
    const soulmates = Object.values(st.npcs || {}).filter((n) => Number((n && n.bond) || 0) >= 75).length;

    if (st.status === "GRADUATED") {
      unlockAch("ach_first_grad");
      if (Number(st.gpa || 0) >= 3.6 && Number(st.extra_semesters || 0) === 0) unlockAch("ach_valedictorian");
      if (Number(st.extra_semesters || 0) === 0) unlockAch("ach_zero_debt_grad");
    }
    if (st.status === "FARM_RETREAT" || (st.ending_data && st.ending_data.id === "farm_retreat_secret")) unlockAch("ach_farm_secret");
    if (st.english_passed) unlockAch("ach_vstep_clear");
    if (Number(st.money || 0) >= 15000000) unlockAch("ach_rich_student");
    if (st.ued_special_active) unlockAch("ach_dut_ued");
    if (soulmates >= 1) unlockAch("ach_soulmate_1");
    if (soulmates >= 3) unlockAch("ach_soulmate_3");
    if (arcs.arc_pbl_squad && arcs.arc_pbl_squad.completed) unlockAch("ach_arc_pbl");
    if (arcs.arc_lab_olympiad && arcs.arc_lab_olympiad.completed) unlockAch("ach_arc_lab");
    if (arcs.arc_hoa_khanh_storm && arcs.arc_hoa_khanh_storm.completed) unlockAch("ach_arc_storm");
    if (arcs.arc_early_career && arcs.arc_early_career.completed) unlockAch("ach_arc_career");
    if (arcs.arc_danang_romance && arcs.arc_danang_romance.completed) unlockAch("ach_arc_romance");
    if (Number(st.butterflies_triggered || 0) >= 1) unlockAch("ach_butterfly");
    if (st.minigame_credit_won) unlockAch("ach_mg_credit");
    if (st.minigame_pbl_won) unlockAch("ach_mg_pbl");
    if (Number(st.map_hotspots_total || 0) >= 3) unlockAch("ach_map_explorer");
    if (st.night_hotspot_claimed) unlockAch("ach_night_owl");
    if (codex.storylets.length >= 20) unlockAch("ach_codex_20");
    if ((arcs.arc_cntt_sprint && arcs.arc_cntt_sprint.completed) || (st.ending_data && st.ending_data.id === "cntt_software_architect")) unlockAch("ach_cntt_arc");
    if ((arcs.arc_ktmt_silicon && arcs.arc_ktmt_silicon.completed) || (st.ending_data && st.ending_data.id === "ktmt_silicon_engineer")) unlockAch("ach_ktmt_arc");
    if ((arcs.arc_dtvt_5g && arcs.arc_dtvt_5g.completed) || (st.ending_data && st.ending_data.id === "dtvt_5g_specialist")) unlockAch("ach_dtvt_arc");
    if ((arcs.arc_tdh_robocon && arcs.arc_tdh_robocon.completed) || (st.ending_data && st.ending_data.id === "tdh_robocon_leader")) unlockAch("ach_tdh_arc");
    if ((arcs.arc_ck_precision && arcs.arc_ck_precision.completed) || (st.ending_data && st.ending_data.id === "ck_master_machinist")) unlockAch("ach_ck_arc");
    if ((arcs.arc_ot_eco_ev && arcs.arc_ot_eco_ev.completed) || (st.ending_data && st.ending_data.id === "ot_ev_chief_engineer")) unlockAch("ach_ot_arc");
    if ((arcs.arc_xddd_storm_tower && arcs.arc_xddd_storm_tower.completed) || (st.ending_data && st.ending_data.id === "xddd_storm_commander")) unlockAch("ach_xddd_arc");
    if ((arcs.arc_kthh_process && arcs.arc_kthh_process.completed) || (st.ending_data && st.ending_data.id === "kthh_green_process_engineer")) unlockAch("ach_kthh_arc");
    if ((st.story_flags || []).includes("dut_interdisciplinary_star")) unlockAch("ach_interdisciplinary");

    saveCodex(codex);
    if (newlyUnlocked.length) {
      showToast(newlyUnlocked[0] + (newlyUnlocked.length > 1 ? ` (+${newlyUnlocked.length - 1} mục mới)` : ""));
    }
  }

  function applyLogos() {
    document.querySelectorAll(".logo-svg-fallback").forEach((el) => {
      el.innerHTML = DUT_SVG_FALLBACK;
      el.style.display = "none";
    });

    document.querySelectorAll("img[data-local-logo]").forEach((img) => {
      const fallbackDiv = img.nextElementSibling;
      const localSrc = img.dataset.localLogo || "assets/logo_dut.png?v=2";
      const candidates = [
        ...(cfg.logoUrl ? [cfg.logoUrl] : []),
        localSrc
      ].filter((v, i, a) => v && a.indexOf(v) === i);

      let idx = 0;
      img.style.display = "";
      if (fallbackDiv && fallbackDiv.classList.contains("logo-svg-fallback")) {
        fallbackDiv.style.display = "none";
      }

      img.onerror = function () {
        idx += 1;
        if (idx < candidates.length) {
          img.src = candidates[idx];
        } else {
          img.onerror = null;
          img.style.display = "none";
          if (fallbackDiv && fallbackDiv.classList.contains("logo-svg-fallback")) {
            fallbackDiv.style.display = "block";
          }
        }
      };
      img.src = candidates[0];
    });
  }

  function showToast(msg) {
    const t = $("toast");
    t.textContent = msg;
    t.classList.remove("hidden");
    clearTimeout(t._timer);
    t._timer = setTimeout(() => t.classList.add("hidden"), 3200);
  }

  async function rawApiFetch(path, options = {}) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), IS_LOCALHOST ? 6000 : 18000);
    try {
      const res = await fetch(`${cfg.apiUrl}${path}`, {
        ...options,
        signal: ctrl.signal,
        headers: { "Content-Type": "application/json", ...(options.headers || {}) }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
      return data;
    } finally {
      clearTimeout(timer);
    }
  }

  async function apiFetch(path, options = {}) {
    try {
      return await rawApiFetch(path, options);
    } catch (err) {
      const isNotFound = String(err.message || "").includes("Player not found");
      const canAutoRestore = isNotFound && path.startsWith("/api/game/") && path !== "/api/game/restore" && path !== "/api/game/new" && !options._retried;
      if (canAutoRestore) {
        const snap = currentState || loadLocalStateSnapshot();
        if (snap && snap.id && snap.major) {
          try {
            await rawApiFetch("/api/game/restore", {
              method: "POST",
              body: JSON.stringify({ state: snap })
            });
            return await rawApiFetch(path, { ...options, _retried: true });
          } catch {}
        }
      }
      throw err;
    }
  }

  async function checkHealth() {
    try {
      const h = await apiFetch("/api/health", { method: "GET" });
      healthData = h;
      backendOnline = !!(h.gateway && h.python_ai);
    } catch {
      healthData = { gateway: false, rust_core: false, cpp_rng: false, python_ai: false };
      backendOnline = false;
    }
    renderHealthIndicators();
    return backendOnline;
  }

  function renderHealthIndicators() {
    const dot = $("conn-dot");
    const txt = $("conn-text");

    const all4 = !!(healthData.gateway && healthData.rust_core && healthData.cpp_rng && healthData.python_ai);
    if (modePreference === "offline") {
      dot.className = "dot dot-warn";
      txt.textContent = "Offline Mode (Tự mô phỏng)";
    } else if (all4) {
      dot.className = "dot dot-ok";
      txt.textContent = (healthData.render || !IS_LOCALHOST) ? "Render 4-Service Online" : "Backend 4 Service Online";
    } else if (backendOnline) {
      dot.className = "dot dot-ok";
      txt.textContent = healthData.render || !IS_LOCALHOST ? "Render Cloud Online (Node + Python + C++)" : "Backend Online (Chế độ Hybrid)";
    } else if (healthData.gateway) {
      dot.className = "dot dot-warn";
      txt.textContent = "Server đang khởi động Python AI...";
    } else {
      dot.className = "dot dot-err";
      txt.textContent = IS_LOCALHOST ? "Chưa bật START_GAME.bat (Offline)" : "Đang dùng Offline Mode (Server ngủ đông)";
    }

    document.querySelectorAll("#setup-services .svc-tag").forEach((el) => {
      const key = el.dataset.svc;
      el.classList.remove("ok", "down");
      el.classList.add(healthData[key] ? "ok" : "down");
    });

    const setTele = (id, ok) => {
      const el = $(id);
      if (!el) return;
      el.textContent = ok ? "ONLINE" : "OFFLINE";
      el.className = `mono ${ok ? "tele-ok" : "tele-off"}`;
    };
    setTele("t-gateway", healthData.gateway);
    setTele("t-rust", healthData.rust_core);
    setTele("t-cpp", healthData.cpp_rng);
    setTele("t-python", healthData.python_ai);
  }

  function shouldUseBackend() {
    return modePreference !== "offline" && backendOnline;
  }

  async function loadMajors() {
    if (shouldUseBackend()) {
      try {
        const data = await apiFetch("/api/majors");
        majorsList = data.majors || [];
        originsList = data.origins || [];
      } catch {
        const off = window.DUTOfflineEngine.getMajors();
        majorsList = off.majors;
        originsList = off.origins || [];
      }
    } else {
      const off = window.DUTOfflineEngine.getMajors();
      majorsList = off.majors;
      originsList = off.origins || [];
    }
    if (!originsList.length && window.DUT_SHARED_DATA && Array.isArray(window.DUT_SHARED_DATA.origins)) {
      originsList = window.DUT_SHARED_DATA.origins;
    }
    if (!displayedOrigins.length) displayedOrigins = [...originsList];
    if (!selectedOriginId && displayedOrigins.length) selectedOriginId = displayedOrigins[0].id;
    renderOriginCards();
    renderMajorCards();
  }

  function renderOriginCards() {
    const grid = $("origin-grid");
    if (!grid) return;
    grid.innerHTML = "";
    displayedOrigins.forEach((o) => {
      const card = document.createElement("div");
      card.className = `origin-card${o.id === selectedOriginId ? " selected" : ""}`;
      card.innerHTML = `
        <div class="origin-top">
          <span class="origin-icon">${o.icon || "🎓"}</span>
          <div class="origin-title">${o.name}</div>
        </div>
        <div class="origin-desc">${o.desc || ""}</div>
        <div class="origin-buff">✦ ${o.buff || ""}</div>
        <div class="origin-debuff">⚠ ${o.debuff || ""}</div>
      `;
      card.addEventListener("click", () => {
        selectedOriginId = o.id;
        renderOriginCards();
        renderMajorCards();
      });
      grid.appendChild(card);
    });
  }

  function rollThreeOrigins() {
    if (!originsList.length) return;
    const shuffled = [...originsList].sort(() => Math.random() - 0.5);
    displayedOrigins = shuffled.slice(0, Math.min(3, shuffled.length));
    selectedOriginId = displayedOrigins[0].id;
    renderOriginCards();
    renderMajorCards();
    showToast("🎲 Đã quay ngẫu nhiên 3 xuất thân — hãy chọn 1 xuất thân để nhập học!");
  }

  function renderMajorCards() {
    const grid = $("major-grid");
    grid.innerHTML = "";
    majorsList.forEach((m) => {
      const card = document.createElement("div");
      card.className = `major-card${m.code === selectedMajorCode ? " selected" : ""}`;
      card.innerHTML = `
        <div class="major-code">${m.code}</div>
        <div class="major-name">${m.name}</div>
        <div class="major-meta">
          <div>Thời gian: <strong>${m.max_semesters} kỳ</strong></div>
          <div>Tín chỉ: <strong>${m.required_credits} TC</strong></div>
          <div>Học phí: <strong>${(m.tuition / 1e6).toFixed(1)}M/kỳ</strong></div>
          <div>Học lực đầu: <strong>${m.start_bonus.smarts}</strong></div>
        </div>
        <div class="major-tags">
          ${m.subjects.slice(0, 3).map((s) => `<span class="major-tag">${s}</span>`).join("")}
        </div>
      `;
      card.addEventListener("click", () => {
        selectedMajorCode = m.code;
        renderMajorCards();
      });
      grid.appendChild(card);
    });

    const sel = majorsList.find((m) => m.code === selectedMajorCode) || majorsList[0];
    if (sel) {
      const orig = originsList.find((o) => o.id === selectedOriginId);
      const origTxt = orig ? ` • Xuất thân: <strong>${orig.icon} ${orig.short || orig.name}</strong>` : "";
      $("selected-major-summary").innerHTML = `Ngành: <strong>${sel.name}</strong> (${sel.max_semesters} kỳ • ${sel.required_credits} TC)${origTxt}`;
    }
  }

  function checkSavedSession() {
    const box = $("resume-box");
    try {
      const s = JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
      if (s && s.player_id) {
        box.classList.remove("hidden");
        $("resume-desc").textContent = `${s.name} • Ngành ${s.major_name} • Kỳ ${s.semester} (${s.backend ? "Backend API" : "Offline"})`;
        return;
      }
    } catch {}
    box.classList.add("hidden");
  }

  function loadLocalStateSnapshot() {
    try {
      const raw = JSON.parse(localStorage.getItem(STATE_SNAPSHOT_KEY) || "null");
      return (raw && typeof raw === "object" && raw.major) ? raw : null;
    } catch {
      return null;
    }
  }

  function persistSession(state, useBackend) {
    if (!state) return;
    localStorage.setItem(SESSION_KEY, JSON.stringify({
      player_id: state.id,
      name: state.name,
      major_name: state.major_name,
      semester: state.semester,
      backend: useBackend
    }));
    try {
      localStorage.setItem(STATE_SNAPSHOT_KEY, JSON.stringify(state));
    } catch {}
  }

  // ==================== v26.5 SAVE SLOTS & RENDER-FREE BACKUP MANAGER ====================
  function loadSaveSlots() {
    try {
      const arr = JSON.parse(localStorage.getItem(SAVE_SLOTS_KEY) || "[]");
      return [0, 1, 2].map((i) => (arr[i] && arr[i].state ? arr[i] : null));
    } catch {
      return [null, null, null];
    }
  }

  function writeSaveSlots(slots) {
    localStorage.setItem(SAVE_SLOTS_KEY, JSON.stringify(slots));
  }

  function mergeCodexData(incoming) {
    if (!incoming || typeof incoming !== "object") return loadCodex();
    const cur = loadCodex();
    const union = (a, b) => [...new Set([...(Array.isArray(a) ? a : []), ...(Array.isArray(b) ? b : [])])];
    const merged = {
      endings: union(cur.endings, incoming.endings),
      achievements: union(cur.achievements, incoming.achievements),
      storylets: union(cur.storylets, incoming.storylets)
    };
    saveCodex(merged);
    return merged;
  }

  function utf8ToBase64(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = "";
    bytes.forEach((b) => { bin += String.fromCharCode(b); });
    return btoa(bin);
  }

  function base64ToUtf8(b64) {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  function buildBackupPayload(compactOnly = false) {
    const activeSnap = currentState || loadLocalStateSnapshot();
    const payload = {
      app: "DUT_LIFE_SIMULATOR",
      version: "26.5",
      exported_at: new Date().toISOString(),
      codex: loadCodex(),
      active_state: activeSnap || null
    };
    if (!compactOnly) {
      payload.slots = loadSaveSlots();
    }
    return payload;
  }

  async function restoreStateIntoActiveGame(rawState, sourceLabel = "Save") {
    if (!rawState || typeof rawState !== "object" || !rawState.major) {
      throw new Error("Dữ liệu hồ sơ không hợp lệ!");
    }
    await checkHealth();
    activeUseBackend = shouldUseBackend();
    let data;
    if (activeUseBackend) {
      data = await rawApiFetch("/api/game/restore", {
        method: "POST",
        body: JSON.stringify({ state: rawState })
      });
    } else {
      data = window.DUTOfflineEngine.restoreState(rawState);
    }
    currentPlayerId = data.player_id || data.state.id;
    currentState = data.state;
    persistSession(currentState, activeUseBackend);
    enterGameScreen();
    renderAll(null, null);
    showToast(`✅ Đã khôi phục hồ sơ từ ${sourceLabel}${activeUseBackend ? " (đồng bộ lên Server)" : " (Offline)"}!`);
  }

  function renderSaveManagerModal() {
    const codex = loadCodex();
    const cat = getCatalogData();
    const sumEl = $("save-codex-summary");
    if (sumEl) {
      sumEl.textContent = `🏆 Codex hiện tại: ${codex.endings.length}/${cat.endings.length || 25} Kết cục • ${codex.achievements.length}/${cat.achievements.length || 29} Thành tựu • ${codex.storylets.length}/${cat.storylets.length || 148} Cốt truyện`;
    }
    const hintEl = $("save-active-hint");
    if (hintEl) {
      hintEl.textContent = currentState
        ? `Đang chơi: ${currentState.name} (${currentState.major} • K${currentState.semester})`
        : "Đang ở màn hình nhập học (có thể Tải ô lưu hoặc Nhập Backup)";
    }

    const listEl = $("save-slots-list");
    if (!listEl) return;
    const slots = loadSaveSlots();
    listEl.innerHTML = "";
    slots.forEach((slot, idx) => {
      const card = document.createElement("div");
      card.className = `save-slot-card${slot ? " filled" : ""}`;
      if (slot && slot.state) {
        const st = slot.state;
        const when = slot.saved_at ? new Date(slot.saved_at).toLocaleString("vi-VN") : "";
        card.innerHTML = `
          <div class="save-slot-info">
            <div class="save-slot-title">Ô #${idx + 1}: ${st.name} • ${st.major} (Kỳ ${st.semester})</div>
            <div class="save-slot-meta mono">GPA ${Number(st.gpa || 0).toFixed(2)} • ${Math.round(st.credits || 0)}/150 TC • ${formatVND(st.money || 0)}${when ? ` • ${when}` : ""}</div>
          </div>
          <div class="save-slot-actions">
            ${currentState ? `<button type="button" class="btn btn-ghost btn-sm" data-sact="save">💾 Ghi đè</button>` : ""}
            <button type="button" class="btn btn-primary btn-sm" data-sact="load">▶ Tải</button>
            <button type="button" class="btn btn-ghost btn-sm" data-sact="del">🗑️</button>
          </div>
        `;
      } else {
        card.innerHTML = `
          <div class="save-slot-info">
            <div class="save-slot-title">Ô #${idx + 1}: Trống</div>
            <div class="save-slot-meta">Bấm Lưu để lưu giữ trạng thái hiện tại trên trình duyệt.</div>
          </div>
          <div class="save-slot-actions">
            <button type="button" class="btn btn-primary btn-sm" data-sact="save" ${currentState ? "" : "disabled"}>💾 Lưu vào ô này</button>
          </div>
        `;
      }
      card.querySelectorAll("button[data-sact]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const act = btn.dataset.sact;
          const curSlots = loadSaveSlots();
          if (act === "save") {
            if (!currentState) return;
            curSlots[idx] = { saved_at: new Date().toISOString(), state: JSON.parse(JSON.stringify(currentState)) };
            writeSaveSlots(curSlots);
            renderSaveManagerModal();
            showToast(`💾 Đã lưu hồ sơ ${currentState.name} vào Ô #${idx + 1}!`);
          } else if (act === "load") {
            if (!curSlots[idx] || !curSlots[idx].state) return;
            try {
              $("modal-save-mgr").classList.add("hidden");
              await restoreStateIntoActiveGame(curSlots[idx].state, `Ô lưu #${idx + 1}`);
            } catch (err) {
              showToast("Lỗi tải ô lưu: " + err.message);
            }
          } else if (act === "del") {
            curSlots[idx] = null;
            writeSaveSlots(curSlots);
            renderSaveManagerModal();
            showToast(`🗑️ Đã xóa Ô lưu #${idx + 1}.`);
          }
        });
      });
      listEl.appendChild(card);
    });
  }

  function openSaveManagerModal() {
    renderSaveManagerModal();
    if ($("input-save-code")) $("input-save-code").value = "";
    $("modal-save-mgr").classList.remove("hidden");
  }

  function exportBackupJsonFile() {
    const payload = buildBackupPayload(false);
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const d = new Date();
    const stamp = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
    const a = document.createElement("a");
    a.href = url;
    a.download = `DUT_Save_Codex_Backup_${stamp}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast("⬇️ Đã tải xuống file Backup (Hồ sơ + 3 Ô lưu + Toàn bộ Codex)!");
  }

  async function applyImportedBackup(parsed, label = "Backup") {
    if (!parsed || typeof parsed !== "object") throw new Error("Dữ liệu Backup không hợp lệ!");
    let codexMerged = false;
    if (parsed.codex) {
      mergeCodexData(parsed.codex);
      codexMerged = true;
    }
    if (Array.isArray(parsed.slots)) {
      const curSlots = loadSaveSlots();
      [0, 1, 2].forEach((i) => {
        if (parsed.slots[i] && parsed.slots[i].state) curSlots[i] = parsed.slots[i];
      });
      writeSaveSlots(curSlots);
    }
    const targetState = parsed.active_state || (parsed.major && parsed.id ? parsed : null);
    if (targetState && targetState.major) {
      $("modal-save-mgr").classList.add("hidden");
      await restoreStateIntoActiveGame(targetState, `${label} + Codex`);
    } else if (codexMerged) {
      renderSaveManagerModal();
      showToast(`✅ Đã khôi phục & gộp tiến trình Codex thành công từ ${label}!`);
    } else {
      throw new Error("Không tìm thấy dữ liệu hồ sơ hoặc Codex trong file/mã này!");
    }
  }

  function copyBackupCode() {
    try {
      const payload = buildBackupPayload(true);
      const code = "DUTSAVE1:" + utf8ToBase64(JSON.stringify(payload));
      if ($("input-save-code")) {
        $("input-save-code").value = code;
        $("input-save-code").select();
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code).catch(() => {});
      }
      showToast("📋 Đã sao chép Mã Backup (gồm Hồ sơ + Codex)! Hãy dán lưu vào Zalo/Notes.");
    } catch (err) {
      showToast("Lỗi tạo Mã Backup: " + err.message);
    }
  }

  async function restoreFromBackupCode() {
    const raw = ($("input-save-code") ? $("input-save-code").value : "").trim();
    if (!raw) {
      showToast("Hãy dán Mã Backup (DUTSAVE1:...) vào ô trước!");
      return;
    }
    try {
      let jsonStr = raw;
      if (raw.startsWith("DUTSAVE1:")) {
        jsonStr = base64ToUtf8(raw.slice("DUTSAVE1:".length).trim());
      }
      const parsed = JSON.parse(jsonStr);
      await applyImportedBackup(parsed, "Mã Backup");
    } catch (err) {
      showToast("Mã Backup không hợp lệ hoặc bị cắt thiếu ký tự: " + err.message);
    }
  }

  async function startNewGame() {
    if (busy) return;
    busy = true;
    const btn = $("btn-start-game");
    btn.disabled = true;
    btn.textContent = "Đang khởi tạo hồ sơ...";

    const name = $("input-name").value.trim() || "Sinh viên DUT";
    const worldSeedRaw = $("input-world-seed") ? $("input-world-seed").value.trim() : "";
    activeUseBackend = shouldUseBackend();

    try {
      let data;
      const payload = {
        name,
        major: selectedMajorCode,
        gender: selectedGender,
        origin_id: selectedOriginId || undefined,
        world_seed: worldSeedRaw || undefined
      };
      if (activeUseBackend) {
        data = await apiFetch("/api/game/new", {
          method: "POST",
          body: JSON.stringify(payload)
        });
      } else {
        data = window.DUTOfflineEngine.newGame(payload);
      }
      currentPlayerId = data.player_id;
      currentState = data.state;
      persistSession(currentState, activeUseBackend);
      enterGameScreen();
      renderAll(null, null);
      showToast(activeUseBackend ? (IS_LOCALHOST ? "Đã kết nối Backend (Node + Python + C++ + Rust)" : "Đã kết nối Render Cloud Server!") : "Đang chạy Offline Mode (Lưu trực tiếp trên trình duyệt)");
    } catch (err) {
      showToast("Lỗi tạo game: " + err.message);
    } finally {
      busy = false;
      btn.disabled = false;
      btn.textContent = "Nhập học DUT ngay →";
    }
  }

  async function resumeSavedGame() {
    try {
      const s = JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
      const snap = loadLocalStateSnapshot();
      if ((!s || !s.player_id) && !snap) return;
      const pid = (s && s.player_id) || (snap && snap.id);
      activeUseBackend = s ? !!s.backend : shouldUseBackend();
      let data;
      let restoredFromSnap = false;
      if (activeUseBackend) {
        await checkHealth();
        if (backendOnline) {
          try {
            data = await rawApiFetch(`/api/game/${pid}`);
          } catch (fetchErr) {
            if (String(fetchErr.message || "").includes("Player not found") && snap) {
              data = await rawApiFetch("/api/game/restore", {
                method: "POST",
                body: JSON.stringify({ state: snap })
              });
              restoredFromSnap = true;
            } else {
              throw fetchErr;
            }
          }
        } else if (snap) {
          activeUseBackend = false;
          data = window.DUTOfflineEngine.restoreState(snap);
          restoredFromSnap = true;
        } else {
          throw new Error(IS_LOCALHOST
            ? "Backend chưa chạy để tải hồ sơ cũ. Hãy bật START_GAME.bat rồi thử lại."
            : "Server Render đang ngủ đông hoặc đang khởi động — hãy thử lại sau vài giây!");
        }
      } else {
        try {
          data = window.DUTOfflineEngine.getState(pid);
        } catch (offErr) {
          if (snap) {
            data = window.DUTOfflineEngine.restoreState(snap);
            restoredFromSnap = true;
          } else {
            throw offErr;
          }
        }
      }
      currentPlayerId = data.state.id || pid;
      currentState = data.state;
      enterGameScreen();
      renderAll(null, null);
      showToast(restoredFromSnap
        ? (activeUseBackend ? "☁️ Đã tự động đồng bộ lại hồ sơ từ trình duyệt lên Render!" : "💾 Đã khôi phục hồ sơ từ bản sao lưu trên trình duyệt!")
        : "Đã khôi phục hồ sơ sinh viên!");
    } catch (err) {
      if (String(err.message || "").includes("Player not found")) {
        localStorage.removeItem(SESSION_KEY);
        checkSavedSession();
        showToast("Hồ sơ cũ trên server đã hết hạn sau khi Render khởi động lại. Hãy mở 💾 Save để tải bản sao lưu hoặc tạo hồ sơ mới!");
      } else {
        showToast(err.message);
      }
    }
  }

  function switchMobileTab(tabName) {
    const sg = $("screen-game");
    if (!sg) return;
    const next = tabName || "event";
    sg.dataset.mobileTab = next;
    document.querySelectorAll("#mobile-bottom-nav .mob-nav-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.mtab === next);
    });
    if (next === "log") {
      switchLeftTab("log");
    } else if (next === "profile") {
      const curActive = document.querySelector("#left-tabs .left-tab.active");
      if (!curActive || curActive.dataset.ltab === "log") switchLeftTab("stats");
    }
  }

  function switchLeftTab(ltab) {
    document.querySelectorAll("#left-tabs .left-tab").forEach((b) => {
      b.classList.toggle("active", b.dataset.ltab === ltab);
    });
    document.querySelectorAll(".left-pane").forEach((p) => p.classList.add("hidden"));
    const pane = $(`ltab-${ltab}`);
    if (pane) pane.classList.remove("hidden");
  }

  function classifyLogEntry(line) {
    const raw = String(line || "").trim();
    let kind = "info";
    let icon = "📌";
    if (raw.includes("Cảnh báo") || raw.includes("Rớt") || raw.includes("Tạch") || raw.includes("buộc thôi học") || raw.includes("ĐUỔI HỌC") || raw.includes("Đau bụng") || raw.includes("Cháy túi")) {
      kind = "warn"; icon = "⚠️";
    } else if (raw.includes("Tốt nghiệp") || raw.includes("Vượt ải") || raw.includes("Thông bài mượt") || raw.includes("Đạt chuẩn") || raw.includes("Trả nợ thành công") || raw.includes("Tri kỷ") || raw.includes("THẮNG") || raw.includes("thưởng")) {
      kind = "good"; icon = "⭐";
    } else if (raw.startsWith("[Hành động]") || raw.startsWith("[Mini-game]")) {
      kind = "act"; icon = "⚡";
    } else if (raw.includes("Học phí")) {
      kind = "warn"; icon = "💸";
    } else if (raw.includes("Tổng kết kỳ")) {
      kind = "good"; icon = "🎓";
    } else if (raw.includes("Xuất thân") || raw.includes("Nhập học")) {
      kind = "good"; icon = "🏫";
    }
    let tag = "";
    let body = raw;
    const m = raw.match(/^\[([^\]]+)\]\s*(.*)$/);
    if (m) {
      tag = m[1];
      body = m[2] || raw;
    }
    return { kind, icon, tag, body, raw };
  }

  function buildLogEntryEl(line, isNewest) {
    const info = classifyLogEntry(line);
    const item = document.createElement("div");
    item.className = `log-entry log-card-v26${info.kind !== "info" ? ` ${info.kind}` : ""}${isNewest ? " log-newest" : ""}`;
    const head = document.createElement("div");
    head.className = "log-card-head";
    const leftSpan = document.createElement("span");
    leftSpan.className = "log-card-tag";
    leftSpan.textContent = `${info.icon} ${info.tag || "Diễn biến DUT"}`;
    head.appendChild(leftSpan);
    if (isNewest) {
      const nb = document.createElement("span");
      nb.className = "log-new-badge";
      nb.textContent = "MỚI";
      head.appendChild(nb);
    }
    const bodyEl = document.createElement("div");
    bodyEl.className = "log-card-body";
    bodyEl.textContent = info.body;
    item.appendChild(head);
    item.appendChild(bodyEl);
    return item;
  }

  function renderLifeLog(st) {
    if (!st) return;
    const logArr = Array.isArray(st.log) ? st.log : [];
    if ($("log-count")) $("log-count").textContent = `(${logArr.length})`;
    if ($("ltab-log-badge")) $("ltab-log-badge").textContent = String(logArr.length);

    const logEl = $("life-log");
    const mileEl = $("log-milestones-view");
    const searchEl = $("log-search-input");
    const showMilestones = activeLogFilter === "milestones";

    if (logEl) logEl.classList.toggle("hidden", showMilestones);
    if (mileEl) mileEl.classList.toggle("hidden", !showMilestones);
    if (searchEl) searchEl.classList.toggle("hidden", showMilestones);

    document.querySelectorAll("#log-filters .log-fpill").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.lfilter === activeLogFilter);
    });

    if (showMilestones || !logEl) return;

    const q = (logSearchQuery || "").trim().toLowerCase();
    const reversed = [...logArr].reverse();
    const filtered = reversed.filter((line) => {
      const info = classifyLogEntry(line);
      if (activeLogFilter !== "all" && info.kind !== activeLogFilter) return false;
      if (q && !line.toLowerCase().includes(q)) return false;
      return true;
    });

    logEl.innerHTML = "";
    if (!filtered.length) {
      logEl.innerHTML = `<div class="log-empty-state">Chưa có dòng nhật ký nào khớp bộ lọc hiện tại.</div>`;
      return;
    }
    filtered.forEach((line, idx) => {
      const isNewest = idx === 0 && activeLogFilter === "all" && !q;
      logEl.appendChild(buildLogEntryEl(line, isNewest));
    });
  }

  function openFullLogModal() {
    if (!currentState) return;
    const box = $("full-log-content");
    if (!box) return;
    const sub = $("full-log-sub");
    const logs = currentState.log || [];
    if (sub) sub.textContent = `${currentState.name} • Tổng cộng ${logs.length} dòng nhật ký (mới nhất ở trên)`;
    box.innerHTML = "";
    [...logs].reverse().forEach((line, idx) => {
      box.appendChild(buildLogEntryEl(line, idx === 0));
    });
    $("modal-full-log").classList.remove("hidden");
  }

  function enterGameScreen() {
    document.body.classList.add("in-game");
    $("screen-setup").classList.add("hidden");
    $("screen-game").classList.remove("hidden");
    $("btn-home").classList.remove("hidden");
    if ($("btn-open-timeline")) $("btn-open-timeline").classList.remove("hidden");
    $("feedback-banner").classList.add("hidden");
    $("tele-roll").textContent = "Đang chờ lượt tung xác suất từ C++ RNG...";
    $("tele-delta").textContent = "{}";
    switchMobileTab("event");
    activeLogFilter = "all";
    logSearchQuery = "";
    if ($("log-search-input")) $("log-search-input").value = "";
    switchLeftTab("stats");
    window.scrollTo(0, 0);
  }

  function backToSetup() {
    document.body.classList.remove("in-game");
    $("screen-game").classList.add("hidden");
    $("screen-setup").classList.remove("hidden");
    $("btn-home").classList.add("hidden");
    if ($("btn-open-timeline")) $("btn-open-timeline").classList.add("hidden");
    $("modal-ending").classList.add("hidden");
    checkSavedSession();
    checkHealth();
  }

  function formatVND(n) {
    return `${Math.round(n).toLocaleString("vi-VN")}đ`;
  }

  function formatRangeHint(choice) {
    const map = [
      ["d_health", "SK"],
      ["d_happiness", "TT"],
      ["d_smarts", "HL"],
      ["d_stress", "AL"],
      ["d_money", "Tiền"],
      ["d_gpa", "GPA"],
      ["d_friends", "Bạn bè"],
      ["d_teachers", "Thầy cô"],
      ["d_romance", "Bồ bịch"],
      ["d_exp", "EXP"],
      ["d_parents", "Ba mẹ"],
      ["d_credits", "Tín chỉ"]
    ];
    const parts = [];
    map.forEach(([k, label]) => {
      const v = choice[k];
      if (!v) return;
      const [lo, hi] = Array.isArray(v) ? v : [v, v];
      if (lo === 0 && hi === 0) return;
      if (k === "d_money") {
        const fmt = (x) => (x > 0 ? "+" : "") + (Math.abs(x) >= 1000000 ? (x / 1e6).toFixed(1) + "M" : Math.round(x / 1000) + "k");
        parts.push(`${label} ${lo === hi ? fmt(lo) : `${fmt(lo)}..${fmt(hi)}`}`);
      } else {
        const s = (x) => (x > 0 ? `+${x}` : `${x}`);
        parts.push(`${label} ${lo === hi ? s(lo) : `${s(lo)}..${s(hi)}`}`);
      }
    });
    if (choice.d_failed > 0) parts.push("⚠ Nợ môn +1");
    if (choice.set_partner_school) parts.push(`💘 Quen: ${choice.set_partner_school}`);
    if (Array.isArray(choice.schedule_delayed) && choice.schedule_delayed.length > 0) parts.push("🦋 Gieo hệ quả về sau");
    if (choice.npc_bond && Object.keys(choice.npc_bond).length > 0) parts.push("👥 Tác động quan hệ NPC");
    return parts.length ? `Biên độ ngẫu nhiên: ${parts.join(" • ")}` : "Không biến động chỉ số";
  }

  function renderDeltaFeedback(message, rolled) {
    const banner = $("feedback-banner");
    const txt = $("fb-text");
    const wrap = $("fb-deltas");
    if (!message) {
      banner.classList.add("hidden");
      return;
    }
    banner.classList.remove("hidden");
    txt.textContent = message;
    wrap.innerHTML = "";

    const pops = { health: "", happiness: "", smarts: "", stress: "", friends: "", teachers: "", romance: "", parents: "", credits: "" };

    if (rolled) {
      $("tele-delta").textContent = JSON.stringify(rolled, null, 2);
      const specs = [
        ["d_health", "Sức khỏe", false, "health"],
        ["d_happiness", "Tinh thần", false, "happiness"],
        ["d_smarts", "Học lực", false, "smarts"],
        ["d_stress", "Áp lực", true, "stress"],
        ["d_money", "Tiền", false, null],
        ["d_gpa", "GPA", false, null],
        ["d_friends", "Bạn bè", false, "friends"],
        ["d_teachers", "Thầy cô", false, "teachers"],
        ["d_romance", "Bồ bịch", false, "romance"],
        ["d_exp", "EXP", false, null],
        ["d_parents", "Ba mẹ", false, "parents"],
        ["d_credits", "Tín chỉ", false, "credits"]
      ];
      specs.forEach(([key, label, inverted, popKey]) => {
        const val = rolled[key];
        if (!val) return;
        const isGood = inverted ? val < 0 : val > 0;
        const textVal = key === "d_money"
          ? `${val > 0 ? "+" : ""}${val.toLocaleString("vi-VN")}đ`
          : `${val > 0 ? "+" : ""}${val}`;

        const pill = document.createElement("span");
        pill.className = `delta-pill ${isGood ? "good" : "bad"}`;
        pill.textContent = `${label}: ${textVal}`;
        wrap.appendChild(pill);

        if (popKey) {
          pops[popKey] = { text: textVal, good: isGood };
        }
      });
    }

    Object.entries(pops).forEach(([k, info]) => {
      const el = $(`pop-${k}`);
      if (!el) return;
      if (info) {
        el.textContent = info.text;
        el.className = `delta-pop ${info.good ? "delta-pos" : "delta-neg"}`;
      } else {
        el.textContent = "";
      }
    });
  }

  function renderAll(feedbackMsg, rolledDelta, rollMeta = null) {
    if (window.DUTMap2D && window.DUTMap2D.isOpen()) window.DUTMap2D.syncStats(currentState);
    const st = currentState;
    if (!st) return;

    persistSession(st, activeUseBackend);
    syncCodexFromState(st);

    // Student Card
    $("ui-name").textContent = st.name;
    $("ui-major-name").textContent = st.major_name;
    $("ui-avatar").textContent = st.major.slice(0, 2);
    $("ui-mssv").textContent = `68${st.id.replace(/[^0-9a-f]/gi, "").slice(0, 5).toUpperCase()}`;
    $("ui-year-label").textContent = `Năm ${Math.ceil(st.semester / 2)}`;
    if ($("ui-gender-label")) $("ui-gender-label").textContent = st.gender === "female" ? "♀ Nữ" : "♂ Nam";
    if ($("ui-origin-badge")) {
      $("ui-origin-badge").textContent = `${st.origin_icon || "🎓"} ${st.origin_short || st.origin_name || "Tiêu chuẩn"}`;
      $("ui-origin-badge").title = `${st.origin_name || ""}${st.origin_buff ? " • " + st.origin_buff : ""}`;
    }
    if ($("ui-era-badge")) {
      if (st.world_era_name) {
        $("ui-era-badge").textContent = `${st.world_era_icon || "🌏"} ${st.world_era_short || st.world_era_name}`;
        $("ui-era-badge").title = `${st.world_era_name}: ${st.world_era_desc || ""} | Buff: ${st.world_era_buff || ""} | Debuff: ${st.world_era_debuff || ""}`;
        $("ui-era-badge").classList.remove("hidden");
      } else {
        $("ui-era-badge").classList.add("hidden");
      }
    }
    if ($("ui-weather-badge")) {
      const w = st.weather || { icon: "☀️", name: "Nắng đẹp", effect: "" };
      const t = st.time_of_day || { icon: "🌅", name: "Buổi sáng", desc: "" };
      $("ui-weather-badge").textContent = `${t.icon || "🌅"} ${t.name || ""} • ${w.icon || "☀️"} ${w.name || ""}`;
      $("ui-weather-badge").title = `${t.desc || ""}
${w.desc || ""}${w.effect ? `
Tác động: ${w.effect}` : ""}`;
    }
    if ($("map2d-hs-badge")) {
      const availHs = (st.map_hotspots || []).filter((h) => !h.claimed).length;
      const hsLeft = Math.max(0, (st.max_map_hotspot_per_sem ?? 3) - (st.map_hotspot_count_sem ?? 0));
      const showCnt = Math.min(availHs, hsLeft);
      $("map2d-hs-badge").textContent = String(showCnt);
      $("map2d-hs-badge").classList.toggle("hidden", showCnt <= 0);
    }
    if ($("val-mg-credit-limit")) $("val-mg-credit-limit").textContent = `Còn ${Math.max(0, 1 - (st.minigame_credit_sem ?? 0))}/1`;
    if ($("val-mg-pbl-limit")) $("val-mg-pbl-limit").textContent = `Còn ${Math.max(0, 1 - (st.minigame_pbl_sem ?? 0))}/1`;
    if ($("ui-seed-chip")) {
      $("ui-seed-chip").textContent = `#${st.world_seed || "AUTO"}`;
    }
    if ($("val-butterfly-count")) {
      const bfCount = (st.delayed_events || []).length;
      $("val-butterfly-count").textContent = `🦋 ${bfCount} chờ`;
    }
    const npcUsed = st.npc_interact_count_sem ?? 0;
    const npcMax = st.max_npc_interact_per_sem ?? 2;
    const npcEnded = st.status !== "ACTIVE" && st.status !== "DELAYED";
    const canTalkNpc = !npcEnded && !st.pending_event && npcUsed < npcMax;
    if ($("val-npc-interact-limit")) {
      $("val-npc-interact-limit").textContent = `💬 ${Math.max(0, npcMax - npcUsed)}/${npcMax}`;
    }
    if ($("npc-list")) {
      const npcBox = $("npc-list");
      const npcs = st.npcs || {};
      const sharedPerks = (window.DUT_SHARED_DATA && window.DUT_SHARED_DATA.npc_pool && window.DUT_SHARED_DATA.npc_pool.role_perks) || ROLE_PERKS_FALLBACK;
      const order = ["roommate", "advisor", "teammate", "senior", "landlord"];
      const keys = order.filter((k) => npcs[k]);
      if (!keys.length) {
        npcBox.innerHTML = `<span class="muted-xs">Chưa có dữ liệu NPC cho hồ sơ này</span>`;
      } else {
        npcBox.innerHTML = "";
        keys.forEach((roleKey) => {
          const n = npcs[roleKey];
          const bond = Math.max(0, Math.min(100, Math.round(n.bond ?? 50)));
          const perk = sharedPerks[roleKey] || ROLE_PERKS_FALLBACK[roleKey];
          const perkActive = perk && bond >= (perk.threshold || 75);
          const tier = bond >= 75 ? "★ Tri kỷ" : bond >= 55 ? "Thân thiết" : bond >= 35 ? "Quen biết" : "Xa lạ";
          const card = document.createElement("div");
          card.className = `npc-card-v19${perkActive ? " perk-active" : ""}`;
          card.title = `${n.hint || ""}${perk ? `
Đặc quyền (♥ ≥ ${perk.threshold || 75}): ${perk.desc}` : ""}`;
          card.innerHTML = `
            <div class="npc-card-top">
              <div class="npc-info">
                <div class="npc-name">${n.name}</div>
                <div class="npc-sub">${n.role} • ${n.trait}</div>
              </div>
              <div class="npc-card-actions">
                <span class="npc-bond-pill">♥ ${bond}</span>
                <button type="button" class="npc-talk-btn" data-npc-role="${roleKey}" ${canTalkNpc ? "" : "disabled"} title="${canTalkNpc ? "Gặp gỡ / trò chuyện trực tiếp với NPC này" : (st.pending_event ? "Hãy xử lý tình huống hiện tại trước" : "Đã hết lượt gặp gỡ NPC kỳ này")}">💬 Gặp</button>
              </div>
            </div>
            <div class="npc-bond-bar-wrap"><div class="npc-bond-bar-fill" style="width:${bond}%"></div></div>
            <div class="npc-perk-line">
              <span>${tier}${perk && !perkActive ? ` • ♥${perk.threshold}: ${perk.title}` : ""}</span>
              ${perkActive ? `<span class="npc-perk-badge">★ ${perk.title}</span>` : ""}
            </div>
          `;
          const talkBtn = card.querySelector(".npc-talk-btn");
          if (talkBtn) {
            talkBtn.addEventListener("click", () => handleNpcInteract(roleKey));
          }
          npcBox.appendChild(card);
        });
      }
    }
    if ($("story-arcs-list")) {
      const arcBox = $("story-arcs-list");
      const arcProg = st.arc_progress || {};
      const arcsMeta = (window.DUT_SHARED_DATA && window.DUT_SHARED_DATA.npc_pool && window.DUT_SHARED_DATA.npc_pool.arcs_meta) || ARCS_META_FALLBACK;
      const activeArcIds = Object.keys(arcProg);
      if (!activeArcIds.length) {
        arcBox.innerHTML = `<span class="muted-xs">Chưa mở chiến dịch nhiều chặng — qua các kỳ sẽ kích hoạt!</span>`;
      } else {
        arcBox.innerHTML = activeArcIds.map((aid) => {
          const info = arcProg[aid];
          const meta = arcsMeta[aid] || { name: aid, icon: "📖", total: info.total || 3 };
          const done = !!info.completed || (info.stage >= (info.total || 3));
          return `
            <div class="arc-pill${done ? " done" : ""}">
              <span>${meta.icon} ${meta.name}</span>
              <span class="arc-stage-tag">${done ? "✓ Xong" : `${info.stage}/${info.total || meta.total || 3}`}</span>
            </div>
          `;
        }).join("");
      }
    }
    if ($("story-flags-list")) {
      const flBox = $("story-flags-list");
      const fls = st.story_flags || [];
      if (!fls.length) {
        flBox.innerHTML = `<span class="muted-xs">Chưa có dấu ấn đặc biệt — hãy trải nghiệm các biến cố!</span>`;
      } else {
        flBox.innerHTML = fls.map((f) => `<span class="flag-chip">${FLAG_LABELS[f] || f}</span>`).join("");
      }
    }

    const statusEl = $("ui-status");
    const statusMap = {
      ACTIVE: "ĐANG HỌC",
      DELAYED: "TRỄ TIẾN ĐỘ",
      GRADUATED: "TỐT NGHIỆP",
      EXPELLED: "BUỘC THÔI HỌC",
      EXPELLED_DEBT: "ĐUỔI HỌC (NỢ TIỀN)",
      DROPPED_OUT: "NGHỈ HỌC",
      FARM_RETREAT: "VỀ QUÊ TRỒNG RAU 🌾"
    };
    statusEl.textContent = statusMap[st.status] || st.status;
    statusEl.className = `status-badge ${st.status}`;

    const phases = ["Đầu kỳ", "Giữa kỳ", "Cuối kỳ"];
    const isExtra = st.semester > st.max_semesters;
    const extraNum = Math.max(0, st.semester - st.max_semesters);
    $("ui-sem-text").textContent = isExtra
      ? `Kỳ ngoài ${extraNum}/4 (Kỳ ${st.semester}) • ${phases[st.phase] || "Đầu kỳ"}`
      : `Kỳ ${st.semester} / ${st.max_semesters} • ${phases[st.phase] || "Đầu kỳ"}`;
    document.querySelectorAll("#ui-phase-pills .pp").forEach((el, i) => {
      el.classList.toggle("active", i === st.phase);
    });

    $("ui-mode-tag").textContent = activeUseBackend ? "LIVE BACKEND" : "OFFLINE MIRROR";
    if ($("ui-tuition-hint")) $("ui-tuition-hint").textContent = `Học phí: ${formatVND(st.tuition)}/kỳ`;

    // Stat Bars
    const setBar = (name, val) => {
      $(`val-${name}`).textContent = Math.round(val);
      $(`bar-${name}`).style.width = `${Math.max(0, Math.min(100, val))}%`;
    };
    setBar("health", st.health);
    setBar("happiness", st.happiness);
    setBar("smarts", st.smarts);
    setBar("stress", st.stress);
    const rf = st.rel_friends ?? 45;
    const rt = st.rel_teachers ?? 30;
    const rr = st.rel_romance ?? 25;
    const expVal = st.exp ?? 10;
    if ($("val-friends")) setBar("friends", rf);
    if ($("val-teachers")) setBar("teachers", rt);
    if ($("val-romance")) setBar("romance", rr);
    if ($("val-exp-badge")) $("val-exp-badge").textContent = `EXP: ${Math.round(expVal)}`;
    if ($("val-teacher-hint")) {
      $("val-teacher-hint").textContent = rt < 25 ? "(Ít thân: -16% đồ án)" : rt < 40 ? "(Hơi xa: -7% đồ án)" : rt >= 60 ? "(Thân: +đồ án & +EXP)" : "(Bình thường)";
    }
    const pCount = st.partner_count ?? (st.partner_school ? 1 : 0);
    const maxP = st.max_partners ?? 2;
    if ($("val-partner-school")) {
      const basePartner = st.partner_school
        ? (rr >= 50 ? `Đang hẹn hò: ${st.partner_school}` : `Đang tìm hiểu: ${st.partner_school}`)
        : (pCount >= maxP ? "Tình trạng: Độc thân (Đã hết 2/2 mối tình)" : "Tình trạng: Độc thân");
      $("val-partner-school").textContent = `${basePartner} • Mối tình: ${pCount}/${maxP}`;
    }
    const rp = st.rel_parents ?? 60;
    if ($("val-parents")) setBar("parents", rp);
    if ($("val-parents-hint")) {
      $("val-parents-hint").textContent = rp >= 65 ? "(Thân: vòi được nhiều)" : rp >= 35 ? "(Bình thường)" : "(Xa cách: khó vòi tiền)";
    }
    if ($("val-exp-bonus")) {
      const pBonus = Math.min(18, Math.round(expVal * 0.09));
      const eBonus = Math.min(12, Math.round(expVal * 0.06));
      $("val-exp-bonus").textContent = `EXP tăng tỉ lệ đậu đồ án (+${pBonus}%), thi (+${eBonus}%) & định hướng tương lai`;
    }
    const inDebtNow = st.money < 0;
    const debtLeft = Math.max(0, (st.max_debt_turns ?? 2) - (st.debt_warnings ?? 0));
    const needAmt = Math.abs(Math.min(0, st.money));
    if ($("debt-alert-banner")) {
      $("debt-alert-banner").classList.toggle("hidden", !inDebtNow);
      if (inDebtNow) {
        if ($("debt-alert-title")) $("debt-alert-title").textContent = `🚨 ĐANG ÂM ${formatVND(needAmt)} (CÒN ${debtLeft} LƯỢT HỒI TIỀN!)`;
        if ($("debt-alert-desc")) $("debt-alert-desc").textContent = `Cần hồi về ≥ 0đ trong ${debtLeft} lượt giai đoạn tới (hoặc không chạm -6.000.000đ), nếu không sẽ bị ĐUỔI HỌC!`;
      }
    }
    if ($("center-debt-crisis")) {
      $("center-debt-crisis").classList.toggle("hidden", !inDebtNow || (st.status !== "ACTIVE" && st.status !== "DELAYED"));
      if (inDebtNow && $("dc-sub")) {
        $("dc-sub").textContent = `Thiếu ${formatVND(needAmt)} để thoát âm • Hạn chót còn ${debtLeft} lượt giai đoạn — không hồi được tiền sẽ bị ĐUỔI HỌC (End Game)!`;
      }
    }
    if ($("val-sell-limit")) $("val-sell-limit").textContent = `Còn ${Math.max(0, 1 - (st.sell_items_sem ?? 0))}/1`;
    if ($("val-tutor-limit")) $("val-tutor-limit").textContent = `Còn ${Math.max(0, 1 - (st.tutoring_sem ?? 0))}/1`;
    if ($("val-borrow-limit")) $("val-borrow-limit").textContent = `Còn ${Math.max(0, 1 - (st.borrow_friends_sem ?? 0))}/1`;
    if ($("select-partner-school") && st.preferred_school) {
      $("select-partner-school").value = st.preferred_school;
      const sc = st.preferred_school;
      const isUed = sc === "UED";
      const isNb = sc === "DUE" || sc === "UFLS" || sc === "DUT";
      if ($("school-neighbor-tip")) {
        $("school-neighbor-tip").classList.toggle("ued-special-tip", isUed);
        if (isUed) {
          $("school-neighbor-tip").textContent = st.ued_special_active
            ? "💖 ĐANG KÍCH HOẠT BUFF ĐẶC BIỆT DUT ❤️ UED: +6% đậu VSTEP • +4% đậu thi • Phí hẹn siêu rẻ!"
            : "💖 ĐẶC BIỆT Bách Khoa x Sư Phạm (UED): Phí siêu rẻ 40k..120k • Bồ +14..22 • HL +4..8 • Đạt Bồ ≥50 nhận +6% VSTEP & +4% đậu thi!";
        } else if (isNb) {
          $("school-neighbor-tip").textContent = "⭐ Cụm ĐH Đà Nẵng (DUE / UFLS / DUT): Phí hẹn hò rẻ hơn + học chung tăng học lực!";
        } else {
          $("school-neighbor-tip").textContent = "💘 Ghép đôi trường ngoài tại Đà Nẵng: Tạo trải nghiệm hẹn hò đa dạng!";
        }
      }
      if ($("act-date-romance")) {
        $("act-date-romance").classList.toggle("special-ued-card", isUed);
      }
      if ($("date-btn-title")) {
        if (!st.partner_school && pCount >= maxP) {
          $("date-btn-title").textContent = "🚫 Đã hết lượt có người yêu (2/2)";
        } else if (st.partner_school) {
          $("date-btn-title").textContent = String(st.partner_school).includes("UED")
            ? "💖 Hẹn hò người yêu UED hiện tại"
            : "💘 Hẹn hò hâm nóng cùng người yêu";
        } else {
          $("date-btn-title").textContent = isUed
            ? "💖 Ghép đôi ĐẶC BIỆT: Bách Khoa x Sư Phạm (UED)"
            : "Hẹn hò / Ghép đôi trường đã chọn";
        }
      }
      if ($("date-btn-range")) {
        $("date-btn-range").textContent = isUed
          ? "Phí 40k..120k • Bồ +14..22 • HL +4..8 • +6% VSTEP & +4% thi!"
          : (isNb
            ? "Phí 80k..200k • Bồ +10..17 • HL +2..5 • (>90 cảnh báo bầu!)"
            : "Phí 160k..380k • Bồ +8..15 • TT +9..17 • (>90 cảnh báo bầu!)");
      }
    }
    const setLim = (elId, used, maxV) => {
      if ($(elId)) $(elId).textContent = `Còn ${Math.max(0, maxV - (used ?? 0))}/${maxV}`;
    };
    setLim("val-work-limit", st.work_count_sem, st.max_work_per_sem ?? 3);
    setLim("val-study-limit", st.study_count_sem, st.max_study_per_sem ?? 3);
    setLim("val-rest-limit", st.rest_count_sem, st.max_rest_per_sem ?? 2);
    setLim("val-exercise-limit", st.exercise_count_sem, st.max_exercise_per_sem ?? 2);
    setLim("val-game-limit", st.play_game_count_sem, st.max_play_game_per_sem ?? 2);
    setLim("val-club-limit", st.join_club_count_sem, st.max_join_club_per_sem ?? 2);
    setLim("val-date-limit", st.date_count_sem, st.max_date_per_sem ?? 2);
    setLim("val-hangout-limit", st.hangout_count_sem, st.max_hangout_per_sem ?? 2);
    setLim("val-teacher-limit", st.visit_teacher_count_sem, st.max_visit_teacher_per_sem ?? 2);
    setLim("val-call-limit", st.call_parents_count_sem, st.max_call_parents_per_sem ?? 2);
    setLim("val-parents-limit", st.ask_parents_count_sem, 2);
    setLim("val-story-limit", st.daily_story_count_sem, 2);
    if ($("val-english-rate")) {
      const failR = st.english_fail_rate ?? 45;
      const passR = st.english_pass_rate ?? (100 - failR);
      $("val-english-rate").textContent = st.english_passed
        ? "✓ Đã đạt chuẩn đầu ra Tiếng Anh"
        : `Lệ phí 1.0M..1.4M • Đậu ${passR}% • Rớt ${failR}%`;
    }

    // KPIs
    const moneyEl = $("val-money");
    moneyEl.textContent = formatVND(st.money);
    moneyEl.classList.toggle("debt", st.money < 0);

    $("val-gpa").textContent = `${Number(st.gpa).toFixed(2)}`;
    const reqCredits = st.required_credits || 150;
    const shownCredits = Math.min(reqCredits, Math.max(0, Math.round(st.credits || 0)));
    $("val-credits").textContent = `${shownCredits} / ${reqCredits}`;
    const pct = Math.min(100, Math.round((shownCredits / Math.max(1, reqCredits)) * 100));
    $("val-credit-pct").textContent = `${pct}%`;
    $("bar-credits").style.width = `${pct}%`;
    const creditWrap = document.querySelector(".credit-highlight");
    if (creditWrap) creditWrap.classList.toggle("credit-done", shownCredits >= reqCredits);
    const creditSub = $("val-credit-sub");
    if (creditSub) {
      if (st.status === "GRADUATED") {
        creditSub.textContent = `🎓 Đủ ${reqCredits}/${reqCredits} TC — Tốt nghiệp DUT!`;
        creditSub.classList.remove("hidden");
      } else if (shownCredits >= reqCredits) {
        const missing = [];
        if (st.failed_courses.length > 0) missing.push(`trả nợ ${st.failed_courses.length} môn`);
        if (!st.english_passed) missing.push("đạt VSTEP");
        if (Number(st.gpa) < 2.0) missing.push("GPA ≥ 2.00");
        creditSub.textContent = missing.length
          ? `✅ Đủ ${reqCredits} TC! Cần thêm: ${missing.join(" • ")}`
          : `🎓 Đã đủ ${reqCredits} TC — Sẵn sàng tốt nghiệp!`;
        creditSub.classList.remove("hidden");
      } else {
        creditSub.textContent = "";
        creditSub.classList.add("hidden");
      }
    }

    $("val-english").innerHTML = st.english_passed
      ? `<span class="tag-ok">✓ Đã đạt</span>`
      : `<span class="tag-warn">Chưa đạt</span>`;

    // Failed courses
    $("val-failed-count").textContent = `${st.failed_courses.length} / 6`;
    const fl = $("failed-list");
    if (st.failed_courses.length === 0) {
      fl.innerHTML = `<span class="muted-xs">Không nợ môn</span>`;
    } else {
      fl.innerHTML = st.failed_courses.map((c) => `<span class="failed-chip">${c}</span>`).join("");
    }

    // Linear Semester Stepper (removed in v26.2; kept null-safe)
    const stepper = $("semester-stepper");
    if (stepper) {
      stepper.innerHTML = "";
      const totalDots = Math.max(st.max_semesters, st.semester);
      for (let i = 1; i <= totalDots; i++) {
        const d = document.createElement("div");
        d.className = "sem-dot";
        if (i < st.semester) d.classList.add("done");
        else if (i === st.semester) d.classList.add(i > st.max_semesters ? "delayed" : "current");
        d.textContent = `K${i}`;
        stepper.appendChild(d);
      }
    }

    // Feedback
    if (feedbackMsg !== undefined) {
      renderDeltaFeedback(feedbackMsg, rolledDelta);
    }

    if (rollMeta) {
      $("tele-roll").textContent = JSON.stringify(rollMeta, null, 2);
    }

    // Event Stage
    renderEventStage(st);

    // Action buttons state
    const ended = st.status !== "ACTIVE" && st.status !== "DELAYED";
    const inDebt = st.money < 0;
    document.querySelectorAll(".action-card").forEach((btn) => {
      const act = btn.dataset.action;
      let dis = ended;
      if (act === "retake_course" && st.failed_courses.length === 0) dis = true;
      if (act === "take_english" && st.english_passed) dis = true;
      if (act === "part_time" && (st.work_count_sem ?? 0) >= (st.max_work_per_sem ?? 3)) dis = true;
      if (act === "study" && (st.study_count_sem ?? 0) >= (st.max_study_per_sem ?? 3)) dis = true;
      if (act === "rest" && (st.rest_count_sem ?? 0) >= (st.max_rest_per_sem ?? 2)) dis = true;
      if (act === "exercise" && (st.exercise_count_sem ?? 0) >= (st.max_exercise_per_sem ?? 2)) dis = true;
      if (act === "play_game" && (st.play_game_count_sem ?? 0) >= (st.max_play_game_per_sem ?? 2)) dis = true;
      if (act === "join_club" && (st.join_club_count_sem ?? 0) >= (st.max_join_club_per_sem ?? 2)) dis = true;
      if (act === "date_romance" && ((st.date_count_sem ?? 0) >= (st.max_date_per_sem ?? 2) || (!st.partner_school && pCount >= maxP))) dis = true;
      if (act === "hangout_friends" && (st.hangout_count_sem ?? 0) >= (st.max_hangout_per_sem ?? 2)) dis = true;
      if (act === "visit_teacher" && (st.visit_teacher_count_sem ?? 0) >= (st.max_visit_teacher_per_sem ?? 2)) dis = true;
      if (act === "call_parents" && (st.call_parents_count_sem ?? 0) >= (st.max_call_parents_per_sem ?? 2)) dis = true;
      if (act === "ask_parents_money" && (st.ask_parents_count_sem ?? 0) >= 2) dis = true;
      if (act === "breakup" && !st.partner_school) dis = true;
      if (act === "sell_items" && (st.sell_items_sem ?? 0) >= 1) dis = true;
      if (act === "tutoring" && ((st.tutoring_sem ?? 0) >= 1 || st.smarts < 45)) dis = true;
      if (act === "borrow_friends" && ((st.borrow_friends_sem ?? 0) >= 1 || (st.rel_friends ?? 45) < 40)) dis = true;
      if (inDebt && btn.dataset.paid === "1") dis = true;
      btn.disabled = dis;
      btn.classList.toggle("locked-debt", inDebt && btn.dataset.paid === "1");
    });
    const dailyBtn = $("btn-daily-story");
    if (dailyBtn) {
      dailyBtn.disabled = ended || !!st.pending_event || (st.daily_story_count_sem ?? 0) >= 2;
    }
    if ($("btn-mg-credit")) $("btn-mg-credit").disabled = ended || (st.minigame_credit_sem ?? 0) >= 1;
    if ($("btn-mg-pbl")) $("btn-mg-pbl").disabled = ended || (st.minigame_pbl_sem ?? 0) >= 1;
    if ($("act-farm-retreat")) {
      const showFarm = !ended && Boolean(st.can_farm_retreat);
      $("act-farm-retreat").classList.toggle("hidden", !showFarm);
      $("act-farm-retreat").disabled = !showFarm;
    }

    // v26 Mobile Mini-HUD live sync
    const phShort = ["Đầu", "GK", "CK"][st.phase] || "Đầu";
    if ($("mh-sem")) $("mh-sem").textContent = `K${st.semester}•${phShort}`;
    if ($("mh-money")) {
      const mVal = Number(st.money || 0);
      const mAbs = Math.abs(mVal);
      const mStr = (mVal < 0 ? "-" : "") + (mAbs >= 1000000 ? (mAbs / 1e6).toFixed(1) + "M" : Math.round(mAbs / 1000) + "k");
      $("mh-money").textContent = mStr;
      $("mh-money").classList.toggle("debt", mVal < 0);
    }
    if ($("mh-health")) $("mh-health").textContent = String(Math.round(st.health || 0));
    if ($("mh-smarts")) $("mh-smarts").textContent = String(Math.round(st.smarts || 0));
    if ($("mh-stress")) $("mh-stress").textContent = String(Math.round(st.stress || 0));
    if ($("mh-credits")) $("mh-credits").textContent = String(Math.min(st.required_credits || 150, Math.round(st.credits || 0)));
    if ($("mob-ev-dot")) $("mob-ev-dot").classList.toggle("hidden", !st.pending_event);

    // v26.3 Upgraded Life Log (newest first, filterable & searchable)
    renderLifeLog(st);

    if (ended) {
      showEndingModal(st);
    }
  }

  function renderEventStage(st) {
    const stage = $("event-stage");
    const activeView = $("event-active-view");
    const idleView = $("event-idle-view");
    stage.classList.remove("danger", "success", "red-alert", "butterfly", "arc-campaign", "npc-personal", "map-hotspot", "major-exclusive", "interdisciplinary");

    const ended = st.status !== "ACTIVE" && st.status !== "DELAYED";
    if (ended) {
      activeView.classList.add("hidden");
      idleView.classList.remove("hidden");
      $("idle-title").textContent = st.status === "GRADUATED" ? "Chúc mừng Tân Kỹ sư Bách Khoa Đà Nẵng (DUT)!" : "Hành trình đại học đã khép lại";
      $("idle-desc").textContent = "Bạn có thể xem lại toàn bộ nhật ký sinh viên bên dưới hoặc bắt đầu một khóa học mới.";
      $("btn-next-turn").textContent = "Mở bảng tổng kết kết quả";
      return;
    }

    if (st.pending_event) {
      const ev = st.pending_event;
      activeView.classList.remove("hidden");
      idleView.classList.add("hidden");

      const typeMeta = {
        major_story: ["CỐT TRUYỆN NGÀNH", ""],
        stomach_ache: ["BIẾN CỐ SỨC KHỎE", "danger"],
        mishap_event: ["SỰ CỐ ĐỘT XUẤT", "danger"],
        fail_course: ["RỚT MÔN", "danger"],
        fail_project: ["RỚT ĐỒ ÁN", "danger"],
        fail_english: ["TẠCH TIẾNG ANH", "warn"],
        project_milestone: ["THÔNG BÀI ĐỒ ÁN", "success"],
        exam_pass: ["QUA MÔN CUỐI KỲ", "success"],
        relationship_event: ["MỐI QUAN HỆ", ""],
        extra_semester_story: ["KỲ NGOÀI GIA HẠN", "warn"],
        course_registration: ["ĐĂNG KÝ TÍN CHỈ", "success"],
        exam_disruption: ["SỰ CỐ THI CỬ", "danger"],
        pregnancy_alert: ["🚨 CẢNH BÁO ĐỎ", "red-alert-chip"],
        breakup_event: ["💔 NGUY CƠ CHIA TAY", "red-alert-chip"],
        arc_event: ["⚡ CHIẾN DỊCH CỐT TRUYỆN", "arc-campaign"],
        npc_event: ["💬 CÂU CHUYỆN NPC", "npc-personal"],
        map_hotspot_event: ["📍 SỰ KIỆN BẢN ĐỒ 2D", "map-hotspot"],
        butterfly_event: ["🦋 HỆ QUẢ CÁNH BƯỚM", "butterfly"],
        storylet_event: ["📖 CỐT TRUYỆN ĐỘNG DUT", "storylet"],
        daily_life: ["ĐỜI SỐNG DUT", ""]
      }[ev.event_type] || ["SỰ KIỆN", ""];

      const chip = $("ev-type-chip");
      if (ev.interdisciplinary) {
        chip.textContent = "🤝 ĐỒ ÁN LIÊN NGÀNH DUT";
        chip.className = "event-chip interdisciplinary";
        stage.classList.add("interdisciplinary");
      } else if (ev.major_tag && ev.event_type !== "arc_event") {
        chip.textContent = `🎯 ĐỘC QUYỀN NGÀNH ${ev.major_tag}`;
        chip.className = "event-chip major-exclusive";
        stage.classList.add("major-exclusive");
      } else if (ev.major_tag && ev.event_type === "arc_event") {
        chip.textContent = `⚡ CHIẾN DỊCH NGÀNH ${ev.major_tag}`;
        chip.className = "event-chip arc-campaign";
      } else {
        chip.textContent = typeMeta[0];
        chip.className = `event-chip ${typeMeta[1]}`;
      }
      if (typeMeta[1] === "danger") stage.classList.add("danger");
      if (typeMeta[1] === "success") stage.classList.add("success");
      if (ev.red_alert || ev.event_type === "pregnancy_alert") stage.classList.add("red-alert");
      if (ev.event_type === "arc_event" || ev.arc_id) stage.classList.add("arc-campaign");
      else if (ev.event_type === "npc_event") stage.classList.add("npc-personal");
      else if (ev.event_type === "map_hotspot_event") stage.classList.add("map-hotspot");
      else if (ev.butterfly || ev.event_type === "butterfly_event") stage.classList.add("butterfly");

      $("ev-ai-chip").classList.toggle("hidden", !ev.ai_generated);
      $("ev-title").textContent = ev.title;
      $("ev-desc").textContent = ev.description;

      const list = $("ev-choices");
      list.innerHTML = "";
      const inDebt = st.money < 0;
      ev.choices.forEach((c, idx) => {
        const mRange = Array.isArray(c.d_money) ? c.d_money : [Number(c.d_money) || 0, Number(c.d_money) || 0];
        const costsMoney = mRange[0] < 0 || mRange[1] < 0;
        const locked = inDebt && costsMoney;
        const b = document.createElement("button");
        b.type = "button";
        b.className = `choice-btn${locked ? " locked-debt" : ""}`;
        b.disabled = locked;
        b.innerHTML = `
          <span class="choice-label">${idx + 1}. ${c.label}${locked ? '<span class="debt-lock-badge">🔒 Khóa (Đang nợ tiền)</span>' : ""}</span>
          <span class="choice-hint">${formatRangeHint(c)}</span>
        `;
        if (!locked) b.addEventListener("click", () => handleChoice(idx));
        list.appendChild(b);
      });
    } else {
      activeView.classList.add("hidden");
      idleView.classList.remove("hidden");
      const nextText = st.phase === 0
        ? "Bước vào Giữa kỳ (Đồ án & Đời sống) →"
        : st.phase === 1
          ? "Bước vào Thi Cuối kỳ →"
          : `Tổng kết Kỳ ${st.semester} & Sang Kỳ ${st.semester + 1} →`;
      $("idle-title").textContent = "Sẵn sàng cho chặng tiếp theo";
      $("idle-desc").textContent = "Tranh thủ tự học tại Trung tâm Học liệu, hồi sức, đi làm thêm hoặc trả nợ môn/thi Tiếng Anh trước khi qua lượt.";
      $("btn-next-turn").textContent = nextText;
    }
  }

  async function handleChoice(choiceIndex) {
    if (busy) return;
    busy = true;
    document.querySelectorAll(".choice-btn").forEach((b) => (b.disabled = true));
    try {
      let data;
      if (activeUseBackend) {
        data = await apiFetch("/api/game/choice", {
          method: "POST",
          body: JSON.stringify({ player_id: currentPlayerId, choice_index: choiceIndex })
        });
      } else {
        data = window.DUTOfflineEngine.makeChoice({ player_id: currentPlayerId, choice_index: choiceIndex });
      }
      currentState = data.state;
      renderAll(data.result, data.rolled_delta);
    } catch (err) {
      showToast("Lỗi xử lý lựa chọn: " + err.message);
    } finally {
      busy = false;
    }
  }

  async function handleNextTurn() {
    if (!currentState) return;
    if (currentState.status !== "ACTIVE" && currentState.status !== "DELAYED") {
      showEndingModal(currentState);
      return;
    }
    if (busy) return;
    busy = true;
    const btn = $("btn-next-turn");
    btn.disabled = true;
    try {
      let data;
      if (activeUseBackend) {
        data = await apiFetch("/api/game/next-turn", {
          method: "POST",
          body: JSON.stringify({ player_id: currentPlayerId })
        });
      } else {
        data = window.DUTOfflineEngine.nextTurn({ player_id: currentPlayerId });
      }
      currentState = data.state;
      renderAll(null, null, data.roll || null);
    } catch (err) {
      showToast("Lỗi sang lượt: " + err.message);
    } finally {
      busy = false;
      btn.disabled = false;
    }
  }

  async function handleAction(action) {
    if (busy || !currentState) return;
    busy = true;
    try {
      let data;
      const schoolCode = $("select-partner-school") ? $("select-partner-school").value : undefined;
      if (activeUseBackend) {
        data = await apiFetch("/api/game/action", {
          method: "POST",
          body: JSON.stringify({ player_id: currentPlayerId, action, school_code: schoolCode })
        });
      } else {
        data = window.DUTOfflineEngine.doAction({ player_id: currentPlayerId, action, school_code: schoolCode });
      }
      currentState = data.state;
      renderAll(data.message, data.rolled_delta);
    } catch (err) {
      showToast(err.message);
    } finally {
      busy = false;
    }
  }

  function showEndingModal(st) {
    const modal = $("modal-ending");
    const card = $("ending-card");
    const grad = st.status === "GRADUATED";
    const farm = st.status === "FARM_RETREAT";
    card.classList.toggle("fail", !grad && !farm);

    const ed = st.ending_data || null;
    $("end-badge").textContent = ed
      ? `${ed.rarity || "COMMON"} • ${ed.badge || "KẾT CỤC DUT"}`
      : (grad ? "BẰNG TỐT NGHIỆP DUT" : "QUYẾT ĐỊNH HỌC VỤ");

    $("end-title").textContent = ed
      ? `${ed.icon || "🎓"} ${ed.title}`
      : (grad
        ? `Chúc mừng ${st.name} tốt nghiệp loại ${st.rank || "Khá"}!`
        : st.status === "EXPELLED_DEBT"
          ? "Bị buộc thôi học do nợ tiền / không thể hồi tiền học phí!"
          : st.status === "DROPPED_OUT"
            ? "Kiệt sức — Phải bảo lưu / nghỉ học!"
            : "Bị buộc thôi học tại DUT");

    $("end-desc").textContent = ed && ed.desc
      ? ed.desc
      : (grad
        ? `Bạn đã hoàn thành chương trình ngành ${st.major_name} tại Trường Đại học Bách Khoa - Đại học Đà Nẵng (DUT).`
        : `Hành trình ngành ${st.major_name} dừng lại ở Kỳ ${st.semester}.`);

    const futEl = $("end-future");
    if (futEl) {
      if (grad && st.future_outcome) {
        futEl.textContent = st.future_outcome;
        futEl.classList.remove("hidden");
      } else {
        futEl.textContent = "";
        futEl.classList.add("hidden");
      }
    }

    const tlPrev = $("end-timeline-preview");
    if (tlPrev) {
      const tl = Array.isArray(st.timeline) ? st.timeline : [];
      if (tl.length) {
        tlPrev.innerHTML = tl.slice(-5).map((m) => `<div><strong class="mono">K${m.sem}</strong> ${m.icon || "•"} ${m.title}</div>`).join("");
        tlPrev.classList.remove("hidden");
      } else {
        tlPrev.classList.add("hidden");
      }
    }

    $("end-stats").innerHTML = `
      <div class="end-stat"><div class="k">GPA cuối khóa</div><div class="v mono">${Number(st.gpa).toFixed(2)}</div></div>
      <div class="end-stat"><div class="k">Tín chỉ / EXP</div><div class="v mono">${Math.round(st.credits || 0)} TC • ${Math.round(st.exp ?? 10)} EXP</div></div>
      <div class="end-stat"><div class="k">Số dư tài chính</div><div class="v mono">${formatVND(st.money)}</div></div>
    `;
    modal.classList.remove("hidden");
  }

  async function handleDailyStory() {
    if (busy || !currentState) return;
    if (currentState.pending_event) {
      showToast("Hãy xử lý tình huống hiện tại trước khi mở cốt truyện ngoài giờ!");
      return;
    }
    busy = true;
    try {
      let data;
      if (activeUseBackend) {
        data = await apiFetch("/api/game/daily-story", {
          method: "POST",
          body: JSON.stringify({ player_id: currentPlayerId })
        });
      } else {
        data = window.DUTOfflineEngine.dailyStory({ player_id: currentPlayerId });
      }
      currentState = data.state;
      renderAll(null, null);
      switchMobileTab("event");
    } catch (err) {
      showToast(err.message);
    } finally {
      busy = false;
    }
  }

  async function handleNpcInteract(role) {
    if (busy || !currentState) return;
    if (currentState.pending_event) {
      showToast("Hãy xử lý tình huống hiện tại trước khi gặp gỡ NPC!");
      return;
    }
    busy = true;
    try {
      let data;
      if (activeUseBackend) {
        data = await apiFetch("/api/game/npc-interact", {
          method: "POST",
          body: JSON.stringify({ player_id: currentPlayerId, role })
        });
      } else {
        data = window.DUTOfflineEngine.npcInteract({ player_id: currentPlayerId, role });
      }
      currentState = data.state;
      renderAll(null, null);
      switchMobileTab("event");
      const stage = $("event-stage");
      if (stage) stage.scrollIntoView({ behavior: "smooth", block: "center" });
    } catch (err) {
      showToast(err.message);
    } finally {
      busy = false;
    }
  }

  async function handleMapHotspot(zoneId) {
    if (busy || !currentState) return { ok: false, error: "Chưa có hồ sơ sinh viên đang chơi." };
    if (currentState.pending_event) return { ok: false, error: "Hãy xử lý tình huống hiện tại trước!" };
    busy = true;
    try {
      let data;
      if (activeUseBackend) {
        data = await apiFetch("/api/game/map-hotspot", {
          method: "POST",
          body: JSON.stringify({ player_id: currentPlayerId, zone_id: zoneId })
        });
      } else {
        data = window.DUTOfflineEngine.mapHotspot({ player_id: currentPlayerId, zone_id: zoneId });
      }
      currentState = data.state;
      renderAll(null, null);
      switchMobileTab("event");
      const stage = $("event-stage");
      if (stage) stage.scrollIntoView({ behavior: "smooth", block: "center" });
      showToast("📍 Đã mở sự kiện trực tiếp từ Bản đồ 2D!");
      return { ok: true };
    } catch (err) {
      showToast(err.message);
      return { ok: false, error: err.message };
    } finally {
      busy = false;
    }
  }

  // ==================== v20 INTERACTIVE MINI-GAMES ====================
  const mg = {
    active: false,
    type: "",
    rafId: null,
    timerId: null,
    finished: false,
    won: false,
    score: 0,
    target: 3,
    timeLeft: 12.0,
    cursorPos: 0,
    cursorDir: 1,
    zoneStart: 38,
    zoneWidth: 24,
    lastTs: 0,
    pblBugs: new Set()
  };

  function stopMinigameLoop() {
    if (mg.rafId) { cancelAnimationFrame(mg.rafId); mg.rafId = null; }
    if (mg.timerId) { clearInterval(mg.timerId); mg.timerId = null; }
    mg.active = false;
  }

  function closeMinigameModal() {
    stopMinigameLoop();
    const m = $("modal-minigame");
    if (m) m.classList.add("hidden");
  }

  function finishMinigame(won) {
    stopMinigameLoop();
    mg.finished = true;
    mg.won = won;
    $("mg-status-tag").textContent = won ? "✓ CHIẾN THẮNG!" : "✕ HẾT GIỜ";
    const rBox = $("mg-result-box");
    rBox.classList.remove("hidden", "lose");
    if (!won) rBox.classList.add("lose");
    if (mg.type === "credit_rush") {
      rBox.textContent = won
        ? `🎉 Tuyệt đỉnh F5! Bạn săn chuẩn ${mg.score}/${mg.target} nhịp trên sv.dut.udn.vn — bấm Nhận kết quả để lĩnh thưởng +1 TC, +Học lực & +EXP!`
        : `😅 Server nghẽn phút chót (${mg.score}/${mg.target} nhịp). Bấm Nhận kết quả để quay lại kỳ học.`;
    } else {
      rBox.textContent = won
        ? `🎉 Gỡ sạch ${mg.score}/${mg.target} lỗi mạch & code trước giờ bảo vệ! Bấm Nhận kết quả để lĩnh thưởng tiền hỗ trợ, +Học lực & +Thầy cô!`
        : `😅 Chưa kịp sửa hết lỗi (${mg.score}/${mg.target}). Bấm Nhận kết quả để quay lại kỳ học.`;
    }
    if ($("btn-mg-credit-hit")) $("btn-mg-credit-hit").disabled = true;
    $("btn-mg-claim").classList.remove("hidden");
  }

  function openMinigameModal(gameType) {
    if (!currentState || (currentState.status !== "ACTIVE" && currentState.status !== "DELAYED")) {
      showToast("Hãy nhập học trước để chơi Mini-game!");
      return;
    }
    if (gameType === "credit_rush" && (currentState.minigame_credit_sem ?? 0) >= 1) {
      showToast("Kỳ này bạn đã chơi Mini-game Săn Tín Chỉ rồi (1/1)!");
      return;
    }
    if (gameType === "pbl_debug" && (currentState.minigame_pbl_sem ?? 0) >= 1) {
      showToast("Kỳ này bạn đã chơi Mini-game Gỡ Bug / Nối Mạch PBL rồi (1/1)!");
      return;
    }

    stopMinigameLoop();
    mg.active = true;
    mg.type = gameType;
    mg.finished = false;
    mg.won = false;
    mg.score = 0;

    $("mg-pane-credit").classList.toggle("hidden", gameType !== "credit_rush");
    $("mg-pane-pbl").classList.toggle("hidden", gameType !== "pbl_debug");
    $("mg-result-box").classList.add("hidden");
    $("btn-mg-claim").classList.add("hidden");
    $("mg-status-tag").textContent = "ĐANG CHƠI";
    $("modal-minigame").classList.remove("hidden");

    if (gameType === "credit_rush") {
      mg.target = 3;
      mg.timeLeft = 12.0;
      mg.cursorPos = 5;
      mg.cursorDir = 1;
      const smartBonus = Math.min(8, Math.max(0, ((currentState.smarts || 50) - 50) * 0.18));
      mg.zoneWidth = Math.round(22 + smartBonus);
      mg.zoneStart = 20 + Math.floor(Math.random() * (60 - mg.zoneWidth));
      $("mg-title").textContent = "⚡ Săn Tín Chỉ 00:00 — sv.dut.udn.vn";
      $("mg-subtitle").textContent = "Canh con trỏ chạy vào vùng xanh và bấm ĐĂNG KÝ NGAY đủ 3 lần!";
      $("mg-credit-zone").style.left = `${mg.zoneStart}%`;
      $("mg-credit-zone").style.width = `${mg.zoneWidth}%`;
      $("btn-mg-credit-hit").disabled = false;
      $("mg-score").textContent = `🎯 0 / ${mg.target}`;
      mg.lastTs = performance.now();

      const stepCredit = (ts) => {
        if (!mg.active || mg.type !== "credit_rush") return;
        const dt = Math.min(0.05, (ts - mg.lastTs) / 1000);
        mg.lastTs = ts;
        const speed = 78 + mg.score * 22;
        mg.cursorPos += mg.cursorDir * speed * dt;
        if (mg.cursorPos >= 98) { mg.cursorPos = 98; mg.cursorDir = -1; }
        if (mg.cursorPos <= 2)  { mg.cursorPos = 2;  mg.cursorDir = 1; }
        $("mg-credit-cursor").style.left = `${mg.cursorPos}%`;
        mg.rafId = requestAnimationFrame(stepCredit);
      };
      mg.rafId = requestAnimationFrame(stepCredit);
    } else {
      mg.target = 6;
      mg.timeLeft = 14.0;
      mg.pblBugs = new Set();
      const majCfg = PBL_MODULES_BY_MAJOR[currentState.major] || PBL_MODULES_BY_MAJOR.KTMT;
      $("mg-title").textContent = majCfg.title;
      $("mg-subtitle").textContent = `Ngành ${currentState.major} • Nhấn thật nhanh vào các module báo đỏ LỖI (đủ 6 lỗi trong 14s)!`;
      $("mg-score").textContent = `🎯 0 / ${mg.target}`;
      const modules = majCfg.modules;
      const grid = $("mg-pbl-grid");
      grid.innerHTML = "";
      modules.forEach((lbl, idx) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "mg-node ok";
        b.dataset.idx = String(idx);
        b.innerHTML = `<span>${lbl}</span><small>OK</small>`;
        b.addEventListener("pointerdown", (e) => { e.preventDefault(); handlePblNodeClick(idx); });
        grid.appendChild(b);
      });
      spawnPblBugs(2);
    }

    $("mg-timer").textContent = `⏱️ ${mg.timeLeft.toFixed(1)}s`;
    mg.timerId = setInterval(() => {
      if (!mg.active) return;
      mg.timeLeft = Math.max(0, mg.timeLeft - 0.1);
      $("mg-timer").textContent = `⏱️ ${mg.timeLeft.toFixed(1)}s`;
      if (mg.timeLeft <= 0) finishMinigame(false);
    }, 100);
  }

  function handleCreditRushHit() {
    if (!mg.active || mg.type !== "credit_rush") return;
    const inZone = mg.cursorPos >= mg.zoneStart && mg.cursorPos <= (mg.zoneStart + mg.zoneWidth);
    if (inZone) {
      mg.score += 1;
      $("mg-score").textContent = `🎯 ${mg.score} / ${mg.target}`;
      if (mg.score >= mg.target) {
        finishMinigame(true);
      } else {
        mg.zoneStart = 12 + Math.floor(Math.random() * (76 - mg.zoneWidth));
        $("mg-credit-zone").style.left = `${mg.zoneStart}%`;
        $("mg-status-tag").textContent = `✓ TRÚNG NHỊP ${mg.score}!`;
      }
    } else {
      mg.timeLeft = Math.max(0, mg.timeLeft - 1.2);
      $("mg-status-tag").textContent = "✕ LỆCH NHỊP (-1.2s)";
    }
  }

  function spawnPblBugs(count) {
    const grid = $("mg-pbl-grid");
    if (!grid) return;
    const nodes = [...grid.querySelectorAll(".mg-node")];
    while (mg.pblBugs.size < count && mg.pblBugs.size < nodes.length) {
      const idx = Math.floor(Math.random() * nodes.length);
      if (!mg.pblBugs.has(idx)) {
        mg.pblBugs.add(idx);
        nodes[idx].classList.remove("ok");
        nodes[idx].classList.add("bug");
        nodes[idx].querySelector("small").textContent = "⚠ LỖI!";
      }
    }
  }

  function handlePblNodeClick(idx) {
    if (!mg.active || mg.type !== "pbl_debug") return;
    const node = $("mg-pbl-grid").querySelector(`.mg-node[data-idx="${idx}"]`);
    if (!node) return;
    if (mg.pblBugs.has(idx)) {
      mg.pblBugs.delete(idx);
      node.classList.remove("bug");
      node.classList.add("ok");
      node.querySelector("small").textContent = "✓ FIXED";
      mg.score += 1;
      $("mg-score").textContent = `🎯 ${mg.score} / ${mg.target}`;
      $("mg-status-tag").textContent = `✓ ĐÃ SỬA ${mg.score}/${mg.target}`;
      if (mg.score >= mg.target) {
        finishMinigame(true);
      } else {
        spawnPblBugs(Math.min(2, mg.target - mg.score));
      }
    } else {
      mg.timeLeft = Math.max(0, mg.timeLeft - 1.0);
      $("mg-status-tag").textContent = "✕ NHẦM MODULE (-1.0s)";
    }
  }

  async function claimMinigameReward() {
    if (!mg.finished || busy || !currentState) return;
    busy = true;
    const btn = $("btn-mg-claim");
    btn.disabled = true;
    try {
      let data;
      const payload = { player_id: currentPlayerId, game_type: mg.type, score: mg.score, won: mg.won };
      if (activeUseBackend) {
        data = await apiFetch("/api/game/minigame-reward", {
          method: "POST",
          body: JSON.stringify(payload)
        });
      } else {
        data = window.DUTOfflineEngine.minigameReward(payload);
      }
      currentState = data.state;
      closeMinigameModal();
      renderAll(data.message, data.rolled_delta);
      showToast(mg.won ? "🏆 Đã nhận thưởng Mini-game DUT!" : "Đã ghi nhận kết quả Mini-game.");
    } catch (err) {
      showToast(err.message);
    } finally {
      busy = false;
      btn.disabled = false;
    }
  }

  function openCodexModal(initialTab = null) {
    if (initialTab) activeCodexTab = initialTab;
    renderCodexModal();
    $("modal-codex").classList.remove("hidden");
  }

  function renderCodexModal() {
    const codex = loadCodex();
    const cat = getCatalogData();
    const uEnd = new Set(codex.endings);
    const uAch = new Set(codex.achievements);
    const uSto = new Set(codex.storylets);

    if ($("ct-end")) $("ct-end").textContent = `${uEnd.size}/${cat.endings.length || 25}`;
    if ($("ct-ach")) $("ct-ach").textContent = `${uAch.size}/${cat.achievements.length || 29}`;
    if ($("ct-sto")) $("ct-sto").textContent = `${uSto.size}/${cat.storylets.length || 148}`;

    document.querySelectorAll("#codex-tabs .codex-tab").forEach((t) => {
      t.classList.toggle("active", t.dataset.ctab === activeCodexTab);
    });

    const box = $("codex-content");
    box.innerHTML = "";

    if (activeCodexTab === "endings") {
      const grid = document.createElement("div");
      grid.className = "codex-grid";
      cat.endings.forEach((e) => {
        const ok = uEnd.has(e.id);
        const card = document.createElement("div");
        card.className = `codex-card ${ok ? `unlocked rarity-${e.rarity || "COMMON"}` : "locked"}`;
        card.innerHTML = `
          <div class="codex-card-head">
            <span class="rarity-pill ${e.rarity || "COMMON"}">${e.rarity || "COMMON"}</span>
            <span class="muted-xs">${ok ? "✓ Đã mở" : "🔒 Chưa mở"}</span>
          </div>
          <div class="codex-card-title">${ok ? `${e.icon || "🎓"} ${e.title}` : "🔒 ??? Kết cục bí ẩn"}</div>
          <div class="codex-card-desc">${ok ? e.desc : `Gợi ý: ${e.hint || "Hãy khám phá thêm các nhánh cốt truyện DUT!"}`}</div>
        `;
        grid.appendChild(card);
      });
      box.appendChild(grid);
    } else if (activeCodexTab === "achievements") {
      const grid = document.createElement("div");
      grid.className = "codex-grid";
      cat.achievements.forEach((a) => {
        const ok = uAch.has(a.id);
        const card = document.createElement("div");
        card.className = `codex-card ${ok ? "unlocked" : "locked"}`;
        card.innerHTML = `
          <div class="codex-card-head">
            <span style="font-size:20px">${ok ? a.icon : "🔒"}</span>
            <span class="muted-xs">${ok ? "✓ Đạt được" : "Chưa đạt"}</span>
          </div>
          <div class="codex-card-title">${a.title}</div>
          <div class="codex-card-desc">${a.desc}</div>
        `;
        grid.appendChild(card);
      });
      box.appendChild(grid);
    } else if (activeCodexTab === "storylets") {
      const filterBar = document.createElement("div");
      filterBar.className = "codex-filter-bar";
      const filters = [
        ["all", `Tất cả (${cat.storylets.length})`],
        ["CNTT", "💻 Độc quyền CNTT"],
        ["KTMT", "🧩 Độc quyền KTMT"],
        ["DTVT", "📡 Độc quyền ĐT-VT"],
        ["TDH", "🤖 Độc quyền TĐH"],
        ["CK", "⚙️ Độc quyền Cơ khí"],
        ["OT", "🏎️ Độc quyền Ô tô"],
        ["XDDD", "🏗️ Độc quyền Xây dựng"],
        ["KTHH", "🧪 Độc quyền Hóa/TP"],
        ["inter", "🤝 Liên ngành 8 Khoa"],
        ["arc", "⚡ Chiến dịch"],
        ["map2d", "🗺️ Bản đồ 2D"],
        ["npc", "💬 NPC"],
        ["butterfly", "🦋 Cánh bướm"]
      ];
      filters.forEach(([fid, flbl]) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = `codex-filter-pill${activeCodexStoryFilter === fid ? " active" : ""}`;
        b.textContent = flbl;
        b.addEventListener("click", () => {
          activeCodexStoryFilter = fid;
          renderCodexModal();
        });
        filterBar.appendChild(b);
      });
      box.appendChild(filterBar);

      const filtered = cat.storylets.filter((s) => {
        if (activeCodexStoryFilter === "all") return true;
        if (activeCodexStoryFilter === "CNTT") return s.major_tag === "CNTT";
        if (activeCodexStoryFilter === "KTMT") return s.major_tag === "KTMT";
        if (activeCodexStoryFilter === "DTVT") return s.major_tag === "DTVT";
        if (activeCodexStoryFilter === "TDH") return s.major_tag === "TDH";
        if (activeCodexStoryFilter === "CK") return s.major_tag === "CK";
        if (activeCodexStoryFilter === "OT") return s.major_tag === "OT";
        if (activeCodexStoryFilter === "XDDD") return s.major_tag === "XDDD";
        if (activeCodexStoryFilter === "KTHH") return s.major_tag === "KTHH";
        if (activeCodexStoryFilter === "inter") return Boolean(s.interdisciplinary);
        if (activeCodexStoryFilter === "arc") return Boolean(s.arc_id);
        if (activeCodexStoryFilter === "map2d") return Boolean(s.zone_id);
        if (activeCodexStoryFilter === "npc") return Boolean(s.npc_role);
        if (activeCodexStoryFilter === "butterfly") return Boolean(s.butterfly);
        return true;
      });

      const grid = document.createElement("div");
      grid.className = "codex-grid";
      filtered.forEach((s) => {
        const ok = uSto.has(s.id);
        const card = document.createElement("div");
        card.className = `codex-card ${ok ? "unlocked" : "locked"}`;
        const tag = s.interdisciplinary
          ? "🤝 Liên ngành DUT"
          : (s.major_tag
            ? `🎯 Ngành ${s.major_tag}`
            : (s.arc_id ? "⚡ Chiến dịch" : (s.zone_id ? "🗺️ Bản đồ 2D" : (s.npc_role ? "💬 NPC" : (s.butterfly ? "🦋 Cánh bướm" : "📖 Cốt truyện")))));
        card.innerHTML = `
          <div class="codex-card-head">
            <span class="rarity-pill ${s.major_tag ? "EPIC" : ""}">${tag}</span>
            <span class="muted-xs">${ok ? "✓ Đã gặp" : "Chưa gặp"}</span>
          </div>
          <div class="codex-card-title">${ok ? s.title : "🔒 Kịch bản chưa khám phá"}</div>
          <div class="codex-card-desc">${ok ? (s.description || "").slice(0, 115) + "..." : `${s.major_tag ? `Độc quyền ngành ${s.major_tag}` : `Chủ đề: ${s.category || "dut"}`} • Tiếp tục chơi để mở khóa!`}</div>
        `;
        grid.appendChild(card);
      });
      box.appendChild(grid);
    } else if (activeCodexTab === "challenges") {
      const grid = document.createElement("div");
      grid.className = "codex-grid";
      cat.seed_challenges.forEach((ch) => {
        const card = document.createElement("div");
        card.className = "challenge-card";
        card.innerHTML = `
          <div class="codex-card-title">${ch.title}</div>
          <div class="challenge-meta">
            <span class="challenge-tag">Ngành ${ch.major}</span>
            <span class="challenge-tag">Seed #${ch.seed}</span>
            <span class="challenge-tag">${ch.difficulty}</span>
          </div>
          <div class="codex-card-desc">${ch.desc}</div>
          <button type="button" class="btn btn-primary btn-sm">▶ Áp dụng Seed thử thách này</button>
        `;
        card.querySelector("button").addEventListener("click", () => {
          $("modal-codex").classList.add("hidden");
          backToSetup();
          if ($("input-world-seed")) $("input-world-seed").value = ch.seed;
          selectedMajorCode = ch.major;
          selectedOriginId = ch.origin_id;
          displayedOrigins = [...originsList];
          renderOriginCards();
          renderMajorCards();
          showToast(`🎲 Đã nạp ${ch.title} — Bấm 'Nhập học DUT ngay →' để bắt đầu!`);
        });
        grid.appendChild(card);
      });
      box.appendChild(grid);
    }
  }

  function openTimelineModal() {
    if (!currentState) return;
    const st = currentState;
    $("tl-title").textContent = `📜 Timeline Hành Trình — ${st.name} (${st.major})`;
    $("tl-subtitle").textContent = `Seed #${st.world_seed || "AUTO"} • ${st.origin_icon || "🎓"} ${st.origin_name || "Tiêu chuẩn"} • ${st.world_era_icon || "🌏"} ${st.world_era_short || "DUT"}`;
    const box = $("tl-content");
    const tl = Array.isArray(st.timeline) ? st.timeline : [];
    if (!tl.length) {
      box.innerHTML = `<div class="muted-xs">Chưa có cột mốc lớn nào được ghi nhận — hãy trải nghiệm các kỳ học, Chiến dịch và NPC!</div>`;
    } else {
      box.innerHTML = `<div class="tl-list">${tl.map((m) => `
        <div class="tl-item ${m.kind || ""}">
          <div class="tl-head">
            <div class="tl-item-title">${m.icon || "•"} ${m.title}</div>
            <span class="tl-item-sem">Năm ${m.year || Math.ceil((m.sem || 1) / 2)} • Kỳ ${m.sem || 1}</span>
          </div>
          ${m.detail ? `<div class="tl-item-detail">${m.detail}</div>` : ""}
        </div>
      `).join("")}</div>`;
    }
    $("modal-timeline").classList.remove("hidden");
  }

  async function triggerWrappedExport() {
    if (!currentState || !window.DUTWrappedExport) return;
    showToast("📸 Đang tạo ảnh DUT Wrapped độ phân giải cao...");
    try {
      await window.DUTWrappedExport.exportPoster(currentState);
      showToast("✅ Đã tải xuống ảnh tổng kết DUT Wrapped (.png)!");
    } catch (err) {
      showToast("Lỗi xuất ảnh: " + err.message);
    }
  }

  function openCurriculumModal() {
    if (!currentState) return;
    const major = majorsList.find((m) => m.code === currentState.major) || majorsList[0];
    if (!major) return;
    $("cur-title").textContent = `Khung chương trình: ${major.name}`;
    $("cur-subtitle").textContent = `Tổng yêu cầu tốt nghiệp: ${major.required_credits} tín chỉ • Thời gian chuẩn: ${major.max_semesters} kỳ`;
    const body = $("cur-content");
    body.innerHTML = "";
    const cur = major.curriculum || {};
    const semKeys = Object.keys(cur).map(Number).sort((a, b) => a - b);
    semKeys.forEach((s) => {
      const courses = cur[s] || cur[String(s)] || [];
      const sumTc = courses.reduce((acc, c) => acc + (c.credits || 0), 0);
      const card = document.createElement("div");
      card.className = `cur-sem-card${s === currentState.semester ? " cur-now" : ""}`;
      card.innerHTML = `
        <div class="cur-sem-head">
          <span>Học kỳ ${s} ${s === currentState.semester ? "• Đang học" : ""}</span>
          <span class="mono muted-xs">${sumTc} TC</span>
        </div>
        <div class="cur-course-list">
          ${courses.map((c) => `
            <div class="cur-course-row">
              <span>${c.name}</span>
              <span class="cur-tc-pill">${c.credits} TC</span>
            </div>
          `).join("")}
        </div>
      `;
      body.appendChild(card);
    });
    $("modal-curriculum").classList.remove("hidden");
  }

  function bindEvents() {
    document.querySelectorAll("#gender-segmented .seg-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("#gender-segmented .seg-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        selectedGender = btn.dataset.gender || "male";
      });
    });

    document.querySelectorAll("#act-tabs .act-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        document.querySelectorAll("#act-tabs .act-tab").forEach((t) => t.classList.remove("active"));
        tab.classList.add("active");
        const target = tab.dataset.tab;
        document.querySelectorAll(".tab-pane").forEach((p) => p.classList.add("hidden"));
        const pane = $(`tab-${target}`);
        if (pane) pane.classList.remove("hidden");
      });
    });

    const schoolSel = $("select-partner-school");
    if (schoolSel) {
      schoolSel.addEventListener("change", async () => {
        const code = schoolSel.value;
        if (!currentState || !currentPlayerId) return;
        try {
          let data;
          if (activeUseBackend) {
            data = await apiFetch("/api/game/select-school", {
              method: "POST",
              body: JSON.stringify({ player_id: currentPlayerId, school_code: code })
            });
          } else {
            data = window.DUTOfflineEngine.selectSchool({ player_id: currentPlayerId, school_code: code });
          }
          currentState = data.state;
          renderAll(null, null);
          showToast(`Đã chọn trường ghép đôi: ${code}`);
        } catch (err) {
          showToast(err.message);
        }
      });
    }

    document.querySelectorAll("#mode-segmented .seg-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        document.querySelectorAll("#mode-segmented .seg-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        modePreference = btn.dataset.mode;
        renderHealthIndicators();
        await loadMajors();
      });
    });

    if ($("btn-roll-seed")) {
      $("btn-roll-seed").addEventListener("click", () => {
        const s = Math.floor(100000000000 + Math.random() * 899999999999);
        if ($("input-world-seed")) $("input-world-seed").value = String(s);
        showToast(`🎲 Đã sinh World Seed mới: #${s}`);
      });
    }
    if ($("btn-roll-origins")) $("btn-roll-origins").addEventListener("click", rollThreeOrigins);
    if ($("btn-show-all-origins")) {
      $("btn-show-all-origins").addEventListener("click", () => {
        displayedOrigins = [...originsList];
        renderOriginCards();
      });
    }
    if ($("ui-seed-chip")) {
      $("ui-seed-chip").addEventListener("click", () => {
        if (!currentState || !currentState.world_seed) return;
        const txt = String(currentState.world_seed);
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(txt).catch(() => {});
        }
        showToast(`📋 Đã sao chép World Seed #${txt}`);
      });
    }
    $("btn-start-game").addEventListener("click", startNewGame);
    $("btn-resume").addEventListener("click", resumeSavedGame);
    $("btn-clear-save").addEventListener("click", () => {
      localStorage.removeItem(SESSION_KEY);
      localStorage.removeItem(STATE_SNAPSHOT_KEY);
      checkSavedSession();
      showToast("Đã xóa phiên lưu tạm.");
    });

    $("btn-home").addEventListener("click", backToSetup);
    if ($("btn-open-map2d")) $("btn-open-map2d").addEventListener("click", () => { if (window.DUTMap2D) window.DUTMap2D.open(); });
    $("btn-next-turn").addEventListener("click", handleNextTurn);
    $("btn-ping-health").addEventListener("click", async () => {
      await checkHealth();
      showToast(backendOnline ? "4 service Backend đang hoạt động ổn định!" : "Không thể kết nối đủ 4 service Backend.");
    });

    document.querySelectorAll(".action-card[data-action]").forEach((btn) => {
      btn.addEventListener("click", () => handleAction(btn.dataset.action));
    });
    if ($("btn-daily-story")) $("btn-daily-story").addEventListener("click", handleDailyStory);
    if ($("btn-open-curriculum")) $("btn-open-curriculum").addEventListener("click", openCurriculumModal);
    if ($("close-curriculum")) $("close-curriculum").addEventListener("click", () => $("modal-curriculum").classList.add("hidden"));
    if ($("btn-close-curriculum")) $("btn-close-curriculum").addEventListener("click", () => $("modal-curriculum").classList.add("hidden"));
    if ($("btn-jump-recovery")) {
      $("btn-jump-recovery").addEventListener("click", () => {
        switchMobileTab("actions");
        const lifeTab = document.querySelector('#act-tabs .act-tab[data-tab="life"]');
        if (lifeTab) lifeTab.click();
        const sellBtn = $("act-sell-items");
        if (sellBtn) sellBtn.scrollIntoView({ behavior: "smooth", block: "center" });
        showToast("Hãy làm thêm, thanh lý đồ, gia sư, vay bạn bè hoặc vòi tiền Ba Mẹ để hồi tiền!");
      });
    }

    // Theme Toggle (Dark / Light)
    if ($("btn-toggle-theme")) {
      $("btn-toggle-theme").addEventListener("click", () => {
        const nextTheme = document.body.classList.contains("dark-theme") ? "light" : "dark";
        applyTheme(nextTheme);
      });
    }

    // Settings Modal
    $("btn-settings").addEventListener("click", () => {
      $("cfg-api-url").value = cfg.apiUrl;
      $("cfg-logo-url").value = cfg.logoUrl;
      if ($("cfg-show-telemetry")) $("cfg-show-telemetry").checked = !!cfg.showTelemetry;
      $("modal-settings").classList.remove("hidden");
    });
    $("close-settings").addEventListener("click", () => $("modal-settings").classList.add("hidden"));
    $("btn-reset-cfg").addEventListener("click", async () => {
      saveConfig({ apiUrl: DEFAULT_API, logoUrl: "", showTelemetry: false });
      $("cfg-api-url").value = DEFAULT_API;
      $("cfg-logo-url").value = "";
      if ($("cfg-show-telemetry")) $("cfg-show-telemetry").checked = false;
      await checkHealth();
      await loadMajors();
      showToast("Đã khôi phục cấu hình mặc định.");
    });
    $("btn-save-cfg").addEventListener("click", async () => {
      saveConfig({
        apiUrl: $("cfg-api-url").value,
        logoUrl: $("cfg-logo-url").value,
        showTelemetry: $("cfg-show-telemetry") ? $("cfg-show-telemetry").checked : false
      });
      $("modal-settings").classList.add("hidden");
      await checkHealth();
      await loadMajors();
      showToast("Đã lưu cấu hình & kiểm tra lại kết nối.");
    });

    // v20 Mini-game Modal bindings
    if ($("btn-mg-credit")) $("btn-mg-credit").addEventListener("click", () => openMinigameModal("credit_rush"));
    if ($("btn-mg-pbl")) $("btn-mg-pbl").addEventListener("click", () => openMinigameModal("pbl_debug"));
    if ($("btn-mg-credit-hit")) $("btn-mg-credit-hit").addEventListener("pointerdown", (e) => { e.preventDefault(); handleCreditRushHit(); });
    if ($("btn-mg-claim")) $("btn-mg-claim").addEventListener("click", claimMinigameReward);
    if ($("close-minigame")) $("close-minigame").addEventListener("click", closeMinigameModal);
    if ($("btn-mg-cancel")) $("btn-mg-cancel").addEventListener("click", closeMinigameModal);
    window.addEventListener("keydown", (e) => {
      if (mg.active && mg.type === "credit_rush" && e.code === "Space") {
        e.preventDefault();
        handleCreditRushHit();
      }
    });

    // Ending Modal
    $("btn-play-again").addEventListener("click", () => {
      localStorage.removeItem(SESSION_KEY);
      localStorage.removeItem(STATE_SNAPSHOT_KEY);
      backToSetup();
    });
    $("btn-close-ending").addEventListener("click", () => $("modal-ending").classList.add("hidden"));
    if ($("btn-export-wrapped")) $("btn-export-wrapped").addEventListener("click", triggerWrappedExport);
    if ($("btn-ending-codex")) $("btn-ending-codex").addEventListener("click", () => { $("modal-ending").classList.add("hidden"); openCodexModal("endings"); });

    // v21 Codex & Timeline Modal bindings
    if ($("btn-open-codex")) $("btn-open-codex").addEventListener("click", () => openCodexModal());
    if ($("close-codex")) $("close-codex").addEventListener("click", () => $("modal-codex").classList.add("hidden"));
    if ($("btn-close-codex")) $("btn-close-codex").addEventListener("click", () => $("modal-codex").classList.add("hidden"));
    if ($("btn-reset-codex")) {
      $("btn-reset-codex").addEventListener("click", () => {
        localStorage.removeItem(CODEX_KEY);
        updateCodexTopBadge();
        renderCodexModal();
        showToast("Đã đặt lại toàn bộ tiến độ Codex & Thành tựu.");
      });
    }
    document.querySelectorAll("#codex-tabs .codex-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        activeCodexTab = tab.dataset.ctab || "endings";
        renderCodexModal();
      });
    });
    if ($("btn-open-timeline")) $("btn-open-timeline").addEventListener("click", openTimelineModal);
    if ($("close-timeline")) $("close-timeline").addEventListener("click", () => $("modal-timeline").classList.add("hidden"));
    if ($("btn-close-timeline")) $("btn-close-timeline").addEventListener("click", () => $("modal-timeline").classList.add("hidden"));
    if ($("btn-tl-export")) $("btn-tl-export").addEventListener("click", triggerWrappedExport);

    // v26 Left Column Tabs, Mobile Bottom Nav, Full Log Modal & Quick Shortcuts
    document.querySelectorAll("#left-tabs .left-tab").forEach((btn) => {
      btn.addEventListener("click", () => switchLeftTab(btn.dataset.ltab || "stats"));
    });
    document.querySelectorAll("#mobile-bottom-nav .mob-nav-btn").forEach((btn) => {
      btn.addEventListener("click", () => switchMobileTab(btn.dataset.mtab || "event"));
    });
    if ($("btn-expand-log")) $("btn-expand-log").addEventListener("click", openFullLogModal);
    document.querySelectorAll("#log-filters .log-fpill").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeLogFilter = btn.dataset.lfilter || "all";
        renderLifeLog(currentState);
      });
    });
    if ($("log-search-input")) {
      $("log-search-input").addEventListener("input", (e) => {
        logSearchQuery = e.target.value || "";
        renderLifeLog(currentState);
      });
    }
    if ($("close-full-log")) $("close-full-log").addEventListener("click", () => $("modal-full-log").classList.add("hidden"));
    if ($("btn-close-full-log")) $("btn-close-full-log").addEventListener("click", () => $("modal-full-log").classList.add("hidden"));

    const bindClick = (id, fn) => { if ($(id)) $(id).addEventListener("click", fn); };
    bindClick("btn-qt-map2d", () => { if (window.DUTMap2D) window.DUTMap2D.open(); });
    bindClick("btn-qt-codex", () => openCodexModal());
    bindClick("btn-qt-timeline", openTimelineModal);
    bindClick("btn-qt-curriculum", openCurriculumModal);
    bindClick("btn-mob-map2d", () => { if (window.DUTMap2D) window.DUTMap2D.open(); });
    bindClick("btn-mob-codex", () => openCodexModal());
    bindClick("btn-mob-timeline", openTimelineModal);
    bindClick("btn-open-save-mgr", openSaveManagerModal);
    bindClick("btn-mob-save-mgr", openSaveManagerModal);
    bindClick("close-save-mgr", () => $("modal-save-mgr").classList.add("hidden"));
    bindClick("btn-close-save-mgr", () => $("modal-save-mgr").classList.add("hidden"));
    bindClick("btn-export-backup-file", exportBackupJsonFile);
    bindClick("btn-import-backup-file", () => { if ($("input-import-backup-file")) $("input-import-backup-file").click(); });
    if ($("input-import-backup-file")) {
      $("input-import-backup-file").addEventListener("change", (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = async () => {
          try {
            const parsed = JSON.parse(String(reader.result || "{}"));
            await applyImportedBackup(parsed, file.name);
          } catch (err) {
            showToast("Lỗi nhập file Backup: " + err.message);
          } finally {
            e.target.value = "";
          }
        };
        reader.readAsText(file, "utf-8");
      });
    }
    bindClick("btn-copy-save-code", copyBackupCode);
    bindClick("btn-restore-save-code", restoreFromBackupCode);

    // v26.1 Mobile Horizontal Swipe between 4 Bottom Nav Tabs (event <-> actions <-> profile <-> log)
    const mobTabsOrder = ["event", "actions", "profile", "log"];
    const gameSec = $("screen-game");
    if (gameSec) {
      let swX = 0, swY = 0, swValid = false;
      gameSec.addEventListener("touchstart", (e) => {
        if (window.innerWidth > 960 || e.touches.length !== 1) { swValid = false; return; }
        const t = e.target;
        if (t && t.closest && t.closest("input, select, textarea, .mobile-mini-hud")) { swValid = false; return; }
        swX = e.touches[0].clientX;
        swY = e.touches[0].clientY;
        swValid = true;
      }, { passive: true });
      gameSec.addEventListener("touchend", (e) => {
        if (!swValid || window.innerWidth > 960 || !e.changedTouches || !e.changedTouches.length) return;
        swValid = false;
        const dx = e.changedTouches[0].clientX - swX;
        const dy = e.changedTouches[0].clientY - swY;
        if (Math.abs(dx) < 62 || Math.abs(dx) < Math.abs(dy) * 1.45) return;
        const curTab = gameSec.dataset.mobileTab || "event";
        const idx = mobTabsOrder.indexOf(curTab);
        if (idx < 0) return;
        const nextIdx = dx < 0 ? Math.min(mobTabsOrder.length - 1, idx + 1) : Math.max(0, idx - 1);
        if (nextIdx !== idx) switchMobileTab(mobTabsOrder[nextIdx]);
      }, { passive: true });
    }

    // v26.1 Desktop Keyboard Shortcuts (1/2/3 pick choice, Enter next turn, M toggle 2D Map)
    window.addEventListener("keydown", (e) => {
      if (!currentState || $("screen-game").classList.contains("hidden")) return;
      if (e.target && /^(INPUT|TEXTAREA|SELECT)$/i.test(e.target.tagName)) return;
      const anyModalOpen = [...document.querySelectorAll(".modal")].some((m) => !m.classList.contains("hidden"));
      if (anyModalOpen || mg.active) return;
      if (window.DUTMap2D && window.DUTMap2D.isOpen()) return;
      if (e.key === "m" || e.key === "M") {
        e.preventDefault();
        if (window.DUTMap2D) window.DUTMap2D.open();
        return;
      }
      if (currentState.pending_event && ["1", "2", "3"].includes(e.key)) {
        const idx = Number(e.key) - 1;
        const btns = document.querySelectorAll("#ev-choices .choice-btn");
        if (btns[idx] && !btns[idx].disabled) {
          e.preventDefault();
          btns[idx].click();
        }
        return;
      }
      if (!currentState.pending_event && e.key === "Enter") {
        const nt = $("btn-next-turn");
        if (nt && !nt.disabled) {
          e.preventDefault();
          handleNextTurn();
        }
      }
    });
  }


  // Bridge for 2D DUT Campus Map
  window.DUTApp = {
    hasActivePlayer: () => Boolean(currentState && currentPlayerId),
    getPlayer: () => currentState,
    hasPendingEvent: () => Boolean(currentState && currentState.pending_event),
    nextTurn: async () => { await handleNextTurn(); },
    dailyStory: async () => { await handleDailyStory(); },
    triggerMapHotspot: async (zoneId) => handleMapHotspot(zoneId),
    openMinigame: (gameType) => openMinigameModal(gameType),
    runAction: async (action) => {
      if (busy || !currentState) return { ok: false, error: "Chưa có hồ sơ sinh viên đang chơi." };
      busy = true;
      try {
        let data;
        const schoolCode = action === "date_romance" ? "UED" : ($("select-partner-school") ? $("select-partner-school").value : undefined);
        if (activeUseBackend) {
          data = await apiFetch("/api/game/action", {
            method: "POST",
            body: JSON.stringify({ player_id: currentPlayerId, action, school_code: schoolCode })
          });
        } else {
          data = window.DUTOfflineEngine.doAction({ player_id: currentPlayerId, action, school_code: schoolCode });
        }
        currentState = data.state;
        renderAll(data.message, data.rolled_delta);
        return { ok: true, message: data.message };
      } catch (err) {
        return { ok: false, error: err.message };
      } finally {
        busy = false;
      }
    }
  };

  async function init() {
    const savedTheme = localStorage.getItem(THEME_KEY) || "dark";
    applyTheme(savedTheme);
    applyTelemetryVisibility();
    applyLogos();
    bindEvents();
    updateCodexTopBadge();
    checkSavedSession();
    await checkHealth();
    await loadMajors();
    if (!backendOnline && IS_HTTP_ORIGIN) {
      setTimeout(async () => {
        const ok = await checkHealth();
        if (ok) await loadMajors();
      }, 1800);
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})();
