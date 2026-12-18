import json
import os
import random
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

from pathlib import Path

SHARED_DATA_DIR = Path(__file__).resolve().parent.parent / "shared_data"

def _load_json_safe(path, default):
    try:
        with path.open("r", encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return default

def load_shared_data():
    origins = _load_json_safe(SHARED_DATA_DIR / "origins.json", [])
    npc_pool = _load_json_safe(SHARED_DATA_DIR / "npc_pool.json", {})
    world_eras = _load_json_safe(SHARED_DATA_DIR / "world_eras.json", [])
    endings = _load_json_safe(SHARED_DATA_DIR / "endings.json", [])
    achievements = _load_json_safe(SHARED_DATA_DIR / "achievements.json", [])
    seed_challenges = _load_json_safe(SHARED_DATA_DIR / "seed_challenges.json", [])
    storylets = {}
    st_dir = SHARED_DATA_DIR / "storylets"
    if st_dir.exists():
        for fp in sorted(st_dir.rglob("*.json")):
            items = _load_json_safe(fp, [])
            if isinstance(items, list):
                for item in items:
                    if isinstance(item, dict) and item.get("id"):
                        storylets[item["id"]] = item
    return origins, npc_pool, world_eras, endings, achievements, seed_challenges, storylets

ORIGINS_DATA, NPC_POOL_DATA, WORLD_ERAS_DATA, ENDINGS_DATA, ACHIEVEMENTS_DATA, SEED_CHALLENGES_DATA, STORYLETS_DATA = load_shared_data()
ORIGINS_BY_ID = {o["id"]: o for o in ORIGINS_DATA}
WORLD_ERAS_BY_ID = {e["id"]: e for e in WORLD_ERAS_DATA}
ENDINGS_BY_ID = {e["id"]: e for e in ENDINGS_DATA}

def resolve_ending(stats):
    status = str(stats.get("status") or "ACTIVE")
    gpa = float(stats.get("gpa", 2.5) or 2.5)
    money = float(stats.get("money", 0) or 0)
    exp = float(stats.get("exp", 10) or 10)
    extra = int(stats.get("extra_semesters", 0) or 0)
    rel_t = float(stats.get("rel_teachers", 30) or 30)
    rel_f = float(stats.get("rel_friends", 45) or 45)
    rel_r = float(stats.get("rel_romance", 25) or 25)
    partner = str(stats.get("partner_school") or "")
    ued = is_ued_partner(stats)
    flags = set(stats.get("story_flags") or [])
    npcs = stats.get("npcs") or {}
    soulmates_cnt = sum(1 for v in npcs.values() if float((v or {}).get("bond", 0) or 0) >= 75)

    def get_e(eid):
        return dict(ENDINGS_BY_ID.get(eid) or {"id": eid, "title": "Kết thúc hành trình DUT", "icon": "🎓", "rarity": "COMMON", "badge": "TỔNG KẾT", "desc": ""})

    if status == "FARM_RETREAT":
        return get_e("farm_retreat_secret")
    if status != "GRADUATED":
        if status in ("EXPELLED", "DROPPED_OUT") and (money >= 12000000 or "startup_core_member" in flags or "senior_freelancer" in flags):
            return get_e("dropout_founder")
        if status == "EXPELLED_DEBT":
            return get_e("debt_expelled")
        if status == "DROPPED_OUT":
            return get_e("burnout_pause")
        return get_e("academic_expelled")

    # Priority order for 14 rich Graduation Endings (including v22 Major Exclusives)
    cur_major = str(stats.get("major") or "")
    if gpa >= 3.6 and extra == 0 and (flags & {"published_paper", "talent_scholarship", "arc_lab_champion"}):
        return get_e("valedictorian_abroad")
    if cur_major == "CNTT" and (
        "cntt_architect_master" in flags
        or ("cntt_fpt_passed" in flags and "cntt_icpc_medal" in flags)
        or (gpa >= 3.3 and (flags & {"cntt_fpt_passed", "cntt_icpc_medal", "cntt_oss_star"}))
    ):
        return get_e("cntt_software_architect")
    if cur_major == "KTMT" and (
        "ktmt_silicon_master" in flags
        or ("ktmt_vlsi_cert" in flags and exp >= 100)
        or (gpa >= 3.3 and (flags & {"ktmt_vlsi_cert", "ktmt_pcb_freelancer"}))
    ):
        return get_e("ktmt_silicon_engineer")
    if cur_major == "DTVT" and (
        "dtvt_5g_master" in flags
        or ("dtvt_bts_intern" in flags and exp >= 100)
        or (gpa >= 3.3 and (flags & {"dtvt_bts_intern", "dtvt_analog_ic_cert", "dtvt_analog_pro"}))
    ):
        return get_e("dtvt_5g_specialist")
    if cur_major == "TDH" and (
        "tdh_robocon_champion" in flags
        or ("tdh_factory_pro" in flags and exp >= 100)
        or (gpa >= 3.3 and (flags & {"tdh_factory_pro", "tdh_green_grid", "tdh_plc_master"}))
    ):
        return get_e("tdh_robocon_leader")
    if cur_major == "CK" and (
        "ck_cnc_master" in flags
        or ("ck_mold_designer" in flags and exp >= 100)
        or (gpa >= 3.3 and (flags & {"ck_mold_designer", "ck_3d_print_pro", "ck_gearbox_perfect"}))
    ):
        return get_e("ck_master_machinist")
    if cur_major == "OT" and (
        "ot_ev_champion" in flags
        or ("ot_showroom_pro" in flags and exp >= 100)
        or (gpa >= 3.3 and (flags & {"ot_showroom_pro", "ot_ev_specialist", "ot_ecu_master"}))
    ):
        return get_e("ot_ev_chief_engineer")
    if cur_major == "XDDD" and (
        "xddd_storm_commander" in flags
        or ("xddd_bim_freelancer" in flags and exp >= 100)
        or (gpa >= 3.3 and (flags & {"xddd_bim_freelancer", "xddd_uav_survey", "xddd_bim_ready"}))
    ):
        return get_e("xddd_storm_commander")
    if cur_major == "KTHH" and (
        "kthh_process_master" in flags
        or ("kthh_green_startup" in flags and exp >= 100)
        or (gpa >= 3.3 and (flags & {"kthh_green_startup", "kthh_haccp_cert", "kthh_hysys_master"}))
    ):
        return get_e("kthh_green_process_engineer")
    if ued and partner and (rel_r >= 70 or "dut_ued_soulmate" in flags):
        return get_e("dut_ued_legend")
    if rel_t >= 65 and (flags & {"published_paper", "joined_lab", "arc_lab_champion"}):
        return get_e("lab_prodigy")
    if exp >= 120 and (flags & {"early_engineer_offer", "early_intern_offer", "startup_core_member"}):
        return get_e("early_senior_offer")
    if flags & {"arc_pbl_master", "techshow_winner", "hackathon_champion"}:
        return get_e("pbl_god")
    if money >= 15000000 or (flags & {"campus_entrepreneur", "senior_freelancer"}):
        return get_e("campus_tycoon")
    if partner and extra == 0 and (rel_r >= 65 or "campus_love_legend" in flags):
        return get_e("phoenix_flower_love")
    if extra >= 2:
        return get_e("seven_year_warrior")
    if soulmates_cnt >= 2 or rel_f >= 80:
        return get_e("soulmate_brotherhood")
    if flags & {"hoa_khanh_guardian", "favorite_tenant", "ktx_legend"}:
        return get_e("hoa_khanh_hero")
    if gpa >= 3.2 and extra == 0:
        return get_e("honors_engineer")
    return get_e("steady_engineer")

def pick_world_era(world_seed):
    if not WORLD_ERAS_DATA:
        return None
    rng = _seeded_rng(world_seed, 7777)
    return dict(rng.choice(WORLD_ERAS_DATA))

def _seeded_rng(seed_val, salt=0):
    try:
        s = int(seed_val or 0)
    except Exception:
        s = 0
    if s <= 0:
        return random.Random()
    mixed = ((s * 6364136223846793005) ^ (int(salt) * 2654435761 + 0x9E3779B97F4A7C15)) & ((1 << 64) - 1)
    return random.Random(mixed)

def generate_procedural_npcs(world_seed, gender="male"):
    pool = NPC_POOL_DATA or {}
    rng = _seeded_rng(world_seed, 4242)
    surnames = pool.get("surnames") or ["Nguyễn", "Trần", "Lê", "Phạm", "Huỳnh", "Võ"]
    m_mid = pool.get("male_middle") or ["Minh", "Hoàng", "Gia", "Quốc"]
    m_giv = pool.get("male_given") or ["Khoa", "Huy", "Nam", "Phúc", "Long", "Đạt"]
    f_mid = pool.get("female_middle") or ["Ngọc", "Minh", "Bảo", "Thanh"]
    f_giv = pool.get("female_given") or ["Trâm", "Linh", "Thư", "Vy", "Nhi", "Hân"]
    t_m_giv = pool.get("teacher_male_given") or ["Hùng", "Tuấn", "Dũng", "Quang"]
    t_f_giv = pool.get("teacher_female_given") or ["Phương", "Hạnh", "Mai", "Thu"]
    l_m_giv = pool.get("landlord_male_given") or ["Ba", "Bảy", "Hòa", "Tám"]
    l_f_giv = pool.get("landlord_female_given") or ["Hương", "Lan", "Phượng", "Mai"]
    traits_map = pool.get("traits_by_role") or {}

    used_names = set()
    def make_student_name(is_female):
        for _ in range(12):
            nm = f"{rng.choice(surnames)} {rng.choice(f_mid if is_female else m_mid)} {rng.choice(f_giv if is_female else m_giv)}"
            if nm not in used_names:
                used_names.add(nm)
                return nm
        return "Nguyễn Minh Khoa"

    def pick_trait(role):
        arr = traits_map.get(role) or [{"id": "normal", "label": "Hòa đồng", "hint": "Dễ gần"}]
        return dict(rng.choice(arr))

    rm_female = (gender == "female")
    tm_female = rng.random() < 0.35
    sr_female = rng.random() < 0.30

    rm_t = pick_trait("roommate")
    ad_t = pick_trait("advisor")
    tm_t = pick_trait("teammate")
    sr_t = pick_trait("senior")
    ll_t = pick_trait("landlord")

    return {
        "roommate": {"role": "Bạn cùng phòng", "name": make_student_name(rm_female), "trait": rm_t["label"], "trait_id": rm_t["id"], "hint": rm_t.get("hint", ""), "bond": 55},
        "advisor":  {"role": "Cố vấn / GV",    "name": (f"Thầy {rng.choice(t_m_giv)}" if rng.random() < 0.62 else f"Cô {rng.choice(t_f_giv)}"), "trait": ad_t["label"], "trait_id": ad_t["id"], "hint": ad_t.get("hint", ""), "bond": 45},
        "teammate": {"role": "Đồng đội PBL",   "name": make_student_name(tm_female), "trait": tm_t["label"], "trait_id": tm_t["id"], "hint": tm_t.get("hint", ""), "bond": 50},
        "senior":   {"role": "Đàn anh/chị DUT","name": make_student_name(sr_female), "trait": sr_t["label"], "trait_id": sr_t["id"], "hint": sr_t.get("hint", ""), "bond": 45},
        "landlord": {"role": "Chủ trọ / KTX",  "name": (f"Cô {rng.choice(l_f_giv)}" if rng.random() < 0.58 else f"Chú {rng.choice(l_m_giv)}"), "trait": ll_t["label"], "trait_id": ll_t["id"], "hint": ll_t.get("hint", ""), "bond": 50}
    }

def _check_storylet_conditions(ev, stats, semester):
    cond = ev.get("conditions") or {}
    year = (int(semester) + 1) // 2
    seen_ids = set(stats.get("seen_storylets") or [])
    if ev.get("once_only") and ev["id"] in seen_ids:
        return False
    if "min_year" in cond and year < cond["min_year"]:
        return False
    if "max_year" in cond and year > cond["max_year"]:
        return False
    gpa = float(stats.get("gpa", 2.8) or 2.8)
    if "min_gpa" in cond and gpa < cond["min_gpa"]:
        return False
    if "max_gpa" in cond and gpa > cond["max_gpa"]:
        return False
    flags = set(stats.get("story_flags") or [])
    if any(f not in flags for f in (cond.get("require_flags") or [])):
        return False
    if any(f in flags for f in (cond.get("forbid_flags") or [])):
        return False
    traits = set(stats.get("traits") or [])
    if any(t not in traits for t in (cond.get("require_traits") or [])):
        return False
    if any(t in traits for t in (cond.get("forbid_traits") or [])):
        return False
    has_partner = bool(stats.get("partner_school"))
    if cond.get("require_partner") and not has_partner:
        return False
    if cond.get("forbid_partner") and has_partner:
        return False
    cur_major = str(stats.get("major") or "")
    req_majors = cond.get("require_majors") or []
    if req_majors and cur_major not in req_majors:
        return False
    forbid_majors = cond.get("forbid_majors") or []
    if forbid_majors and cur_major in forbid_majors:
        return False
    return True

def _render_template(text, stats, major_info, subject, semester):
    if not isinstance(text, str):
        return text
    npcs = stats.get("npcs") or {}
    def gnpc(role, key, fallback):
        return str((npcs.get(role) or {}).get(key) or fallback)
    mapping = {
        "{npc_roommate}": gnpc("roommate", "name", "bạn cùng phòng"),
        "{npc_roommate_trait}": gnpc("roommate", "trait", "vui tính"),
        "{npc_advisor}": gnpc("advisor", "name", "thầy cố vấn"),
        "{npc_advisor_trait}": gnpc("advisor", "trait", "nghiêm khắc"),
        "{npc_teammate}": gnpc("teammate", "name", "bạn chung nhóm PBL"),
        "{npc_teammate_trait}": gnpc("teammate", "trait", "năng động"),
        "{npc_senior}": gnpc("senior", "name", "đàn anh khóa trên"),
        "{npc_senior_trait}": gnpc("senior", "trait", "giàu kinh nghiệm"),
        "{npc_landlord}": gnpc("landlord", "name", "cô chủ trọ"),
        "{npc_landlord_trait}": gnpc("landlord", "trait", "dễ tính"),
        "{major}": str(major_info.get("code", "DUT")),
        "{major_name}": str(major_info.get("name", "Kỹ thuật")),
        "{subject}": str(subject),
        "{semester}": str(semester),
    }
    out = text
    for k, v in mapping.items():
        if k in out:
            out = out.replace(k, v)
    return out

def _choice_unlocked(raw_c, stats):
    flags = set(stats.get("story_flags") or [])
    for req_f in (raw_c.get("require_flags") or []):
        if req_f not in flags:
            return False
    req_bonds = raw_c.get("min_npc_bond") or {}
    npcs = stats.get("npcs") or {}
    for role, min_b in req_bonds.items():
        cur_b = float((npcs.get(role) or {}).get("bond", 50) or 50)
        if cur_b < float(min_b):
            return False
    return True

def _materialize_storylet(ev, stats, major_info, subject, semester, rng):
    allow_partner = bool(stats.get("partner_school")) or can_start_new_partner(stats)
    raw_choices = ev.get("choices") or []
    unlocked = [c for c in raw_choices if _choice_unlocked(c, stats)]
    if not unlocked and raw_choices:
        unlocked = [raw_choices[-1]]
    out_choices = []
    for raw_c in unlocked:
        c = dict(raw_c)
        c["label"] = _render_template(c.get("label", ""), stats, major_info, subject, semester)
        c["result"] = _render_template(c.get("result", ""), stats, major_info, subject, semester)
        if not allow_partner and "set_partner_school" in c:
            c.pop("set_partner_school", None)
        out_choices.append(normalize_choice(c))
    # Keep special ★ unlocked choice at the top; shuffle regular choices occasionally
    if len(out_choices) > 1 and not out_choices[0]["label"].startswith("★") and rng.random() < 0.45:
        rng.shuffle(out_choices)
    is_bf = bool(ev.get("butterfly"))
    is_arc = bool(ev.get("arc_id"))
    evt_type = "arc_event" if is_arc else ("butterfly_event" if is_bf else "storylet_event")
    res = {
        "event_type": evt_type,
        "storylet_id": ev["id"],
        "story_arc": ev.get("arc", "dut_dynamic"),
        "butterfly": is_bf,
        "ai_generated": False,
        "title": _render_template(ev.get("title", "Biến cố DUT"), stats, major_info, subject, semester),
        "description": _render_template(ev.get("description", ""), stats, major_info, subject, semester),
        "choices": out_choices
    }
    if ev.get("arc_id"):
        res["arc_id"] = ev["arc_id"]
        res["arc_stage"] = int(ev.get("arc_stage", 1))
        res["arc_total"] = int(ev.get("arc_total", 3))
    if ev.get("npc_role"):
        res["npc_role"] = ev["npc_role"]
    if ev.get("major_tag"):
        res["major_tag"] = ev["major_tag"]
    if ev.get("interdisciplinary"):
        res["interdisciplinary"] = True
    return res

def pick_director_storylet(stats, major_info, semester, preferred_categories=None, delayed_only=False):
    turn_count = int(stats.get("turn_count", 1) or 1)
    world_seed = int(stats.get("world_seed", 0) or 0)
    rng = _seeded_rng(world_seed, turn_count * 97 + int(semester) * 13)
    cobj = get_semester_course_obj(major_info, semester)
    subject = fmt_course(cobj)

    # Priority 1: Due Butterfly / Delayed / Next-Stage Arc events
    for item in (stats.get("delayed_events") or []):
        try:
            trig = int(item.get("trigger_turn", 999999))
            sid = item.get("storylet_id", "")
        except Exception:
            continue
        if trig <= turn_count and sid in STORYLETS_DATA:
            ev = STORYLETS_DATA[sid]
            if _check_storylet_conditions(ev, stats, semester):
                mat = _materialize_storylet(ev, stats, major_info, subject, semester, rng)
                mat["triggered_delayed_id"] = sid
                return mat

    if delayed_only:
        return None

    # Priority 2: Conditional weighted storylets (boosted by World Era & Origin)
    era = WORLD_ERAS_BY_ID.get(stats.get("world_era_id") or "")
    era_cat_boosts = (era.get("category_boosts") or {}) if era else {}
    era_arc_boosts = set((era.get("arc_boosts") or [])) if era else set()

    candidates = []
    weights = []
    pref_set = set(preferred_categories or [])
    for ev in STORYLETS_DATA.values():
        w = float(ev.get("weight", 0) or 0)
        if w <= 0:
            continue
        if not _check_storylet_conditions(ev, stats, semester):
            continue
        cat = ev.get("category", "")
        if pref_set and cat not in pref_set:
            continue
        cur_maj = str(major_info.get("code") or stats.get("major") or "")
        req_m = (ev.get("conditions") or {}).get("require_majors") or []
        if ev.get("major_tag") == cur_maj or (cur_maj and cur_maj in req_m):
            w *= 1.80
        if ev.get("arc") == "origin_special":
            w *= 1.55
        if ev.get("arc_id") in era_arc_boosts:
            w *= 1.60
        if cat in era_cat_boosts:
            w *= float(era_cat_boosts[cat])
        candidates.append(ev)
        weights.append(w)

    if not candidates and pref_set:
        for ev in STORYLETS_DATA.values():
            w = float(ev.get("weight", 0) or 0)
            if w > 0 and _check_storylet_conditions(ev, stats, semester):
                candidates.append(ev)
                weights.append(w)

    if not candidates:
        return None

    picked = rng.choices(candidates, weights=weights, k=1)[0]
    return _materialize_storylet(picked, stats, major_info, subject, semester, rng)

def generate_npc_interaction_event(role, semester, stats):
    major_code = stats.get("major", "CNTT")
    major_info = MAJORS.get(major_code, MAJORS["CNTT"])
    cobj = get_semester_course_obj(major_info, semester)
    subject = fmt_course(cobj)
    turn_count = int(stats.get("turn_count", 1) or 1)
    interact_cnt = int(stats.get("npc_interact_count_sem", 0) or 0)
    rng = _seeded_rng(stats.get("world_seed", 0), turn_count * 193 + interact_cnt * 29 + len(str(role)) * 7)

    # First check unseen personal storylets for this exact NPC role
    role_storylets = [
        ev for ev in STORYLETS_DATA.values()
        if ev.get("npc_role") == role and _check_storylet_conditions(ev, stats, semester)
    ]
    if role_storylets:
        picked = rng.choice(role_storylets)
        mat = _materialize_storylet(picked, stats, major_info, subject, semester, rng)
        mat["event_type"] = "npc_event"
        return mat

    # Repeatable contextual hangout/chat event tailored to the NPC
    npcs = stats.get("npcs") or {}
    npc = npcs.get(role) or {"name": "Bạn DUT", "role": "NPC", "trait": "Hòa đồng", "bond": 50}
    nm = npc.get("name", "Bạn DUT")
    tr = npc.get("trait", "Hòa đồng")
    bond = int(npc.get("bond", 50) or 50)

    templates = {
        "roommate": (
            f"💬 Gặp gỡ {nm} (Bạn cùng phòng • {tr})",
            f"Tối nay rảnh tiết, bạn và {nm} (độ thân ♥ {bond}/100) rủ nhau xả hơi và trao đổi chuyện học kỳ {semester} tại khu trọ/KTX.",
            [
                {"label": f"Cùng {nm} ôn nhanh đề cương {subject} rồi tâm sự (0đ)", "d_health": [-2, 2], "d_happiness": [7, 12], "d_smarts": [3, 6], "d_stress": [-10, -5], "d_money": [0, 0], "d_friends": [5, 9], "npc_bond": {"roommate": 12}, "result": f"Vừa nhớ thêm bài vừa hiểu {nm} hơn hẳn!"},
                {"label": f"Rủ {nm} ra cổng phụ B làm 2 ly trà tắc & bánh tráng kẹp", "d_health": [1, 4], "d_happiness": [11, 17], "d_stress": [-15, -8], "d_money": [-55000, -30000], "d_friends": [8, 13], "npc_bond": {"roommate": 16}, "result": f"Hai anh em tám chuyện rôm rả tới tối muộn — gắn kết với {nm} tăng vọt!"}
            ]
        ),
        "advisor": (
            f"💬 Trao đổi học thuật với {nm} (Cố vấn • {tr})",
            f"Bạn chủ động ghé văn phòng khoa Khu E gặp {nm} (độ thân ♥ {bond}/100) để hỏi định hướng đồ án và cách cải thiện GPA.",
            [
                {"label": f"Hỏi {nm} cách tối ưu bài tập lớn môn {subject} (0đ)", "d_health": [-3, 0], "d_happiness": [4, 9], "d_smarts": [5, 9], "d_stress": [-4, 2], "d_money": [0, 0], "d_teachers": [7, 12], "d_exp": [8, 14], "npc_bond": {"advisor": 14}, "result": f"{nm} khen tinh thần chủ động của bạn và chỉ vài đầu sách cực sát đề!"},
                {"label": f"Xin phụ {nm} sắp xếp thiết bị/tài liệu phòng Lab Khu C (0đ)", "d_health": [-6, -2], "d_happiness": [5, 10], "d_smarts": [3, 6], "d_stress": [1, 5], "d_money": [0, 0], "d_teachers": [9, 14], "d_exp": [12, 18], "npc_bond": {"advisor": 17}, "result": f"{nm} rất quý sự nhiệt tình của bạn — uy tín ở khoa tăng mạnh!"}
            ]
        ),
        "teammate": (
            f"💬 Họp nhóm cùng {nm} (Đồng đội PBL • {tr})",
            f"Bạn nhắn {nm} (độ thân ♥ {bond}/100) gặp mặt tại Trung tâm Học liệu Khu L để rà soát tiến độ và chia sẻ kinh nghiệm làm PBL.",
            [
                {"label": f"Ngồi pair-coding / vẽ sơ đồ chung với {nm} (0đ)", "d_health": [-4, 0], "d_happiness": [6, 11], "d_smarts": [5, 9], "d_stress": [-6, -1], "d_money": [0, 0], "d_friends": [6, 10], "d_exp": [9, 15], "npc_bond": {"teammate": 14}, "result": f"Hai bạn phối hợp ngày càng ăn ý, sẵn sàng cân mọi đồ án PBL!"},
                {"label": f"Mời {nm} ly cà phê sữa đá bàn chiến thuật bảo vệ điểm A", "d_health": [-2, 1], "d_happiness": [9, 14], "d_smarts": [4, 7], "d_stress": [-10, -4], "d_money": [-55000, -30000], "d_friends": [8, 12], "d_exp": [10, 16], "npc_bond": {"teammate": 17}, "result": f"{nm} cực kỳ hào hứng và cam kết đồng hành cùng bạn các kỳ PBL tiếp theo!"}
            ]
        ),
        "senior": (
            f"💬 Cà phê học hỏi đàn anh {nm} ({tr})",
            f"Bạn hẹn gặp đàn anh {nm} (độ thân ♥ {bond}/100) trước cổng trường để nghe chia sẻ kinh nghiệm thực tập, phỏng vấn và sinh tồn tại DUT.",
            [
                {"label": f"Mời {nm} ly cà phê Hòa Khánh nghe kinh nghiệm thực chiến", "d_health": [0, 2], "d_happiness": [8, 13], "d_smarts": [4, 8], "d_stress": [-9, -4], "d_money": [-60000, -35000], "d_friends": [6, 10], "d_exp": [13, 21], "npc_bond": {"senior": 16}, "result": f"{nm} chia sẻ hàng loạt bí kíp quý giá không sách vở nào dạy!"},
                {"label": f"Nhắn tin hỏi {nm} kinh nghiệm qua môn {subject} (0đ)", "d_health": [0, 2], "d_happiness": [5, 9], "d_smarts": [4, 7], "d_stress": [-6, -2], "d_money": [0, 0], "d_exp": [7, 12], "npc_bond": {"senior": 11}, "result": f"{nm} gửi ngay link tài liệu cũ kèm lời chúc bạn qua môn gọn gàng!"}
            ]
        ),
        "landlord": (
            f"💬 Trò chuyện cùng {nm} (Chủ trọ / KTX • {tr})",
            f"Gặp {nm} (độ thân ♥ {bond}/100) đang quét sân dãy trọ, bạn dừng lại hỏi thăm sức khỏe và chuyện sinh hoạt khu Hòa Khánh.",
            [
                {"label": f"Phụ {nm} dọn dẹp sân chung & kiểm tra bóng đèn hành lang (0đ)", "d_health": [-2, 2], "d_happiness": [8, 13], "d_stress": [-9, -4], "d_money": [0, 0], "d_exp": [4, 7], "npc_bond": {"landlord": 16}, "result": f"{nm} khen bạn ngoan ngoãn tháo vát nhất dãy trọ!"},
                {"label": f"Biếu {nm} túi trái cây nhỏ vừa mua ở chợ Hòa Khánh", "d_health": [0, 2], "d_happiness": [10, 16], "d_stress": [-10, -5], "d_money": [-65000, -35000], "npc_bond": {"landlord": 20}, "result": f"{nm} cảm động ra mặt — hứa sẽ ưu ái giảm giá phòng cho bạn khi thân thiết!"}
            ]
        )
    }
    title, desc, raw_c = templates.get(role, templates["roommate"])
    return {
        "event_type": "npc_event",
        "npc_role": role,
        "ai_generated": False,
        "title": title,
        "description": desc,
        "choices": [normalize_choice(dict(c)) for c in raw_c]
    }


WEATHER_PROFILES = {
    "sunny": {
        "id": "sunny", "name": "Nắng đẹp Đà Nẵng", "icon": "☀️",
        "desc": "Trời trong xanh, gió biển Nguyễn Tất Thành thổi mát rượi.",
        "effect": "Cân bằng mọi hoạt động trong và ngoài khuôn viên DUT"
    },
    "hot_lao": {
        "id": "hot_lao", "name": "Nắng nóng gió Lào", "icon": "🌤️",
        "desc": "Nhiệt độ Hòa Khánh chạm ngưỡng 37–39°C, sân Khu F nắng chang chang.",
        "effect": "Thể thao ngoài trời tốn thêm -2 SK • Trung tâm Học liệu Khu L cực hút sinh viên"
    },
    "rain": {
        "id": "rain", "name": "Mưa rào Liên Chiểu", "icon": "🌧️",
        "desc": "Mưa rào rả rích quanh đường Nguyễn Lương Bằng — Ngô Sĩ Liên.",
        "effect": "Hoạt động ngoài trời tốn thêm -3 SK • Tự học Khu L & Nghỉ KTX giảm thêm -3 Áp lực"
    },
    "storm": {
        "id": "storm", "name": "Mưa bão Hòa Khánh", "icon": "⛈️",
        "desc": "Gió giật mạnh và mưa lớn miền Trung, đường Mẹ Suốt dễ ngập nước!",
        "effect": "Hoạt động ngoài trời tốn thêm -3 SK • Ở trong nhà/KTX giảm thêm -3 Áp lực"
    }
}

TIME_PROFILES = {
    0: {"id": "morning", "name": "Buổi sáng", "icon": "🌅", "desc": "Giảng đường Khu F — Khu C rộn ràng tiếng chuông vào tiết"},
    1: {"id": "sunset",  "name": "Chiều hoàng hôn", "icon": "🌇", "desc": "Nắng chiều nhuộm vàng sân Khu A & bờ biển Nguyễn Tất Thành"},
    2: {"id": "night",   "name": "Đêm khuya", "icon": "🌙", "desc": "Khuôn viên lên đèn • Mở khóa điểm săn sự kiện đêm (KTX, Nhà S, Cổng phụ B, Khu L)"}
}

def compute_campus_environment(world_seed, semester, phase, turn_count, world_era_id=""):
    rng = _seeded_rng(world_seed, int(turn_count or 1) * 311 + int(semester or 1) * 43 + int(phase or 0) * 7)
    is_rainy_sem = (int(semester or 1) % 2 == 1)
    if world_era_id == "central_storm_season":
        weights = [0.18, 0.10, 0.40, 0.32]
    elif is_rainy_sem:
        weights = [0.35, 0.15, 0.34, 0.16]
    else:
        weights = [0.44, 0.34, 0.16, 0.06]
    w_id = rng.choices(["sunny", "hot_lao", "rain", "storm"], weights=weights, k=1)[0]
    t_obj = dict(TIME_PROFILES.get(int(phase or 0) % 3, TIME_PROFILES[0]))
    return dict(WEATHER_PROFILES[w_id]), t_obj

def generate_map_hotspots(stats):
    turn = int(stats.get("turn_count", 1) or 1)
    sem = int(stats.get("semester", 1) or 1)
    phase = int(stats.get("phase", 0) or 0)
    seed = int(stats.get("world_seed", 1) or 1)
    weather_id = str((stats.get("weather") or {}).get("id") or "sunny")
    time_id = str((stats.get("time_of_day") or {}).get("id") or TIME_PROFILES.get(phase % 3, TIME_PROFILES[0])["id"])
    rng = _seeded_rng(seed, turn * 521 + sem * 37 + phase * 11)

    map_pool = [ev for ev in STORYLETS_DATA.values() if ev.get("zone_id")]
    eligible = []
    for ev in map_pool:
        if ev.get("night_only") and time_id != "night":
            continue
        if not _check_storylet_conditions(ev, stats, sem):
            continue
        w = float(ev.get("weight", 15) or 15)
        if ev.get("night_only") and time_id == "night":
            w *= 2.4
        if ev.get("weather_tags") and weather_id in ev["weather_tags"]:
            w *= 2.5
        cur_maj = str(stats.get("major") or "")
        if ev.get("major_tag") == cur_maj:
            w *= 2.4
        maj_zones = {
            "CNTT": {"nha_s", "khu_l", "khu_f"},
            "KTMT": {"khu_c", "nha_s", "khu_e"},
            "DTVT": {"khu_c", "khu_e"},
            "TDH":  {"khu_h", "khu_c", "khu_k", "khu_d"},
            "CK":   {"khu_h", "khu_d", "khu_k"},
            "OT":   {"khu_h", "khu_d", "khu_k"},
            "XDDD": {"khu_f", "khu_a", "khu_c"},
            "KTHH": {"khu_c", "khu_l"}
        }
        if ev.get("zone_id") in maj_zones.get(cur_maj, set()):
            w *= 1.35
        eligible.append((ev, w))

    # Fallback if player has seen most one-time 2D events -> allow repeatable zone hotspots
    picked_hotspots = []
    used_zones = set()
    for _ in range(3):
        avail = [(ev, w) for (ev, w) in eligible if ev["zone_id"] not in used_zones]
        if not avail:
            break
        evs = [x[0] for x in avail]
        ws = [x[1] for x in avail]
        chosen = rng.choices(evs, weights=ws, k=1)[0]
        used_zones.add(chosen["zone_id"])
        picked_hotspots.append({
            "id": f"hs_{turn}_{chosen['zone_id']}",
            "zone_id": chosen["zone_id"],
            "storylet_id": chosen["id"],
            "kind": chosen.get("hotspot_kind", "opportunity"),
            "night_only": bool(chosen.get("night_only")),
            "label": chosen.get("title", "Sự kiện khu vực"),
            "expires_turn": turn + 1,
            "claimed": False
        })

    # Always ensure at least 2 hotspots on the 2D campus map
    fallback_zones = [
        ("khu_a", "opportunity", "🟡 Tin tức Học bổng & CTSV tại Khu A"),
        ("khu_l", "opportunity", "🟡 Góc ôn thi năng suất tại Khu L"),
        ("khu_c", "trouble", "🔴 Thử thách phòng thí nghiệm Khu C"),
        ("can_tin", "opportunity", "🟡 Hội bàn tròn Căn tin Bách Khoa"),
        ("ktx", "secret", "🟣 Chuyện đêm khuya Ký túc xá DUT"),
        ("cong_ued", "secret", "🟣 Giao lưu phố DUT ↔ UED")
    ]
    rng.shuffle(fallback_zones)
    for zid, kind, lbl in fallback_zones:
        if len(picked_hotspots) >= 3:
            break
        if zid in used_zones:
            continue
        used_zones.add(zid)
        picked_hotspots.append({
            "id": f"hs_{turn}_{zid}",
            "zone_id": zid,
            "storylet_id": "",
            "kind": kind,
            "night_only": time_id == "night" and kind == "secret",
            "label": lbl,
            "expires_turn": turn + 1,
            "claimed": False
        })
    return picked_hotspots

def generate_map_hotspot_event(zone_id, storylet_id, semester, stats):
    major_code = stats.get("major", "CNTT")
    major_info = MAJORS.get(major_code, MAJORS["CNTT"])
    cobj = get_semester_course_obj(major_info, semester)
    subject = fmt_course(cobj)
    turn_count = int(stats.get("turn_count", 1) or 1)
    rng = _seeded_rng(stats.get("world_seed", 1), turn_count * 709 + len(str(zone_id)) * 19)

    if storylet_id and storylet_id in STORYLETS_DATA:
        mat = _materialize_storylet(STORYLETS_DATA[storylet_id], stats, major_info, subject, semester, rng)
        mat["event_type"] = "map_hotspot_event"
        mat["zone_id"] = zone_id
        return mat

    # Repeatable contextual 2D zone event
    zone_names = {
        "khu_a": "Khu A (Hiệu bộ)", "khu_b": "Khu B", "khu_c": "Khu C (Lab)",
        "khu_d": "Khu D", "khu_e": "Khu E1/E2", "khu_f": "Khu F", "khu_h": "Khu H",
        "khu_l": "Khu L (Trung tâm Học liệu)", "nha_s": "Tòa Nhà S",
        "can_tin": "Căn tin Bách Khoa", "ktx": "Ký túc xá DUT",
        "khoa_gdtc": "Khoa Giáo dục Thể chất", "cong_ued": "Phố DUT ↔ UED",
        "cong_phu_b": "Cổng phụ B", "cong_phu_c": "Cổng phụ C", "cong_chinh": "Cổng chính 54 NLB"
    }
    zname = zone_names.get(zone_id, "Khuôn viên DUT")
    weather_name = (stats.get("weather") or {}).get("name", "Đà Nẵng")
    time_name = (stats.get("time_of_day") or {}).get("name", "trong ngày")
    return {
        "event_type": "map_hotspot_event",
        "zone_id": zone_id,
        "ai_generated": False,
        "title": f"📍 [Khám phá 2D • {zname}] Tình huống bất ngờ lúc {time_name.lower()}",
        "description": f"Dưới tiết trời {weather_name}, bạn đi dạo qua {zname} và bắt gặp nhóm sinh viên khoa {major_code} đang tụ tập trao đổi bài tập {subject} kèm vài kèo thú vị.",
        "choices": [
            normalize_choice({"label": f"Ghép nhóm trao đổi bài tập {subject} & chia sẻ tài liệu (0đ)", "d_health": [-3, 1], "d_happiness": [6, 11], "d_smarts": [5, 9], "d_stress": [-8, -3], "d_money": [0, 0], "d_friends": [6, 11], "d_exp": [8, 14], "result": f"Buổi dừng chân tại {zname} mang lại thêm kiến thức và nhiều bạn mới!"}),
            normalize_choice({"label": "Mua ly nước mát ngồi nghỉ hóng gió quan sát khuôn viên", "d_health": [4, 8], "d_happiness": [8, 14], "d_stress": [-14, -7], "d_money": [-35000, -15000], "result": f"Không khí tại {zname} giúp bạn nạp lại năng lượng nhanh chóng!"})
        ]
    }



PARTNER_SCHOOLS = [
    {"code": "UED",  "name": "Đại học Sư phạm - ĐH Đà Nẵng (UED)",          "special": True,  "neighbor": True,  "tag": "💖 ĐẶC BIỆT: Cặp đôi huyền thoại Bách Khoa x Sư Phạm"},
    {"code": "DUE",  "name": "Đại học Kinh tế - ĐH Đà Nẵng (DUE)",          "special": False, "neighbor": True,  "tag": "Hàng xóm Cụm ĐH Đà Nẵng"},
    {"code": "UFLS", "name": "Đại học Ngoại ngữ - ĐH Đà Nẵng (UFLS)",       "special": False, "neighbor": True,  "tag": "Hàng xóm Cụm ĐH Đà Nẵng"},
    {"code": "DUT",  "name": "Cùng trường Bách Khoa Đà Nẵng (khoa bạn)",    "special": False, "neighbor": True,  "tag": "Nội bộ DUT"},
    {"code": "VKU",  "name": "ĐH CNTT & Truyền thông Việt - Hàn (VKU)",     "special": False, "neighbor": False, "tag": "Trường ngoài (Hòa Quý)"},
    {"code": "UTE",  "name": "ĐH Sư phạm Kỹ thuật - ĐH Đà Nẵng (UTE)",      "special": False, "neighbor": False, "tag": "Trường ngoài (Hải Châu)"},
    {"code": "DTU",  "name": "Đại học Duy Tân (DTU)",                       "special": False, "neighbor": False, "tag": "Trường ngoài"},
    {"code": "UDA",  "name": "Đại học Đông Á (UDA)",                        "special": False, "neighbor": False, "tag": "Trường ngoài"}
]

def _c(name, credits):
    return {"name": name, "credits": credits}

MAJORS = {
    "CNTT": {
        "code": "CNTT",
        "name": "Công nghệ Thông tin (Khoa CNTT - DUT)",
        "max_semesters": 8,
        "required_credits": 150,
        "tuition": 8500000,
        "start_bonus": {"smarts": 60, "health": 76, "happiness": 76},
        "curriculum": {
            1: [_c("Giải tích 1", 3), _c("Đại số tuyến tính", 3), _c("Nhập môn Lập trình C/C++", 3), _c("Triết học Mác-Lênin", 3), _c("Pháp luật đại cương", 2), _c("Giáo dục QP&AN (Hòa Khánh)", 3), _c("Giáo dục Thể chất 1", 2)],
            2: [_c("Giải tích 2", 3), _c("Toán rời rạc", 3), _c("Vật lý đại cương", 3), _c("Kỹ thuật lập trình & PBL1", 3), _c("Kinh tế chính trị Mác-Lênin", 2), _c("Nhập môn Khoa CNTT", 2), _c("Giáo dục Thể chất 2", 2)],
            3: [_c("Cấu trúc dữ liệu & Giải thuật", 4), _c("Lập trình hướng đối tượng (C++/Java)", 3), _c("Kiến trúc máy tính", 3), _c("Xác suất thống kê", 3), _c("PBL2 - Đồ án Cơ sở Lập trình", 2), _c("Chủ nghĩa xã hội khoa học", 2), _c("Tiếng Anh chuyên ngành CNTT", 3)],
            4: [_c("Hệ điều hành", 3), _c("Cơ sở dữ liệu", 3), _c("Mạng máy tính", 3), _c("Công nghệ phần mềm", 3), _c("PBL3 - Đồ án Công nghệ PM", 3), _c("Lịch sử Đảng CSVN", 2), _c("Kỹ năng mềm & Làm việc nhóm", 2)],
            5: [_c("Lập trình Web chuyên sâu", 3), _c("Lập trình di động", 3), _c("Phân tích & Thiết kế giải thuật", 3), _c("PBL4 - Hệ điều hành & Mạng", 3), _c("Tư tưởng Hồ Chí Minh", 2), _c("An toàn thông tin", 2), _c("Lập trình song song & Phân tán", 3)],
            6: [_c("Trí tuệ nhân tạo (AI)", 3), _c("Học máy (Machine Learning)", 3), _c("Điện toán đám mây (Cloud)", 3), _c("PBL5 - Kỹ thuật Máy tính / AI", 3), _c("Phân tích dữ liệu lớn", 2), _c("DevOps & Triển khai hệ thống", 3), _c("Phát triển ứng dụng IoT", 2)],
            7: [_c("Xử lý ảnh & Thị giác máy tính", 3), _c("Kiểm thử & Đảm bảo chất lượng PM", 3), _c("PBL6 - Đồ án Chuyên ngành CNTT", 3), _c("Thực tập doanh nghiệp (FPT Complex)", 4), _c("Khởi nghiệp & Đổi mới sáng tạo", 3), _c("Tối ưu hóa hệ thống", 3)],
            8: [_c("Chuyên đề Công nghệ mới", 2), _c("Quản trị dự án phần mềm", 2), _c("Đồ án Tốt nghiệp CNTT", 10), _c("Seminar Chuyên ngành CNTT", 3)]
        },
        "projects": ["PBL1 - Dự án Lập trình tính toán (2 TC)", "PBL3 - Đồ án Công nghệ phần mềm (3 TC)", "PBL4 - Đồ án Hệ thống & Mạng (3 TC)", "PBL6 - Đồ án Chuyên ngành (3 TC)", "Đồ án Tốt nghiệp CNTT (10 TC)"]
    },
    "KTMT": {
        "code": "KTMT",
        "name": "Kỹ thuật Máy tính (Hệ thống nhúng & Vi mạch)",
        "max_semesters": 9,
        "required_credits": 150,
        "tuition": 8600000,
        "start_bonus": {"smarts": 58, "health": 78, "happiness": 75},
        "curriculum": {
            1: [_c("Giải tích 1", 3), _c("Đại số tuyến tính", 3), _c("Vật lý đại cương 1", 3), _c("Nhập môn Lập trình C++", 3), _c("Triết học Mác-Lênin", 3), _c("Giáo dục QP&AN (Hòa Khánh)", 3), _c("Giáo dục Thể chất 1", 1)],
            2: [_c("Giải tích 2", 3), _c("Vật lý đại cương 2 & Thí nghiệm", 3), _c("Kỹ thuật số (Logic số)", 3), _c("Mạch điện cơ bản", 3), _c("Kinh tế chính trị Mác-Lênin", 2), _c("PBL1 - Mạch điện tử cơ bản", 2), _c("Giáo dục Thể chất 2", 2)],
            3: [_c("Cấu trúc dữ liệu & Giải thuật", 3), _c("Điện tử tương tự & Mô phỏng Proteus", 3), _c("Thiết kế mạch in PCB", 2), _c("Xác suất thống kê", 3), _c("Kiến trúc máy tính", 3), _c("Chủ nghĩa xã hội khoa học", 2), _c("Tiếng Anh chuyên ngành KTMT", 3)],
            4: [_c("Vi xử lý & Vi điều khiển (STM32/ARM)", 4), _c("Hệ điều hành nhúng (Linux)", 3), _c("Lập trình hướng đối tượng", 3), _c("PBL2 - Thiết kế mạch & Vi điều khiển", 3), _c("Lịch sử Đảng CSVN", 2), _c("Kỹ năng giao tiếp kỹ sư", 2)],
            5: [_c("Thiết kế hệ thống số (FPGA / Verilog)", 3), _c("Mạng máy tính & Truyền thông", 3), _c("Xử lý tín hiệu số (DSP)", 3), _c("PBL3 - Hệ thống nhúng & IoT", 3), _c("Tư tưởng Hồ Chí Minh", 2), _c("Lập trình nhúng nâng cao", 3)],
            6: [_c("Thiết kế Vi mạch số (VLSI / ASIC)", 3), _c("Hệ thống thời gian thực (RTOS)", 3), _c("Trí tuệ nhân tạo biên (Edge AI)", 3), _c("PBL4 - Thiết kế Hệ thống Máy tính", 3), _c("An toàn hệ thống nhúng", 2), _c("Thiết kế hệ thống số nâng cao", 3)],
            7: [_c("Kiến trúc SoC & Vi mạch bán dẫn", 3), _c("Robotics & Cảm biến thông minh", 3), _c("PBL5 - Đồ án Vi mạch / Nhúng", 3), _c("Thực tập Khu Công nghệ cao ĐN", 4), _c("Chuẩn đoán & Kiểm thử bo mạch", 3)],
            8: [_c("Kiểm chứng thiết kế phần cứng", 3), _c("Chuyên đề Kỹ thuật Máy tính", 3), _c("PBL6 - Dự án Tổng hợp KTMT", 3), _c("Thiết kế Vi mạch hỗn hợp", 3), _c("Đạo đức & Pháp lý Kỹ sư", 3)],
            9: [_c("Quản trị dự án kỹ thuật", 2), _c("Đồ án Tốt nghiệp Kỹ sư KTMT", 10)]
        },
        "projects": ["PBL1 - Hàn mạch & PCB Proteus (2 TC)", "PBL2 - Vi điều khiển STM32 (3 TC)", "PBL3 - Hệ thống Nhúng & IoT (3 TC)", "PBL5 - Thiết kế FPGA/SoC (3 TC)", "Đồ án Tốt nghiệp Kỹ sư KTMT (10 TC)"]
    },
    "DTVT": {
        "code": "DTVT",
        "name": "Kỹ thuật Điện tử - Viễn thông",
        "max_semesters": 9,
        "required_credits": 150,
        "tuition": 8600000,
        "start_bonus": {"smarts": 57, "health": 78, "happiness": 76},
        "curriculum": {
            1: [_c("Giải tích 1", 3), _c("Đại số tuyến tính", 3), _c("Vật lý đại cương 1", 3), _c("Triết học Mác-Lênin", 3), _c("Pháp luật đại cương", 2), _c("Giáo dục QP&AN (Hòa Khánh)", 3), _c("Giáo dục Thể chất 1", 2)],
            2: [_c("Giải tích 2", 3), _c("Vật lý đại cương 2", 3), _c("Lập trình C cho kỹ thuật", 3), _c("Lý thuyết mạch điện", 3), _c("Kinh tế chính trị Mác-Lênin", 2), _c("Thực hành đo lường điện tử", 2), _c("Giáo dục Thể chất 2", 2)],
            3: [_c("Điện tử tương tự", 3), _c("Kỹ thuật số", 3), _c("Tín hiệu và Hệ thống", 3), _c("Trường điện từ", 3), _c("Xác suất thống kê", 3), _c("Chủ nghĩa xã hội khoa học", 2), _c("Tiếng Anh chuyên ngành ĐT-VT", 3)],
            4: [_c("Xử lý tín hiệu số (DSP)", 3), _c("Thông tin tương tự & Số", 4), _c("Vi điều khiển ứng dụng", 3), _c("PBL1 - Mạch điện tử ứng dụng", 2), _c("Lịch sử Đảng CSVN", 2), _c("Kỹ thuật đo lường & Cảm biến", 3)],
            5: [_c("Anten và Truyền sóng", 3), _c("Kỹ thuật siêu cao tần (RF)", 3), _c("Thông tin quang", 3), _c("PBL2 - Hệ thống Viễn thông", 3), _c("Tư tưởng Hồ Chí Minh", 2), _c("Kỹ thuật truyền số liệu", 3)],
            6: [_c("Mạng viễn thông & 5G", 3), _c("Thiết kế Vi mạch tương tự (IC)", 3), _c("Xử lý ảnh & Audio số", 3), _c("PBL3 - Thiết kế Hệ thống ĐT-VT", 3), _c("Hệ thống thông tin vệ tinh", 3)],
            7: [_c("Thông tin di động thế hệ mới", 3), _c("Hệ thống IoT & Mạng cảm biến", 3), _c("PBL4 - Dự án Vi mạch / Viễn thông", 3), _c("Thực tập Viettel / VNPT Đà Nẵng", 4), _c("Tối ưu mạng di động 5G", 3)],
            8: [_c("Độ tin cậy & Tương thích điện từ", 3), _c("Chuyên đề Công nghệ bán dẫn", 3), _c("PBL5 - Tổng hợp chuyên ngành", 3), _c("Thiết kế mạch RF ứng dụng", 4), _c("Quản trị dự án Viễn thông", 3)],
            9: [_c("Đạo đức nghề nghiệp kỹ sư", 2), _c("Đồ án Tốt nghiệp Kỹ sư ĐT-VT", 10)]
        },
        "projects": ["PBL1 - Mạch khuếch đại & Lọc (2 TC)", "PBL2 - Truyền dẫn tín hiệu số (3 TC)", "PBL3 - Anten & Mạch RF (3 TC)", "PBL4 - Thiết kế IC / 5G (3 TC)", "Đồ án Tốt nghiệp ĐT-VT (10 TC)"]
    },
    "TDH": {
        "code": "TDH",
        "name": "Kỹ thuật Điều khiển & Tự động hóa (Khoa Điện)",
        "max_semesters": 9,
        "required_credits": 150,
        "tuition": 8600000,
        "start_bonus": {"smarts": 57, "health": 80, "happiness": 75},
        "curriculum": {
            1: [_c("Giải tích 1", 3), _c("Đại số tuyến tính", 3), _c("Vật lý đại cương 1", 3), _c("Hình họa - Vẽ kỹ thuật", 3), _c("Triết học Mác-Lênin", 3), _c("Giáo dục QP&AN (Hòa Khánh)", 3), _c("Giáo dục Thể chất 1", 2)],
            2: [_c("Giải tích 2", 3), _c("Vật lý đại cương 2", 3), _c("Lập trình C/MATLAB", 3), _c("Mạch điện 1", 3), _c("Kinh tế chính trị Mác-Lênin", 2), _c("Thực tập Điện cơ bản Khu H", 2), _c("Giáo dục Thể chất 2", 2)],
            3: [_c("Mạch điện 2", 3), _c("Máy điện 1", 3), _c("Kỹ thuật điện tử", 3), _c("Đo lường & Cảm biến công nghiệp", 3), _c("Phương pháp tính", 2), _c("Chủ nghĩa xã hội khoa học", 2), _c("Tiếng Anh chuyên ngành Điện - TĐH", 3)],
            4: [_c("Lý thuyết Điều khiển Tự động 1", 4), _c("Điện tử công suất", 3), _c("Khí cụ điện & Trang bị điện", 3), _c("PBL1 - Thiết kế mạch điều khiển", 2), _c("Lịch sử Đảng CSVN", 2), _c("Vi điều khiển ứng dụng TĐH", 3)],
            5: [_c("Lý thuyết Điều khiển Tự động 2", 3), _c("Điều khiển lập trình PLC (Siemens)", 4), _c("Truyền động điện", 3), _c("PBL2 - Hệ thống điều khiển PLC", 3), _c("Tư tưởng Hồ Chí Minh", 2), _c("Mô phỏng hệ thống điều khiển", 3)],
            6: [_c("Mạng truyền thông công nghiệp", 3), _c("Hệ thống SCADA & HMI", 3), _c("Điều khiển quá trình", 3), _c("PBL3 - Tự động hóa dây chuyền", 3), _c("Thiết bị đóng cắt & Bảo vệ", 3)],
            7: [_c("Robot công nghiệp & Robocon", 3), _c("Điều khiển thông minh (Fuzzy/AI)", 3), _c("PBL4 - Hệ thống TĐH tích hợp", 3), _c("Thực tập Nhà máy KCN Hòa Khánh", 4), _c("Tích hợp hệ thống IIoT", 3)],
            8: [_c("Cung cấp điện nhà máy", 3), _c("Năng lượng tái tạo & Lưới điện thông minh", 3), _c("Chuyên đề Tự động hóa", 2), _c("Kỹ thuật chiếu sáng & Tiết kiệm năng lượng", 4), _c("Quản trị vận hành nhà máy", 3)],
            9: [_c("An toàn điện công nghiệp", 2), _c("Đồ án Tốt nghiệp Kỹ sư TĐH", 10)]
        },
        "projects": ["PBL1 - Mạch Điện tử công suất (2 TC)", "PBL2 - Tủ điện & Lập trình PLC (3 TC)", "PBL3 - Dây chuyền SCADA/HMI (3 TC)", "PBL4 - Robot Tự hành / Robocon (3 TC)", "Đồ án Tốt nghiệp Kỹ sư TĐH (10 TC)"]
    },
    "CK": {
        "code": "CK",
        "name": "Kỹ thuật Cơ khí (Chế tạo máy & Cơ điện tử)",
        "max_semesters": 9,
        "required_credits": 150,
        "tuition": 8400000,
        "start_bonus": {"smarts": 54, "health": 86, "happiness": 76},
        "curriculum": {
            1: [_c("Giải tích 1", 3), _c("Đại số tuyến tính", 3), _c("Hình họa - Vẽ kỹ thuật 1", 3), _c("Vật lý đại cương 1", 3), _c("Triết học Mác-Lênin", 3), _c("Giáo dục QP&AN (Hòa Khánh)", 3), _c("Giáo dục Thể chất 1", 2)],
            2: [_c("Giải tích 2", 3), _c("Cơ học lý thuyết", 4), _c("Vẽ kỹ thuật AutoCAD/SolidWorks", 3), _c("Vật liệu học & Xử lý nhiệt", 3), _c("Kinh tế chính trị Mác-Lênin", 2), _c("Thực tập Nguội - Hàn Xưởng Khu H", 2), _c("Giáo dục Thể chất 2", 2)],
            3: [_c("Sức bền vật liệu 1", 3), _c("Nguyên lý máy", 3), _c("Dung sai & Kỹ thuật đo", 3), _c("Kỹ thuật gia công cơ khí", 3), _c("Thực tập Tiện - Phay Xưởng Khu H", 2), _c("Chủ nghĩa xã hội khoa học", 2), _c("Tiếng Anh chuyên ngành Cơ khí", 3)],
            4: [_c("Chi tiết máy", 4), _c("Sức bền vật liệu 2", 3), _c("Thủy lực & Khí nén", 3), _c("PBL1 - Đồ án Chi tiết máy", 2), _c("Lịch sử Đảng CSVN", 2), _c("Kỹ thuật nhiệt cơ bản", 3)],
            5: [_c("Công nghệ Chế tạo máy 1", 3), _c("Máy công cụ & Trang bị công nghệ", 3), _c("Kỹ thuật CAD/CAM/CNC", 3), _c("PBL2 - Đồ án Công nghệ CTM", 3), _c("Tư tưởng Hồ Chí Minh", 2), _c("Công nghệ hàn & Gia công áp lực", 3)],
            6: [_c("Công nghệ Chế tạo máy 2", 3), _c("Thiết kế khuôn mẫu", 3), _c("Hệ thống Cơ điện tử", 3), _c("PBL3 - Thiết kế máy tự động", 3), _c("Bảo trì & Độ tin cậy thiết bị", 3)],
            7: [_c("Lập trình gia công CNC nhiều trục", 3), _c("Mô phỏng phần tử hữu hạn (ANSYS)", 3), _c("PBL4 - Dự án Chế tạo sản phẩm", 3), _c("Thực tập Nhà máy THACO / KCN Liên Chiểu", 4), _c("Kỹ thuật Robot công nghiệp", 3)],
            8: [_c("Tự động hóa sản xuất cơ khí", 3), _c("Quản trị sản xuất tinh gọn (Lean)", 3), _c("Chuyên đề Cơ khí hiện đại", 2), _c("Thiết kế ngược & In 3D công nghiệp", 4), _c("Kinh tế kỹ thuật cơ khí", 3)],
            9: [_c("An toàn xưởng & Môi trường", 2), _c("Đồ án Tốt nghiệp Kỹ sư Cơ khí", 10)]
        },
        "projects": ["Thực tập Xưởng Khu H (2 TC)", "PBL1 - Đồ án Chi tiết máy (2 TC)", "PBL2 - Đồ án Công nghệ CTM (3 TC)", "PBL3 - Gia công CNC & Khuôn mẫu (3 TC)", "Đồ án Tốt nghiệp Cơ khí (10 TC)"]
    },
    "OT": {
        "code": "OT",
        "name": "Kỹ thuật Cơ khí Động lực (Kỹ thuật Ô tô)",
        "max_semesters": 9,
        "required_credits": 150,
        "tuition": 8500000,
        "start_bonus": {"smarts": 55, "health": 85, "happiness": 78},
        "curriculum": {
            1: [_c("Giải tích 1", 3), _c("Đại số tuyến tính", 3), _c("Hình họa - Vẽ kỹ thuật", 3), _c("Vật lý đại cương", 3), _c("Triết học Mác-Lênin", 3), _c("Giáo dục QP&AN (Hòa Khánh)", 3), _c("Giáo dục Thể chất 1", 2)],
            2: [_c("Giải tích 2", 3), _c("Cơ học lý thuyết", 4), _c("Kỹ thuật nhiệt & Truyền nhiệt", 3), _c("Vật liệu cơ khí", 3), _c("Kinh tế chính trị Mác-Lênin", 2), _c("Thực tập Xưởng Động lực", 2), _c("Giáo dục Thể chất 2", 2)],
            3: [_c("Sức bền vật liệu", 4), _c("Nguyên lý & Chi tiết máy", 3), _c("Kết cấu Ô tô 1 (Động cơ)", 3), _c("Cơ học chất lỏng", 3), _c("Chủ nghĩa xã hội khoa học", 2), _c("Tiếng Anh chuyên ngành Ô tô", 3)],
            4: [_c("Nguyên lý Động cơ đốt trong", 4), _c("Kết cấu Ô tô 2 (Khung gầm)", 3), _c("Lý thuyết Ô tô", 3), _c("PBL1 - Tháo lắp & Đo kiểm Động cơ", 2), _c("Lịch sử Đảng CSVN", 2), _c("Kỹ thuật thủy khí trên Ô tô", 3)],
            5: [_c("Hệ thống Điện - Điện tử Ô tô", 4), _c("Tính toán thiết kế Ô tô", 3), _c("Hệ thống điều khiển tự động trên Ô tô", 3), _c("PBL2 - Đồ án Thiết kế cụm Ô tô", 3), _c("Tư tưởng Hồ Chí Minh", 2), _c("Hệ thống điều hòa & Tiện nghi Ô tô", 3)],
            6: [_c("Chẩn đoán & Bảo dưỡng kỹ thuật Ô tô", 3), _c("Ô tô điện (EV) & Xe Hybrid", 3), _c("Hệ thống phanh ABS & An toàn chủ động", 3), _c("PBL3 - Chẩn đoán & Điện Ô tô", 3), _c("Kỹ thuật thử nghiệm Ô tô", 3)],
            7: [_c("Công nghệ sản xuất & Lắp ráp Ô tô", 3), _c("Quản trị dịch vụ & Cố vấn xưởng", 3), _c("PBL4 - Dự án Xe tiết kiệm nhiên liệu", 3), _c("Thực tập THACO Chu Lai / Showroom ĐN", 4), _c("Công nghệ pin & Trạm sạc EV", 3)],
            8: [_c("Khí thải & Nhiên liệu sạch", 3), _c("Mô phỏng khí động học Ô tô", 3), _c("Chuyên đề Xe tự hành ADAS", 2), _c("Thiết kế khung vỏ & Khí động học", 4), _c("Quản lý xưởng dịch vụ Ô tô", 3)],
            9: [_c("Luật Giao thông & Đăng kiểm", 2), _c("Đồ án Tốt nghiệp Kỹ sư Ô tô", 10)]
        },
        "projects": ["PBL1 - Tháo lắp Động cơ Xưởng Ô tô (2 TC)", "PBL2 - Thiết kế Hệ thống truyền lực (3 TC)", "PBL3 - Mạch Điện & Chẩn đoán OBD-II (3 TC)", "PBL4 - Xe tiết kiệm nhiên liệu (3 TC)", "Đồ án Tốt nghiệp Kỹ sư Ô tô (10 TC)"]
    },
    "XDDD": {
        "code": "XDDD",
        "name": "Kỹ thuật Xây dựng (Dân dụng & Công nghiệp)",
        "max_semesters": 9,
        "required_credits": 150,
        "tuition": 8200000,
        "start_bonus": {"smarts": 55, "health": 83, "happiness": 76},
        "curriculum": {
            1: [_c("Giải tích 1", 3), _c("Đại số tuyến tính", 3), _c("Hình họa - Vẽ kỹ thuật", 3), _c("Triết học Mác-Lênin", 3), _c("Pháp luật đại cương", 2), _c("Giáo dục QP&AN (Hòa Khánh)", 3), _c("Giáo dục Thể chất 1", 2)],
            2: [_c("Giải tích 2", 3), _c("Vật lý đại cương", 3), _c("Cơ học lý thuyết", 4), _c("Vẽ kỹ thuật AutoCAD", 2), _c("Kinh tế chính trị Mác-Lênin", 2), _c("Trắc địa đại cương", 3), _c("Giáo dục Thể chất 2", 2)],
            3: [_c("Sức bền vật liệu 1", 3), _c("Vật liệu xây dựng", 3), _c("Địa chất công trình", 2), _c("Xác suất thống kê", 3), _c("Kiến trúc dân dụng", 3), _c("Chủ nghĩa xã hội khoa học", 2), _c("Tiếng Anh chuyên ngành Xây dựng", 3)],
            4: [_c("Sức bền vật liệu 2", 3), _c("Cơ học kết cấu 1", 3), _c("Cơ học đất", 3), _c("Thủy lực công trình", 2), _c("PBL1 - Đồ án Kiến trúc", 2), _c("Lịch sử Đảng CSVN", 2), _c("Kỹ thuật cấp thoát nước công trình", 2)],
            5: [_c("Cơ học kết cấu 2", 3), _c("Kết cấu Bê tông cốt thép 1", 4), _c("Nền và Móng", 3), _c("PBL2 - Đồ án Bê tông cốt thép 1", 2), _c("Tư tưởng Hồ Chí Minh", 2), _c("Kỹ thuật thi công nâng cao", 3)],
            6: [_c("Kết cấu Bê tông cốt thép 2", 3), _c("Kết cấu thép", 3), _c("Kỹ thuật thi công 1", 3), _c("PBL3 - Đồ án Nền Móng & BTCT 2", 3), _c("An toàn lao động", 2), _c("Tin học ứng dụng trong Kết cấu", 3)],
            7: [_c("Tổ chức thi công", 3), _c("Dự toán & Định mức XD", 3), _c("Kết cấu chịu gió bão miền Trung", 3), _c("PBL4 - Đồ án Thi công & BIM", 3), _c("Thực tập công trường Đà Nẵng", 4)],
            8: [_c("Nhà cao tầng bê tông cốt thép", 3), _c("BIM & Revit kết cấu", 3), _c("Quản lý dự án xây dựng", 2), _c("Pháp luật xây dựng & Đấu thầu", 3), _c("An toàn PCCC công trình", 2)],
            9: [_c("Thiết kế công trình chịu động đất", 3), _c("Đồ án Tốt nghiệp Kỹ sư Xây dựng", 10)]
        },
        "projects": ["PBL1 - Đồ án Kiến trúc (2 TC)", "PBL2 - Đồ án BTCT 1 (2 TC)", "PBL3 - Đồ án Nền Móng & BTCT 2 (3 TC)", "PBL4 - Tổ chức thi công & BIM (3 TC)", "Đồ án Tốt nghiệp Kỹ sư XD (10 TC)"]
    },
    "KTHH": {
        "code": "KTHH",
        "name": "Kỹ thuật Hóa học & Công nghệ Thực phẩm",
        "max_semesters": 9,
        "required_credits": 150,
        "tuition": 8300000,
        "start_bonus": {"smarts": 56, "health": 80, "happiness": 79},
        "curriculum": {
            1: [_c("Giải tích 1", 3), _c("Hóa đại cương", 3), _c("Vật lý đại cương", 3), _c("Triết học Mác-Lênin", 3), _c("Pháp luật đại cương", 2), _c("Giáo dục QP&AN (Hòa Khánh)", 3), _c("Giáo dục Thể chất 1", 2)],
            2: [_c("Giải tích 2", 3), _c("Hóa vô cơ & Thí nghiệm Khu C", 4), _c("Hóa phân tích", 3), _c("Hình họa - Vẽ kỹ thuật", 2), _c("Kinh tế chính trị Mác-Lênin", 2), _c("Giáo dục Thể chất 2", 2), _c("Thí nghiệm Hóa phân tích", 2)],
            3: [_c("Hóa hữu cơ 1", 3), _c("Hóa lý 1 (Nhiệt động học)", 3), _c("Vi sinh vật đại cương", 3), _c("Xác suất thống kê", 3), _c("Chủ nghĩa xã hội khoa học", 2), _c("Tiếng Anh chuyên ngành Hóa - TP", 3), _c("Thí nghiệm Hóa hữu cơ", 2)],
            4: [_c("Hóa lý 2 (Động học & Điện hóa)", 3), _c("Quá trình & Thiết bị CNHH 1", 4), _c("Hóa sinh thực phẩm", 3), _c("PBL1 - Phân tích mẫu phòng Lab", 2), _c("Lịch sử Đảng CSVN", 2), _c("Tự động hóa quá trình hóa học", 3)],
            5: [_c("Quá trình & Thiết bị CNHH 2", 4), _c("Công nghệ lọc - hóa dầu", 3), _c("Công nghệ chế biến thực phẩm", 3), _c("PBL2 - Tính toán thiết bị truyền nhiệt", 3), _c("Tư tưởng Hồ Chí Minh", 2), _c("Kỹ thuật xúc tác & Ứng dụng", 3)],
            6: [_c("Vật liệu Polymer & Composite", 3), _c("An toàn & Kiểm nghiệm chất lượng (HACCP)", 3), _c("Kỹ thuật phản ứng hóa học", 3), _c("PBL3 - Thiết kế dây chuyền sản xuất", 3), _c("Đảm bảo chất lượng ISO / GMP", 3), _c("Công nghệ sinh học thực phẩm", 3)],
            7: [_c("Công nghệ xử lý chất thải công nghiệp", 3), _c("Mô phỏng quy trình (Aspen HYSYS)", 3), _c("PBL4 - Phát triển sản phẩm mới", 3), _c("Thực tập Lọc dầu Dung Quất / KCN Hòa Khánh", 4), _c("Thiết kế nhà máy hóa chất", 3)],
            8: [_c("Quản trị sản xuất nhà máy hóa chất", 3), _c("Kinh tế kỹ thuật hóa học", 2), _c("Chuyên đề Năng lượng xanh", 3), _c("Phát triển bền vững & Kinh tế tuần hoàn", 3), _c("Kỹ năng quản lý phòng Lab", 2)],
            9: [_c("An toàn hóa chất & PCCC", 2), _c("Đồ án Tốt nghiệp Kỹ sư Hóa/TP", 10)]
        },
        "projects": ["Thí nghiệm Hóa vô cơ Khu C (2 TC)", "PBL1 - Phân tích kiểm nghiệm (2 TC)", "PBL2 - Tháp chưng cất & Truyền nhiệt (3 TC)", "PBL3 - Dây chuyền sản xuất (3 TC)", "Đồ án Tốt nghiệp Kỹ sư Hóa (10 TC)"]
    }
}

for _code, _m in MAJORS.items():
    _flat = []
    for _s in sorted(_m["curriculum"].keys()):
        for _cobj in _m["curriculum"][_s]:
            _flat.append(f"{_cobj['name']} ({_cobj['credits']} TC)")
    _m["subjects"] = _flat

LINEAR_ARCS = {
    "CNTT": {
        1: ("Tân sinh viên DUT — Bước qua cổng 54 Nguyễn Lương Bằng", "Bạn nhận thẻ sinh viên Bách Khoa Đà Nẵng, ngơ ngác tìm phòng học dãy Khu F 5 tầng và nghe đàn anh rỉ tai truyền thuyết 'bộ đôi lọc máu' Giải tích 1 — Đại số tuyến tính."),
        2: ("Đêm thức trắng cày PBL1 & Toán rời rạc", "Lần đầu trải nghiệm đặc sản PBL của DUT: màn hình VS Code đỏ lòm lỗi biên dịch C++ lúc 2 giờ sáng trong phòng trọ đường Ngô Sĩ Liên."),
        3: ("Cấu trúc dữ liệu & Bão đăng ký tín chỉ sv.dut.udn.vn", "0 giờ đêm bấm F5 liên tục trên sv.dut.udn.vn săn lớp thầy 'dễ thở', vừa ôm đồ án PBL2 vừa leo cầu thang Khu F muốn rớt phổi."),
        4: ("PBL3 Công nghệ phần mềm & Cơ sở dữ liệu", "Cả nhóm 4 người ngồi kín bàn Trung tâm Học liệu DUT vẽ sơ đồ ERD và chạy sprint xuyên đêm trước buổi chấm phản biện với giảng viên khoa CNTT."),
        5: ("PBL4 Hệ điều hành & Mạng — Mùa mưa ngập Liên Chiểu", "Trời Đà Nẵng mưa như trút tháng 11, nước ngập đường Mẹ Suốt nhưng server demo web của nhóm sập đúng 15 phút trước giờ báo cáo!"),
        6: ("AI, Machine Learning & Chạy đua VSTEP đầu ra", "Vừa train model AI cho PBL5 trên laptop kêu như phản lực, vừa đăng ký ôn thi chứng chỉ Tiếng Anh chuẩn đầu ra ĐH Đà Nẵng."),
        7: ("Thực tập FPT Complex & Đồ án PBL6", "Chạy xe từ Hòa Khánh vượt nửa thành phố sang FPT Complex Ngũ Hành Sơn thực tập ban ngày, tối về viết báo cáo PBL6."),
        8: ("Bảo vệ Đồ án Tốt nghiệp CNTT trước Hội đồng DUT", "Mặc sơ mi trắng lịch lãm đứng trước hội đồng Khu C/Khu F demo sản phẩm trực tiếp, cầu mong Wi-Fi trường không đứt gánh phút chót!")
    },
    "KTMT": {
        1: ("Nhập học Kỹ thuật Máy tính — Cổng 54 Nguyễn Lương Bằng", "Tân sinh viên DUT chập chững làm quen C++, Giải tích 1 và những buổi tập quân sự nắng cháy da ở Trung tâm GDQP Hòa Khánh."),
        2: ("Kỹ thuật số & Hàn mạch PBL1 đầu tay", "Mùi nhựa thông và thiếc hàn phủ kín phòng trọ Phạm Như Xương. Lần đầu vẽ mạch trên Proteus 8 và cháy khét 2 con IC vì cắm ngược nguồn 12V!"),
        3: ("Điện tử tương tự & Thiết kế mạch in PCB", "Ủi mạch, ngâm bột sắt ăn mòn đến vàng cả tay, ngồi soi đồng hồ vạn năng đo từng đường đồng trước buổi nộp mạch tại Khu C."),
        4: ("Chạm trán Vi điều khiển STM32 & PBL2", "Vừa học Linux nhúng vừa debug thanh ghi STM32 xuyên đêm. Một chân hàn hở làm cả hệ thống không chạy ngay trước mặt thầy hướng dẫn."),
        5: ("FPGA, Verilog & Hệ thống IoT (PBL3)", "Kỳ học nặng đô nhất năm 3: mô phỏng mạch số Verilog dài hàng nghìn dòng và dựng hệ thống IoT trình diễn ở hành lang Khu E."),
        6: ("Thiết kế Vi mạch VLSI & Chuẩn đầu ra Tiếng Anh", "Đà Nẵng bùng nổ ngành bán dẫn, bạn vừa cày lab thiết kế chip vừa chạy nước rút thi chứng chỉ Tiếng Anh VSTEP."),
        7: ("Thực tập Khu Công nghệ cao Đà Nẵng & PBL5", "Chạy xe lên Khu Công nghệ cao Hòa Liên thực tập kỹ sư nhúng/vi mạch, lần đầu cầm những bo mạch công nghiệp đắt giá."),
        8: ("PBL6 & Hoàn thiện tín chỉ chuyên ngành", "Rà soát sạch nợ môn trên sv.dut.udn.vn, chọn đề tài tốt nghiệp với thầy trưởng bộ môn và chốt bản thiết kế phần cứng."),
        9: ("Bảo vệ Đồ án Tốt nghiệp Kỹ sư KTMT tại DUT", "Đặt bộ kit phần cứng hoàn chỉnh lên bàn hội đồng Khu F, bật nguồn demo chạy mượt mà trước sự gật gù của các thầy cô!")
    },
    "DTVT": {
        1: ("Tân sinh viên Điện tử - Viễn thông DUT", "Bắt đầu hành trình tại giảng đường Khu F với Giải tích 1, Vật lý đại cương và ước mơ làm chủ sóng vô tuyến cùng vi mạch."),
        2: ("Lý thuyết mạch & Thí nghiệm đo lường Khu C", "Lần đầu vặn máy hiện sóng Oscilloscope tại phòng lab Khu C, chỉ sợ làm đứt cầu chì thầy bắt viết tường trình."),
        3: ("Tín hiệu & Hệ thống — Trường điện từ", "Hai môn 'sát thủ' kinh điển của dân ĐT-VT DUT! Biến đổi Fourier và phương trình Maxwell ám ảnh cả trong giấc ngủ."),
        4: ("Xử lý tín hiệu số (DSP) & PBL1", "Lập trình lọc nhiễu tín hiệu trên MATLAB và lắp ráp mạch khuếch đại âm thanh hoàn chỉnh cho buổi chấm PBL1."),
        5: ("Anten, Truyền sóng & Siêu cao tần RF", "Lên sân thượng đo độ lợi anten giữa nắng gió Đà Nẵng và hoàn thiện mô hình truyền dẫn số PBL2."),
        6: ("Mạng 5G, Thiết kế IC & Chạy đua VSTEP", "Khối lượng bài tập lớn tăng vọt song song áp lực vượt qua kỳ thi Tiếng Anh chuẩn đầu ra ĐH Đà Nẵng."),
        7: ("Thực tập Viettel / VNPT Đà Nẵng & PBL4", "Trải nghiệm thực tế trạm phát sóng và hạ tầng mạng lõi tại trung tâm Đà Nẵng, tích lũy kinh nghiệm dày dạn."),
        8: ("Công nghệ bán dẫn & Tổng hợp PBL5", "Dốc sức hoàn thành các tín chỉ cuối cùng và chốt đề tài đồ án tốt nghiệp cùng giảng viên hướng dẫn."),
        9: ("Bảo vệ Đồ án Tốt nghiệp Kỹ sư ĐT-VT", "Trình bày kết quả đo đạc hệ thống và thiết kế vi mạch sắc bén trước hội đồng Khoa Điện tử - Viễn thông DUT.")
    },
    "TDH": {
        1: ("Nhập học Khoa Điện — Cổng Nguyễn Lương Bằng", "Mang trong mình chất lửa của dân Khoa Điện DUT, bạn bước vào kỳ 1 đầy tự hào cùng lịch học Đại cương dày đặc."),
        2: ("Mạch điện 1 & Thực tập Điện cơ bản Xưởng Khu H", "Lần đầu tự đấu nối tủ điện khởi động từ tại Xưởng Khu H, tim đập thình thịch mỗi lần thầy gạt cầu dao kiểm tra ngắn mạch!"),
        3: ("Máy điện, Cảm biến & Phương pháp tính", "Những buổi thí nghiệm quay máy phát điện ầm ầm ở Khu C và đêm thức trắng giải bài tập Mạch điện 2."),
        4: ("Lý thuyết Điều khiển Tự động & Điện tử công suất", "Biểu đồ Bode, quỹ đạo nghiệm số và mạch nghịch lưu khiến cả lớp vò đầu bứt tai trước mùa thi giữa kỳ."),
        5: ("Lập trình PLC Siemens & PBL2 Tủ điện", "Cả nhóm thức trắng 2 đêm ở phòng lab Khoa Điện đi dây gọn gàng từng sợi cáp cho mô hình băng tải phân loại sản phẩm."),
        6: ("SCADA, HMI & Chuẩn đầu ra Tiếng Anh", "Vừa lập trình giao diện giám sát nhà máy vừa ôn luyện Tiếng Anh VSTEP để kịp điều kiện nhận đồ án năm cuối."),
        7: ("Robot công nghiệp, Robocon DUT & Thực tập KCN Hòa Khánh", "Không khí chế tạo robot bùng cháy tại nhà thi đấu DUT, ban ngày thực tập bảo trì dây chuyền ở KCN Hòa Khánh."),
        8: ("Năng lượng tái tạo & Hoàn thiện tín chỉ", "Nghiên cứu hệ thống điện mặt trời, lưới điện thông minh và thanh toán nốt các học phần còn nợ."),
        9: ("Bảo vệ Đồ án Tốt nghiệp Kỹ sư Tự động hóa", "Cho chạy thử mô hình dây chuyền điều khiển PLC hoàn chỉnh ngay giữa phòng bảo vệ Khoa Điện DUT!")
    },
    "CK": {
        1: ("Nhập học Khoa Cơ khí — Sảnh Khu A DUT", "Tân sinh viên Cơ khí với tinh thần thép, sắm ngay bộ thước vẽ kỹ thuật A1 và bắt đầu chinh chiến Đại cương."),
        2: ("Cơ lý thuyết & Thực tập Nguội - Hàn Xưởng Khu H", "Mặc bộ áo bảo hộ xanh Bách Khoa, dũa phôi thép đến phồng rộp tay giữa cái nóng rực lửa của Xưởng Khu H!"),
        3: ("Sức bền vật liệu & Tiện - Phay cơ khí", "Vừa chống chọi môn 'lọc máu' Sức bền vật liệu vừa đứng máy tiện cắt ren chính xác từng phần trăm milimet."),
        4: ("PBL1 Đồ án Chi tiết máy — Hộp giảm tốc huyền thoại", "Cầm cuộn bản vẽ lắp Hộp giảm tốc khổ A0 chạy ngược chạy xuôi chờ thầy ký thông bài tại hành lang Khu E."),
        5: ("Công nghệ Chế tạo máy & CAD/CAM/CNC", "Thiết kế chi tiết 3D trên SolidWorks, lập quy trình công nghệ gia công và mô phỏng đường chạy dao CNC."),
        6: ("Thiết kế Khuôn mẫu & Chuẩn đầu ra Ngoại ngữ", "Vừa căng não thiết kế khuôn ép nhựa cho PBL3 vừa ôn thi VSTEP trước khi bước sang năm cuối."),
        7: ("Thực tập Nhà máy THACO / KCN Liên Chiểu", "Khoác áo kỹ sư xuống phân xưởng sản xuất thực tế, lần đầu chứng kiến dây chuyền robot hàn và máy phay CNC 5 trục."),
        8: ("Tự động hóa sản xuất & Hoàn thiện tín chỉ", "Chốt đề tài tốt nghiệp, rà soát sạch môn nợ trên sv.dut.udn.vn và tối ưu bản vẽ mô phỏng ANSYS."),
        9: ("Bảo vệ Đồ án Tốt nghiệp Kỹ sư Cơ khí DUT", "Treo dàn bản vẽ A0 sắc nét kín bảng và bảo vệ tự tin trước hội đồng các thầy kỳ cựu Khoa Cơ khí!")
    },
    "OT": {
        1: ("Nhập học Khoa Cơ khí Giao thông — DUT", "Đam mê tiếng gầm động cơ đưa bạn tới cổng 54 Nguyễn Lương Bằng, khởi đầu với những môn Đại cương nền tảng."),
        2: ("Cơ học lý thuyết, Nhiệt kỹ thuật & Xưởng Động lực", "Mùi dầu nhớt đặc trưng ở Xưởng Động lực DUT khiến bạn phấn khích dù tay lúc nào cũng lấm lem mỡ máy."),
        3: ("Sức bền vật liệu & Kết cấu Động cơ", "Vừa vẽ biểu đồ ứng suất vừa học tường tận từng chi tiết trục khuỷu, thanh truyền, piston trong động cơ 4 kỳ."),
        4: ("PBL1 Tháo lắp Động cơ & Lý thuyết Ô tô", "Cả nhóm hì hụi bổ máy, đo khe hở xupáp rồi lắp lại cho động cơ nổ giòn tan ngay tại xưởng thực hành DUT!"),
        5: ("Hệ thống Điện - Điện tử Ô tô & PBL2", "Làm quen sơ đồ mạch ECU, cảm biến oxy và mạng CAN-bus hiện đại thay vì chỉ cơ khí thuần túy."),
        6: ("Ô tô điện (EV), Hybrid & Chuẩn đầu ra VSTEP", "Cập nhật công nghệ pin xe điện, phanh ABS cùng cuộc đua vượt chuẩn Tiếng Anh đầu ra ĐH Đà Nẵng."),
        7: ("Thực tập THACO Chu Lai & Xe tiết kiệm nhiên liệu", "Cùng đội DUT chế tạo xe chạy cuộc thi lái xe sinh thái và đi thực tập thực tế tại tổ hợp cơ khí ô tô."),
        8: ("Khí động học & Công nghệ xe tự hành ADAS", "Hoàn tất các tín chỉ chuyên ngành cuối cùng và chuẩn bị mô hình thực nghiệm cho đồ án tốt nghiệp."),
        9: ("Bảo vệ Đồ án Tốt nghiệp Kỹ sư Ô tô DUT", "Trình bày bản thiết kế và kết quả chẩn đoán thực tế đầy thuyết phục trước hội đồng Khoa Cơ khí Giao thông.")
    },
    "XDDD": {
        1: ("Tân sinh viên Khoa Xây dựng Dân dụng — DUT", "Bước qua cổng 54 Nguyễn Lương Bằng, làm quen bạn mới và bắt đầu những đêm trải giấy A1 vẽ Hình họa dưới ánh đèn bàn."),
        2: ("Cơ lý thuyết, AutoCAD & Thực tập Trắc địa", "Vác máy kinh vĩ đo đạc giữa sân trường DUT nắng chang chang 38 độ, lệch vài milimet là cả tổ phải đo lại từ đầu!"),
        3: ("Sức bền vật liệu & Vật liệu xây dựng", "Nén mẫu bê tông tại phòng thí nghiệm Khu C và chiến đấu với biểu đồ mô-men uốn huyền thoại của dân Xây dựng."),
        4: ("Cơ học kết cấu, Cơ học đất & PBL1 Kiến trúc", "Làm quen SAP2000/ETABS và những buổi xếp hàng dài ở hành lang Khu F chờ thầy gạch bút đỏ thông bài."),
        5: ("Bão PBL2 Bê tông cốt thép 1 & Nền Móng", "Nhóm bạn tụ tập quán cà phê 24h Hòa Khánh cày xuyên đêm tính thép sàn, dầm, cột cho kịp tiến độ."),
        6: ("Kết cấu thép, Thi công & Chuẩn đầu ra VSTEP", "Chạy song song đồ án PBL3 và lớp luyện thi Tiếng Anh chuẩn đầu ra để không lỡ nhịp tốt nghiệp."),
        7: ("Kết cấu chịu bão miền Trung & Thực tập công trường ĐN", "Đội mũ bảo hộ xuống công trường tòa nhà ven biển Mỹ Khê, lần đầu thấy thép thực tế khác xa bản vẽ."),
        8: ("Nhà cao tầng, BIM Revit & Chốt tín chỉ", "Hoàn thiện kỹ năng dựng mô hình BIM và quét sạch mọi học phần còn tồn đọng trên cổng sv.dut.udn.vn."),
        9: ("Bảo vệ Đồ án Tốt nghiệp Kỹ sư Xây dựng DUT", "Treo bộ bản vẽ A1 kiến trúc - kết cấu - thi công kín bảng, hít thở sâu trả lời phản biện trước hội đồng DUT!")
    },
    "KTHH": {
        1: ("Nhập học Khoa Hóa — Trường ĐH Bách Khoa ĐN", "Khoác áo blouse trắng lần đầu tại phòng thí nghiệm Khu C, làm quen Hóa đại cương và Giải tích 1."),
        2: ("Hóa vô cơ, Hóa phân tích & Thí nghiệm Khu C", "Những buổi chuẩn độ dung dịch nín thở canh giọt đổi màu hồng nhạt, lố một giọt là đổ đi làm lại từ đầu!"),
        3: ("Hóa hữu cơ, Hóa lý & Vi sinh vật", "Công thức phản ứng hữu cơ dài hàng trang giấy cùng những bài toán nhiệt động học khiến đầu óc quay cuồng."),
        4: ("Quá trình & Thiết bị CNHH 1 & PBL1", "Bắt đầu bước vào khối kiến thức kỹ sư công nghệ thực thụ: bơm, quạt, trao đổi nhiệt và phân tích mẫu thực phẩm."),
        5: ("Công nghệ Lọc hóa dầu, Chế biến TP & PBL2", "Thức trắng tính toán cân bằng vật chất — năng lượng cho tháp chưng cất khổ lớn và vẽ bản vẽ thiết bị A1."),
        6: ("Polymer, Kiểm nghiệm HACCP & Thi VSTEP", "Vừa hoàn thành đồ án thiết kế dây chuyền PBL3 vừa tăng tốc thi qua chứng chỉ Tiếng Anh đầu ra ĐH Đà Nẵng."),
        7: ("Thực tập Lọc dầu Dung Quất / KCN Hòa Khánh", "Mặc đồ bảo hộ tiến vào nhà máy hóa chất & thực phẩm quy mô lớn, mở mang tầm mắt về quy trình công nghiệp."),
        8: ("Aspen HYSYS & Chuyên đề Năng lượng xanh", "Mô phỏng tối ưu quy trình nhà máy trên máy tính và chọn đề tài nghiên cứu cho Đồ án Tốt nghiệp."),
        9: ("Bảo vệ Đồ án Tốt nghiệp Kỹ sư Hóa / Thực phẩm DUT", "Trình bày bản vẽ dây chuyền công nghệ và mẫu sản phẩm thử nghiệm trước hội đồng Khoa Hóa DUT!")
    }
}

def get_semester_course_obj(major_info, semester):
    cur = major_info.get("curriculum", {})
    max_k = max(cur.keys()) if cur else 1
    capped = min(semester, max_k)
    pool = cur.get(capped) or [_c("Học phần chuyên ngành DUT", 3)]
    return random.choice(pool)

def fmt_course(cobj):
    return f"{cobj['name']} ({cobj['credits']} TC)"

def has_partner(stats):
    return bool(str((stats or {}).get("partner_school") or "").strip())


def is_ued_partner(stats):
    partner = str((stats or {}).get("partner_school") or "").strip()
    if not partner:
        return False
    return ("UED" in partner) or ("Sư phạm" in partner and "Kỹ thuật" not in partner)


def can_start_new_partner(stats):
    partner = str(stats.get("partner_school") or "")
    p_count = int(stats.get("partner_count", 0) or 0)
    max_p = int(stats.get("max_partners", 2) or 2)
    return (not partner) and (p_count < max_p)


def pick_fresh(pool, stats, title_getter=None):
    seen = set(stats.get("seen_events") or [])
    if not pool:
        return None
    if title_getter is None:
        title_getter = lambda x: x.get("title", "") if isinstance(x, dict) else (x[0] if isinstance(x, (list, tuple)) else "")
    fresh = [item for item in pool if title_getter(item) not in seen]
    return random.choice(fresh if fresh else pool)


CAMPUS_TWISTS = [
    "Sáng nay trời Đà Nẵng bất chợt đổ mưa rào, đường Nguyễn Lương Bằng kẹt xe nhẹ nhưng không khí giảng đường vẫn rộn ràng.",
    "Nhóm chat lớp trên Zalo nổ hơn 200 tin nhắn từ sáng sớm bàn tán lịch điểm danh và bộ đề cũ từ đàn anh khóa trên.",
    "Trưa Hòa Khánh nắng gắt 37°C, quạt trần Khu F quay hết công suất trong khi thầy bất ngờ nhắc tuần sau sẽ kiểm tra giữa chương.",
    "Một tin nhắn từ cổng sv.dut.udn.vn báo thay đổi phòng học sang dãy Khu C khiến cả lớp chạy tán loạn ngay trước giờ vào tiết.",
    "Không khí Trung tâm Học liệu DUT đông kín chỗ từ 7h30 sáng — ai cũng đang chuẩn bị cho chặng chạy nước rút mới.",
    "Gió biển Nguyễn Tất Thành thổi lồng lộng đầu tuần, báo hiệu một kỳ học nhiều bất ngờ và thử thách tài chính phía trước.",
    "Đàn anh cùng khoa vừa chia sẻ bộ ghi chú quý hiếm trong group sinh viên DUT kèm lời cảnh báo: 'Kỳ này chấm điểm gắt hơn mọi năm!'",
    "Phòng trọ đường Ngô Sĩ Liên vừa thông báo điều chỉnh tiền điện, nhắc nhở bạn phải cân đối chi tiêu thật chặt cho tiền học phí cuối kỳ."
]

OPENING_HOOKS_BY_YEAR = {
    1: [
        ("Tiếng chuông giảng đường Khu F — Chào tân binh {code}",
         "Cầm tấm thẻ sinh viên Bách Khoa còn thơm mùi nhựa mới đi qua cổng 54 Nguyễn Lương Bằng, bạn chính thức chạm trán {subject}. {arc_desc}"),
        ("Tuần đầu hỗn loạn trên sv.dut.udn.vn ({code})",
         "Mở thời khóa biểu kín mít tiết học Đại cương và lịch điểm danh gắt gao, bạn hít sâu bước vào lớp {subject} với quyết tâm không để rớt môn đầu tay. {arc_desc}"),
        ("Nắng gió Hòa Khánh & Màn chào sân ngành {code}",
         "Chưa kịp nhớ hết lối tắt từ Khu A sang Khu C, bạn đã nghe đàn anh cảnh báo về độ 'lọc máu' của {subject}. {arc_desc}"),
        ("Khởi động đời sinh viên Bách Khoa — {code}",
         "Rời vòng tay gia đình đến khu trọ Liên Chiểu, buổi học đầu tiên với {subject} mở ra chuỗi ngày tự lập, tự quản lý tiền học phí và chạy bài. {arc_desc}")
    ],
    2: [
        ("Cơn bão chuyên ngành cơ sở ({code})",
         "Năm 2 tại DUT không còn nhẹ nhàng như đại cương: lịch thí nghiệm Khu C dày đặc và {subject} đang chờ ngay trước mắt. {arc_desc}"),
        ("Thức trắng cùng cà phê Hòa Khánh — {code}",
         "Bàn học phòng trọ ngổn ngang tài liệu, nhóm PBL vừa chốt đề tài còn lịch kiểm tra {subject} đã dán sẵn trên bảng tin khoa. {arc_desc}"),
        ("Vượt ải đăng ký tín chỉ 0 giờ đêm ({code})",
         "Sau pha bấm F5 nghẹt thở trên sv.dut.udn.vn, bạn bước vào kỳ học mới cùng thử thách nặng đô mang tên {subject}. {arc_desc}")
    ],
    3: [
        ("Cao trào đồ án PBL & Tín chỉ nặng đô ({code})",
         "Bước sang năm 3, áp lực chuyên ngành {name} dồn dập hơn bao giờ hết với trọng tâm là {subject} và hạn nộp đồ án sát nút. {arc_desc}"),
        ("Mùa gió bão Liên Chiểu & Thử thách phòng Lab ({code})",
         "Giữa những đêm mưa trắng trời Đà Nẵng, cả nhóm tất bật hoàn thiện báo cáo và ôn sâu {subject} để không bị rớt nhịp tốt nghiệp. {arc_desc}"),
        ("Tăng tốc đường đua Kỹ sư DUT ({code})",
         "Vừa lo tích góp học phí, vừa chạy song song đồ án PBL và học phần {subject} — kỳ học này đòi hỏi cái đầu lạnh thực sự. {arc_desc}")
    ],
    4: [
        ("Chặng nước rút năm cuối — Ngành {code}",
         "Cánh cổng thực tập doanh nghiệp và chuẩn đầu ra VSTEP đã cận kề, nhưng trước hết bạn phải chinh phục trọn vẹn {subject}. {arc_desc}"),
        ("Rà soát bảng điểm sv.dut.udn.vn ({code})",
         "Từng tín chỉ còn lại đều quý như vàng! Bạn siết chặt kỷ luật chi tiêu và dồn toàn lực cho {subject} cùng đồ án chuyên ngành. {arc_desc}"),
        ("Hơi thở Hội đồng Bảo vệ DUT ({code})",
         "Chỉ còn vài bước chân nữa là chạm tay vào tấm bằng Kỹ sư Bách Khoa Đà Nẵng — hãy khởi đầu kỳ này thật sắc bén với {subject}. {arc_desc}")
    ]
}

def normalize_choice(c):
    keys = ["d_health", "d_happiness", "d_smarts", "d_stress", "d_money", "d_gpa",
            "d_friends", "d_teachers", "d_romance", "d_exp", "d_parents", "d_credits"]
    for k in keys:
        v = c.get(k, [0, 0])
        if isinstance(v, list) and len(v) == 2:
            c[k] = [v[0], v[1]]
        elif isinstance(v, (int, float)):
            if v == 0:
                c[k] = [0, 0]
            elif k == "d_money":
                spread = max(20000, abs(int(v * 0.2)))
                c[k] = [int(v) - spread, int(v) + spread]
            elif k == "d_gpa":
                c[k] = [round(v - 0.05, 2), round(v + 0.05, 2)]
            elif k == "d_credits":
                c[k] = [int(v), int(v)]
            else:
                spread = max(1, abs(int(v * 0.3)))
                c[k] = [int(v) - spread, int(v) + spread]
        else:
            c[k] = [0, 0]
    return c


def get_special_ued_event(semester, stats):
    """Chuỗi sự kiện ĐẶC BIỆT độc quyền cho cặp đôi huyền thoại DUT x UED! (Chỉ kích hoạt khi đã có người yêu UED)"""
    if not is_ued_partner(stats):
        return get_daily_event(semester, stats, is_off_campus=False)
    ued_name = "Đại học Sư phạm - ĐH Đà Nẵng (UED)"
    pool = [
        {
            "title": "💖 [ĐẶC BIỆT Bách Khoa x Sư Phạm] Hộp cơm tình yêu trước sảnh Khu F",
            "description": "Đang ngồi vật vã chạy deadline PBL ở giảng đường Khu F thì người yêu bên UED đi bộ từ cổng 459 Tôn Đức Thắng qua, mang theo hộp cơm tự nấu nóng hổi kèm ly trà tắc mát lạnh!",
            "choices": [
                {"label": "Xuống sân Khu F đón người yêu, ăn chung rồi dắt nhau ra Biển Nguyễn Tất Thành hóng gió (0đ)", "d_health": [6, 11], "d_happiness": [15, 23], "d_smarts": [3, 6], "d_stress": [-22, -13], "d_money": [0, 0], "d_romance": [14, 22], "d_exp": [4, 8], "set_partner_school": ued_name, "result": "Cả hành lang Khu F nhìn xuống ghen tị ra mặt! Bụng no căng, tinh thần hồi phục 200%."},
                {"label": "Mời người yêu ở lại Trung tâm Học liệu DUT cùng ôn bài, tối đi ăn bánh tráng kẹp Hòa Khánh", "d_health": [3, 7], "d_happiness": [14, 21], "d_smarts": [6, 11], "d_stress": [-18, -10], "d_money": [-90000, -40000], "d_romance": [15, 23], "d_exp": [6, 12], "set_partner_school": ued_name, "result": "Vừa ngọt ngào vừa được người yêu Sư phạm kèm ôn thi cực dễ hiểu!"}
            ]
        },
        {
            "title": "💖 [ĐẶC BIỆT Bách Khoa x Sư Phạm] Kèm học đôi VSTEP & Hoàng hôn Nguyễn Tất Thành",
            "description": "Người yêu bên UED soạn sẵn bộ flashcard Speaking/Writing VSTEP cho bạn, hẹn sang Thư viện UED học xong rồi chạy xe máy 5 phút ra bờ biển Nguyễn Tất Thành ngắm hoàng hôn.",
            "choices": [
                {"label": "Sang Thư viện UED luyện đề nghiêm túc rồi đi dạo bờ biển (0đ)", "d_health": [3, 7], "d_happiness": [13, 20], "d_smarts": [7, 12], "d_stress": [-18, -10], "d_money": [0, 0], "d_romance": [13, 21], "d_exp": [8, 15], "set_partner_school": ued_name, "result": "Trình tiếng Anh & học lực tăng vọt nhờ phương pháp giảng siêu có tâm của dân Sư phạm!"},
                {"label": "Mua 2 ly nước mía bờ biển và ngồi hát acoustic cùng nhau đến tối", "d_health": [2, 6], "d_happiness": [16, 24], "d_smarts": [4, 8], "d_stress": [-24, -14], "d_money": [-70000, -30000], "d_romance": [16, 24], "d_exp": [5, 10], "set_partner_school": ued_name, "result": "Chỉ tốn vài chục nghìn mà có buổi hẹn lãng mạn bậc nhất Đà Nẵng!"}
            ]
        },
        {
            "title": "💖 [ĐẶC BIỆT Bách Khoa x Sư Phạm] Đón người yêu UED dưới cơn mưa Liên Chiểu",
            "description": "Chiều tháng 11 trời đổ mưa tầm tã, người yêu bên UED vừa tan ca kiến tập sư phạm và quên mang áo mưa ở cổng Tôn Đức Thắng.",
            "choices": [
                {"label": "Phóng xe mang áo mưa qua đón ngay, ghé làm 2 tô bún mắm nóng hổi", "d_health": [-2, 3], "d_happiness": [15, 22], "d_smarts": [2, 5], "d_stress": [-16, -8], "d_money": [-100000, -50000], "d_romance": [16, 25], "d_exp": [4, 8], "set_partner_school": ued_name, "result": "Cử chỉ ga-lăng chuẩn trai/gái Bách Khoa khiến đối phương cảm động hết nấc!"},
                {"label": "Cầm ô đi bộ qua cổng UED che mưa cùng nhau về khu trọ (0đ)", "d_health": [-3, 2], "d_happiness": [14, 21], "d_smarts": [1, 4], "d_stress": [-15, -8], "d_money": [0, 0], "d_romance": [14, 22], "set_partner_school": ued_name, "result": "Khoảnh khắc che chung chiếc ô dưới mưa Liên Chiểu đẹp như phim thanh xuân!"}
            ]
        },
        {
            "title": "💖 [ĐẶC BIỆT Bách Khoa x Sư Phạm] Đêm văn nghệ liên kết DUT ❤️ UED",
            "description": "Đoàn trường Bách Khoa và Sư phạm phối hợp tổ chức đêm nhạc Acoustic ngay sân Khu A. Người yêu bên UED mời bạn đi xem tiết mục của khoa họ rồi chụp ảnh kỷ niệm.",
            "choices": [
                {"label": "Cầm hoa lên cổ vũ hết mình và chụp bộ ảnh Áo xanh Bách Khoa — Áo dài Sư Phạm", "d_health": [0, 4], "d_happiness": [16, 24], "d_smarts": [2, 5], "d_stress": [-22, -13], "d_money": [-110000, -50000], "d_romance": [16, 24], "d_friends": [5, 10], "d_exp": [5, 10], "set_partner_school": ued_name, "result": "Tấm ảnh cặp đôi DUT x UED nhận bão thả tim trên confession hai trường!"},
                {"label": "Đứng hàng đầu cổ vũ cuồng nhiệt, tan show dẫn nhau dạo chợ đêm Hòa Khánh (0đ)", "d_health": [1, 4], "d_happiness": [13, 20], "d_smarts": [1, 4], "d_stress": [-18, -10], "d_money": [0, 0], "d_romance": [13, 20], "d_friends": [4, 8], "set_partner_school": ued_name, "result": "Buổi tối 0 đồng đầy tiếng cười, gắn kết cả tình yêu lẫn hội bạn 2 trường."}
            ]
        },
        {
            "title": "💖 [ĐẶC BIỆT Bách Khoa x Sư Phạm] Cầu Rồng phun lửa tối cuối tuần",
            "description": "Tối thứ 7, sau tuần chạy đồ án căng thẳng, người yêu bên UED rủ bạn chạy xe dọc đường biển Nguyễn Tất Thành vào trung tâm xem Cầu Rồng phun lửa rồi về ăn chè Liên.",
            "choices": [
                {"label": "Lên xe vi vu ra Cầu Rồng & chiêu đãi chè sầu Liên trứ danh", "d_health": [1, 5], "d_happiness": [17, 25], "d_smarts": [2, 5], "d_stress": [-24, -14], "d_money": [-120000, -60000], "d_romance": [15, 23], "d_exp": [4, 8], "set_partner_school": ued_name, "result": "Nạp đầy năng lượng tích cực, mọi áp lực deadline Bách Khoa tan biến sạch sẽ!"},
                {"label": "Dạo bộ Cầu Tình Yêu ngắm sông Hàn lung linh rồi về sớm giữ sức (0đ)", "d_health": [3, 7], "d_happiness": [13, 20], "d_smarts": [2, 4], "d_stress": [-18, -10], "d_money": [0, 0], "d_romance": [12, 19], "set_partner_school": ued_name, "result": "Gió sông Hàn mát rượi và câu chuyện kéo dài bất tận của cặp đôi hàng xóm."}
            ]
        }
    ]
    evt = pick_fresh(pool, stats)
    allow_set = bool(stats.get("partner_school")) or can_start_new_partner(stats)
    out_choices = []
    for c in evt["choices"]:
        cd = dict(c)
        if not allow_set and "set_partner_school" in cd:
            cd.pop("set_partner_school", None)
        out_choices.append(normalize_choice(cd))
    random.shuffle(out_choices)
    return {
        "event_type": "relationship_event",
        "special_ued": True,
        "ai_generated": False,
        "title": evt["title"],
        "description": evt["description"],
        "choices": out_choices
    }


def get_breakup_event(stats):
    partner = stats.get("partner_school") or "người yêu"
    ued = is_ued_partner(stats)
    extra_ued = " Dù hai trường chỉ cách nhau một con đường Tôn Đức Thắng, cả hai lại chẳng còn thời gian gặp mặt..." if ued else ""
    return {
        "event_type": "breakup_event",
        "red_alert": True,
        "ai_generated": False,
        "title": f"💔 KHỦNG HOẢNG TÌNH CẢM: NGUY CƠ CHIA TAY ({partner})",
        "description": f"Điểm gắn kết tụt xuống quá thấp (≤ 20). Người yêu bên {partner} nhắn một đoạn tin dài nói rằng bạn quá mải mê đồ án/việc riêng khiến cả hai ngày càng xa cách.{extra_ued}",
        "choices": [
            normalize_choice({
                "label": "Chấp nhận chia tay trong êm đẹp, tập trung lại cho bản thân & học tập tại DUT",
                "clear_partner": True,
                "d_health": [-5, -1], "d_happiness": [-20, -12], "d_smarts": [2, 5], "d_stress": [6, 12],
                "d_money": [0, 0], "d_romance": [-15, -5], "d_exp": [4, 8],
                "result": "Hai bạn chính thức đường ai nấy đi. Dù buồn sâu sắc nhưng bạn lấy lại sự tập trung cho tấm bằng kỹ sư."
            }),
            normalize_choice({
                "label": "Chạy ngay sang cổng trường gặp trực tiếp, mua quà xin lỗi và níu kéo lần cuối",
                "d_health": [-5, -1], "d_happiness": [-4, 8], "d_stress": [4, 10],
                "d_money": [-220000, -100000] if ued else [-350000, -180000],
                "d_romance": [22, 32] if ued else [16, 26],
                "result": f"Sự chân thành phút chót khiến người yêu bên {partner} mủi lòng cho mối quan hệ thêm một cơ hội!"
            }),
            normalize_choice({
                "label": "Im lặng không trả lời, để mối quan hệ tự kết thúc (0đ)",
                "clear_partner": True,
                "d_health": [-4, 0], "d_happiness": [-18, -10], "d_stress": [8, 14],
                "d_money": [0, 0], "d_romance": [-20, -10],
                "result": "Tin nhắn rơi vào im lặng. Cuộc tình sinh viên Đà Nẵng chính thức khép lại trong tiếc nuối."
            })
        ]
    }


def get_course_registration_event(major_info, semester, stats):
    cur = major_info.get("curriculum", {})
    max_k = max(cur.keys()) if cur else 1
    pool = list(cur.get(min(semester, max_k), []))
    if len(pool) < 3:
        for k in sorted(cur.keys()):
            for c in cur[k]:
                if c not in pool:
                    pool.append(c)
    random.shuffle(pool)
    picked3 = sorted([pool[0], pool[1], pool[2]], key=lambda x: x["credits"])
    c_easy, c_mid, c_hard = picked3[0], picked3[1], picked3[2]

    return {
        "event_type": "course_registration",
        "ai_generated": False,
        "title": f"[Săn tín chỉ sv.dut.udn.vn • Kỳ {semester}] Chọn học phần theo khung DUT",
        "description": "Đúng 0h00 cổng sv.dut.udn.vn mở đăng ký tín chỉ! Mạng hơi lag nhưng bạn kịp giữ chỗ 3 học phần với độ khó và thưởng GPA/EXP khác nhau. Chọn môn nào?",
        "choices": [normalize_choice(c) for c in [
            {
                "label": f"[An toàn • Rớt ~26%] {fmt_course(c_easy)}",
                "course_pick": True, "course_name": fmt_course(c_easy), "course_fail_rate": 0.26, "course_credits": c_easy["credits"],
                "d_health": [-2, 1], "d_happiness": [2, 6], "d_smarts": [2, 5], "d_stress": [1, 4], "d_money": [0, 0],
                "d_gpa": [0.03, 0.07], "d_exp": [4, 8], "d_credits": [c_easy["credits"], c_easy["credits"]],
                "result": f"Hoàn thành gọn gàng học phần {fmt_course(c_easy)}, cộng thẳng +{c_easy['credits']} TC vào bảng điểm DUT!"
            },
            {
                "label": f"[Cân bằng • Rớt ~42%] {fmt_course(c_mid)}",
                "course_pick": True, "course_name": fmt_course(c_mid), "course_fail_rate": 0.42, "course_credits": c_mid["credits"],
                "d_health": [-5, -2], "d_happiness": [1, 5], "d_smarts": [5, 9], "d_stress": [4, 8], "d_money": [0, 0],
                "d_gpa": [0.06, 0.12], "d_exp": [9, 15], "d_teachers": [3, 6], "d_credits": [c_mid["credits"], c_mid["credits"]],
                "result": f"Vượt qua học phần {fmt_course(c_mid)}, tích lũy +{c_mid['credits']} TC và tăng mạnh học lực!"
            },
            {
                "label": f"[Sát thủ DUT • Rớt ~60%] {fmt_course(c_hard)} • Thưởng lớn!",
                "course_pick": True, "course_name": fmt_course(c_hard), "course_fail_rate": 0.60, "course_credits": c_hard["credits"],
                "d_health": [-9, -4], "d_happiness": [4, 10], "d_smarts": [8, 13], "d_stress": [7, 13], "d_money": [0, 0],
                "d_gpa": [0.12, 0.22], "d_exp": [16, 26], "d_teachers": [6, 12], "d_credits": [c_hard["credits"], c_hard["credits"]],
                "result": f"Quá đỉnh! Bạn chinh phục môn khó {fmt_course(c_hard)}, ẵm trọn +{c_hard['credits']} TC và thưởng lớn GPA/EXP!"
            }
        ]]
    }


def get_exam_pass_event(major_info, semester, stats):
    cobj = get_semester_course_obj(major_info, semester)
    subject = fmt_course(cobj)
    cr = cobj["credits"]
    partner = stats.get("partner_school", "")
    ued = is_ued_partner(stats)

    variants = [
        (f"Vượt ải thi cuối kỳ: {subject}", f"Bạn trúng tủ câu tự luận trọng tâm của {subject} và nộp bài sớm 10 phút tại phòng thi tầng 4 Khu F."),
        (f"Lội ngược dòng phòng thi Khu C: {subject}", f"Đề thi {subject} kỳ này cực xoáy chuẩn phong cách Bách Khoa Đà Nẵng, nhưng nhờ nhớ đúng công thức phút chót bạn vẫn xử lý gọn!"),
        (f"Bùng nổ điểm số môn: {subject}", f"Giảng viên chấm vấn đáp {subject} gật gù liên tục trước phần trình bày mạch lạc của bạn."),
        (f"Qua môn ngoạn mục: {subject}", f"Tưởng như sắp dính F môn {subject}, nhưng nhờ ôn trúng dạng bài cốt lõi bạn đã về đích an toàn.")
    ]
    title, desc = random.choice(variants)

    free_opt = {
        "label": f"Về phòng trọ Hòa Khánh ngủ một giấc thật sâu, giữ tiền (+{cr} TC)",
        "d_health": [6, 12], "d_happiness": [5, 10], "d_smarts": [2, 5], "d_stress": [-14, -8],
        "d_money": [0, 0], "d_gpa": [0.06, 0.13], "d_exp": [4, 8], "d_credits": [cr, cr],
        "result": f"Cả sức khỏe lẫn ví tiền đều được bảo toàn, cộng trọn +{cr} TC!"
    }
    other_opts = [
        {
            "label": f"Tự thưởng bữa nướng / lẩu sinh viên chợ đêm Hòa Khánh cùng hội bạn (+{cr} TC)",
            "d_health": [2, 6], "d_happiness": [10, 18], "d_smarts": [2, 5], "d_stress": [-19, -11],
            "d_money": [-240000, -130000], "d_gpa": [0.08, 0.16], "d_friends": [6, 11], "d_exp": [5, 10], "d_credits": [cr, cr],
            "result": f"Qua môn {subject} an toàn, anh em Bách Khoa nâng ly chúc mừng tưng bừng!"
        },
        {
            "label": f"Gọi điện khoe điểm ngay với ba mẹ ở quê (+{cr} TC)",
            "d_health": [2, 5], "d_happiness": [8, 14], "d_smarts": [2, 4], "d_stress": [-12, -6],
            "d_money": [150000, 350000], "d_gpa": [0.07, 0.14], "d_parents": [7, 13], "d_exp": [4, 7], "d_credits": [cr, cr],
            "result": f"Ba mẹ vui ra mặt vì bạn qua {subject}, còn chuyển khoản thưởng nóng!"
        },
        ({
            "label": (f"💖 Rủ người yêu UED đi ăn chè Liên & dạo Biển Nguyễn Tất Thành ăn mừng (+{cr} TC)" if ued else f"Rủ người yêu ({partner}) đi ăn kem bờ biển xả hơi (+{cr} TC)"),
            "d_health": [2, 6] if ued else [1, 5],
            "d_happiness": [14, 22] if ued else [11, 18],
            "d_smarts": [3, 6] if ued else [1, 4],
            "d_stress": [-22, -12] if ued else [-18, -10],
            "d_money": [-110000, -50000] if ued else [-220000, -110000],
            "d_gpa": [0.08, 0.16] if ued else [0.06, 0.14],
            "d_romance": [11, 18] if ued else [7, 13],
            "d_exp": [5, 10], "d_credits": [cr, cr],
            "result": "Buổi hẹn ăn mừng sau thi cực ngọt ngào bên bờ biển Đà Nẵng!"
        } if partner else {
            "label": f"Tự thưởng ly cà phê muối & chạy xe ngắm biển Nguyễn Tất Thành xả hơi (+{cr} TC)",
            "d_health": [3, 7], "d_happiness": [10, 17], "d_smarts": [2, 5],
            "d_stress": [-18, -10], "d_money": [-85000, -40000], "d_gpa": [0.06, 0.14],
            "d_exp": [5, 10], "d_credits": [cr, cr],
            "result": "Gió biển Đà Nẵng thổi bay mọi mệt mỏi sau kỳ thi căng thẳng!"
        })
    ]
    picked = [free_opt] + random.sample(other_opts, 2)
    random.shuffle(picked)

    return {
        "event_type": "exam_pass",
        "ai_generated": False,
        "title": title,
        "description": desc,
        "choices": [normalize_choice(dict(c)) for c in picked]
    }


def get_exam_disruption_event(major_info, semester, stats):
    cobj = get_semester_course_obj(major_info, semester)
    subject = fmt_course(cobj)
    pool = [
        (
            f"Ngủ quên sát giờ thi môn {subject} tại Khu F!",
            "Chuông báo thức điện thoại tắt ngủm vì hết pin! Bạn giật mình tỉnh dậy khi chỉ còn 15 phút nữa là đóng cửa phòng thi tầng 5 Khu F.",
            [
                {"label": "Đặt xe ôm công nghệ phóng hết tốc lực tới cổng 54 Nguyễn Lương Bằng", "d_health": [-5, -2], "d_happiness": [-5, -1], "d_smarts": [0, 2], "d_stress": [6, 12], "d_money": [-75000, -35000], "d_gpa": [-0.04, 0.02], "result": "Leo 5 tầng cầu thang Khu F thở dốc nhưng kịp vào phòng ngay giây cuối!"},
                {"label": "Chạy bộ nước rút từ khu trọ Ngô Sĩ Liên, tiết kiệm tiền (0đ)", "d_health": [-14, -8], "d_happiness": [-8, -3], "d_smarts": [-3, 0], "d_stress": [9, 15], "d_money": [0, 0], "d_gpa": [-0.08, -0.02], "result": "Vào muộn 5 phút và mệt đứt hơi nên làm bài hơi chệch choạc."},
                {"label": "Gọi bạn thân cùng phòng thi báo giám thị xin chờ 5 phút (0đ)", "d_health": [-7, -3], "d_happiness": [-3, 2], "d_smarts": [-1, 2], "d_stress": [4, 9], "d_money": [0, 0], "d_friends": [3, 7], "result": "Nhờ anh em cùng lớp ứng cứu kịp thời, bạn vẫn được vào làm bài."}
            ]
        ),
        (
            f"Mưa bão Đà Nẵng ngập trắng đường Ngô Sĩ Liên trước giờ thi {subject}!",
            "Đợt mưa lớn tháng 11 khiến khu trọ Hòa Khánh & đường Mẹ Suốt ngập ngang bánh xe đúng sáng thi cuối kỳ!",
            [
                {"label": "Gửi xe ở chỗ cao, lội nước rồi bắt xe gầm cao tới cổng trường", "d_health": [-6, -2], "d_happiness": [-5, -1], "d_stress": [5, 10], "d_money": [-130000, -70000], "result": "Tốn ít tiền nhưng tránh được cảnh xe chết máy giữa biển nước Liên Chiểu."},
                {"label": "Cố chạy xe máy vượt nước ngập, xe chết máy phải dắt bộ (0đ)", "d_health": [-15, -8], "d_happiness": [-10, -4], "d_smarts": [-3, -1], "d_stress": [10, 16], "d_money": [0, 0], "d_gpa": [-0.08, -0.02], "result": "Ướt như chuột lột, run cầm cập trong phòng thi nhưng vẫn gắng nộp bài."}
            ]
        ),
        (
            f"Laptop màn hình xanh & Mất file báo cáo PBL môn {subject}!",
            f"Chiếc laptop bỗng sập nguồn lúc 1 giờ sáng khi bạn đang hoàn thiện file báo cáo {subject}, chưa kịp đồng bộ lên Drive!",
            [
                {"label": "Mang gấp ra tiệm sửa laptop đường Tôn Đức Thắng cứu dữ liệu", "d_health": [-6, -2], "d_happiness": [-6, -2], "d_smarts": [1, 3], "d_stress": [5, 10], "d_money": [-380000, -220000], "d_exp": [4, 8], "result": "Đau ví nhưng kỹ thuật viên cứu lại được 90% dữ liệu kịp giờ nộp!"},
                {"label": "Mượn laptop bạn cùng phòng trọ thức trắng làm lại bản rút gọn (0đ)", "d_health": [-18, -10], "d_happiness": [-10, -4], "d_smarts": [2, 6], "d_stress": [12, 18], "d_money": [0, 0], "d_friends": [4, 8], "d_gpa": [-0.06, 0.0], "result": "Mắt thâm quầng nhưng bạn vẫn kịp nộp bài, không bị điểm 0."},
                {"label": "Trình bày thật với giảng viên DUT xin nộp bổ sung trong 24h (0đ)", "d_health": [-4, 0], "d_happiness": [-5, 1], "d_smarts": [1, 3], "d_stress": [4, 9], "d_money": [0, 0], "d_teachers": [-3, 4], "result": "Thầy nhắc nhở lần sau nhớ dùng Git/Drive nhưng vẫn tạo điều kiện cho nộp bù."}
            ]
        ),
        (
            f"Sốt virus giữa mùa chuyển gió Đà Nẵng ngay kỳ thi {subject}!",
            "Đà Nẵng đột ngột trở lạnh kèm mưa bão khiến bạn sốt 38.5 độ ngay trước ngày thi, đầu óc quay cuồng.",
            [
                {"label": "Ra nhà thuốc Hòa Khánh mua thuốc hạ sốt, bù điện giải rồi đi thi", "d_health": [-10, -4], "d_happiness": [-8, -3], "d_smarts": [-2, 1], "d_stress": [5, 10], "d_money": [-200000, -100000], "result": "Thuốc giúp cắt sốt tạm thời để bạn hoàn thành bài thi an toàn."},
                {"label": "Uống nước ấm nghỉ tạm, tự cố vào phòng thi bằng ý chí (0đ)", "d_health": [-20, -12], "d_happiness": [-12, -6], "d_smarts": [-5, -2], "d_stress": [9, 16], "d_money": [0, 0], "d_gpa": [-0.10, -0.03], "result": "Bạn làm bài trong trạng thái lơ mơ và phải nằm nghỉ liền 2 ngày sau đó."},
                {"label": "Gọi về cho ba mẹ hỏi cách chăm sóc & xin hỗ trợ mua thuốc", "d_health": [-6, -2], "d_happiness": [2, 6], "d_smarts": [-2, 0], "d_stress": [-4, 2], "d_money": [100000, 250000], "d_parents": [5, 10], "result": "Ba mẹ lo lắng dặn dò từng chút và chuyển thêm tiền mua đồ tẩm bổ."}
            ]
        ),
        (
            f"Cúp điện toàn khu trọ Hòa Khánh giữa mùa gió Lào trước ngày thi {subject}!",
            "Đêm tháng 9 nóng hầm hập 39 độ mà dãy trọ bất ngờ mất điện lúc 10 giờ tối, đúng lúc cần ôn nước rút.",
            [
                {"label": "Ra quán cà phê 24h điều hòa mát lạnh đường Nguyễn Lương Bằng ôn bài", "d_health": [-8, -3], "d_happiness": [1, 5], "d_smarts": [4, 8], "d_stress": [2, 6], "d_money": [-100000, -50000], "result": "Cà phê giúp tỉnh táo và bạn ôn trúng gần hết phần trọng tâm."},
                {"label": "Bật đèn pin điện thoại vừa quạt tay vừa đọc giáo trình tại phòng (0đ)", "d_health": [-10, -4], "d_happiness": [-7, -2], "d_smarts": [2, 5], "d_stress": [6, 12], "d_money": [0, 0], "result": "Nóng nực khó chịu nhưng bạn vẫn bám trụ ôn được phần cơ bản."}
            ]
        )
    ]
    title, desc, choices = random.choice(pool)
    return {
        "event_type": "exam_disruption",
        "ai_generated": False,
        "title": title,
        "description": desc,
        "choices": [normalize_choice(dict(c)) for c in choices]
    }


def get_pregnancy_alert_event(stats):
    gender = stats.get("gender", "male")
    partner = stats.get("partner_school") or "người yêu"

    if gender == "female":
        return {
            "event_type": "pregnancy_alert",
            "red_alert": True,
            "ai_generated": False,
            "title": "🚨 CẢNH BÁO ĐỎ: SỰ KIỆN CÓ BẦU!",
            "description": f"Mối quan hệ quá mặn nồng (Bồ bịch > 90) với người yêu bên {partner} đã dẫn tới tin sét đánh: Que thử hiện 2 vạch! Sức khỏe thể chất lẫn tiến độ học tập tại DUT đang bị ảnh hưởng nghiêm trọng.",
            "choices": [
                normalize_choice({
                    "label": "Báo thẳng cho ba mẹ hai bên và nhờ người yêu phụ chăm sóc để cố bám lớp",
                    "d_health": [-24, -14], "d_happiness": [-10, -3], "d_smarts": [-12, -6], "d_stress": [14, 22],
                    "d_money": [400000, 900000], "d_gpa": [-0.20, -0.08], "d_parents": [-16, -8], "d_romance": [4, 10],
                    "result": "Ba mẹ sốc nặng nhưng vẫn hỗ trợ tài chính; bạn mệt mỏi rã rời, sức khỏe và lực học tụt mạnh."
                }),
                normalize_choice({
                    "label": "Giấu gia đình, tự xoay xở vừa dưỡng thai vừa chạy PBL (0đ)",
                    "d_health": [-30, -18], "d_happiness": [-18, -10], "d_smarts": [-16, -9], "d_stress": [20, 30],
                    "d_money": [0, 0], "d_gpa": [-0.28, -0.14], "d_romance": [-8, -2],
                    "result": "Áp lực khủng khiếp khiến sức khỏe suy kiệt và kết quả học tập lao dốc nghiêm trọng!"
                }),
                normalize_choice({
                    "label": "Đi khám chuyên khoa tại Bệnh viện Phụ sản - Nhi ĐN cùng người yêu để bảo vệ sức khỏe",
                    "d_health": [-18, -10], "d_happiness": [-14, -7], "d_smarts": [-8, -4], "d_stress": [12, 20],
                    "d_money": [-1500000, -800000], "d_gpa": [-0.12, -0.04], "d_romance": [-12, -5],
                    "result": "Tốn kém chi phí y tế và ảnh hưởng tâm lý nặng nề, nhưng bạn bảo toàn được khả năng tiếp tục học."
                })
            ]
        }

    return {
        "event_type": "pregnancy_alert",
        "red_alert": True,
        "ai_generated": False,
        "title": "🚨 CẢNH BÁO ĐỎ: NGƯỜI YÊU BÁO TIN CÓ BẦU!",
        "description": f"Mối quan hệ vượt ngưỡng 90 với bạn gái bên {partner} vừa nổ ra biến cố lớn: Cô ấy nhắn tin báo trễ kinh và que thử lên 2 vạch! Tinh thần bạn chấn động mạnh, đầu óc rối bời.",
        "choices": [
            normalize_choice({
                "label": "Đứng ra nhận trách nhiệm, cùng bạn gái về thưa chuyện với ba mẹ hai bên (0đ)",
                "d_health": [-8, -3], "d_happiness": [-26, -16], "d_smarts": [-6, -2], "d_stress": [20, 30],
                "d_money": [0, 0], "d_parents": [-18, -9], "d_romance": [6, 12], "d_exp": [8, 14],
                "result": "Tinh thần chịu áp lực cực đại từ hai gia đình, nhưng bạn trưởng thành hơn khi dám đối mặt."
            }),
            normalize_choice({
                "label": "Hoảng loạn, tự gánh toàn bộ chi phí khám và chăm sóc mà không dám báo gia đình",
                "d_health": [-12, -6], "d_happiness": [-32, -20], "d_smarts": [-8, -3], "d_stress": [24, 34],
                "d_money": [-1600000, -900000], "d_romance": [-6, 2],
                "result": "Vừa cạn ví vừa stress đỉnh điểm, tinh thần suy sụp suốt cả học kỳ!"
            }),
            normalize_choice({
                "label": "Bình tĩnh trấn an bạn gái, cùng bàn bạc phương án tối ưu trước khi quyết định (0đ)",
                "d_health": [-6, -2], "d_happiness": [-22, -13], "d_smarts": [-4, -1], "d_stress": [16, 24],
                "d_money": [0, 0], "d_romance": [-4, 4],
                "result": "Dù tinh thần vẫn nặng trĩu lo âu, hai bạn tránh được quyết định bốc đồng."
            })
        ]
    }


def get_daily_event(semester, stats, is_off_campus=False):
    year = (semester + 1) // 2
    pool = [
        (
            "Chuyến phượt Đèo Hải Vân & Bán đảo Sơn Trà cùng hội lớp DUT",
            "Cuối tuần nắng đẹp, nhóm bạn Bách Khoa rủ nhau lên xe máy chinh phục Đèo Hải Vân đón bình minh rồi ghé bãi đá Sơn Trà nướng BBQ.",
            [
                {"label": "Xách balo đi cùng cả lớp cho trọn thanh xuân Đà Nẵng!", "d_health": [-4, 2], "d_happiness": [13, 21], "d_stress": [-20, -12], "d_money": [-320000, -180000], "d_friends": [10, 16], "result": "Chuyến đi để đời! Đỉnh Hải Vân mây mù tuyệt đẹp và stress bay sạch."},
                {"label": "Ở phòng trọ ngủ bù, dọn phòng và ôn bài Đại cương/PBL (0đ)", "d_health": [6, 11], "d_happiness": [1, 4], "d_smarts": [3, 6], "d_stress": [-8, -3], "d_money": [0, 0], "result": "Tiết kiệm được kha khá tiền và cơ thể hồi sức rất tốt."}
            ]
        ),
        (
            "Chủ trọ khu Hòa Khánh bất ngờ tăng giá điện nước!",
            "Cô chủ trọ đường Phạm Như Xương gửi tin nhắn tăng tiền điện lên 4.200đ/số và phụ phí rác ngay giữa tháng.",
            [
                {"label": "Cắn răng đóng thêm để giữ phòng gần cổng Ngô Sĩ Liên đi bộ đi học", "d_health": [0, 2], "d_happiness": [-7, -3], "d_stress": [4, 9], "d_money": [-280000, -160000], "result": "Đau ví nhưng sáng dậy muộn 10 phút vẫn chạy kịp vào Khu F."},
                {"label": "Rủ thêm thằng bạn cùng khoa ở ghép chia đôi tiền trọ (0đ)", "d_health": [-3, 1], "d_happiness": [2, 6], "d_stress": [-4, 2], "d_money": [120000, 260000], "d_friends": [5, 10], "result": "Chia đôi chi phí cực nhẹ gánh, tối còn có người chạy deadline chung!"}
            ]
        ),
        (
            "Ngày hội Hiến máu nhân đạo tại Sảnh Khu A — DUT",
            "Đoàn trường ĐH Bách Khoa tổ chức hiến máu ngay sảnh Khu A, tặng giấy chứng nhận, sữa và phụ cấp đi lại cùng điểm rèn luyện.",
            [
                {"label": "Đăng ký hiến máu góp sức cho cộng đồng (0đ)", "d_health": [-8, -4], "d_happiness": [10, 16], "d_stress": [-8, -3], "d_money": [150000, 250000], "d_exp": [6, 11], "d_friends": [4, 8], "result": "Hơi choáng nhẹ một lúc nhưng lòng vui phơi phới, được cộng ngay điểm rèn luyện DUT!"},
                {"label": "Tham gia tình nguyện phát nước đường cho các bạn hiến máu (0đ)", "d_health": [0, 2], "d_happiness": [5, 9], "d_stress": [-5, -1], "d_money": [0, 0], "d_friends": [5, 9], "d_exp": [4, 7], "result": "Góp một tay tình nguyện nhỏ mà ấm áp tình sinh viên Bách Khoa."}
            ]
        ),
        (
            "Triển lãm BKDN Techshow & Sinh viên NCKH DUT",
            "Trường tổ chức BKDN Techshow và Giải thưởng NCKH cấp trường ngay sảnh Khu F — sân chơi đỉnh cao để khoe sản phẩm PBL & làm đẹp CV.",
            [
                {"label": "Lập đội đăng ký sản phẩm PBL dự thi và xin thầy cố vấn (0đ)", "d_health": [-10, -5], "d_happiness": [5, 10], "d_smarts": [7, 12], "d_stress": [8, 14], "d_money": [0, 0], "d_teachers": [9, 15], "d_exp": [18, 28], "result": "Sản phẩm lọt top triển lãm BKDN Techshow! Thầy cô cực ấn tượng và EXP tăng vọt."},
                {"label": "Dạo một vòng gian hàng công nghệ để học hỏi đàn anh (0đ)", "d_health": [0, 2], "d_happiness": [3, 6], "d_smarts": [2, 5], "d_stress": [-2, 2], "d_money": [0, 0], "d_exp": [5, 9], "result": "Thu lượm được nhiều ý tưởng hay cho đồ án các kỳ sau."}
            ]
        ),
        (
            "Đêm nhạc Acoustic liên trường ĐH Đà Nẵng (DUT — UED — DUE — UFLS)",
            "Sân khấu ngoài trời sáng rực ánh đèn, sinh viên 4 trường thành viên Đại học Đà Nẵng tụ hội chật kín!",
            [
                ({"label": "Hòa mình vào đám đông và làm quen ngay bạn bên UED (0đ)", "d_health": [-3, 1], "d_happiness": [12, 19], "d_stress": [-16, -9], "d_money": [0, 0], "d_friends": [7, 13], "d_romance": [8, 15], "set_partner_school": "Đại học Sư phạm - ĐH Đà Nẵng (UED)", "result": "Không khí bùng nổ! Bạn bắt chuyện cực hợp gu với một sinh viên Sư phạm (UED)!"} if can_start_new_partner(stats) else {"label": "Hòa mình vào đám đông cổ vũ & giao lưu CLB Acoustic (0đ)", "d_health": [-2, 1], "d_happiness": [11, 18], "d_stress": [-16, -9], "d_money": [0, 0], "d_friends": [8, 14], "d_exp": [4, 8], "result": "Đêm nhạc bùng nổ giúp bạn nạp đầy năng lượng tích cực!"}),
                {"label": "Mua vé khu gần sân khấu & mời hội bạn uống trà chanh", "d_health": [-3, 1], "d_happiness": [13, 20], "d_stress": [-18, -10], "d_money": [-160000, -80000], "d_friends": [9, 15], "result": "Một buổi tối tuyệt vời không thể quên của thời sinh viên Đà Nẵng!"}
            ]
        ),
        (
            "Chạy giao đồ ăn buổi tối quanh quận Liên Chiểu",
            "Thấy nhiều bạn sinh viên tranh thủ bật app chạy giao đồ ăn quanh chợ Hòa Khánh & Nguyễn Lương Bằng vài tiếng buổi tối kiếm thêm thu nhập.",
            [
                {"label": "Bật app chạy thử 3 tiếng buổi tối quanh khu Liên Chiểu (0đ)", "d_health": [-10, -5], "d_happiness": [-2, 3], "d_stress": [5, 10], "d_money": [220000, 420000], "d_exp": [5, 9], "result": "Mỏi lưng chạy dọc Nguyễn Lương Bằng nhưng túi có thêm tiền tươi ngay trong đêm."},
                {"label": "Thôi giữ sức khỏe để mai còn leo cầu thang Khu F tỉnh táo (0đ)", "d_health": [5, 9], "d_happiness": [2, 5], "d_stress": [-7, -3], "d_money": [0, 0], "result": "Một giấc ngủ đủ giúp bạn tràn đầy năng lượng cho sáng mai."}
            ]
        ),
        (
            "Mưa lớn ngập sân Khu E & Đường vào cổng Ngô Sĩ Liên",
            "Trận mưa miền Trung đổ ập bất ngờ khiến sân Khu E ngập sâu, trong khi 15 phút nữa thầy điểm danh môn chuyên ngành.",
            [
                {"label": "Xắn quần lội nước vào giảng đường đúng giờ (0đ)", "d_health": [-9, -4], "d_smarts": [2, 5], "d_stress": [2, 6], "d_happiness": [-4, -1], "d_money": [0, 0], "d_teachers": [2, 5], "result": "Ướt như chuột lột nhưng giữ trọn điểm chuyên cần và thiện cảm với thầy."},
                {"label": "Trú mưa quán trà sữa cổng Ngô Sĩ Liên, nhờ bạn điểm danh hộ", "d_health": [1, 3], "d_smarts": [-4, -1], "d_stress": [-6, -2], "d_happiness": [3, 7], "d_money": [-35000, -15000], "d_friends": [2, 5], "d_teachers": [-4, -1], "result": "Thoát cảnh ướt sũng nhờ thằng bạn nhanh trí ứng cứu."}
            ]
        ),
        (
            "Chiến dịch tình nguyện Mùa Hè Xanh DUT",
            "Đội sinh viên tình nguyện Bách Khoa mở đơn tuyển quân đi lắp điện mặt trời & sửa nhà văn hóa ở huyện miền núi Tây Giang / Hòa Bắc.",
            [
                {"label": "Đăng ký lên đường mang sức trẻ kỹ sư về vùng cao (0đ)", "d_health": [-9, -4], "d_happiness": [12, 19], "d_stress": [-14, -7], "d_money": [0, 0], "d_friends": [10, 16], "d_exp": [12, 20], "result": "Da đen đi vài tông nhưng bạn trưởng thành hơn hẳn và có những người bạn tri kỷ!"},
                {"label": "Góp ít sách vở cũ ủng hộ đội tình nguyện rồi ở lại Đà Nẵng học hè (0đ)", "d_health": [2, 5], "d_happiness": [5, 9], "d_stress": [-5, -1], "d_money": [0, 0], "d_friends": [3, 6], "result": "Một nghĩa cử đẹp và bạn vẫn giữ đúng tiến độ học hè."}
            ]
        ),
        (
            "Bữa cơm sinh viên cuối tháng ở khu trọ Hòa Khánh",
            "Gần cuối tháng ví tiền mỏng dần, hội phòng trọ bàn nhau đi chợ Hòa Khánh nấu nồi cơm tiết kiệm qua tuần.",
            [
                {"label": "Góp tiền đi chợ Hòa Khánh tự nấu nồi cá kho + rau muống luộc", "d_health": [3, 7], "d_happiness": [4, 8], "d_stress": [-6, -2], "d_money": [-85000, -45000], "d_friends": [4, 8], "result": "Vừa ngon bổ rẻ chuẩn vị sinh viên lại gắn kết anh em cùng phòng!"},
                {"label": "Ăn tạm mì tôm trứng tự có sẵn trong phòng cho tiết kiệm tối đa (0đ)", "d_health": [-5, -2], "d_happiness": [-3, 1], "d_stress": [1, 4], "d_money": [0, 0], "result": "Tiết kiệm tuyệt đối 0 đồng nhưng hơi thiếu chất."}
            ]
        ),
        (
            "Cổ vũ giải bóng đá sinh viên truyền thống sân cỏ DUT",
            "Đội bóng khoa bạn vào đến bán kết giải bóng đá Bách Khoa Đà Nẵng, hai bên sân cỏ nhân tạo hò reo náo nhiệt.",
            [
                {"label": "Ra sân hò hét cổ vũ hết mình cùng anh em khoa (0đ)", "d_health": [-2, 2], "d_happiness": [9, 15], "d_stress": [-14, -7], "d_money": [0, 0], "d_friends": [7, 13], "result": "Khoa bạn thắng kịch tính trên chấm luân lưu, cả sân vỡ òa ăn mừng!"},
                {"label": "Góp quỹ mua thùng nước lọc tiếp sức cho anh em đá bóng", "d_health": [0, 2], "d_happiness": [8, 13], "d_stress": [-10, -4], "d_money": [-75000, -35000], "d_friends": [9, 15], "result": "Cả lớp khen bạn nhiệt tình và hào phóng!"}
            ]
        )
    ]

    pool.extend([
        (
            "Tranh chỗ có ổ cắm tại Trung tâm Học liệu DUT",
            "Mùa thi đến gần, Trung tâm Học liệu DUT đông nghịt sinh viên từ sáng sớm. Bạn vừa tìm được chiếc bàn mát rượi gần ổ cắm thì thấy nhóm bạn cùng khoa cũng đang ngơ ngác tìm chỗ.",
            [
                {"label": "Gọi nhóm bạn lại ghép bàn cùng ôn thi và chia sẻ tài liệu (0đ)", "d_health": [-3, 1], "d_happiness": [6, 11], "d_smarts": [6, 10], "d_stress": [-6, -2], "d_money": [0, 0], "d_friends": [7, 12], "d_exp": [6, 11], "result": "Cả nhóm ôn bài cực hiệu quả trong không gian yên tĩnh của Trung tâm Học liệu DUT!"},
                {"label": "Đeo tai nghe tập trung tự học một mình cho năng suất tối đa (0đ)", "d_health": [-4, 0], "d_happiness": [1, 4], "d_smarts": [8, 12], "d_stress": [2, 6], "d_money": [0, 0], "d_exp": [5, 9], "result": "Bạn hoàn thành xong toàn bộ đề cương chỉ trong một buổi."}
            ]
        ),
        (
            "Kẹt thang máy Khu F giờ cao điểm — Thử thách leo bộ 5 tầng",
            "7h05 sáng, thang máy Khu F chật cứng sinh viên đứng xếp hàng dài, trong khi lớp học của bạn ở tầng 5 sắp điểm danh.",
            [
                {"label": "Chạy bộ một mạch 5 tầng cầu thang Khu F cho kịp giờ (0đ)", "d_health": [-5, -1], "d_happiness": [1, 4], "d_smarts": [2, 5], "d_stress": [2, 5], "d_money": [0, 0], "d_teachers": [3, 6], "result": "Thở không ra hơi nhưng bạn ngồi vào bàn đúng lúc thầy vừa đọc tên!"},
                {"label": "Đứng chờ thang máy lượt sau chấp nhận vào trễ 5 phút (0đ)", "d_health": [1, 3], "d_happiness": [-2, 2], "d_stress": [-2, 2], "d_money": [0, 0], "d_teachers": [-4, -1], "result": "Đỡ mệt nhưng bị thầy nhắc nhẹ vì đi trễ."}
            ]
        ),
        (
            "Quên thẻ sinh viên & rơi vé xe ở bãi giữ xe cổng DUT",
            "Sáng đi học vội bạn để quên thẻ sinh viên ở phòng trọ, lúc lấy xe ra về còn lục tung balo không thấy vé xe đâu.",
            [
                {"label": "Bình tĩnh xuất trình CCCD + giấy tờ xe cho bác bảo vệ kiểm tra", "d_health": [-2, 1], "d_happiness": [-3, 1], "d_stress": [3, 7], "d_money": [-25000, -10000], "result": "Mất chút thời gian và đóng phí làm lại vé nhưng mọi chuyện êm xuôi."},
                {"label": "Nhờ bạn cùng phòng chạy về lấy thẻ & vé dự phòng giúp", "d_health": [0, 2], "d_happiness": [2, 6], "d_stress": [-2, 2], "d_money": [-30000, -15000], "d_friends": [5, 9], "result": "Mời thằng bạn ly trà tắc cảm ơn, tình anh em thêm gắn bó."}
            ]
        ),
        (
            "Cúp nước đột xuất khu trọ Phạm Như Xương ngày nắng 39°C",
            "Trưa Đà Nẵng nắng như đổ lửa, bạn vừa đi học về thì cả dãy trọ thông báo cúp nước đến tối muộn mới có lại.",
            [
                {"label": "Ra quán cà phê máy lạnh gần cổng trường ngồi học tránh nóng", "d_health": [2, 6], "d_happiness": [5, 9], "d_smarts": [3, 7], "d_stress": [-8, -3], "d_money": [-45000, -25000], "result": "Điều hòa mát rượi, vừa tránh nóng vừa xong luôn bài tập lớn."},
                {"label": "Sang phòng trọ bạn cùng lớp ở khu khác tắm nhờ & chơi game (0đ)", "d_health": [1, 4], "d_happiness": [7, 12], "d_stress": [-10, -4], "d_money": [0, 0], "d_friends": [6, 11], "result": "Vừa giải quyết được chuyện tắm rửa vừa có buổi tối cười nghiêng ngả."}
            ]
        ),
        (
            "Thử món Mì Quảng & Bún chả cá quán ruột chợ Hòa Khánh",
            "Tan học sớm, hội bạn rủ nhau đi càn quét quán mì Quảng ếch và bún chả cá nổi tiếng khu Hòa Khánh.",
            [
                {"label": "Đi ăn no nê cùng hội bạn nạp lại năng lượng", "d_health": [4, 8], "d_happiness": [8, 14], "d_stress": [-10, -4], "d_money": [-65000, -35000], "d_friends": [5, 10], "result": "Tô mì Quảng nóng hổi chuẩn vị Đà Nẵng làm tinh thần sảng khoái hẳn!"},
                {"label": "Về phòng tự nấu cơm cho tiết kiệm tiền (0đ)", "d_health": [2, 5], "d_happiness": [1, 4], "d_stress": [-4, -1], "d_money": [0, 0], "result": "Giữ được ví tiền an toàn cho cuối tháng."}
            ]
        ),
        (
            "CLB Học thuật / Đội Robocon & ICPC DUT mở đợt tuyển quân",
            "Bản tin sinh viên DUT đăng thông báo tuyển thành viên cho CLB Lập trình ICPC, Đội Robocon và CLB Nghiên cứu Khoa học.",
            [
                {"label": "Nộp đơn tham gia phỏng vấn vào CLB để cọ xát thực chiến (0đ)", "d_health": [-5, -1], "d_happiness": [6, 11], "d_smarts": [6, 11], "d_stress": [3, 8], "d_money": [0, 0], "d_friends": [7, 12], "d_exp": [12, 20], "result": "Bạn trúng tuyển vào CLB! Quen thêm nhiều đàn anh siêu giỏi và học được vô số kỹ năng."},
                {"label": "Tạm hoãn để tập trung giữ GPA các môn trên lớp trước (0đ)", "d_health": [2, 5], "d_happiness": [1, 4], "d_smarts": [3, 6], "d_stress": [-5, -1], "d_money": [0, 0], "result": "Lịch học nhẹ nhàng hơn, dễ kiểm soát điểm số."}
            ]
        ),
        (
            "Bạn cùng phòng trọ trổ tài nấu ăn... cháy khét cả nồi!",
            "Đang ngồi làm bài thì mùi khét bốc lên nghi ngút từ góc bếp — thằng bạn cùng phòng mải lướt điện thoại làm cháy đen nồi thịt kho.",
            [
                {"label": "Cùng nó dọn dẹp rồi rủ nhau ra đầu ngõ ăn cơm bình dân", "d_health": [1, 4], "d_happiness": [5, 10], "d_stress": [-7, -2], "d_money": [-55000, -30000], "d_friends": [6, 11], "result": "Cười ra nước mắt với pha đầu bếp bất đắc dĩ, hai đứa càng thân hơn."},
                {"label": "Nhắc nhở nó dọn sạch rồi tự úp gói mì ăn tạm cho nhanh (0đ)", "d_health": [-3, 0], "d_happiness": [-2, 2], "d_stress": [1, 4], "d_money": [0, 0], "d_friends": [-3, 1], "result": "Phòng sạch sẽ lại ngay nhưng không khí hơi gượng gạo một chút."}
            ]
        ),
        (
            "Dạo Cầu Rồng phun lửa & ăn ốc hút ven sông Hàn tối cuối tuần",
            "Tối thứ Bảy trời Đà Nẵng mát rượi, hội bạn rủ nhau chạy xe từ Hòa Khánh xuống trung tâm xem Cầu Rồng phun lửa lúc 21h.",
            [
                {"label": "Lên xe đi ngắm Cầu Rồng và làm một đĩa ốc hút nóng hổi", "d_health": [1, 4], "d_happiness": [11, 18], "d_stress": [-16, -9], "d_money": [-110000, -60000], "d_friends": [8, 14], "result": "Gió sông Hàn lồng lộng, bao nhiêu áp lực bài vở tan biến hết!"},
                {"label": "Ở nhà gọi điện về cho gia đình và đi ngủ sớm (0đ)", "d_health": [5, 9], "d_happiness": [5, 9], "d_stress": [-10, -4], "d_money": [0, 0], "d_parents": [6, 11], "result": "Một buổi tối bình yên và hồi phục thể lực tuyệt vời."}
            ]
        ),
        (
            "Săn Học bổng Khuyến khích Học tập & Điểm rèn luyện DUT",
            "Phòng Công tác Sinh viên thông báo chốt điểm rèn luyện và xét học bổng học kỳ. Chỉ cần hoàn thành thêm một hoạt động ngoại khóa là bạn đủ điều kiện.",
            [
                {"label": "Đăng ký tham gia hội thảo kỹ năng tại Hội trường Khu F (0đ)", "d_health": [-2, 1], "d_happiness": [5, 9], "d_smarts": [3, 6], "d_stress": [-2, 2], "d_money": [0, 0], "d_exp": [8, 14], "d_teachers": [3, 6], "result": "Điểm rèn luyện chạm mốc Xuất sắc, hồ sơ học bổng sáng rực!"},
                {"label": "Bỏ qua vì lịch học tuần này đã quá kín (0đ)", "d_health": [2, 5], "d_happiness": [0, 3], "d_stress": [-4, -1], "d_money": [0, 0], "result": "Bạn có thêm thời gian nghỉ ngơi nhưng hơi tiếc điểm rèn luyện."}
            ]
        ),
        (
            "Cựu sinh viên DUT về khoa chia sẻ kinh nghiệm thực tập & phỏng vấn",
            "Đàn anh khóa trên hiện đang làm kỹ sư trưởng tại FPT / Bosch / THACO ghé khoa tổ chức buổi giao lưu thực tế về phỏng vấn và lộ trình nghề nghiệp.",
            [
                {"label": "Tham dự đầy đủ, đặt câu hỏi và xin kết nối LinkedIn với đàn anh (0đ)", "d_health": [-2, 1], "d_happiness": [6, 11], "d_smarts": [5, 9], "d_stress": [-4, 1], "d_money": [0, 0], "d_exp": [14, 22], "d_teachers": [4, 8], "result": "Đàn anh chia sẻ cực nhiều bí kíp thực chiến và hứa sẽ giới thiệu khi bạn đi thực tập!"},
                {"label": "Xin slide tài liệu từ bạn cùng lớp để đọc sau (0đ)", "d_health": [1, 3], "d_happiness": [1, 4], "d_smarts": [2, 5], "d_stress": [-2, 1], "d_money": [0, 0], "d_exp": [4, 7], "result": "Nắm được ý chính nhưng bỏ lỡ cơ hội mở rộng mối quan hệ."}
            ]
        )
    ])

    if year >= 3:
        pool.append((
            "Ngày hội việc làm DUT Job Fair tại Sảnh Khu A",
            "Hàng chục tập đoàn công nghệ, bán dẫn, cơ khí, xây dựng (FPT, Bosch, THACO, Renesas, Coteccons...) về sân DUT đặt gian hàng tuyển thực tập.",
            [
                {"label": "Mặc sơ mi chỉn chu đi nộp CV và phỏng vấn thử với doanh nghiệp (0đ)", "d_health": [-4, -1], "d_happiness": [4, 9], "d_smarts": [2, 5], "d_stress": [1, 5], "d_money": [0, 0], "d_exp": [12, 22], "d_friends": [3, 6], "result": "Nhận được nhiều góp ý sắc bén cho CV và mở rộng cơ hội thực tập lương cao tại Đà Nẵng."},
                {"label": "Lượn một vòng lấy quà tặng doanh nghiệp rồi ra quán cà phê", "d_health": [1, 4], "d_happiness": [5, 9], "d_stress": [-8, -3], "d_money": [-40000, -20000], "d_friends": [3, 6], "result": "Vui vẻ thư giãn nhưng bỏ lỡ cơ hội cọ xát sớm."}
            ]
        ))

    title, desc, choices = pick_fresh(pool, stats, title_getter=lambda x: (f"[Đời sống Đà Nẵng] {x[0]}" if is_off_campus else x[0]))
    out_choices = [normalize_choice(dict(c)) for c in choices]
    if len(out_choices) > 1 and random.random() < 0.5:
        random.shuffle(out_choices)
    twist = f" {random.choice(CAMPUS_TWISTS)}" if random.random() < 0.35 else ""
    return {
        "event_type": "daily_life",
        "ai_generated": False,
        "title": f"[Đời sống Đà Nẵng] {title}" if is_off_campus else title,
        "description": desc + twist,
        "choices": out_choices
    }


def get_major_story_choices(semester, max_semesters, stats):
    year = (semester + 1) // 2
    rel_t = float(stats.get("rel_teachers", 30))
    partner = stats.get("partner_school", "")
    ued = is_ued_partner(stats)

    can_new_p = can_start_new_partner(stats)
    if semester == 1:
        c_pool = [
            {"label": "Xung phong làm lớp phó học tập, chủ động kết nối cố vấn học tập DUT (0đ)", "d_health": [-5, -2], "d_happiness": [2, 6], "d_smarts": [4, 8], "d_stress": [4, 8], "d_money": [0, 0], "d_friends": [4, 9], "d_teachers": [8, 14], "d_exp": [6, 12], "result": "Thầy cố vấn nhớ mặt bạn ngay từ tuần lễ sinh hoạt công dân đầu tiên!"},
            {"label": "Gọi về báo bình an cho ba mẹ rồi lập quỹ tiết kiệm đóng học phí từ sớm (0đ)", "d_health": [3, 7], "d_happiness": [3, 7], "d_smarts": [6, 10], "d_stress": [-3, 2], "d_money": [250000, 500000], "d_parents": [6, 11], "d_teachers": [1, 4], "d_exp": [3, 6], "result": "Ba mẹ khen bạn biết lo xa và gửi thêm ít tiền mở sổ tiết kiệm học phí!"},
            {"label": "Rủ bạn cùng bàn lượn vòng tham quan Khu C, Khu F & Trung tâm Học liệu (0đ)", "d_health": [1, 4], "d_happiness": [6, 11], "d_smarts": [3, 6], "d_stress": [-6, -2], "d_money": [0, 0], "d_friends": [8, 14], "d_exp": [4, 8], "result": "Nắm gọn bản đồ trường và kết thân ngay được hội cạ cứng đầu tiên!"}
        ]
        if can_new_p:
            c_pool.append({"label": "💖 Giao lưu CLB liên kết Bách Khoa x Sư Phạm (UED sát vách Tôn Đức Thắng)", "d_health": [-3, 1], "d_happiness": [10, 16], "d_smarts": [3, 6], "d_stress": [-10, -4], "d_money": [-90000, -40000], "d_friends": [8, 14], "d_romance": [14, 22], "d_exp": [5, 10], "set_partner_school": "Đại học Sư phạm - ĐH Đà Nẵng (UED)", "result": "Khởi đầu truyền thuyết cặp đôi Bách Khoa x Sư Phạm ngay từ học kỳ đầu tiên!"})
        random.shuffle(c_pool)
        return c_pool[:3]
    if year == 1:
        return [
            {"label": "Xin ở lại cuối giờ hỏi giảng viên DUT bài tập khó (0đ)", "d_health": [-6, -2], "d_happiness": [0, 4], "d_smarts": [5, 9], "d_stress": [4, 9], "d_money": [0, 0], "d_teachers": [8, 14], "d_exp": [7, 13], "result": "Thầy đánh giá cao tinh thần cầu thị của bạn."},
            {"label": "Thuê trọ ghép cùng hội bạn cùng khóa khu Ngô Sĩ Liên — Hòa Khánh", "d_health": [-3, 2], "d_happiness": [6, 12], "d_smarts": [2, 5], "d_stress": [-8, -3], "d_money": [-110000, -50000], "d_friends": [8, 14], "d_exp": [2, 5], "result": "Cả phòng rôm rả ôn bài lẫn nấu mì, tinh thần đi lên rõ rệt."},
            {"label": "Cuối tuần bắt xe về quê thăm ba mẹ, mang đồ ăn lên tiết kiệm (0đ)", "d_health": [5, 10], "d_happiness": [6, 11], "d_smarts": [1, 3], "d_stress": [-10, -5], "d_money": [250000, 500000], "d_parents": [8, 14], "result": "Ba mẹ nhét đầy balo đồ ăn quê kèm ít tiền tiêu vặt!"}
        ]
    if year == 2:
        return [
            {"label": "Xin vào phòng lab Khu C/Khu E phụ thầy chuẩn bị thí nghiệm & PBL (0đ)", "d_health": [-8, -3], "d_happiness": [1, 5], "d_smarts": [5, 9], "d_stress": [5, 10], "d_money": [150000, 320000], "d_teachers": [9, 15], "d_exp": [12, 22], "result": "Vừa có phụ cấp nhỏ vừa học lỏm kinh nghiệm thực tế từ thầy cô DUT!"},
            {"label": "Lập nhóm 4 người cày đề cương cũ từ đàn anh Bách Khoa truyền lại", "d_health": [-5, -1], "d_happiness": [4, 9], "d_smarts": [4, 8], "d_stress": [-3, 3], "d_money": [-100000, -50000], "d_friends": [7, 13], "d_exp": [5, 9], "result": "Bộ đề tủ của đàn anh cứu cả nhóm khỏi câu đánh đố năm 2."},
            {"label": "Tự cày ở Trung tâm Học liệu DUT không tốn đồng nào (0đ)", "d_health": [-6, -2], "d_happiness": [-4, 1], "d_smarts": [6, 10], "d_stress": [6, 11], "d_money": [0, 0], "d_exp": [5, 9], "result": "Điều hòa mát rượi, bạn tự lực gánh sinh vững vàng."}
        ]
    if year == 3:
        if ued:
            c3 = {"label": "💖 Sang cổng UED đón người yêu đi học chung & ra biển Nguyễn Tất Thành xả hơi", "d_health": [3, 7], "d_happiness": [13, 21], "d_smarts": [5, 9], "d_stress": [-20, -11], "d_money": [-100000, -40000], "d_romance": [14, 21], "d_exp": [6, 11], "set_partner_school": "Đại học Sư phạm - ĐH Đà Nẵng (UED)", "result": "Đặc quyền cặp đôi Bách Khoa x Sư Phạm: vừa xả sạch stress vừa được kèm ôn thi cực chất!"}
        elif partner:
            c3 = {"label": f"Cuối tuần sang {partner} đón người yêu đi dạo sông Hàn xả hơi", "d_health": [2, 6], "d_happiness": [8, 15], "d_smarts": [1, 4], "d_stress": [-14, -7], "d_money": [-220000, -110000], "d_romance": [8, 14], "d_friends": [3, 7], "d_exp": [3, 7], "result": "Tinh thần hồi phục cực nhanh sau những đêm chạy PBL."}
        elif can_new_p:
            c3 = {"label": "💖 Tham gia giao lưu ĐH Đà Nẵng & làm quen sinh viên UED sát vách", "d_health": [2, 6], "d_happiness": [11, 18], "d_smarts": [3, 7], "d_stress": [-15, -8], "d_money": [-100000, -45000], "d_romance": [14, 22], "d_friends": [4, 8], "d_exp": [5, 9], "set_partner_school": "Đại học Sư phạm - ĐH Đà Nẵng (UED)", "result": "Vừa mở rộng quan hệ vừa chính thức bén duyên cùng sinh viên Sư phạm (UED)!"}
        else:
            c3 = {"label": "Tập trung lập kế hoạch tiết kiệm & cày chứng chỉ nghề nghiệp cùng hội bạn (0đ)", "d_health": [1, 4], "d_happiness": [5, 10], "d_smarts": [5, 9], "d_stress": [-6, -2], "d_money": [0, 0], "d_friends": [6, 12], "d_exp": [10, 18], "result": "Độc thân toàn tâm toàn ý cho sự nghiệp kỹ sư, học lực và EXP tăng rõ rệt!"}
        return [
            {"label": "Bám sát thầy hướng dẫn mỗi buổi thông bài đồ án PBL (0đ)", "d_health": [-9, -4], "d_happiness": [-2, 3], "d_smarts": [6, 10], "d_stress": [6, 12], "d_money": [0, 0], "d_teachers": [8, 14], "d_exp": [14, 24], "result": "Thầy ấn tượng sự nghiêm túc của bạn, chỉ thêm kinh nghiệm quý giá."},
            {"label": "Nhận job phụ việc đúng chuyên ngành cho công ty đàn anh tại Đà Nẵng", "d_health": [-10, -5], "d_happiness": [1, 5], "d_smarts": [3, 7], "d_stress": [8, 14], "d_money": [320000, 580000], "d_friends": [4, 8], "d_exp": [12, 20], "result": "CV của bạn dày thêm kinh nghiệm thực tế rõ rệt."},
            c3
        ]

    if semester >= max_semesters:
        choices = [
            {"label": "Tập trung 200% công lực hoàn thiện Đồ án Tốt nghiệp DUT (0đ)", "d_health": [-12, -6], "d_happiness": [2, 7], "d_smarts": [6, 11], "d_stress": [9, 15], "d_money": [0, 0], "d_exp": [16, 26], "d_gpa": [0.06, 0.14], "result": "Tự tin làm chủ hoàn toàn số liệu và mô hình trước hội đồng Khoa!"},
            {"label": "Nhờ nhóm bạn thân góp ý slide & chạy thử phản biện tại Khu E", "d_health": [-5, -1], "d_happiness": [7, 13], "d_smarts": [4, 8], "d_stress": [-6, 0], "d_money": [-140000, -70000], "d_friends": [6, 12], "d_exp": [10, 18], "d_gpa": [0.04, 0.10], "result": "Sửa kịp 3 lỗi sai chí mạng trước giờ bảo vệ!"}
        ]
        if rel_t >= 55:
            choices.append({"label": "[Đặc quyền thân thầy] Nhờ thầy duyệt bản nháp cuối & viết thư giới thiệu (0đ)", "d_health": [-3, 1], "d_happiness": [9, 15], "d_smarts": [5, 9], "d_stress": [-10, -4], "d_money": [0, 0], "d_teachers": [6, 12], "d_exp": [20, 32], "d_gpa": [0.10, 0.18], "result": "Thầy góp ý cực sát trọng tâm và hứa giới thiệu bạn thẳng sang tập đoàn đối tác ở Đà Nẵng!"})
        else:
            choices.append({"label": "Gửi email xin thầy góp ý gấp dù trước đây ít liên hệ (0đ)", "d_health": [-6, -2], "d_happiness": [-3, 2], "d_smarts": [3, 6], "d_stress": [4, 9], "d_money": [0, 0], "d_teachers": [5, 10], "d_exp": [8, 14], "result": "Thầy phản hồi ngắn gọn nhưng cũng giúp bạn tránh bị loại sớm."})
        return choices

    return [
        {"label": "Lăn xả kỳ thực tập doanh nghiệp / Khu CNC Đà Nẵng lấy dấu xác nhận đẹp", "d_health": [-11, -5], "d_happiness": [2, 7], "d_smarts": [5, 9], "d_stress": [6, 12], "d_money": [300000, 550000], "d_exp": [18, 28], "d_teachers": [3, 7], "result": "Tích lũy kinh nghiệm thực chiến dày dạn."},
        {"label": "Hẹn gặp giảng viên đầu ngành DUT xin nhận hướng dẫn ĐATN sớm (0đ)", "d_health": [-4, -1], "d_happiness": [3, 8], "d_smarts": [4, 7], "d_stress": [2, 6], "d_money": [0, 0], "d_teachers": [9, 15], "d_exp": [12, 20], "result": "Chốt được thầy hướng dẫn mát tay và đề tài sát sở trường."},
        {"label": "Rà soát tín chỉ trên sv.dut.udn.vn & luyện đề VSTEP chuẩn đầu ra (0đ)", "d_health": [1, 5], "d_happiness": [2, 6], "d_smarts": [5, 9], "d_stress": [-4, 2], "d_money": [0, 0], "d_exp": [6, 12], "result": "Lộ trình tốt nghiệp đúng hạn được tính toán kỹ lưỡng."}
    ]


EXTRA_SEMESTER_ARCS = [
    ("Kỳ ngoài 1 — Nhìn lớp cũ chụp kỷ yếu trước Sảnh Khu A", "Bạn bè cùng khóa mặc áo lễ phục chụp ảnh rộn ràng trước Sảnh Khu A, còn bạn quay lại cổng 54 Nguyễn Lương Bằng hoàn tất điều kiện tốt nghiệp.", [
        {"label": "Đăng ký học ghép cùng khóa dưới quyết tâm trả sạch nợ (0đ)", "d_health": [-7, -3], "d_happiness": [-3, 4], "d_smarts": [6, 10], "d_stress": [6, 12], "d_money": [0, 0], "d_teachers": [4, 9], "d_exp": [8, 15], "result": "Tập trung cao độ hơn hẳn."},
        {"label": "Vừa đi làm thêm ca sinh viên ở Đà Nẵng vừa học trả nợ", "d_health": [-10, -4], "d_happiness": [-2, 4], "d_smarts": [2, 5], "d_stress": [8, 14], "d_money": [300000, 560000], "d_exp": [10, 18], "result": "Đỡ phải xin tiền gia đình."}
    ]),
    ("Kỳ ngoài 2 — Áp lực từ gia đình & Họ hàng", "Ba mẹ gọi điện hỏi bao giờ lấy bằng Kỹ sư Bách Khoa Đà Nẵng và cắt giảm trợ cấp.", [
        {"label": "Trình bày lộ trình rõ ràng với ba mẹ rồi tập trung cày học (0đ)", "d_health": [-6, -2], "d_happiness": [-2, 5], "d_smarts": [6, 11], "d_stress": [4, 9], "d_money": [0, 0], "d_parents": [5, 10], "d_exp": [7, 13], "result": "Ba mẹ hiểu chuyện và tiếp tục động viên bạn."},
        {"label": "Lên Phòng Đào tạo Khu A nhờ thầy cố vấn gỡ rối tín chỉ (0đ)", "d_health": [-4, -1], "d_happiness": [2, 7], "d_smarts": [4, 8], "d_stress": [-6, -1], "d_money": [0, 0], "d_teachers": [8, 14], "d_exp": [12, 20], "result": "Thầy chỉ đúng các học phần cần ưu tiên trả nợ trước."}
    ]),
    ("Kỳ ngoài 3 — Báo động thời hạn đào tạo DUT", "Phòng Đào tạo DUT gửi thông báo nhắc nhở quỹ thời gian tối đa không còn nhiều.", [
        {"label": "Cắt toàn bộ cuộc vui, ăn ngủ tại Trung tâm Học liệu DUT (0đ)", "d_health": [-12, -6], "d_happiness": [-8, -3], "d_smarts": [8, 13], "d_stress": [10, 16], "d_money": [0, 0], "d_friends": [-5, -2], "d_exp": [10, 16], "result": "Năng suất học tập tăng vọt."},
        {"label": "Xin thầy bộ môn làm chuyên đề bổ trợ củng cố kiến thức (0đ)", "d_health": [-7, -3], "d_happiness": [0, 5], "d_smarts": [6, 10], "d_stress": [5, 10], "d_money": [0, 0], "d_teachers": [8, 15], "d_exp": [15, 25], "result": "Cơ hội qua ải sáng hơn hẳn."}
    ]),
    ("Kỳ ngoài 4 — Cơ hội cuối cùng trước hạn buộc thôi học!", "Học kỳ gia hạn cuối cùng theo quy chế đào tạo Đại học Đà Nẵng.", [
        {"label": "Dốc toàn bộ sức lực về đích bằng mọi giá (0đ)", "d_health": [-14, -7], "d_happiness": [0, 6], "d_smarts": [8, 14], "d_stress": [10, 18], "d_money": [0, 0], "d_exp": [14, 24], "d_gpa": [0.05, 0.12], "result": "Chiến đấu hết mình cho tấm bằng Kỹ sư DUT!"},
        {"label": "Giữ cái đầu lạnh, phân bổ sức khỏe hợp lý (0đ)", "d_health": [3, 8], "d_happiness": [3, 8], "d_smarts": [5, 9], "d_stress": [-10, -4], "d_money": [0, 0], "d_exp": [8, 14], "result": "Xử lý từng đầu việc chắc chắn."}
    ])
]

STOMACH_CAUSES = [
    "ăn vội tô bún mắm nêm vỉa hè chợ Hòa Khánh",
    "uống ly trà sữa 15k siêu ngọt trước cổng phụ Ngô Sĩ Liên",
    "ăn bánh tráng kẹp kèm trà tắc đêm khuya đường Phạm Như Xương",
    "ăn mì tôm sống kèm cà phê sữa đá lúc 2 giờ sáng chạy deadline PBL"
]




def get_mishap_event(semester, stats):
    """Diverse realistic DUT student mishaps; stomach ache is now rare (~1/7)."""
    rel_f = float(stats.get("rel_friends", 40))
    mishaps = [
        {
            "event_type": "mishap_event",
            "title": "Ngập lụt đường Mẹ Suốt & kẹt xe ngã ba Huế giờ cao điểm!",
            "description": "Mưa bão miền Trung đổ ập từ rạng sáng khiến đoạn đường Mẹ Suốt ngập ngang bánh xe, ngã ba Huế ùn tắc kéo dài ngay sát giờ vào lớp.",
            "choices": [
                {"label": "Mặc áo mưa lội nước dắt xe bằng mọi giá tới trường (0đ)", "d_health": [-12, -6], "d_happiness": [-7, -3], "d_stress": [6, 12], "d_money": [0, 0], "d_teachers": [3, 6], "result": "Ướt sũng từ đầu tới chân nhưng bạn vẫn kịp vào lớp điểm danh!"},
                {"label": "Gửi xe quán gần đó, đặt xe công nghệ đi đường vòng cho kịp giờ", "d_health": [-3, 1], "d_happiness": [-2, 2], "d_stress": [2, 6], "d_money": [-90000, -45000], "result": "Tốn chút tiền xe nhưng người khô ráo và không bị lỡ buổi học."},
                {"label": "Xin phép giảng viên nghỉ buổi này vì ngập nặng (0đ)", "d_health": [2, 5], "d_happiness": [-2, 2], "d_stress": [-4, 1], "d_money": [0, 0], "d_gpa": [-0.06, -0.01], "d_teachers": [-4, -1], "result": "An toàn ở nhà nhưng phải tự mượn vở bạn chép bù bài."}
            ]
        },
        {
            "event_type": "mishap_event",
            "title": "Laptop màn hình xanh (BSOD) ngay sát giờ báo cáo PBL!",
            "description": "Chỉ còn 2 tiếng nữa là bảo vệ đồ án PBL, chiếc laptop bỗng dưng hiện màn hình xanh và khởi động lại liên tục, file báo cáo mới sửa chưa kịp đẩy lên GitHub!",
            "choices": [
                {"label": "Bình tĩnh vào Safe Mode cứu dữ liệu & mượn laptop bạn demo (0đ)", "d_health": [-8, -4], "d_happiness": [2, 6], "d_smarts": [3, 6], "d_stress": [8, 14], "d_money": [0, 0], "d_friends": [4, 8], "d_exp": [6, 11], "result": "Tim đập chân run nhưng bạn cứu kịp file trước giờ G 15 phút!"},
                {"label": "Mang gấp ra tiệm sửa máy tính đường Ngô Sĩ Liên cài lại gấp", "d_health": [-4, -1], "d_happiness": [-5, -2], "d_stress": [5, 10], "d_money": [-250000, -120000], "result": "Tốn tiền sửa gấp nhưng máy chạy lại ổn định kịp buổi báo cáo."}
            ]
        },
        {
            "event_type": "mishap_event",
            "title": "Cúp điện đột xuất khu trọ Hòa Khánh lúc 1 giờ sáng!",
            "description": "Bạn đang chạy nước rút bài tập lớn nộp 7h sáng thì cả khu trọ tối om vì cúp điện, Wi-Fi mất sạch và pin laptop chỉ còn 14%.",
            "choices": [
                {"label": "Bật 4G điện thoại, xách laptop ra quán cà phê 24h Hòa Khánh cày tiếp", "d_health": [-10, -5], "d_happiness": [-2, 3], "d_smarts": [4, 8], "d_stress": [6, 11], "d_money": [-65000, -35000], "d_exp": [5, 9], "result": "Thức trắng nhưng nộp bài đúng hạn 100%, cảm giác cực kỳ tự hào!"},
                {"label": "Lưu tạm bản nháp rồi đi ngủ sớm, 5h sáng dậy lên Trung tâm Học liệu DUT làm tiếp (0đ)", "d_health": [3, 7], "d_happiness": [1, 4], "d_smarts": [2, 5], "d_stress": [-4, 1], "d_money": [0, 0], "result": "Ngủ đủ giấc nên sáng lên Trung tâm Học liệu DUT gõ bài nhanh bất ngờ."}
            ]
        },
        {
            "event_type": "mishap_event",
            "title": "Xe máy thủng lốp giữa đường Nguyễn Lương Bằng sát giờ thi!",
            "description": "Đang chạy bon bon tới cổng 54 Nguyễn Lương Bằng thì bánh sau đảo mạnh — cán trúng đinh ngay sát giờ vào phòng thi!",
            "choices": [
                {"label": "Dắt bộ vào tiệm vá xe ven đường rồi chạy nước rút vào trường", "d_health": [-6, -2], "d_happiness": [-4, -1], "d_stress": [6, 11], "d_money": [-50000, -25000], "result": "Mồ hôi nhễ nhại nhưng vẫn kịp vào phòng thi trước khi phát đề!"},
                {"label": "Gửi tạm xe quán nước quen, gọi bạn ra cổng đón vào phòng thi trước", "d_health": [-2, 1], "d_happiness": [1, 5], "d_stress": [3, 7], "d_money": [-40000, -20000], "d_friends": [5, 9], "result": "Nhờ đồng đội ứng cứu kịp thời, thi xong mới quay lại vá xe."}
            ]
        },
        {
            "event_type": "mishap_event",
            "title": "Ngủ quên sáng tiết 1 (7h00) môn điểm danh gắt!",
            "description": "Đêm qua cày bài tới 3 giờ sáng nên sáng nay bạn tắt chuông báo thức trong vô thức. Mở mắt ra đã 7h15, trong khi môn này thầy điểm danh đầu giờ cực gắt!",
            "choices": [
                {"label": "Vớ vội áo khoác lao thẳng tới giảng đường xin thầy vào lớp (0đ)", "d_health": [-5, -2], "d_happiness": [-3, 1], "d_stress": [5, 9], "d_money": [0, 0], "d_teachers": [-2, 2], "result": "Bị thầy nhắc nhẹ nhưng vẫn được ghi nhận đi học và nghe kịp phần trọng tâm."},
                {"label": "Nhắn tin xin lỗi thầy, tự ôn lại bài giảng ở phòng trọ cho tỉnh táo (0đ)", "d_health": [4, 8], "d_happiness": [-2, 2], "d_smarts": [1, 4], "d_stress": [-5, -1], "d_money": [0, 0], "d_teachers": [-5, -2], "result": "Mất điểm chuyên cần buổi này nhưng đầu óc tỉnh táo hẳn."}
            ]
        },
        {
            "event_type": "mishap_event",
            "title": "Cảm cúm, sốt cao do dầm mưa gió mùa Đà Nẵng!",
            "description": "Trời Đà Nẵng trở lạnh đột ngột kèm mưa rào liên miên, bạn bị cảm sốt và đau đầu dữ dội ngay giữa tuần học căng thẳng.",
            "choices": [
                {"label": "Mua thuốc cảm, nấu tô cháo nóng và nghỉ ngơi 1 ngày hồi sức", "d_health": [4, 10], "d_happiness": [-2, 3], "d_stress": [-8, -3], "d_money": [-120000, -60000], "result": "Nghỉ ngơi đúng lúc giúp bạn cắt sốt nhanh và quay lại học khỏe khoắn."},
                {"label": "Uống viên hạ sốt rồi cố lết lên lớp nghe giảng", "d_health": [-14, -7], "d_happiness": [-8, -4], "d_stress": [7, 13], "d_money": [-25000, -10000], "d_smarts": [1, 4], "result": "Không lỡ bài giảng nhưng cơ thể kiệt sức mất mấy ngày."}
            ]
        },
        {
            "event_type": "stomach_ache",
            "title": "Đau bụng đột ngột do ăn vội vỉa hè!",
            "description": f"Do {random.choice(STOMACH_CAUSES)}, bụng bạn bỗng quặn đau ngay sát giờ học.",
            "choices": [
                {"label": "Mua men tiêu hóa & xin nghỉ sớm về phòng nghỉ ngơi", "d_health": [-6, -2], "d_happiness": [-4, -1], "d_stress": [-2, 3], "d_money": [-140000, -70000], "result": "Uống thuốc kịp thời nên bụng dịu lại nhanh chóng."},
                {"label": "Cố cắn răng ngồi học hết tiết cho khỏi mất điểm danh (0đ)", "d_health": [-16, -9], "d_happiness": [-9, -4], "d_stress": [7, 13], "d_money": [0, 0], "d_gpa": [-0.06, -0.01], "result": "Ngồi hết giờ nhưng mặt xanh lét, lần sau nhớ ăn uống cẩn thận hơn."}
            ] + ([{"label": "Nhờ bạn thân mua thuốc giúp & chép bài hộ (0đ)", "d_health": [-4, 0], "d_happiness": [2, 6], "d_smarts": [-1, 1], "d_stress": [-4, 1], "d_money": [0, 0], "d_friends": [4, 7], "result": "Đúng là anh em Bách Khoa chí cốt!"}] if rel_f >= 60 else [])
        }
    ]
    evt = pick_fresh(mishaps, stats)
    return {
        "event_type": evt["event_type"],
        "ai_generated": False,
        "title": evt["title"],
        "description": evt["description"],
        "choices": [normalize_choice(dict(c)) for c in evt["choices"]]
    }


def get_relationship_event(semester, stats):
    year = (semester + 1) // 2
    partner = stats.get("partner_school", "")
    preferred = stats.get("preferred_school", "UED")
    rel_r = float(stats.get("rel_romance", 25))
    pref_obj = next((s for s in PARTNER_SCHOOLS if s["code"] == preferred), PARTNER_SCHOOLS[0])
    pref_name = pref_obj["name"]

    can_new_p = can_start_new_partner(stats)
    if partner and is_ued_partner(stats) and random.random() < 0.55:
        return get_special_ued_event(semester, stats)

    pool = [
        {
            "title": "Cuộc gọi video cuối tuần từ ba mẹ ở quê",
            "description": "Ba mẹ gọi hỏi thăm chuyện ăn uống, mùa mưa bão ở Đà Nẵng và nhắc bạn đừng thức khuya chạy PBL quá sức.",
            "choices": [
                {"label": "Ngồi tâm sự thật lâu, kể chuyện trường lớp DUT cho ba mẹ vui (0đ)", "d_health": [2, 5], "d_happiness": [7, 13], "d_stress": [-10, -5], "d_money": [150000, 400000], "d_parents": [9, 15], "result": "Ba mẹ vui lắm, còn gửi thêm chút tiền mua hoa quả tẩm bổ!"},
                {"label": "Báo đang bận chạy deadline, cúp máy nhanh làm bài tiếp (0đ)", "d_health": [-2, 1], "d_happiness": [-4, 1], "d_smarts": [3, 6], "d_stress": [2, 6], "d_money": [0, 0], "d_parents": [-8, -3], "result": "Làm thêm được ít bài nhưng giọng ba mẹ hơi chạnh lòng."}
            ]
        },
        {
            "title": "Hội bạn cùng lớp rủ cày đêm chạy đồ án PBL",
            "description": "Cả nhóm đang bí chung một phần code/mạch/tính toán, rủ nhau qua phòng trọ đường Ngô Sĩ Liên hỗ trợ lẫn nhau.",
            "choices": [
                {"label": "Xách laptop qua phòng trọ thằng bạn cày chung (0đ)", "d_health": [-9, -4], "d_happiness": [7, 13], "d_smarts": [5, 9], "d_stress": [-4, 3], "d_money": [0, 0], "d_friends": [9, 15], "d_exp": [7, 14], "result": "Gỡ được nút thắt lúc 3 giờ sáng, tình anh em Bách Khoa keo sơn!"},
                {"label": "Gửi file góp ý online rồi ngủ sớm giữ sức (0đ)", "d_health": [4, 9], "d_happiness": [1, 4], "d_smarts": [2, 5], "d_stress": [-8, -3], "d_money": [0, 0], "d_friends": [1, 4], "d_exp": [3, 6], "result": "Giữ được sức khỏe tốt."}
            ]
        }
    ]

    if year <= 2:
        pool.append({
            "title": "Giảng viên DUT gọi xung phong chữa bài trên bảng Khu F",
            "description": "Cả giảng đường im phăng phắc trước bài toán Giải tích / Vật lý hóc búa. Thầy đang đảo mắt tìm sinh viên lên bảng.",
            "choices": [
                {"label": "Giơ tay lên bảng giải dù chưa chắc 100% (0đ)", "d_health": [-3, 0], "d_happiness": [3, 8], "d_smarts": [4, 8], "d_stress": [3, 7], "d_money": [0, 0], "d_teachers": [8, 14], "d_exp": [8, 16], "result": "Thầy khen bạn mạnh dạn và ghi điểm cộng chuyên cần!"},
                {"label": "Cúi đầu tránh ánh mắt của thầy cho an toàn (0đ)", "d_health": [0, 2], "d_happiness": [-2, 2], "d_smarts": [-2, 1], "d_stress": [-3, 1], "d_money": [0, 0], "d_teachers": [-5, -1], "result": "Thầy chẳng hề nhớ tên bạn là ai."}
            ]
        })
    else:
        pool.append({
            "title": "Thầy hướng dẫn rủ phụ việc dự án thực tế tại Đà Nẵng",
            "description": "Thầy có một dự án chuyển giao công nghệ / khảo sát thực tế cần sinh viên năm trên hỗ trợ cuối tuần.",
            "choices": [
                {"label": "Nhận lời ngay để học hỏi kinh nghiệm thực chiến (0đ)", "d_health": [-9, -4], "d_happiness": [3, 8], "d_smarts": [5, 9], "d_stress": [5, 10], "d_money": [250000, 480000], "d_teachers": [10, 16], "d_exp": [18, 30], "result": "Thân với thầy hơn hẳn và tích lũy lượng EXP cực lớn!"},
                {"label": "Xin phép bận ôn thi giữ sức khỏe (0đ)", "d_health": [4, 8], "d_happiness": [0, 3], "d_smarts": [2, 5], "d_stress": [-6, -2], "d_money": [0, 0], "d_teachers": [-6, -2], "result": "Thầy gật đầu nhưng lần sau sẽ ưu tiên gọi bạn khác."}
            ]
        })

    if can_new_p:
        if preferred == "UED":
            pool.append({
                "title": "💖 Định mệnh sát vách: Gặp gỡ sinh viên Đại học Sư phạm (UED)",
                "description": "Ngay góc ngã tư Nguyễn Lương Bằng — Tôn Đức Thắng, bạn tình cờ giúp một sinh viên UED nhặt lại tập giáo án bị gió thổi bay và hai người cười nói cực hợp gu!",
                "choices": [
                    {"label": "Xin liên lạc và mời đi uống trà tắc bờ biển Nguyễn Tất Thành ngay", "d_health": [1, 4], "d_happiness": [14, 22], "d_smarts": [3, 6], "d_stress": [-16, -8], "d_money": [-90000, -40000], "d_romance": [20, 30], "d_exp": [4, 8], "set_partner_school": pref_name, "result": "Chính thức kích hoạt mối tình ĐẶC BIỆT Bách Khoa x Sư Phạm (UED)!"},
                    {"label": "Đi bộ cùng nhau về cổng 459 Tôn Đức Thắng nói chuyện (0đ)", "d_health": [2, 5], "d_happiness": [11, 18], "d_smarts": [2, 5], "d_stress": [-12, -6], "d_money": [0, 0], "d_romance": [15, 23], "set_partner_school": pref_name, "result": "Khởi đầu 0 đồng siêu ngọt ngào của cặp đôi 2 trường sát vách!"}
                ]
            })
        else:
            pool.append({
                "title": f"Ghép đôi sinh viên Đà Nẵng: {pref_name}",
                "description": f"Tại quán cà phê học bài ở Đà Nẵng, bạn tình cờ bắt chuyện cùng một sinh viên cực thu hút học {pref_name}.",
                "choices": [
                    {"label": "Xin liên lạc và mời đi uống nước làm quen ngay", "d_health": [-2, 1], "d_happiness": [10, 17], "d_stress": [-11, -5], "d_money": [-140000, -70000], "d_romance": [15, 24], "set_partner_school": pref_name, "result": f"Chính thức tìm hiểu sinh viên {pref_name}!"},
                    {"label": "Dạo bộ ven sông Hàn trò chuyện (0đ)", "d_health": [1, 4], "d_happiness": [7, 13], "d_stress": [-8, -3], "d_money": [0, 0], "d_romance": [10, 17], "set_partner_school": pref_name, "result": "Buổi đi dạo 0 đồng cực kỳ ấm áp!"}
                ]
            })
    elif partner:
        is_nb = any(k in partner for k in ("DUE", "UFLS", "DUT"))
        spot = (
            "quán cà phê Ngũ Hành Sơn gần DUE" if "DUE" in partner else
            ("CLB Tiếng Anh bên UFLS" if "UFLS" in partner else
            ("Trung tâm Học liệu DUT" if "DUT" in partner else "quán cà phê ven sông Hàn"))
        )
        pool.append({
            "title": f"{'Đặc quyền Cụm ĐH Đà Nẵng: ' if is_nb else ''}Hẹn hò cùng người yêu ({partner})",
            "description": f"Người yêu bên {partner} rủ bạn sang {spot} ngồi học chung rồi đi ăn vặt buổi tối.",
            "choices": [
                {"label": "Sang gặp người yêu & bao bữa ăn vặt Đà Nẵng", "d_health": [0, 3], "d_happiness": [11, 18], "d_smarts": [4, 8] if is_nb else [1, 3], "d_stress": [-14, -7], "d_money": [-160000, -80000] if is_nb else [-280000, -140000], "d_romance": [10, 17], "d_exp": [5, 10], "result": "Buổi hẹn quá tuyệt vời, tình cảm ngày càng khăng khít!"},
                {"label": "Học chung miễn phí rồi đi dạo bờ biển (0đ)", "d_health": [1, 4], "d_happiness": [8, 14], "d_smarts": [4, 8], "d_stress": [-10, -4], "d_money": [0, 0], "d_romance": [7, 13], "d_exp": [4, 8], "result": "Buổi hẹn 0 đồng cực chất lượng!"},
                {"label": "Báo bận chạy PBL nên hủy hẹn (0đ)", "d_health": [-2, 1], "d_happiness": [-9, -4], "d_smarts": [4, 8], "d_stress": [4, 9], "d_money": [0, 0], "d_romance": [-14, -7], "result": "Người yêu giận dỗi, độ gắn kết tụt mạnh."}
            ]
        })
        pool.extend([
            {
                "title": f"💕 Hẹn hò cuối tuần: Ngắm Cầu Rồng phun lửa cùng người yêu ({partner})",
                "description": f"Tối thứ Bảy trời Đà Nẵng gió mát, người yêu bên {partner} nhắn tin rủ bạn chở đi xem Cầu Rồng phun lửa rồi ăn ốc hút ven sông Hàn.",
                "choices": [
                    {"label": "Chở người yêu đi lượn sông Hàn & bao chầu ốc hút nóng hổi", "d_health": [2, 5], "d_happiness": [14, 22], "d_stress": [-18, -10], "d_money": [-180000, -90000], "d_romance": [14, 22], "result": "Hai đứa cười nói suốt tối, kỷ niệm ngọt ngào khó quên dưới ánh đèn sông Hàn!"},
                    {"label": "Đi dạo bờ sông ngắm Cầu Rồng rồi uống trà chanh vỉa hè", "d_health": [2, 5], "d_happiness": [11, 17], "d_stress": [-14, -7], "d_money": [-50000, -25000], "d_romance": [10, 16], "result": "Giản dị mà cực kỳ lãng mạn, người yêu rất thích sự chân thành của bạn."}
                ]
            },
            {
                "title": f"📚 Học chung tại Trung tâm Học liệu DUT cùng người yêu ({partner})",
                "description": f"Mùa thi sắp tới, bạn và người yêu bên {partner} hẹn nhau lên Trung tâm Học liệu DUT ngồi học chung, vừa kèm nhau ôn bài vừa tiếp thêm động lực.",
                "choices": [
                    {"label": "Ngồi cạnh nhau ôn đề cương nghiêm túc, xong đi ăn bánh tráng kẹp", "d_health": [1, 4], "d_happiness": [12, 19], "d_smarts": [7, 12], "d_stress": [-14, -7], "d_money": [-70000, -30000], "d_romance": [12, 19], "d_exp": [7, 13], "result": "Vừa tình cảm vừa năng suất, kiến thức vào đầu nhanh gấp đôi!"},
                    {"label": "Tự chuẩn bị nước ở nhà mang lên Trung tâm Học liệu DUT học chung (0đ)", "d_health": [2, 5], "d_happiness": [10, 16], "d_smarts": [6, 11], "d_stress": [-12, -5], "d_money": [0, 0], "d_romance": [10, 16], "d_exp": [6, 11], "result": "Buổi học chung 0 đồng siêu chất lượng!"}
                ]
            },
            {
                "title": f"🌅 Chạy xe ngắm hoàng hôn biển Nguyễn Tất Thành cùng người yêu",
                "description": f"Chiều tan học sớm, nắng vàng rực rỡ trên vịnh Đà Nẵng. Người yêu bên {partner} rủ bạn chạy xe 5 phút ra bờ biển Nguyễn Tất Thành hóng gió.",
                "choices": [
                    {"label": "Mua 2 ly trà tắc ra bờ kè ngồi ngắm hoàng hôn & chụp ảnh kỷ niệm", "d_health": [3, 6], "d_happiness": [14, 21], "d_stress": [-18, -10], "d_money": [-45000, -20000], "d_romance": [13, 21], "result": "Hoàng hôn Đà Nẵng đẹp mê hồn, tình cảm hai đứa thêm sâu đậm!"},
                    {"label": "Đạp xe/đi bộ dọc bờ biển trò chuyện về dự định tương lai (0đ)", "d_health": [4, 8], "d_happiness": [12, 18], "d_stress": [-15, -8], "d_money": [0, 0], "d_romance": [11, 18], "result": "Hai đứa hiểu nhau hơn rất nhiều sau buổi chiều bình yên này."}
                ]
            },
            {
                "title": f"🎬 Xem phim rạp & ăn vặt chợ Hòa Khánh cùng người yêu ({partner})",
                "description": f"Bộ phim cả hai mong chờ vừa ra rạp cuối tuần, người yêu nhắn tin rủ bạn đi xem suất tối rồi ghé chợ Hòa Khánh ăn vặt.",
                "choices": [
                    {"label": "Đặt vé đôi & bắp nước đi xem phim cùng người yêu", "d_health": [1, 4], "d_happiness": [15, 23], "d_stress": [-19, -11], "d_money": [-240000, -140000], "d_romance": [15, 23], "result": "Buổi hẹn hò điểm 10! Người yêu khen bạn cực kỳ tâm lý."},
                    {"label": "Rủ người yêu về phòng trọ xem phim trên laptop & tự làm đồ ăn vặt", "d_health": [2, 5], "d_happiness": [11, 17], "d_stress": [-14, -7], "d_money": [-60000, -30000], "d_romance": [11, 18], "result": "Không gian riêng tư ấm cúng mà lại tiết kiệm ví tiền!"}
                ]
            },
            {
                "title": f"🏍️ Chuyến đi phượt nhẹ Bán đảo Sơn Trà cùng người yêu",
                "description": f"Ngày Chủ nhật nắng đẹp, hai đứa quyết định chạy xe lên bán đảo Sơn Trà ghé Chùa Linh Ứng, ngắm toàn cảnh thành phố Đà Nẵng từ trên cao.",
                "choices": [
                    {"label": "Lên đường ngay — ghé quán cà phê view biển trên đường về", "d_health": [2, 6], "d_happiness": [16, 24], "d_stress": [-22, -13], "d_money": [-160000, -80000], "d_romance": [16, 25], "result": "Bộ ảnh đôi trên Sơn Trà đẹp như phim, bao nhiêu mệt mỏi học hành tan biến!"},
                    {"label": "Đi dạo Chùa Linh Ứng rồi về ăn cơm bình dân cùng nhau", "d_health": [3, 6], "d_happiness": [12, 19], "d_stress": [-16, -8], "d_money": [-70000, -35000], "d_romance": [12, 19], "result": "Một ngày Chủ nhật trọn vẹn và bình yên bên nhau."}
                ]
            },
            {
                "title": f"🌧️ Đón người yêu tan học dưới cơn mưa bất chợt Đà Nẵng",
                "description": f"Chiều tan tầm trời Đà Nẵng đổ mưa rào bất ngờ, người yêu bên {partner} quên mang áo mưa đang đứng đợi trước cổng trường.",
                "choices": [
                    {"label": "Phi xe mang áo mưa qua đón người yêu về tận phòng trọ (0đ)", "d_health": [-4, 0], "d_happiness": [13, 20], "d_stress": [-10, -4], "d_money": [0, 0], "d_romance": [16, 24], "result": "Người yêu cảm động rưng rưng vì sự chu đáo của bạn!"},
                    {"label": "Đặt xe công nghệ cho người yêu về trước vì bạn đang kẹt giờ lab", "d_health": [0, 2], "d_happiness": [5, 10], "d_stress": [-4, 1], "d_money": [-65000, -35000], "d_romance": [7, 13], "result": "Người yêu hiểu bạn bận học và rất vui vì bạn luôn quan tâm."}
                ]
            },
            {
                "title": f"🤒 Chăm sóc người yêu bị cảm sốt mùa mưa gió",
                "description": f"Người yêu bên {partner} nhắn tin báo bị cảm sốt nằm bẹp ở phòng trọ, không ra ngoài mua đồ ăn được.",
                "choices": [
                    {"label": "Mua cháo nóng, cam tươi và thuốc cảm mang sang chăm sóc tận tình", "d_health": [-3, 1], "d_happiness": [11, 18], "d_stress": [-8, -3], "d_money": [-130000, -70000], "d_romance": [18, 26], "result": "Người yêu mau khỏe hẳn và càng trân trọng bạn hơn bao giờ hết!"},
                    {"label": "Đặt ship cháo nóng & gọi video hỏi thăm liên tục giữa giờ học", "d_health": [0, 2], "d_happiness": [6, 11], "d_stress": [-3, 2], "d_money": [-90000, -50000], "d_romance": [8, 14], "result": "Dù bận lịch học nhưng sự quan tâm kịp thời làm người yêu rất ấm lòng."}
                ]
            },
            {
                "title": f"😤 Người yêu giận dỗi vì bạn mải cày deadline quên nhắn tin!",
                "description": f"Cả ngày nay bạn cắm mặt vào code/đồ án PBL quên rep tin nhắn. Tối mở điện thoại thấy người yêu bên {partner} nhắn một dấu chấm lạnh lùng.",
                "choices": [
                    {"label": "Chạy qua gặp trực tiếp, mang ly trà sữa yêu thích để xin lỗi chân thành", "d_health": [-2, 1], "d_happiness": [9, 15], "d_stress": [-10, -4], "d_money": [-85000, -40000], "d_romance": [12, 20], "result": "Cơn giận tan biến trong 30 giây! Hai đứa làm hòa ngọt ngào."},
                    {"label": "Gọi điện dỗ dành thật lâu và hứa cuối tuần bù đắp (0đ)", "d_health": [0, 2], "d_happiness": [5, 10], "d_stress": [-5, 1], "d_money": [0, 0], "d_romance": [6, 12], "result": "Người yêu nguôi giận và nhắc bạn nhớ giữ sức khỏe khi chạy deadline."},
                    {"label": "Cãi lại rằng mình đang bận học chứ có đi chơi đâu (0đ)", "d_health": [-2, 1], "d_happiness": [-10, -5], "d_stress": [6, 12], "d_money": [0, 0], "d_romance": [-18, -10], "result": "Chiến tranh lạnh nổ ra, tình cảm rạn nứt nghiêm trọng!"}
                ]
            },
            {
                "title": f"🎉 Kỷ niệm đặc biệt ngày yêu nhau cùng người yêu ({partner})",
                "description": f"Hôm nay đánh dấu cột mốc kỷ niệm ngày hai bạn chính thức quen nhau. Cả hai muốn tạo một buổi tối thật đáng nhớ.",
                "choices": [
                    {"label": "Đặt bàn quán ăn ấm cúng ven biển & tặng món quà nhỏ ý nghĩa", "d_health": [2, 5], "d_happiness": [16, 25], "d_stress": [-20, -12], "d_money": [-320000, -180000], "d_romance": [18, 28], "result": "Buổi tối kỷ niệm đẹp như mơ, tình cảm đạt đỉnh cao hạnh phúc!"},
                    {"label": "Tự tay nấu bữa tối tại phòng trọ & viết thiệp tay tặng người yêu", "d_health": [2, 5], "d_happiness": [14, 21], "d_stress": [-16, -9], "d_money": [-120000, -60000], "d_romance": [16, 24], "result": "Món quà tự tay chuẩn bị khiến người yêu xúc động mãi không quên!"}
                ]
            },
            {
                "title": f"🧋 Người yêu mang trà sữa tiếp sức lúc bạn đang cày đồ án PBL",
                "description": f"Bạn đang mệt nhoài với đồ án PBL lúc 9 giờ tối thì người yêu bên {partner} bất ngờ ghé cổng trọ mang theo ly trà sữa và hộp bánh mì nóng hổi.",
                "choices": [
                    {"label": "Nghỉ tay 30 phút ngồi ăn cùng người yêu rồi quay lại cày tiếp (0đ)", "d_health": [4, 8], "d_happiness": [14, 21], "d_smarts": [3, 6], "d_stress": [-16, -9], "d_money": [0, 0], "d_romance": [14, 22], "d_exp": [4, 8], "result": "Năng lượng hồi phục 200%! Bạn hoàn thành nốt đồ án cực mượt."},
                    {"label": "Cảm ơn rối rít rồi mời người yêu ngồi cạnh xem mình demo sản phẩm (0đ)", "d_health": [2, 5], "d_happiness": [12, 18], "d_smarts": [4, 7], "d_stress": [-12, -6], "d_money": [0, 0], "d_romance": [12, 18], "d_exp": [6, 10], "result": "Người yêu trầm trồ khen dân Bách Khoa quá đỉnh!"}
                ]
            }
        ])


    evt = pick_fresh(pool, stats)
    out_choices = [normalize_choice(dict(c)) for c in evt["choices"]]
    if len(out_choices) > 1 and random.random() < 0.5:
        random.shuffle(out_choices)
    return {
        "event_type": "relationship_event",
        "ai_generated": False,
        "title": evt["title"],
        "description": evt["description"],
        "choices": out_choices
    }


def compute_future_outcome(stats):
    rank = stats.get("rank", "Trung binh")
    rel_t = float(stats.get("rel_teachers", 30))
    rel_f = float(stats.get("rel_friends", 45))
    rel_r = float(stats.get("rel_romance", 25))
    rel_p = float(stats.get("rel_parents", 60))
    exp = float(stats.get("exp", 10))
    partner = stats.get("partner_school", "")
    extra = int(stats.get("extra_semesters", 0))
    ued = is_ued_partner(stats)

    lines = []
    if rel_t >= 65 and exp >= 140 and rank in ("Xuat sac", "Gioi"):
        lines.append("🌟 Sự nghiệp rực rỡ: Được giảng viên DUT giới thiệu thẳng vào tập đoàn công nghệ / Khu Công nghệ cao Đà Nẵng hoặc giữ lại làm giảng viên trẻ.")
    elif rel_t >= 55 and exp >= 100:
        lines.append("🚀 Khởi đầu thuận lợi: Nhờ uy tín với thầy cô và loạt đồ án PBL dày dạn, bạn trúng tuyển kỹ sư chính thức ngay đợt phỏng vấn đầu tiên tại Đà Nẵng.")
    elif rel_f >= 70 and exp >= 80:
        lines.append("🤝 Đi lên từ mạng lưới anh em Bách Khoa Đà Nẵng: Đàn anh và bạn thân kéo bạn vào dự án trọng điểm ngay sau khi nhận bằng.")
    else:
        lines.append("📈 Ổn định đúng ngành: Bạn tìm được công việc kỹ sư đúng chuyên môn tại miền Trung và từng bước tích lũy thâm niên.")

    if ued and rel_r >= 70 and partner:
        lines.append("💍 HUYỀN THOẠI BÁCH KHOA x SƯ PHẠM: Chuyện tình đẹp từ cổng 54 Nguyễn Lương Bằng sang 459 Tôn Đức Thắng đi tới cái kết viên mãn — kỹ sư DUT sánh đôi cùng nhà giáo UED xây tổ ấm tại thành phố biển Đà Nẵng!")
    elif rel_r >= 70 and partner:
        lines.append(f"❤️ Tình duyên viên mãn cùng người yêu bên {partner}.")
    elif rel_r >= 50 and partner:
        lines.append(f"💛 Vẫn tiếp tục đồng hành cùng người yêu ({partner}).")
    else:
        lines.append("🎯 Rời cổng 54 Nguyễn Lương Bằng với tâm thế tự do, ưu tiên bứt phá sự nghiệp.")

    if rel_p >= 75:
        lines.append("🏡 Ba mẹ rạng rỡ tự hào trong lễ trao bằng tại Hội trường Khu F.")
    if extra == 0:
        lines.append("🎓 Tốt nghiệp DUT đúng hạn!")
    else:
        lines.append(f"⏳ Hoàn thành sau {extra} kỳ ngoài — hành trình gập ghềnh nhưng xứng đáng với tấm bằng Bách Khoa.")
    flags = set(stats.get("story_flags") or [])
    origin_name = stats.get("origin_name") or ""
    if origin_name:
        lines.append(f"🌱 Xuất thân '{origin_name}' đã tạo nên bản sắc rất riêng cho hành trình của bạn.")
    flag_highlights = []
    if "published_paper" in flags:
        flag_highlights.append("tác giả bài báo khoa học Phòng Lab Nhà S")
    if "techshow_winner" in flags:
        flag_highlights.append("giải Ấn tượng BKDN Techshow")
    if "hackathon_champion" in flags:
        flag_highlights.append("chiến thần Hackathon 24h")
    if "talent_scholarship" in flags:
        flag_highlights.append("chủ nhân Học bổng Tài năng DUT")
    if "startup_core_member" in flags or "senior_freelancer" in flags:
        flag_highlights.append("kỹ sư thực chiến kiếm tiền từ ghế nhà trường")
    if "campus_entrepreneur" in flags:
        flag_highlights.append("tay buôn khởi nghiệp đất Hòa Khánh")
    if "dut_ued_soulmate" in flags:
        flag_highlights.append("mối duyên áo mưa huyền thoại DUT ❤️ UED")
    if "arc_pbl_master" in flags:
        flag_highlights.append("Chiến thần Bảo vệ PBL 9.5/10")
    if "arc_lab_champion" in flags:
        flag_highlights.append("Quán quân Đội tuyển Học thuật DUT")
    if "hoa_khanh_guardian" in flags:
        flag_highlights.append("Anh hùng chống bão xóm trọ Hòa Khánh")
    if "early_engineer_offer" in flags:
        flag_highlights.append("sở hữu Offer Kỹ sư chính thức trước khi ra trường")
    if "campus_love_legend" in flags:
        flag_highlights.append("chuyện tình hoa phượng đỏ Hội trường Khu F")
    if "cntt_architect_master" in flags:
        flag_highlights.append("Kiến trúc sư Phần mềm Khoa CNTT (A+)")
    if "cntt_icpc_medal" in flags:
        flag_highlights.append("Huy chương ICPC Miền Trung")
    if "cntt_fpt_passed" in flags:
        flag_highlights.append("Vượt ải Live Coding FPT Complex")
    if "cntt_oss_star" in flags:
        flag_highlights.append("Chủ nhân Repo 1.000 Stars GitHub")
    if "ktmt_silicon_master" in flags:
        flag_highlights.append("Chuyên gia Thiết kế SoC / Vi mạch Khu CNC")
    if "ktmt_vlsi_cert" in flags:
        flag_highlights.append("Chứng nhận Thiết kế Vi mạch VLSI Đà Nẵng")
    if "ktmt_pcb_freelancer" in flags:
        flag_highlights.append("Kỹ sư Layout PCB 2 lớp chuẩn công nghiệp")
    if "dtvt_5g_master" in flags:
        flag_highlights.append("Chuyên gia Tối ưu Hạ tầng 5G & Anten RF")
    if "dtvt_bts_intern" in flags:
        flag_highlights.append("Thực tập hiện trường trạm BTS Viettel/VNPT Đà Nẵng")
    if "dtvt_analog_ic_cert" in flags:
        flag_highlights.append("Nghiên cứu Thiết kế Vi mạch tương tự Analog IC")
    if "tdh_robocon_champion" in flags:
        flag_highlights.append("Nhà Vô Địch Robocon DUT")
    if "tdh_factory_pro" in flags:
        flag_highlights.append("Kỹ sư bảo trì dây chuyền KCN Hòa Khánh")
    if "tdh_green_grid" in flags:
        flag_highlights.append("Chuyên đề Lưới điện Thông minh & Năng lượng Mặt trời")
    if "ck_cnc_master" in flags:
        flag_highlights.append("Bậc thầy Gia công CNC 5 trục tại THACO / Liên Chiểu")
    if "ck_mold_designer" in flags:
        flag_highlights.append("Thiết kế Khuôn ép nhựa SolidWorks chuẩn công nghiệp")
    if "ck_3d_print_pro" in flags:
        flag_highlights.append("Làm chủ Thiết kế Ngược & In 3D công nghiệp Khu H")
    if "ot_ev_champion" in flags:
        flag_highlights.append("Phá kỷ lục Xe sinh thái & Dự án EV THACO Chu Lai")
    if "ot_showroom_pro" in flags:
        flag_highlights.append("Thực chiến Cố vấn Dịch vụ Showroom Ô tô Đà Nẵng")
    if "ot_ev_specialist" in flags:
        flag_highlights.append("Chuyên đề Pin Xe Điện EV & Hệ thống Tản nhiệt")
    if "xddd_storm_commander" in flags:
        flag_highlights.append("Chỉ huy trưởng Nghiệm thu Công trình ven biển Mỹ Khê")
    if "xddd_bim_freelancer" in flags:
        flag_highlights.append("Chuyên gia Mô hình BIM Revit & Dự toán Đà Nẵng")
    if "xddd_uav_survey" in flags:
        flag_highlights.append("Khảo sát địa hình UAV-BIM 3D sân trường DUT")
    if "kthh_process_master" in flags:
        flag_highlights.append("Thực tập Tối ưu Quy trình Lọc dầu Dung Quất")
    if "kthh_green_startup" in flags:
        flag_highlights.append("Top Khởi nghiệp Sản phẩm Thực phẩm Xanh Đà Nẵng")
    if "kthh_haccp_cert" in flags:
        flag_highlights.append("Chứng chỉ Kiểm nghiệm Chất lượng HACCP / ISO")
    if "dut_interdisciplinary_star" in flags:
        flag_highlights.append("Cầu nối Dự án Liên ngành 8 Khoa DUT")
    if flag_highlights:
        lines.append("🏆 Dấu ấn đặc biệt: " + ", ".join(flag_highlights) + ".")
    era_name = stats.get("world_era_name") or ""
    if era_name:
        lines.append(f"🌏 Dấu ấn niên khóa: {era_name}.")
    soulmates = [v["name"] for v in (stats.get("npcs") or {}).values() if float(v.get("bond", 0) or 0) >= 75]
    if soulmates:
        lines.append("🤝 Những người bạn/thầy tri kỷ đồng hành suốt thời DUT: " + ", ".join(soulmates) + ".")
    return " ".join(lines)


def generate_event(req_data):
    major_code = req_data.get("major", "CNTT")
    major_info = MAJORS.get(major_code, MAJORS["CNTT"])
    semester = int(req_data.get("semester", 1))
    max_semesters = int(req_data.get("max_semesters", major_info["max_semesters"]))
    roll = req_data.get("roll", {})
    stats = req_data.get("stats", {})
    event_type = roll.get("event_type", "daily_life")

    cobj = get_semester_course_obj(major_info, semester)
    subject = fmt_course(cobj)
    project = major_info["projects"][min(len(major_info["projects"]) - 1, max(0, (semester - 1) // 2))]
    rel_t = float(stats.get("rel_teachers", 30))
    rel_f = float(stats.get("rel_friends", 45))
    year = (semester + 1) // 2

    if event_type == "pregnancy_alert":
        preg_cnt = int(stats.get("pregnancy_count", 0) or 0)
        max_preg = int(stats.get("max_pregnancies", 1) or 1)
        if not has_partner(stats) or preg_cnt >= max_preg:
            return get_daily_event(semester, stats, is_off_campus=False)
        return get_pregnancy_alert_event(stats)

    # v18 Story Director: Priority 1 — Always check due Butterfly (delayed) events!
    if event_type not in ("breakup_event", "fail_course", "fail_project", "fail_english", "exam_pass"):
        bf_evt = pick_director_storylet(stats, major_info, semester, delayed_only=True)
        if bf_evt:
            return bf_evt

    # v18 Story Director: Priority 2 — Rich conditional storylets with procedural NPCs
    _dir_rng = _seeded_rng(stats.get("world_seed", 0), int(stats.get("turn_count", 1) or 1) * 53 + semester)
    if event_type == "daily_life" and _dir_rng.random() < 0.72:
        st_evt = pick_director_storylet(stats, major_info, semester, preferred_categories=["hoc_tap", "doi_song", "lam_them", "tinh_cam"])
        if st_evt:
            return st_evt
    if event_type == "relationship_event" and _dir_rng.random() < 0.42:
        st_evt = pick_director_storylet(stats, major_info, semester, preferred_categories=["tinh_cam", "doi_song"])
        if st_evt:
            return st_evt
    if event_type == "major_story" and semester >= 2 and _dir_rng.random() < 0.42:
        st_evt = pick_director_storylet(stats, major_info, semester, preferred_categories=["hoc_tap", "lam_them"])
        if st_evt:
            return st_evt
    if event_type == "breakup_event":
        if not has_partner(stats):
            return get_daily_event(semester, stats, is_off_campus=False)
        return get_breakup_event(stats)
    if event_type == "course_registration":
        return get_course_registration_event(major_info, semester, stats)
    if event_type == "exam_disruption":
        return get_exam_disruption_event(major_info, semester, stats)
    if event_type == "extra_semester_story":
        extra_idx = max(0, min(len(EXTRA_SEMESTER_ARCS) - 1, semester - max_semesters - 1))
        title, desc, choices = EXTRA_SEMESTER_ARCS[extra_idx]
        return {"event_type": "extra_semester_story", "ai_generated": False, "title": f"[Kỳ ngoài {semester - max_semesters}/4] {title}", "description": desc, "choices": [normalize_choice(dict(c)) for c in choices]}
    if event_type == "major_story":
        arcs = LINEAR_ARCS.get(major_code, LINEAR_ARCS["CNTT"])
        arc_title, arc_desc = arcs.get(min(semester, max(arcs.keys())), ("Chặng mới tại DUT", "Một học kỳ nhiều thử thách đang mở ra trước mắt bạn."))
        y_key = min(4, max(1, year))
        hooks = OPENING_HOOKS_BY_YEAR.get(y_key, OPENING_HOOKS_BY_YEAR[1])
        if random.random() < 0.65:
            h_title, h_desc = random.choice(hooks)
            title = h_title.format(code=major_code, name=major_info["name"], subject=subject, semester=semester, year=year)
            desc = h_desc.format(code=major_code, name=major_info["name"], subject=subject, arc_desc=arc_desc)
        else:
            title = arc_title
            desc = f"{arc_desc} Học phần tâm điểm đợt này là {subject}."
        desc = f"{desc} {random.choice(CAMPUS_TWISTS)}"
        choices = [normalize_choice(dict(c)) for c in get_major_story_choices(semester, max_semesters, stats)]
        if len(choices) > 1 and random.random() < 0.5:
            random.shuffle(choices)
        return {"event_type": "major_story", "ai_generated": False, "title": f"[Năm {year} • Kỳ {semester}] {title}", "description": desc, "choices": choices}
    if event_type == "relationship_event":
        return get_relationship_event(semester, stats)
    if event_type in ("mishap_event", "stomach_ache"):
        return get_mishap_event(semester, stats)
    if event_type == "fail_project":
        extra_note = " Vì trước giờ ít lên gặp giảng viên thông bài nên buổi chấm PBL cực kỳ gắt." if rel_t < 30 else " Sai sót phần thiết kế/code cốt lõi khiến thầy yêu cầu làm lại."
        choices = [
            {"label": "Thức trắng 3 đêm sửa lại bảo vệ PBL đợt 2", "d_health": [-22, -13], "d_happiness": [-15, -8], "d_smarts": [4, 8], "d_stress": [15, 24], "d_money": [-420000, -220000], "d_exp": [8, 14], "d_failed": 0, "result": "Kiệt sức nhưng kịp cứu đồ án PBL phút chót!"},
            {"label": "Bỏ bảo vệ, chấp nhận đăng ký học lại đồ án kỳ sau (0đ)", "d_health": [1, 4], "d_happiness": [-20, -12], "d_smarts": [-4, -1], "d_stress": [7, 14], "d_money": [0, 0], "d_gpa": [-0.20, -0.10], "d_teachers": [-6, -2], "d_failed": 1, "course_name": project, "result": f"Chính thức dính nợ {project} trên sv.dut.udn.vn."}
        ]
        if rel_t >= 60:
            choices.insert(0, {"label": "[Thân thầy] Lên văn phòng khoa nhờ thầy chỉ trực tiếp chỗ sửa gấp (0đ)", "d_health": [-10, -5], "d_happiness": [-3, 3], "d_smarts": [5, 9], "d_stress": [4, 10], "d_money": [0, 0], "d_teachers": [3, 7], "d_exp": [12, 20], "d_failed": 0, "result": "Thầy khoanh đúng chỗ sai giúp bạn qua ải PBL ngoạn mục!"})
        return {"event_type": "fail_project", "ai_generated": False, "title": f"Rớt thông bài PBL: {project}", "description": f"Giảng viên gạch đỏ toàn bộ báo cáo/mạch {project}.{extra_note}", "choices": [normalize_choice(c) for c in choices]}
    if event_type == "project_milestone":
        return {"event_type": "project_milestone", "ai_generated": False, "title": f"Thông bài PBL mượt mà: {project}", "description": f"Giảng viên khen {project} làm bài bản chuẩn kỹ sư DUT và ký duyệt bảo vệ.", "choices": [normalize_choice(c) for c in [
            {"label": "Đầu tư in ấn/linh kiện chỉn chu & nhờ thầy góp ý lấy điểm A (+2 TC)", "d_health": [-8, -3], "d_happiness": [8, 14], "d_smarts": [4, 8], "d_stress": [3, 7], "d_money": [-320000, -160000], "d_gpa": [0.10, 0.20], "d_teachers": [5, 10], "d_exp": [12, 20], "d_credits": [2, 2], "result": "Bảo vệ PBL thành công rực rỡ!"},
            {"label": "Nộp bản rút gọn tiết kiệm (0đ • +2 TC)", "d_health": [1, 4], "d_happiness": [4, 8], "d_smarts": [2, 5], "d_stress": [-6, -2], "d_money": [0, 0], "d_gpa": [0.03, 0.08], "d_exp": [6, 10], "d_credits": [2, 2], "result": "Qua đồ án nhẹ nhàng với điểm B+."}
        ]]}
    if event_type == "fail_course":
        fail_scenarios = [
            (f"Rớt môn: {subject}", f"Đề thi cuối kỳ Bách Khoa ra lệch tủ hoàn toàn! Cổng sv.dut.udn.vn hiện chữ F đỏ chót cho học phần {subject}."),
            (f"Cú sốc bảng điểm DUT: Tạch {subject}", f"Thiếu đúng 0.3 điểm tổng kết do trừ điểm chuyên cần và câu lý thuyết hóc búa — bạn chính thức rớt {subject}."),
            (f"Đề 'lọc máu' Khu F hạ gục bạn: {subject}", f"Hơn nửa lớp cùng chung số phận với đề thi năm nay. Học phần {subject} bị ghi thẳng vào danh sách môn nợ!")
        ]
        ftitle, fdesc = random.choice(fail_scenarios)
        fchoices = [
            {"label": "Ghi vào sổ nợ môn và xin thầy tài liệu ôn lại (0đ)", "d_health": [-7, -2], "d_happiness": [-20, -12], "d_smarts": [2, 5], "d_stress": [10, 18], "d_money": [0, 0], "d_gpa": [-0.30, -0.16], "d_teachers": [3, 6], "d_exp": [4, 8], "d_failed": 1, "course_name": subject, "result": f"Bạn nợ môn {subject}."},
            {"label": "Làm đơn phúc khảo + ra quán ăn vặt Hòa Khánh giải sầu cùng hội bạn", "d_health": [-8, -3], "d_happiness": [-12, -5], "d_smarts": [0, 2], "d_stress": [6, 12], "d_money": [-260000, -140000], "d_gpa": [-0.26, -0.14], "d_friends": [4, 8], "d_failed": 1, "course_name": subject, "result": f"Vẫn nợ {subject} nhưng nhờ anh em nên đỡ suy sụp."},
            {"label": "Nuốt nước mắt lên Trung tâm Học liệu xem lại lỗ hổng kiến thức (0đ)", "d_health": [-5, -1], "d_happiness": [-18, -10], "d_smarts": [4, 7], "d_stress": [8, 15], "d_money": [0, 0], "d_gpa": [-0.28, -0.15], "d_exp": [6, 11], "d_failed": 1, "course_name": subject, "result": f"Đau vì nợ {subject} nhưng rút ra kinh nghiệm xương máu cho lần thi lại."}
        ]
        random.shuffle(fchoices)
        return {"event_type": "fail_course", "ai_generated": False, "title": ftitle, "description": fdesc, "choices": [normalize_choice(c) for c in fchoices[:2]]}
    if event_type == "fail_english":
        ued_tip = is_ued_partner(stats)
        eng_choices = [
            {"label": "Đăng ký khóa luyện thi VSTEP cấp tốc khu Hòa Khánh", "d_health": [-9, -4], "d_happiness": [-8, -3], "d_smarts": [6, 11], "d_stress": [7, 13], "d_money": [-1800000, -1200000], "d_exp": [8, 14], "result": "Kỹ năng Speaking & Writing VSTEP cải thiện rõ rệt."},
            {"label": "Tự cày đề VSTEP ở phòng trọ để đợt sau thi lại (0đ)", "d_health": [-4, -1], "d_happiness": [-10, -5], "d_smarts": [3, 6], "d_stress": [5, 10], "d_money": [0, 0], "d_friends": [2, 5], "d_exp": [4, 8], "result": "Tiết kiệm tiền nhưng nỗi lo kẹt chuẩn đầu ra vẫn còn."}
        ]
        if ued_tip:
            eng_choices.insert(0, {"label": "💖 [Đặc quyền yêu UED] Nhờ người yêu Sư phạm kèm luyện Speaking & Essay VSTEP miễn phí (0đ)", "d_health": [-3, 1], "d_happiness": [4, 10], "d_smarts": [7, 12], "d_stress": [-8, -2], "d_money": [0, 0], "d_romance": [8, 14], "d_exp": [10, 18], "result": "Có gia sư Sư phạm kèm 1-1 miễn phí, trình VSTEP của bạn lên vù vù!"})
        return {"event_type": "fail_english", "ai_generated": False, "title": "Tạch chuẩn đầu ra Tiếng Anh (VSTEP)!", "description": "Điểm thi chuẩn đầu ra Tiếng Anh Đại học Đà Nẵng thiếu sát nút 0.5 điểm.", "choices": [normalize_choice(c) for c in eng_choices]}
    if event_type == "exam_pass":
        return get_exam_pass_event(major_info, semester, stats)

    return get_daily_event(semester, stats, is_off_campus=False)


class Handler(BaseHTTPRequestHandler):
    def _send(self, code, data):
        raw = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)

    def do_GET(self):
        if self.path == "/health":
            return self._send(200, {"service": "python_ai_story", "ok": True, "version": "26.5", "storylets": len(STORYLETS_DATA), "origins": len(ORIGINS_DATA), "world_eras": len(WORLD_ERAS_DATA), "endings": len(ENDINGS_DATA), "achievements": len(ACHIEVEMENTS_DATA)})
        if self.path == "/majors":
            return self._send(200, {
                "majors": list(MAJORS.values()),
                "partner_schools": PARTNER_SCHOOLS,
                "origins": ORIGINS_DATA,
                "world_eras": WORLD_ERAS_DATA,
                "endings": ENDINGS_DATA,
                "achievements": ACHIEVEMENTS_DATA,
                "seed_challenges": SEED_CHALLENGES_DATA,
                "role_perks": NPC_POOL_DATA.get("role_perks", {}),
                "arcs_meta": NPC_POOL_DATA.get("arcs_meta", {})
            })
        if self.path == "/origins":
            return self._send(200, {"origins": ORIGINS_DATA, "world_eras": WORLD_ERAS_DATA, "storylets_count": len(STORYLETS_DATA)})
        self._send(404, {"error": "not_found"})

    def do_POST(self):
        length = int(self.headers.get("Content-Length", 0))
        body = json.loads(self.rfile.read(length).decode("utf-8") or "{}")
        if self.path == "/generate-npcs":
            seed = body.get("world_seed", 0)
            gender = body.get("gender", "male")
            return self._send(200, {"npcs": generate_procedural_npcs(seed, gender), "world_era": pick_world_era(seed)})
        if self.path == "/npc-interact":
            role = body.get("role", "roommate")
            sem = int(body.get("semester", 1))
            stats = body.get("stats", {})
            return self._send(200, generate_npc_interaction_event(role, sem, stats))
        if self.path == "/campus-env":
            stats = body.get("stats", {})
            w_obj, t_obj = compute_campus_environment(
                stats.get("world_seed", 1),
                stats.get("semester", 1),
                stats.get("phase", 0),
                stats.get("turn_count", 1),
                stats.get("world_era_id", "")
            )
            st_copy = dict(stats)
            st_copy["weather"] = w_obj
            st_copy["time_of_day"] = t_obj
            hotspots = generate_map_hotspots(st_copy)
            return self._send(200, {"weather": w_obj, "time_of_day": t_obj, "map_hotspots": hotspots})
        if self.path == "/map-hotspot-event":
            zone_id = body.get("zone_id", "khu_a")
            storylet_id = body.get("storylet_id", "")
            sem = int(body.get("semester", 1))
            stats = body.get("stats", {})
            return self._send(200, generate_map_hotspot_event(zone_id, storylet_id, sem, stats))
        if self.path == "/generate-event":
            return self._send(200, generate_event(body))
        if self.path == "/daily-story":
            sem = int(body.get("semester", 1))
            stats = body.get("stats", {})
            major_info = MAJORS.get(stats.get("major", "CNTT"), MAJORS["CNTT"])
            rng = _seeded_rng(stats.get("world_seed", 0), int(stats.get("turn_count", 1) or 1) * 131 + int(stats.get("daily_story_count_sem", 0) or 0) * 17)
            if rng.random() < 0.70:
                st_evt = pick_director_storylet(stats, major_info, sem)
                if st_evt:
                    return self._send(200, st_evt)
            return self._send(200, get_daily_event(sem, stats, is_off_campus=True))
        if self.path == "/future-outcome":
            return self._send(200, {"future_outcome": compute_future_outcome(body), "ending": resolve_ending(body)})
        self._send(404, {"error": "not_found"})

    def log_message(self, format, *args):
        return


class ReusableThreadingHTTPServer(ThreadingHTTPServer):
    allow_reuse_address = True
    daemon_threads = True


if __name__ == "__main__":
    py_port = int(os.environ.get("PYTHON_PORT", "4002"))
    server = ReusableThreadingHTTPServer(("127.0.0.1", py_port), Handler)
    print(f"DUT Python AI Story Service running on http://127.0.0.1:{py_port}", flush=True)
    server.serve_forever()
