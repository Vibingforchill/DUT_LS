/* ============================================================================
   DUT LIFE SIMULATOR v21.0 — DUT WRAPPED POSTER PNG EXPORTER (1080 x 1350)
   • Draws a crisp Spotify-Wrapped-style student summary poster on HTML5 Canvas
   • Zero external dependencies; embeds DUT logo if loaded
   ============================================================================ */
window.DUTWrappedExport = (function () {
  "use strict";

  const RARITY_COLORS = {
    MYTHIC:   { bg: "#7c3aed", border: "#facc15", text: "#fef08a" },
    EPIC:     { bg: "#0284c7", border: "#38bdf8", text: "#e0f2fe" },
    RARE:     { bg: "#059669", border: "#34d399", text: "#d1fae5" },
    SECRET:   { bg: "#be185d", border: "#f472b6", text: "#fce7f3" },
    UNCOMMON: { bg: "#d97706", border: "#fbbf24", text: "#fef3c7" },
    COMMON:   { bg: "#334155", border: "#94a3b8", text: "#e2e8f0" }
  };

  function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function wrapLines(ctx, text, maxWidth, maxLines) {
    const words = String(text || "").split(/\s+/).filter(Boolean);
    const lines = [];
    let cur = "";
    for (const w of words) {
      const test = cur ? cur + " " + w : w;
      if (ctx.measureText(test).width <= maxWidth) {
        cur = test;
      } else {
        if (cur) lines.push(cur);
        cur = w;
        if (lines.length >= maxLines) break;
      }
    }
    if (cur && lines.length < maxLines) lines.push(cur);
    if (lines.length === maxLines && words.length > 0) {
      let last = lines[maxLines - 1];
      while (ctx.measureText(last + "...").width > maxWidth && last.length > 3) {
        last = last.slice(0, -1);
      }
      if (lines.join(" ").length < String(text || "").length - 4) {
        lines[maxLines - 1] = last + "...";
      }
    }
    return lines;
  }

  function loadLogoImage() {
    return new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = "assets/logo_dut.png?v=2";
    });
  }

  async function exportPoster(st) {
    if (!st) return false;
    const W = 1080, H = 1350;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");

    // 1. Deep blueprint gradient background
    const bgGrad = ctx.createLinearGradient(0, 0, W, H);
    bgGrad.addColorStop(0, "#040b18");
    bgGrad.addColorStop(0.45, "#0a2146");
    bgGrad.addColorStop(1, "#071329");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Subtle blueprint grid
    ctx.strokeStyle = "rgba(56, 189, 248, 0.06)";
    ctx.lineWidth = 1;
    for (let x = 0; x <= W; x += 36) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = 0; y <= H; y += 36) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }

    // Accent glows
    const g1 = ctx.createRadialGradient(180, 140, 20, 180, 140, 380);
    g1.addColorStop(0, "rgba(37, 99, 235, 0.28)");
    g1.addColorStop(1, "rgba(37, 99, 235, 0)");
    ctx.fillStyle = g1; ctx.fillRect(0, 0, W, H);

    const g2 = ctx.createRadialGradient(900, 1140, 20, 900, 1140, 420);
    g2.addColorStop(0, "rgba(245, 158, 11, 0.22)");
    g2.addColorStop(1, "rgba(245, 158, 11, 0)");
    ctx.fillStyle = g2; ctx.fillRect(0, 0, W, H);

    // Outer Gold Frame
    drawRoundedRect(ctx, 34, 34, W - 68, H - 68, 28);
    ctx.strokeStyle = "rgba(251, 191, 36, 0.45)";
    ctx.lineWidth = 3;
    ctx.stroke();

    // 2. Header with DUT Logo
    const logoImg = await loadLogoImage();
    drawRoundedRect(ctx, 70, 70, 96, 96, 16);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    if (logoImg) {
      ctx.drawImage(logoImg, 78, 78, 80, 80);
    } else {
      ctx.fillStyle = "#0a254d";
      ctx.font = "800 32px 'Be Vietnam Pro', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("DUT", 118, 130);
      ctx.textAlign = "left";
    }

    ctx.fillStyle = "#fbbf24";
    ctx.font = "800 20px 'Be Vietnam Pro', sans-serif";
    ctx.fillText("DUT LIFE SIMULATOR • WRAPPED EDITION v26.5", 188, 102);

    ctx.fillStyle = "#ffffff";
    ctx.font = "800 40px 'Be Vietnam Pro', sans-serif";
    ctx.fillText("TỔNG KẾT ĐỜI SINH VIÊN DUT", 188, 148);

    // Seed pill on top right
    const seedTxt = `SEED #${st.world_seed || "AUTO"}`;
    ctx.font = "700 18px 'JetBrains Mono', monospace";
    const sw = ctx.measureText(seedTxt).width + 28;
    drawRoundedRect(ctx, W - 70 - sw, 74, sw, 38, 19);
    ctx.fillStyle = "rgba(56, 189, 248, 0.2)";
    ctx.fill();
    ctx.strokeStyle = "rgba(56, 189, 248, 0.55)";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = "#bae6fd";
    ctx.fillText(seedTxt, W - 70 - sw + 14, 99);

    // 3. Student Identity Card
    drawRoundedRect(ctx, 70, 194, W - 140, 174, 20);
    ctx.fillStyle = "rgba(15, 23, 42, 0.84)";
    ctx.fill();
    ctx.strokeStyle = "rgba(148, 163, 184, 0.28)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = "#ffffff";
    ctx.font = "800 34px 'Be Vietnam Pro', sans-serif";
    ctx.fillText(st.name || "Sinh viên DUT", 100, 246);

    ctx.fillStyle = "#7dd3fc";
    ctx.font = "600 22px 'Be Vietnam Pro', sans-serif";
    ctx.fillText(`${st.major_name || st.major} • Hoàn tất ở Kỳ ${st.semester}`, 100, 284);

    ctx.fillStyle = "#fde68a";
    ctx.font = "600 19px 'Be Vietnam Pro', sans-serif";
    const metaLine = `${st.origin_icon || "🎓"} ${st.origin_name || "Tiêu chuẩn"}   |   ${st.world_era_icon || "🌏"} ${st.world_era_name || "Niên khóa DUT"}`;
    ctx.fillText(metaLine.slice(0, 76), 100, 330);

    // 4. Ending Banner
    const ed = st.ending_data || {
      icon: st.status === "GRADUATED" ? "🎓" : "📋",
      title: st.status === "GRADUATED" ? `Tốt nghiệp loại ${st.rank || "Khá"}!` : "Hành trình khép lại",
      rarity: st.status === "GRADUATED" ? "UNCOMMON" : "COMMON",
      badge: st.status === "GRADUATED" ? "TÂN KỸ SƯ DUT" : "QUYẾT ĐỊNH HỌC VỤ",
      desc: st.future_outcome || ""
    };
    const rCol = RARITY_COLORS[ed.rarity] || RARITY_COLORS.COMMON;

    drawRoundedRect(ctx, 70, 392, W - 140, 238, 22);
    const eGrad = ctx.createLinearGradient(70, 392, W - 70, 630);
    eGrad.addColorStop(0, "rgba(30, 41, 59, 0.92)");
    eGrad.addColorStop(1, "rgba(15, 23, 42, 0.96)");
    ctx.fillStyle = eGrad;
    ctx.fill();
    ctx.strokeStyle = rCol.border;
    ctx.lineWidth = 3;
    ctx.stroke();

    // Rarity badge
    const badgeTxt = `${ed.rarity || "COMMON"} • ${ed.badge || "KẾT CỤC"}`;
    ctx.font = "800 16px 'JetBrains Mono', monospace";
    const bw = ctx.measureText(badgeTxt).width + 26;
    drawRoundedRect(ctx, 100, 416, bw, 32, 16);
    ctx.fillStyle = rCol.bg;
    ctx.fill();
    ctx.fillStyle = rCol.text;
    ctx.fillText(badgeTxt, 113, 437);

    ctx.fillStyle = "#ffffff";
    ctx.font = "800 31px 'Be Vietnam Pro', sans-serif";
    const eTitleLines = wrapLines(ctx, `${ed.icon || "🎓"} ${ed.title}`, W - 200, 2);
    eTitleLines.forEach((ln, i) => ctx.fillText(ln, 100, 488 + i * 38));

    ctx.fillStyle = "#cbd5e1";
    ctx.font = "500 20px 'Be Vietnam Pro', sans-serif";
    const eDescY = 488 + eTitleLines.length * 38 + 10;
    const eDescLines = wrapLines(ctx, ed.desc || st.future_outcome || "", W - 200, 3);
    eDescLines.forEach((ln, i) => ctx.fillText(ln, 100, eDescY + i * 28));

    // 5. KPI Grid (4 big stat boxes)
    const kpis = [
      { k: "GPA TÍCH LŨY", v: `${Number(st.gpa || 0).toFixed(2)} / 4.00`, c: "#38bdf8" },
      { k: "TÍN CHỈ", v: `${Math.round(st.credits || 0)} / ${st.required_credits || 150}`, c: "#4ade80" },
      { k: "KINH NGHIỆM", v: `${Math.round(st.exp || 10)} EXP`, c: "#c084fc" },
      { k: "TÀI CHÍNH CUỐI", v: `${Math.round(st.money || 0).toLocaleString("vi-VN")}đ`, c: (st.money || 0) < 0 ? "#f87171" : "#fbbf24" }
    ];
    const boxW = (W - 140 - 36) / 4;
    kpis.forEach((kp, idx) => {
      const bx = 70 + idx * (boxW + 12);
      const by = 654;
      drawRoundedRect(ctx, bx, by, boxW, 112, 16);
      ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
      ctx.fill();
      ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = "#94a3b8";
      ctx.font = "700 15px 'Be Vietnam Pro', sans-serif";
      ctx.fillText(kp.k, bx + 18, by + 36);

      ctx.fillStyle = kp.c;
      ctx.font = "800 24px 'JetBrains Mono', monospace";
      ctx.fillText(kp.v, bx + 18, by + 82);
    });

    // 6. Top NPC Soulmates & Key Stats Row
    drawRoundedRect(ctx, 70, 790, W - 140, 128, 18);
    ctx.fillStyle = "rgba(15, 23, 42, 0.82)";
    ctx.fill();
    ctx.strokeStyle = "rgba(148, 163, 184, 0.22)";
    ctx.stroke();

    ctx.fillStyle = "#fbbf24";
    ctx.font = "800 17px 'Be Vietnam Pro', sans-serif";
    ctx.fillText("🤝 NHÂN VẬT ĐỒNG HÀNH & QUAN HỆ NỔI BẬT", 100, 824);

    const npcList = Object.values(st.npcs || {}).sort((a, b) => (b.bond || 0) - (a.bond || 0));
    const topNpc = npcList[0];
    const partnerTxt = st.partner_school ? `💖 ${st.partner_school} (♥ ${Math.round(st.rel_romance || 0)})` : "🎯 Độc thân tập trung sự nghiệp";
    const topNpcTxt = topNpc ? `★ Thân nhất: ${topNpc.name} (${topNpc.role} • ♥ ${Math.round(topNpc.bond || 50)})` : "Hội anh em DUT";
    ctx.fillStyle = "#f1f5f9";
    ctx.font = "600 20px 'Be Vietnam Pro', sans-serif";
    ctx.fillText(topNpcTxt, 100, 862);
    ctx.fillStyle = "#f9a8d4";
    ctx.font = "600 19px 'Be Vietnam Pro', sans-serif";
    ctx.fillText(partnerTxt, 100, 896);

    // 7. Timeline Highlights (up to 6 milestones)
    drawRoundedRect(ctx, 70, 940, W - 140, 294, 18);
    ctx.fillStyle = "rgba(15, 23, 42, 0.84)";
    ctx.fill();
    ctx.strokeStyle = "rgba(56, 189, 248, 0.3)";
    ctx.stroke();

    ctx.fillStyle = "#38bdf8";
    ctx.font = "800 17px 'Be Vietnam Pro', sans-serif";
    ctx.fillText("📜 CỘT MỐC ĐÁNG NHỚ TRONG HÀNH TRÌNH DUT", 100, 976);

    const tl = Array.isArray(st.timeline) ? st.timeline : [];
    const shownTl = tl.length <= 6 ? tl : [tl[0], ...tl.slice(-5)];
    if (!shownTl.length) {
      ctx.fillStyle = "#94a3b8";
      ctx.font = "500 19px 'Be Vietnam Pro', sans-serif";
      ctx.fillText("Hành trình sinh viên Bách Khoa Đà Nẵng đầy kỷ niệm đáng nhớ!", 100, 1020);
    } else {
      shownTl.forEach((m, idx) => {
        const yy = 1016 + idx * 36;
        ctx.fillStyle = "#fbbf24";
        ctx.font = "700 17px 'JetBrains Mono', monospace";
        ctx.fillText(`K${m.sem || 1}`, 100, yy);
        ctx.fillStyle = "#f8fafc";
        ctx.font = "600 18px 'Be Vietnam Pro', sans-serif";
        const line = `${m.icon || "•"} ${m.title || ""}`;
        ctx.fillText(line.length > 68 ? line.slice(0, 65) + "..." : line, 152, yy);
      });
    }

    // 8. Footer
    ctx.fillStyle = "#94a3b8";
    ctx.font = "600 16px 'JetBrains Mono', monospace";
    ctx.fillText("54 NGUYEN LUONG BANG, LIEN CHIEU, DA NANG • DA NANG UNIVERSITY OF SCIENCE AND TECHNOLOGY", 70, 1280);

    // Trigger download
    const safeName = String(st.name || "DUT").replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 24) || "Student";
    const link = document.createElement("a");
    link.download = `DUT_Wrapped_${safeName}_${st.world_seed || "v26.5"}.png`;
    link.href = canvas.toDataURL("image/png");
    document.body.appendChild(link);
    link.click();
    link.remove();
    return true;
  }

  return { exportPoster };
})();
