/* ============================================================================
   DUT LIFE SIMULATOR — LIVING 2D CAMPUS MAP (v20.0)
   • Custom 2D campus map (assets/dut_map_2d_custom.png, 1024 x 927)
   • Dynamic Event Hotspots (🟡 Opportunity / 🔴 Trouble / 🟣 Secret Night)
   • Real-time Weather (Sunny / Hot Lao / Rain / Storm) & Day-Sunset-Night Cycle
   • Streetlights & Building Glow at Night • Quick Mini-game Triggers
   ============================================================================ */
(function () {
  "use strict";

  const IMG_W = 1024, IMG_H = 927;

  const ZONES_2D = [
    {
      id: "cong_chinh", name: "Cổng chính", x: 638, y: 845, r: 40, color: "#ef4444", light: true,
      desc: "Cổng chính 54 Nguyễn Lương Bằng — biểu tượng quen thuộc của Trường Đại học Bách Khoa (ĐH Đà Nẵng), nơi khởi đầu hành trình sinh viên và kết nối ra trục đường lớn đi trung tâm thành phố.",
      actions: [
        { label: "✨ Cốt truyện đời thường", type: "daily_story", primary: true },
        { label: "💼 Đi làm thêm", type: "action", action: "part_time" }
      ]
    },
    {
      id: "can_tin", name: "Căn tin Bách Khoa", x: 565, y: 750, r: 36, color: "#f59e0b", light: true,
      desc: "Điểm nạp năng lượng quen thuộc ngay gần cổng chính với đủ món ăn sáng, cơm trưa sinh viên, cà phê và trà tắc — chỗ tụ tập rôm rả của anh em giữa các ca học.",
      actions: [
        { label: "🍜 Ăn uống hồi sức (0đ)", type: "action", action: "rest", primary: true },
        { label: "🤝 Gặp bạn bè", type: "action", action: "hangout_friends" }
      ]
    },
    {
      id: "khu_l", name: "Khu L (Trung tâm Học liệu)", x: 556, y: 638, r: 40, color: "#0ea5e9", light: true,
      desc: "Trung tâm Học liệu & Truyền thông (Learning Resource Center) hiện đại, mát mẻ, có kho giáo trình phong phú cùng không gian tự học, chạy đồ án PBL và ôn thi cực kỳ lý tưởng.",
      actions: [
        { label: "📚 Tự học (0đ)", type: "action", action: "study", primary: true }
      ]
    },
    {
      id: "nha_xe_b", name: "Nhà xe Khu B", x: 478, y: 555, r: 34, color: "#38bdf8",
      desc: "Bãi giữ xe lớn nằm phía Tây Nam Khu B, luôn tấp nập sinh viên gửi xe trước giờ vào giảng đường Khu B, Khu F và Khu H.",
      actions: [
        { label: "💼 Đi làm thêm", type: "action", action: "part_time", primary: true }
      ]
    },
    {
      id: "khu_b", name: "Khu B", x: 546, y: 474, r: 36, color: "#60a5fa", light: true,
      desc: "Tòa nhà 3 tầng mang dấu ấn kiến trúc cổ điển của DUT với mặt tiền ốp đá tự nhiên, hai ô cửa tròn đặc trưng và hành lang lam chắn nắng quen thuộc.",
      actions: [
        { label: "📖 Tự học (0đ)", type: "action", action: "study", primary: true },
        { label: "🤝 Gặp bạn bè", type: "action", action: "hangout_friends" }
      ]
    },
    {
      id: "hoi_truong_f", name: "Hội trường F", x: 499, y: 407, r: 32, color: "#fb923c", light: true,
      desc: "Hội trường lớn trung tâm của trường, nơi diễn ra lễ khai giảng, trao bằng tốt nghiệp, hội thảo khoa học, BKDN Techshow và các đêm văn nghệ sinh viên.",
      actions: [
        { label: "🎸 Hoạt động CLB / Hội thảo (0đ)", type: "action", action: "join_club", primary: true }
      ]
    },
    {
      id: "khu_f", name: "Khu F", x: 444, y: 341, r: 38, color: "#818cf8", light: true,
      desc: "Dãy giảng đường lớn gắn liền với truyền thuyết leo cầu thang của dân Bách Khoa — nơi diễn ra phần lớn các lớp lý thuyết, thi học kỳ và chấm phản biện đồ án.",
      actions: [
        { label: "🎓 Vào lớp / Sự kiện kỳ", type: "next_or_event", primary: true },
        { label: "⚡ Mini-game Săn Tín Chỉ", type: "minigame", game: "credit_rush" },
        { label: "📚 Tự học (0đ)", type: "action", action: "study" }
      ]
    },
    {
      id: "khu_c", name: "Khu C", x: 686, y: 360, r: 48, color: "#34d399", light: true,
      desc: "Tổ hợp Khu C (C1–C5) hình chữ U kết hợp phòng thí nghiệm chuyên ngành và giảng đường thực hành — điểm hẹn quen thuộc cho các buổi đo mạch, thí nghiệm và báo cáo PBL.",
      actions: [
        { label: "🔬 Thực hành Lab (0đ)", type: "action", action: "study", primary: true },
        { label: "🔌 Mini-game Gỡ Bug / Nối Mạch", type: "minigame", game: "pbl_debug" },
        { label: "🧑‍🏫 Gia sư (+Tiền)", type: "action", action: "tutoring" }
      ]
    },
    {
      id: "khu_e1", name: "Khu E1", x: 669, y: 79, r: 30, color: "#fbbf24",
      desc: "Dãy nhà 3 tầng nằm phía Bắc Tòa S, tập trung phòng học, văn phòng bộ môn và không gian hướng dẫn đồ án của các khoa kỹ thuật.",
      actions: [
        { label: "👨‍🏫 Gặp giảng viên (0đ)", type: "action", action: "visit_teacher", primary: true },
        { label: "📚 Tự học (0đ)", type: "action", action: "study" }
      ]
    },
    {
      id: "khu_e", name: "Khu E1 / E2", x: 747, y: 179, r: 36, color: "#fbbf24", light: true,
      desc: "Khu giảng đường & văn phòng khoa nằm sát Tòa S và hướng ra đường Ngô Sĩ Liên, nổi bật với tường vàng kem, hệ lam dọc hiện đại và nơi sinh viên thường lên gặp thầy cô thông bài.",
      actions: [
        { label: "👨‍🏫 Gặp giảng viên (0đ)", type: "action", action: "visit_teacher", primary: true },
        { label: "📚 Tự học (0đ)", type: "action", action: "study" }
      ]
    },
    {
      id: "nha_s", name: "Nhà S", x: 696, y: 130, r: 34, color: "#22d3ee", light: true,
      desc: "Tòa nhà Thông minh (Smart Building) cao tầng hiện đại bậc nhất khuôn viên DUT với mặt kính xanh nổi bật, tích hợp phòng lab công nghệ cao, trung tâm nghiên cứu và không gian sáng tạo.",
      actions: [
        { label: "💻 Tự học / Nghiên cứu (0đ)", type: "action", action: "study", primary: true },
        { label: "🔌 Mini-game Gỡ Bug / Nối Mạch", type: "minigame", game: "pbl_debug" },
        { label: "🎸 Hoạt động CLB (0đ)", type: "action", action: "join_club" }
      ]
    },
    {
      id: "khu_a", name: "Khu A", x: 523, y: 129, r: 40, color: "#ef4444", light: true,
      desc: "Khu nhà hành chính — hiệu bộ trung tâm của Trường ĐH Bách Khoa Đà Nẵng, nơi đặt Phòng Đào tạo, Phòng Công tác Sinh viên và sân tổ chức DUT Job Fair, Hiến máu nhân đạo.",
      actions: [
        { label: "✨ Cốt truyện đời thường", type: "daily_story", primary: true },
        { label: "⚡ Mini-game Săn Tín Chỉ", type: "minigame", game: "credit_rush" },
        { label: "🎸 Hoạt động CLB (0đ)", type: "action", action: "join_club" }
      ]
    },
    {
      id: "khu_g", name: "Khu G1 / G2", x: 520, y: 50, r: 34, color: "#94a3b8",
      desc: "Dãy nhà G1 – G2 nằm phía Bắc Khu A, yên tĩnh và nhiều cây xanh, phục vụ các phòng thực hành, chuyên đề và lớp học nhóm nhỏ.",
      actions: [
        { label: "📚 Tự học (0đ)", type: "action", action: "study", primary: true }
      ]
    },
    {
      id: "tram_y_te", name: "Căn tin phía Bắc / Khu G2", x: 607, y: 61, r: 26, color: "#f87171",
      desc: "Khu dịch vụ ăn uống và nghỉ chân gần Khu A – G2 – E1, tiện lợi cho sinh viên học ở khu vực phía Bắc khuôn viên nghỉ ngơi hồi sức.",
      actions: [
        { label: "🩺 Nghỉ ngơi hồi sức (0đ)", type: "action", action: "rest", primary: true }
      ]
    },
    {
      id: "khu_k", name: "Khu K", x: 188, y: 79, r: 38, color: "#60a5fa",
      desc: "Khu vực phía Tây Bắc khuôn viên gần các xưởng thực hành kỹ thuật, nơi sinh viên cơ khí, điện và tự động hóa rèn luyện tay nghề thực tế.",
      actions: [
        { label: "🔧 Thực hành (0đ)", type: "action", action: "study", primary: true }
      ]
    },
    {
      id: "khu_p_i", name: "Khu P / Khu I", x: 325, y: 110, r: 38, color: "#38bdf8",
      desc: "Cụm nhà P và I nằm cạnh Khu D, tập trung các phòng thực hành thí nghiệm và không gian nghiên cứu chuyên sâu của các khoa kỹ thuật.",
      actions: [
        { label: "📚 Tự học (0đ)", type: "action", action: "study", primary: true }
      ]
    },
    {
      id: "khu_d", name: "Khu D", x: 343, y: 173, r: 36, color: "#fb923c",
      desc: "Khu xưởng và phòng thí nghiệm trọng điểm phía Tây Khu A — nơi sinh viên tiếp xúc trực tiếp với máy móc, thiết bị công nghiệp và lắp ráp mô hình.",
      actions: [
        { label: "🔧 Thực hành (0đ)", type: "action", action: "study", primary: true },
        { label: "💼 Đi làm thêm", type: "action", action: "part_time" }
      ]
    },
    {
      id: "khu_n", name: "Khu N", x: 172, y: 308, r: 38, color: "#f97316",
      desc: "Nhánh giảng đường nối dài về phía Tây từ Khu H, thoáng mát và yên tĩnh, chuyên phục vụ các lớp học phần cơ sở và chuyên ngành.",
      actions: [
        { label: "📚 Vào học Khu N (0đ)", type: "action", action: "study", primary: true }
      ]
    },
    {
      id: "khu_h", name: "Khu H", x: 368, y: 304, r: 38, color: "#f97316", light: true,
      desc: "Tòa nhà giảng đường 5 tầng nối liền với Khu N, nổi bật với mái đỏ đặc trưng ôm lấy bãi đất rộng phía Tây Nam trường.",
      actions: [
        { label: "📚 Vào học Khu H (0đ)", type: "action", action: "study", primary: true },
        { label: "🎓 Sự kiện kỳ học", type: "next_or_event" }
      ]
    },
    {
      id: "khu_m", name: "Khu M", x: 323, y: 524, r: 38, color: "#a3e635",
      desc: "Khu nhà nằm phía Nam bãi đất trống, tách biệt và yên tĩnh — phù hợp cho các buổi học nhóm, ôn đề cương hoặc làm đồ án tập trung.",
      actions: [
        { label: "📚 Tự học Khu M (0đ)", type: "action", action: "study", primary: true }
      ]
    },
    {
      id: "cong_phu_c", name: "Cổng phụ C", x: 767, y: 319, r: 30, color: "#a78bfa", light: true,
      desc: "Cổng phụ trên đường Ngô Sĩ Liên ngay sát Khu C3, lối đi tắt quen thuộc sang khu trọ sinh viên Hòa Khánh và Ký túc xá đối diện.",
      actions: [
        { label: "💼 Đi làm thêm", type: "action", action: "part_time", primary: true }
      ]
    },
    {
      id: "cong_phu_b", name: "Cổng phụ B", x: 772, y: 472, r: 30, color: "#a78bfa", light: true,
      desc: "Cổng phụ đường Ngô Sĩ Liên gần Khu B và Khu C2 — thiên đường hàng quán ăn vặt, quán net, tiệm in ấn và khu trọ sầm uất của sinh viên DUT.",
      actions: [
        { label: "💼 Đi làm thêm", type: "action", action: "part_time", primary: true },
        { label: "🎮 Chơi game (0đ)", type: "action", action: "play_game" }
      ]
    },
    {
      id: "ktx", name: "Ký túc xá", x: 943, y: 324, r: 64, color: "#6366f1", light: true,
      desc: "Khu Ký túc xá sinh viên ĐH Bách Khoa nằm ngay bên kia đường Ngô Sĩ Liên (đối diện Cổng phụ C & B) — nơi nghỉ ngơi, giao lưu bạn cùng phòng và chạy deadline xuyên đêm.",
      actions: [
        { label: "🛌 Nghỉ ngơi hồi sức (0đ)", type: "action", action: "rest", primary: true },
        { label: "🎮 Chơi game (0đ)", type: "action", action: "play_game" },
        { label: "🤝 Gặp bạn cùng phòng", type: "action", action: "hangout_friends" }
      ]
    },
    {
      id: "khoa_gdtc", name: "Khoa Giáo dục Thể chất", x: 932, y: 111, r: 64, color: "#22c55e",
      desc: "Khu thể thao và sân bóng đá của Khoa Giáo dục Thể chất nằm phía Bắc Ký túc xá — địa điểm học thể chất, rèn luyện thể lực và tổ chức giải bóng đá truyền thống giữa các khoa.",
      actions: [
        { label: "⚽ Đá bóng / Khoa GDTC", type: "action", action: "exercise", primary: true },
        { label: "🤝 Giao lưu đá bóng", type: "action", action: "hangout_friends" }
      ]
    },
    {
      id: "cong_ued", name: "UED", x: 810, y: 855, r: 42, color: "#f472b6", light: true,
      desc: "Hướng đường Nguyễn Lương Bằng – Tôn Đức Thắng dẫn sang Trường Đại học Sư phạm (UED) sát vách — địa điểm hẹn hò huyền thoại của cặp đôi Bách Khoa × Sư Phạm.",
      actions: [
        { label: "💖 Hẹn hò UED", type: "action", action: "date_romance", primary: true }
      ]
    }
  ];

  const HOTSPOT_STYLE = {
    opportunity: { color: "#facc15", glow: "rgba(250,204,21,0.42)", badge: "🟡 CƠ HỘI", icon: "🟡" },
    trouble:     { color: "#f87171", glow: "rgba(239,68,68,0.42)",  badge: "🔴 BIẾN CỐ", icon: "🔴" },
    secret:      { color: "#c084fc", glow: "rgba(192,132,252,0.45)", badge: "🟣 BÍ MẬT", icon: "🟣" }
  };

  const st = {
    initialized: false,
    running: false,
    rafId: null,
    canvas: null,
    ctx: null,
    img: null,
    imgReady: false,
    zoom: 1.0,
    offsetX: 0,
    offsetY: 0,
    followPlayer: false,
    showPins: true,
    showWeatherFx: true,
    px: 638,
    py: 825,
    facing: -Math.PI / 2,
    targetX: null,
    targetY: null,
    clickRipple: 0,
    walkPhase: 0,
    keys: Object.create(null),
    dragging: false,
    dragMoved: false,
    lastMouseX: 0,
    lastMouseY: 0,
    hoverZone: null,
    activeZone: null,
    lastTime: 0,
    toastTimer: null,
    // v20 Living Campus state
    weather: { id: "sunny", name: "Nắng đẹp Đà Nẵng", icon: "☀️", effect: "" },
    timeOfDay: { id: "morning", name: "Buổi sáng", icon: "🌅" },
    hotspots: [],
    hotspotUsed: 0,
    hotspotMax: 3,
    rainDrops: [],
    lightningFlash: 0,
    nextLightningAt: 0
  };

  function $(id) { return document.getElementById(id); }

  function initRainParticles() {
    st.rainDrops = [];
    for (let i = 0; i < 165; i++) {
      st.rainDrops.push({
        x: Math.random() * 1920,
        y: Math.random() * 1080,
        len: 10 + Math.random() * 14,
        speed: 440 + Math.random() * 280,
        alpha: 0.25 + Math.random() * 0.45
      });
    }
  }

  function showToast2D(msg) {
    const el = $("m2d-toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.remove("hidden");
    clearTimeout(st.toastTimer);
    st.toastTimer = setTimeout(() => el.classList.add("hidden"), 3200);
  }

  function fitMapToScreen() {
    if (!st.canvas) return;
    const w = st.canvas.clientWidth || window.innerWidth;
    const h = st.canvas.clientHeight || window.innerHeight;
    const padX = 28, padY = 82;
    const zx = (w - padX * 2) / IMG_W;
    const zy = (h - padY * 2) / IMG_H;
    st.zoom = Math.max(0.45, Math.min(2.4, Math.min(zx, zy)));
    st.offsetX = (w - IMG_W * st.zoom) / 2;
    st.offsetY = (h - IMG_H * st.zoom) / 2 + 12;
  }

  function centerOn(ix, iy, targetZoom) {
    if (!st.canvas) return;
    const w = st.canvas.clientWidth || window.innerWidth;
    const h = st.canvas.clientHeight || window.innerHeight;
    if (typeof targetZoom === "number") st.zoom = Math.max(0.5, Math.min(4.5, targetZoom));
    st.offsetX = w / 2 - ix * st.zoom;
    st.offsetY = h / 2 - iy * st.zoom;
    clampPan();
  }

  function screenToImg(sx, sy) {
    return {
      x: (sx - st.offsetX) / st.zoom,
      y: (sy - st.offsetY) / st.zoom
    };
  }

  function clampPan() {
    if (!st.canvas) return;
    const w = window.innerWidth || 1024;
    const h = window.innerHeight || 768;
    const mapW = IMG_W * st.zoom;
    const mapH = IMG_H * st.zoom;
    const margin = 90;
    if (mapW <= w - 40) {
      st.offsetX = (w - mapW) / 2;
    } else {
      st.offsetX = Math.max(w - mapW - margin, Math.min(margin, st.offsetX));
    }
    if (mapH <= h - 100) {
      st.offsetY = (h - mapH) / 2 + 10;
    } else {
      st.offsetY = Math.max(h - mapH - margin, Math.min(margin + 30, st.offsetY));
    }
  }

  function closeMobileDrawers() {
    closeMobileDrawers();
  }

  function getActiveHotspotForZone(zoneId) {
    return (st.hotspots || []).find((h) => h.zone_id === zoneId && !h.claimed) || null;
  }

  function renderHotspotsHud() {
    const box = $("m2d-hotspots-list");
    const cntEl = $("m2d-hs-quota");
    if (cntEl) cntEl.textContent = `Còn ${Math.max(0, st.hotspotMax - st.hotspotUsed)}/${st.hotspotMax} lượt/kỳ`;
    if (!box) return;
    const active = (st.hotspots || []).filter((h) => !h.claimed);
    if (!active.length) {
      box.innerHTML = `<div class="m2d-hs-empty">Đã khám phá hết điểm sự kiện lượt này! Qua giai đoạn mới để sinh sự kiện mới.</div>`;
      return;
    }
    box.innerHTML = "";
    active.forEach((h) => {
      const z = ZONES_2D.find((item) => item.id === h.zone_id);
      const sty = HOTSPOT_STYLE[h.kind] || HOTSPOT_STYLE.opportunity;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `m2d-hs-item hs-${h.kind || "opportunity"}`;
      btn.innerHTML = `
        <span class="m2d-hs-dot">${sty.icon}</span>
        <span class="m2d-hs-text">
          <strong>${z ? z.name : h.zone_id}</strong>
          <small>${h.night_only ? "🌙 Đêm • " : ""}${String(h.label || "").replace(/^[^\]]+\]\s*/, "")}</small>
        </span>
      `;
      btn.addEventListener("click", () => moveToZone2D(h.zone_id));
      box.appendChild(btn);
    });
  }

  function syncStats2D(player) {
    const strip = $("m2d-stats-strip");
    if (!player) {
      st.weather = { id: "sunny", name: "Nắng đẹp Đà Nẵng", icon: "☀️", effect: "" };
      st.timeOfDay = { id: "morning", name: "Buổi sáng", icon: "🌅" };
      st.hotspots = [];
      if (strip) strip.innerHTML = `<span class="m2d-stat-pill">Sơ đồ 2D • ĐH Bách Khoa - ĐH Đà Nẵng</span>`;
      renderHotspotsHud();
      return;
    }
    st.weather = player.weather || st.weather;
    st.timeOfDay = player.time_of_day || st.timeOfDay;
    st.hotspots = Array.isArray(player.map_hotspots) ? player.map_hotspots : [];
    st.hotspotUsed = Number(player.map_hotspot_count_sem || 0);
    st.hotspotMax = Number(player.max_map_hotspot_per_sem || 3);

    if (strip) {
      const fmtM = (n) => Math.round(n || 0).toLocaleString("vi-VN") + "đ";
      strip.innerHTML = `
        <span class="m2d-stat-pill"><b>Kỳ ${player.semester}</b> • ${player.major}</span>
        <span class="m2d-stat-pill env" title="${st.weather.effect || ""}">${st.timeOfDay.icon || "🌅"} ${st.timeOfDay.name || ""} • ${st.weather.icon || "☀️"} ${st.weather.name || ""}</span>
        <span class="m2d-stat-pill money">Tiền: <b>${fmtM(player.money)}</b></span>
        <span class="m2d-stat-pill health">SK: <b>${Math.round(player.health)}</b></span>
        <span class="m2d-stat-pill smarts">HL: <b>${Math.round(player.smarts)}</b></span>
        <span class="m2d-stat-pill">AL: <b>${Math.round(player.stress)}</b></span>
      `;
    }
    renderHotspotsHud();
    if (st.activeZone) renderInteractCard2D(st.activeZone);
  }

  function updateActiveZone2D() {
    let nearest = null;
    let bestD = Infinity;
    for (const z of ZONES_2D) {
      const d = Math.hypot(st.px - z.x, st.py - z.y);
      if (d <= z.r && d < bestD) {
        bestD = d;
        nearest = z;
      }
    }
    const lbl = $("m2d-zone-label");
    if (lbl) {
      const hs = nearest ? getActiveHotspotForZone(nearest.id) : null;
      lbl.textContent = nearest
        ? `📍 ${nearest.name}${hs ? " • ✨ CÓ SỰ KIỆN!" : ""}`
        : `📍 ĐH Bách Khoa • ${st.timeOfDay.icon || ""} ${st.weather.icon || ""}`;
    }
    if (nearest !== st.activeZone) {
      st.activeZone = nearest;
      renderInteractCard2D(nearest);
    }
  }

  function renderInteractCard2D(zone) {
    const card = $("m2d-interact-card");
    if (!card) return;
    if (!zone) {
      card.classList.add("hidden");
      return;
    }
    const hs = getActiveHotspotForZone(zone.id);
    $("m2d-interact-title").textContent = hs ? `${zone.name} • ${(HOTSPOT_STYLE[hs.kind] || HOTSPOT_STYLE.opportunity).badge}` : zone.name;
    const descEl = $("m2d-interact-desc");
    if (descEl) {
      descEl.textContent = hs ? `${hs.label} — ${zone.desc || ""}` : (zone.desc || "");
      descEl.classList.toggle("hidden", !descEl.textContent);
    }
    const box = $("m2d-interact-actions");
    box.innerHTML = "";
    const actionsToRender = [];
    if (hs) {
      actionsToRender.push({
        label: `🎯 Khám phá sự kiện khu vực`,
        type: "map_hotspot",
        zone_id: zone.id,
        hotspot: true
      });
    }
    const curPlayer = (window.DUTApp && window.DUTApp.getPlayer) ? window.DUTApp.getPlayer() : null;
    zone.actions.forEach((a) => {
      if (zone.id === "cong_ued" && a.action === "date_romance" && curPlayer) {
        const hasP = Boolean(curPlayer.partner_school);
        const isUedP = hasP && String(curPlayer.partner_school).includes("UED");
        const pCnt = curPlayer.partner_count ?? (hasP ? 1 : 0);
        const maxP = curPlayer.max_partners ?? 2;
        if (isUedP) {
          actionsToRender.push({ ...a, label: "💖 Hẹn hò người yêu UED" });
        } else if (!hasP && pCnt < maxP) {
          actionsToRender.push({ ...a, label: "💖 Làm quen sinh viên UED" });
        } else if (hasP) {
          actionsToRender.push({ label: "🚶 Dạo phố DUT ↔ UED (Thư giãn 0đ)", type: "action", action: "rest", primary: true });
        } else {
          actionsToRender.push({ label: "🚶 Dạo phố DUT ↔ UED (Đã đủ 2/2 mối tình)", type: "action", action: "rest", primary: true });
        }
      } else {
        actionsToRender.push(a);
      }
    });

    actionsToRender.forEach((act, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "m2d-btn" + (act.hotspot ? " m2d-btn-hotspot" : (act.primary ? " m2d-btn-primary" : (act.type === "minigame" ? " m2d-btn-green" : "")));
      btn.textContent = idx === 0 ? `[F] ${act.label}` : act.label;
      btn.addEventListener("click", () => triggerAction2D(act));
      box.appendChild(btn);
    });
    card.classList.remove("hidden");
  }

  async function triggerAction2D(act) {
    const bridge = window.DUTApp;
    if (!bridge || !bridge.hasActivePlayer()) {
      showToast2D(`✨ ${act.label} (Hãy nhập học trước để tương tác!)`);
      return;
    }
    if (act.type === "map_hotspot") {
      if (bridge.hasPendingEvent()) {
        showToast2D("📋 Hãy xử lý sự kiện đang chờ ở màn hình chính trước!");
        return;
      }
      const res = await bridge.triggerMapHotspot(act.zone_id);
      if (res && res.ok) {
        closeMap2D();
      } else if (res && res.error) {
        showToast2D(`⚠️ ${res.error}`);
      }
      return;
    }
    if (act.type === "minigame") {
      closeMap2D();
      if (bridge.openMinigame) bridge.openMinigame(act.game);
      return;
    }
    if (act.type === "next_or_event") {
      closeMap2D();
      if (bridge.hasPendingEvent()) showToast2D("📋 Bạn đang có sự kiện cần xử lý!");
      else await bridge.nextTurn();
      return;
    }
    if (act.type === "daily_story") {
      closeMap2D();
      await bridge.dailyStory();
      return;
    }
    if (act.type === "action") {
      const res = await bridge.runAction(act.action);
      if (res && res.ok) {
        syncStats2D(bridge.getPlayer());
        showToast2D(`✅ ${res.message || act.label}`);
      } else if (res && res.error) {
        showToast2D(`⚠️ ${res.error}`);
      }
    }
  }

  function moveToZone2D(zoneId) {
    const z = ZONES_2D.find((item) => item.id === zoneId);
    if (!z) return;
    st.px = z.x;
    st.py = z.y;
    st.targetX = null;
    st.targetY = null;
    centerOn(z.x, z.y, Math.max(st.zoom, 1.45));
    updateActiveZone2D();
    if ($("m2d-hotspots-panel")) $("m2d-hotspots-panel").classList.remove("m2d-open");
    if ($("m2d-zone-panel")) $("m2d-zone-panel").classList.remove("m2d-open");
    if ($("m2d-btn-toggle-hs")) $("m2d-btn-toggle-hs").classList.remove("active");
    if ($("m2d-btn-toggle-zones")) $("m2d-btn-toggle-zones").classList.remove("active");
    const hs = getActiveHotspotForZone(zoneId);
    showToast2D(hs ? `🎯 ${z.name} — Nhấn F / bấm nút để mở sự kiện!` : `⚡ ${z.name}`);
  }

  function resizeCanvas() {
    if (!st.canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    st.canvas.width = Math.round(w * dpr);
    st.canvas.height = Math.round(h * dpr);
    st.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawWorldAtmosphere(ctx, now, dt, W, H) {
    if (!st.showWeatherFx) return;
    const tod = (st.timeOfDay && st.timeOfDay.id) || "morning";
    const wid = (st.weather && st.weather.id) || "sunny";

    // 1. World-space lighting (Sunset tint / Night darkness + warm campus lights)
    ctx.save();
    ctx.translate(st.offsetX, st.offsetY);
    ctx.scale(st.zoom, st.zoom);

    if (tod === "sunset") {
      const grad = ctx.createLinearGradient(0, 0, IMG_W, IMG_H);
      grad.addColorStop(0, "rgba(249, 115, 22, 0.22)");
      grad.addColorStop(0.55, "rgba(234, 88, 12, 0.12)");
      grad.addColorStop(1, "rgba(30, 27, 75, 0.22)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, IMG_W, IMG_H);
    } else if (tod === "night") {
      ctx.fillStyle = "rgba(7, 15, 36, 0.50)";
      ctx.fillRect(0, 0, IMG_W, IMG_H);

      // Warm campus building & street lights
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const flicker = 0.92 + 0.08 * Math.sin(now * 0.004);
      for (const z of ZONES_2D) {
        if (!z.light) continue;
        const rad = (z.id === "ktx" || z.id === "cong_chinh" ? 72 : 52) * flicker;
        const g = ctx.createRadialGradient(z.x, z.y, 4, z.x, z.y, rad);
        g.addColorStop(0, "rgba(253, 224, 71, 0.42)");
        g.addColorStop(0.45, "rgba(251, 146, 60, 0.16)");
        g.addColorStop(1, "rgba(251, 146, 60, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(z.x, z.y, rad, 0, Math.PI * 2);
        ctx.fill();
      }
      // Player warm flashlight beam
      const pg = ctx.createRadialGradient(st.px, st.py, 4, st.px, st.py, 58);
      pg.addColorStop(0, "rgba(186, 230, 253, 0.42)");
      pg.addColorStop(1, "rgba(56, 189, 248, 0)");
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.arc(st.px, st.py, 58, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (wid === "hot_lao") {
      const hg = ctx.createRadialGradient(IMG_W * 0.85, IMG_H * 0.1, 20, IMG_W * 0.85, IMG_H * 0.1, 520);
      hg.addColorStop(0, "rgba(253, 224, 71, 0.24)");
      hg.addColorStop(1, "rgba(251, 146, 60, 0)");
      ctx.fillStyle = hg;
      ctx.fillRect(0, 0, IMG_W, IMG_H);
    }
    ctx.restore();

    // 2. Screen-space rain / storm particles & lightning
    if (wid === "rain" || wid === "storm") {
      const isStorm = wid === "storm";
      const count = isStorm ? st.rainDrops.length : Math.floor(st.rainDrops.length * 0.6);
      ctx.save();
      ctx.fillStyle = isStorm ? "rgba(15, 23, 42, 0.22)" : "rgba(15, 23, 42, 0.10)";
      ctx.fillRect(0, 0, W, H);

      ctx.lineCap = "round";
      ctx.lineWidth = isStorm ? 1.5 : 1.1;
      const windX = isStorm ? -190 : -75;
      for (let i = 0; i < count; i++) {
        const p = st.rainDrops[i];
        p.x += windX * dt;
        p.y += p.speed * (isStorm ? 1.25 : 0.9) * dt;
        if (p.y > H + 20) { p.y = -20; p.x = Math.random() * (W + 200); }
        if (p.x < -30) { p.x = W + 20; }
        ctx.strokeStyle = `rgba(186, 230, 253, ${p.alpha})`;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x + (isStorm ? -6 : -2.5), p.y + p.len);
        ctx.stroke();
      }

      if (isStorm) {
        if (now > st.nextLightningAt) {
          st.lightningFlash = 0.35;
          st.nextLightningAt = now + 4500 + Math.random() * 6500;
        }
        if (st.lightningFlash > 0) {
          ctx.fillStyle = `rgba(224, 242, 254, ${st.lightningFlash})`;
          ctx.fillRect(0, 0, W, H);
          st.lightningFlash = Math.max(0, st.lightningFlash - dt * 1.6);
        }
      }
      ctx.restore();
    }
  }

  function draw(now) {
    if (!st.running) return;
    st.rafId = requestAnimationFrame(draw);

    const dt = Math.min((now - (st.lastTime || now)) / 1000, 0.05);
    st.lastTime = now;

    let vx = 0, vy = 0;
    if (st.keys["KeyW"] || st.keys["ArrowUp"]) vy -= 1;
    if (st.keys["KeyS"] || st.keys["ArrowDown"]) vy += 1;
    if (st.keys["KeyA"] || st.keys["ArrowLeft"]) vx -= 1;
    if (st.keys["KeyD"] || st.keys["ArrowRight"]) vx += 1;

    const sprinting = Boolean(st.keys["ShiftLeft"] || st.keys["ShiftRight"]);
    const speed = sprinting ? 225 : 140;
    let moving = false;

    if (vx !== 0 || vy !== 0) {
      const m = Math.hypot(vx, vy);
      st.px = Math.max(20, Math.min(IMG_W - 20, st.px + (vx / m) * speed * dt));
      st.py = Math.max(20, Math.min(IMG_H - 20, st.py + (vy / m) * speed * dt));
      st.facing = Math.atan2(vy, vx);
      st.targetX = null;
      st.targetY = null;
      moving = true;
    } else if (st.targetX !== null && st.targetY !== null) {
      const dx = st.targetX - st.px;
      const dy = st.targetY - st.py;
      const dist = Math.hypot(dx, dy);
      if (dist > 2.5) {
        const step = Math.min(dist, speed * 1.15 * dt);
        st.px += (dx / dist) * step;
        st.py += (dy / dist) * step;
        st.facing = Math.atan2(dy, dx);
        moving = true;
      } else {
        st.px = st.targetX;
        st.py = st.targetY;
        st.targetX = null;
        st.targetY = null;
      }
    }

    if (moving) st.walkPhase += dt * 11;
    if (st.clickRipple > 0) st.clickRipple = Math.max(0, st.clickRipple - dt * 1.8);

    if (st.followPlayer) {
      const w = window.innerWidth, h = window.innerHeight;
      const desiredOX = w / 2 - st.px * st.zoom;
      const desiredOY = h / 2 - st.py * st.zoom;
      const k = 1 - Math.exp(-8 * dt);
      st.offsetX += (desiredOX - st.offsetX) * k;
      st.offsetY += (desiredOY - st.offsetY) * k;
    }

    updateActiveZone2D();

    const ctx = st.ctx;
    const W = window.innerWidth, H = window.innerHeight;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#0b1626";
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.translate(st.offsetX, st.offsetY);
    ctx.scale(st.zoom, st.zoom);

    ctx.shadowColor = "rgba(0,0,0,0.55)";
    ctx.shadowBlur = 24 / st.zoom;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(-4, -4, IMG_W + 8, IMG_H + 8);
    ctx.shadowBlur = 0;

    if (st.imgReady && st.img) {
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(st.img, 0, 0, IMG_W, IMG_H);
    }

    if (st.showPins) {
      const pulse = 0.5 + 0.5 * Math.sin(now * 0.006);
      for (const z of ZONES_2D) {
        const isActive = st.activeZone === z;
        const isHover = st.hoverZone === z;
        const hs = getActiveHotspotForZone(z.id);

        if (hs) {
          const sty = HOTSPOT_STYLE[hs.kind] || HOTSPOT_STYLE.opportunity;
          // Expanding beacon ring
          const ringR = 14 + pulse * 14;
          ctx.beginPath();
          ctx.arc(z.x, z.y, ringR, 0, Math.PI * 2);
          ctx.fillStyle = sty.glow;
          ctx.fill();
          ctx.lineWidth = 2.6 / Math.sqrt(st.zoom);
          ctx.strokeStyle = sty.color;
          ctx.stroke();

          // Always show floating hotspot pill above event zone
          ctx.save();
          const fSize = Math.max(9.5, 11.5 / Math.sqrt(st.zoom));
          ctx.font = `800 ${fSize}px 'Be Vietnam Pro', sans-serif`;
          const tagTxt = `${sty.badge} • ${z.name}`;
          const tw = ctx.measureText(tagTxt).width + 14;
          const th = fSize + 8;
          const bx = z.x - tw / 2;
          const by = z.y - 20 - th - pulse * 3;
          ctx.fillStyle = "rgba(9, 19, 34, 0.94)";
          ctx.strokeStyle = sty.color;
          ctx.lineWidth = 1.8 / Math.sqrt(st.zoom);
          ctx.beginPath();
          if (ctx.roundRect) ctx.roundRect(bx, by, tw, th, 6);
          else ctx.rect(bx, by, tw, th);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#ffffff";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(tagTxt, z.x, by + th / 2);
          ctx.restore();
          continue;
        }

        ctx.beginPath();
        ctx.arc(z.x, z.y, (isActive || isHover ? 15.0 : 9.0) + (isActive ? pulse * 3.5 : 0), 0, Math.PI * 2);
        ctx.fillStyle = isActive ? "rgba(14,165,233,0.34)" : (isHover ? "rgba(56,189,248,0.28)" : "rgba(15,23,42,0.20)");
        ctx.fill();
        ctx.lineWidth = (isActive || isHover ? 2.4 : 1.5) / Math.sqrt(st.zoom);
        ctx.strokeStyle = z.color;
        ctx.stroke();

        if (isHover || isActive) {
          ctx.save();
          const fontSize = Math.max(10, 13 / Math.sqrt(st.zoom));
          ctx.font = `800 ${fontSize}px 'Be Vietnam Pro', sans-serif`;
          const tw = ctx.measureText(z.name).width + 14;
          const th = fontSize + 9;
          const bx = z.x - tw / 2;
          const by = z.y - 16 - th;
          ctx.fillStyle = "rgba(9, 19, 34, 0.92)";
          ctx.strokeStyle = z.color;
          ctx.lineWidth = 1.5 / Math.sqrt(st.zoom);
          ctx.beginPath();
          if (ctx.roundRect) ctx.roundRect(bx, by, tw, th, 5);
          else ctx.rect(bx, by, tw, th);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#ffffff";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(z.name, z.x, by + th / 2);
          ctx.restore();
        }
      }
    }

    if (st.targetX !== null && st.targetY !== null) {
      const r = 5 + (1 - st.clickRipple) * 11;
      ctx.beginPath();
      ctx.arc(st.targetX, st.targetY, r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(56, 189, 248, ${0.35 + st.clickRipple * 0.55})`;
      ctx.lineWidth = 2.0 / Math.sqrt(st.zoom);
      ctx.stroke();
    }

    {
      const bob = moving ? Math.sin(st.walkPhase) * 1.6 : 0;
      const r = 9.5;
      ctx.save();
      ctx.translate(st.px, st.py);
      ctx.rotate(st.facing);
      ctx.fillStyle = "rgba(2, 132, 199, 0.35)";
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, 19, -0.42, 0.42);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      ctx.fillStyle = "rgba(0,0,0,0.36)";
      ctx.beginPath();
      ctx.ellipse(st.px, st.py + 3.6, r * 0.95, r * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#0284c7";
      ctx.beginPath();
      ctx.arc(st.px, st.py - bob, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 2.2 / Math.sqrt(st.zoom);
      ctx.strokeStyle = "#ffffff";
      ctx.stroke();

      ctx.fillStyle = "#fde047";
      ctx.beginPath();
      ctx.arc(st.px + Math.cos(st.facing) * 2.8, st.py - bob + Math.sin(st.facing) * 2.8, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();

    // v20 Atmosphere & Weather layer (Night lights, Sunset glow, Rain/Storm drops)
    drawWorldAtmosphere(ctx, now, dt, W, H);
  }

  function bindEvents2D() {
    const cv = st.canvas;
    if (!cv) return;

    window.addEventListener("keydown", (e) => {
      if (!st.running) return;
      st.keys[e.code] = true;
      if (e.code === "KeyF" && st.activeZone) {
        e.preventDefault();
        const hs = getActiveHotspotForZone(st.activeZone.id);
        if (hs) {
          triggerAction2D({ label: "🎯 Khám phá sự kiện khu vực", type: "map_hotspot", zone_id: st.activeZone.id });
        } else if (st.activeZone.actions.length) {
          triggerAction2D(st.activeZone.actions[0]);
        }
      } else if (e.code === "Escape") {
        closeMap2D();
      }
    });
    window.addEventListener("keyup", (e) => { st.keys[e.code] = false; });

    cv.addEventListener("mousedown", (e) => {
      st.dragging = true;
      st.dragMoved = false;
      st.lastMouseX = e.clientX;
      st.lastMouseY = e.clientY;
    });

    window.addEventListener("mousemove", (e) => {
      if (!st.running) return;
      if (st.dragging) {
        const dx = e.clientX - st.lastMouseX;
        const dy = e.clientY - st.lastMouseY;
        if (Math.hypot(dx, dy) > 3) st.dragMoved = true;
        st.lastMouseX = e.clientX;
        st.lastMouseY = e.clientY;
        st.offsetX += dx;
        st.offsetY += dy;
        clampPan();
        st.followPlayer = false;
        const fb = $("m2d-btn-follow");
        if (fb) fb.classList.remove("active");
        return;
      }
      const pt = screenToImg(e.clientX, e.clientY);
      let found = null;
      for (const z of ZONES_2D) {
        if (Math.hypot(pt.x - z.x, pt.y - z.y) <= Math.max(24, z.r * 0.78)) {
          found = z;
          break;
        }
      }
      st.hoverZone = found;
      cv.style.cursor = found ? "pointer" : "grab";
    });

    window.addEventListener("mouseup", (e) => {
      if (!st.running || !st.dragging) return;
      const wasClick = !st.dragMoved;
      st.dragging = false;
      if (wasClick && e.target === cv) {
        const pt = screenToImg(e.clientX, e.clientY);
        if (pt.x >= 0 && pt.x <= IMG_W && pt.y >= 0 && pt.y <= IMG_H) {
          let hit = null;
          for (const z of ZONES_2D) {
            if (Math.hypot(pt.x - z.x, pt.y - z.y) <= Math.max(24, z.r * 0.78)) {
              hit = z;
              break;
            }
          }
          st.targetX = Math.max(20, Math.min(IMG_W - 20, hit ? hit.x : pt.x));
          st.targetY = Math.max(20, Math.min(IMG_H - 20, hit ? hit.y : pt.y));
          st.clickRipple = 1.0;
        }
      }
    });

    cv.addEventListener("wheel", (e) => {
      if (!st.running) return;
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.14 : 0.88;
      const oldZ = st.zoom;
      const newZ = Math.max(0.5, Math.min(4.5, oldZ * factor));
      const mx = e.clientX, my = e.clientY;
      st.offsetX = mx - ((mx - st.offsetX) / oldZ) * newZ;
      st.offsetY = my - ((my - st.offsetY) / oldZ) * newZ;
      st.zoom = newZ;
      clampPan();
    }, { passive: false });

    let tStartX = 0, tStartY = 0, tMoved = false;
    let pinchDist = 0, pinchActive = false;
    let lastTapTime = 0, lastTapX = 0, lastTapY = 0;
    cv.addEventListener("touchstart", (e) => {
      closeMobileDrawers();
      if (e.touches.length === 2) {
        pinchActive = true;
        tMoved = true;
        pinchDist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
      } else if (e.touches.length === 1) {
        pinchActive = false;
        tStartX = st.lastMouseX = e.touches[0].clientX;
        tStartY = st.lastMouseY = e.touches[0].clientY;
        tMoved = false;
      }
    }, { passive: true });
    cv.addEventListener("touchmove", (e) => {
      if (!st.running) return;
      if (e.touches.length === 2 && pinchActive) {
        e.preventDefault();
        const d = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        if (pinchDist > 10 && d > 10) {
          const factor = d / pinchDist;
          const oldZ = st.zoom;
          const newZ = Math.max(0.45, Math.min(4.5, oldZ * factor));
          const mx = (e.touches[0].clientX + e.touches[1].clientX) / 2;
          const my = (e.touches[0].clientY + e.touches[1].clientY) / 2;
          st.offsetX = mx - ((mx - st.offsetX) / oldZ) * newZ;
          st.offsetY = my - ((my - st.offsetY) / oldZ) * newZ;
          st.zoom = newZ;
          clampPan();
          pinchDist = d;
        }
        return;
      }
      if (e.touches.length !== 1 || pinchActive) return;
      const cx = e.touches[0].clientX, cy = e.touches[0].clientY;
      const dx = cx - st.lastMouseX, dy = cy - st.lastMouseY;
      if (Math.hypot(cx - tStartX, cy - tStartY) > 6) {
        tMoved = true;
        st.followPlayer = false;
        if ($("m2d-btn-follow")) $("m2d-btn-follow").classList.remove("active");
      }
      st.lastMouseX = cx; st.lastMouseY = cy;
      st.offsetX += dx; st.offsetY += dy;
      clampPan();
    }, { passive: false });
    cv.addEventListener("touchend", (e) => {
      if (e.touches.length < 2) pinchActive = false;
      if (!st.running || tMoved || e.touches.length > 0) return;
      const nowT = Date.now();
      const pt = screenToImg(tStartX, tStartY);
      if (pt.x >= 0 && pt.x <= IMG_W && pt.y >= 0 && pt.y <= IMG_H) {
        let hit = null;
        for (const z of ZONES_2D) {
          if (Math.hypot(pt.x - z.x, pt.y - z.y) <= Math.max(28, z.r * 0.85)) {
            hit = z;
            break;
          }
        }
        // Double-tap empty space -> toggle zoom smoothly
        if (!hit && (nowT - lastTapTime) < 300 && Math.hypot(tStartX - lastTapX, tStartY - lastTapY) < 34) {
          const nextZ = st.zoom < 1.55 ? 2.0 : 1.0;
          centerOn(pt.x, pt.y, nextZ);
          lastTapTime = 0;
          return;
        }
        lastTapTime = nowT; lastTapX = tStartX; lastTapY = tStartY;
        st.targetX = Math.max(20, Math.min(IMG_W - 20, hit ? hit.x : pt.x));
        st.targetY = Math.max(20, Math.min(IMG_H - 20, hit ? hit.y : pt.y));
        st.clickRipple = 1.0;
        if (hit) showToast2D(`🚶 Đang di chuyển tới ${hit.name}...`);
      }
    });

    window.addEventListener("resize", () => {
      if (st.running) resizeCanvas();
    });

    if ($("m2d-zoom-in")) {
      $("m2d-zoom-in").addEventListener("click", () => {
        const w = window.innerWidth, h = window.innerHeight;
        const c = screenToImg(w / 2, h / 2);
        centerOn(c.x, c.y, st.zoom * 1.25);
      });
    }
    if ($("m2d-zoom-out")) {
      $("m2d-zoom-out").addEventListener("click", () => {
        const w = window.innerWidth, h = window.innerHeight;
        const c = screenToImg(w / 2, h / 2);
        centerOn(c.x, c.y, st.zoom * 0.8);
      });
    }
    if ($("m2d-zoom-fit")) {
      $("m2d-zoom-fit").addEventListener("click", fitMapToScreen);
    }
    if ($("m2d-btn-follow")) {
      $("m2d-btn-follow").addEventListener("click", (e) => {
        st.followPlayer = !st.followPlayer;
        e.currentTarget.classList.toggle("active", st.followPlayer);
        if (st.followPlayer) centerOn(st.px, st.py, Math.max(st.zoom, 1.4));
      });
    }
    if ($("m2d-btn-pins")) {
      $("m2d-btn-pins").addEventListener("click", (e) => {
        st.showPins = !st.showPins;
        e.currentTarget.classList.toggle("active", st.showPins);
      });
    }
    if ($("m2d-btn-weather")) {
      $("m2d-btn-weather").addEventListener("click", (e) => {
        st.showWeatherFx = !st.showWeatherFx;
        e.currentTarget.classList.toggle("active", st.showWeatherFx);
        showToast2D(st.showWeatherFx ? "🌦️ Đã bật hiệu ứng Thời tiết & Ngày/Đêm" : "☀️ Đã tắt hiệu ứng Thời tiết & Đêm");
      });
    }
    if ($("m2d-btn-toggle-hs")) {
      $("m2d-btn-toggle-hs").addEventListener("click", (e) => {
        const hsP = $("m2d-hotspots-panel");
        const zP = $("m2d-zone-panel");
        if (zP) zP.classList.remove("m2d-open");
        if ($("m2d-btn-toggle-zones")) $("m2d-btn-toggle-zones").classList.remove("active");
        if (hsP) {
          const open = hsP.classList.toggle("m2d-open");
          e.currentTarget.classList.toggle("active", open);
        }
      });
    }
    if ($("m2d-btn-toggle-zones")) {
      $("m2d-btn-toggle-zones").addEventListener("click", (e) => {
        const zP = $("m2d-zone-panel");
        const hsP = $("m2d-hotspots-panel");
        if (hsP) hsP.classList.remove("m2d-open");
        if ($("m2d-btn-toggle-hs")) $("m2d-btn-toggle-hs").classList.remove("active");
        if (zP) {
          const open = zP.classList.toggle("m2d-open");
          e.currentTarget.classList.toggle("active", open);
        }
      });
    }
    if ($("m2d-close-hs")) $("m2d-close-hs").addEventListener("click", closeMobileDrawers);
    if ($("m2d-close-zones")) $("m2d-close-zones").addEventListener("click", closeMobileDrawers);
    if ($("btn-close-map2d")) {
      $("btn-close-map2d").addEventListener("click", closeMap2D);
    }
    document.querySelectorAll("[data-m2d-tp]").forEach((btn) => {
      btn.addEventListener("click", () => moveToZone2D(btn.dataset.m2dTp));
    });
  }

  function init2DIfNeeded() {
    if (st.initialized) return;
    st.canvas = $("map2d-canvas");
    if (!st.canvas) return;
    st.ctx = st.canvas.getContext("2d");
    initRainParticles();

    const img = new Image();
    img.onload = () => {
      st.img = img;
      st.imgReady = true;
      fitMapToScreen();
    };
    img.src = "assets/dut_map_2d_custom.png?v=20";

    bindEvents2D();
    st.initialized = true;
  }

  function openMap2D() {
    const overlay = $("map-2d-overlay");
    if (!overlay) return;
    overlay.classList.remove("hidden");
    init2DIfNeeded();
    resizeCanvas();
    fitMapToScreen();

    if (window.DUTApp && window.DUTApp.getPlayer) {
      syncStats2D(window.DUTApp.getPlayer());
    }
    st.running = true;
    st.lastTime = performance.now();
    st.nextLightningAt = st.lastTime + 3500;
    updateActiveZone2D();
    st.rafId = requestAnimationFrame(draw);
  }

  function closeMap2D() {
    st.running = false;
    if (st.rafId) {
      cancelAnimationFrame(st.rafId);
      st.rafId = null;
    }
    st.keys = Object.create(null);
    const overlay = $("map-2d-overlay");
    if (overlay) overlay.classList.add("hidden");
  }

  window.DUTMap2D = {
    open: openMap2D,
    close: closeMap2D,
    isOpen: () => st.running,
    syncStats: syncStats2D,
    moveToZone: moveToZone2D
  };
})();
