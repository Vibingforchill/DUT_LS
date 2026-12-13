use std::collections::HashMap;
use std::io::{Read, Write};
use std::net::{TcpListener, TcpStream};
use std::sync::atomic::{AtomicU64, Ordering};
use std::time::{SystemTime, UNIX_EPOCH};

static RNG_SEED: AtomicU64 = AtomicU64::new(0);

fn next_u64() -> u64 {
    let mut s = RNG_SEED.load(Ordering::Relaxed);
    if s == 0 {
        s = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .map(|d| d.as_nanos() as u64)
            .unwrap_or(88172645463325252)
            | 1;
    }
    s ^= s << 13;
    s ^= s >> 7;
    s ^= s << 17;
    RNG_SEED.store(s, Ordering::Relaxed);
    s
}

fn rand_range_i64(lo: i64, hi: i64) -> i64 {
    if lo >= hi { return lo; }
    let span = (hi - lo + 1) as u64;
    lo + (next_u64() % span) as i64
}

fn rand_range_f64(lo: f64, hi: f64) -> f64 {
    if lo >= hi { return lo; }
    let u = (next_u64() as f64) / (u64::MAX as f64);
    lo + u * (hi - lo)
}

fn clamp(v: f64, lo: f64, hi: f64) -> f64 {
    if v < lo { lo } else if v > hi { hi } else { v }
}

fn parse_form(body: &str) -> HashMap<String, f64> {
    let mut map = HashMap::new();
    for pair in body.split('&') {
        if let Some((k, v)) = pair.split_once('=') {
            if let Ok(num) = v.trim().parse::<f64>() {
                map.insert(k.to_string(), num);
            }
        }
    }
    map
}

fn get(m: &HashMap<String, f64>, k: &str, def: f64) -> f64 {
    *m.get(k).unwrap_or(&def)
}

fn handle_apply(m: &HashMap<String, f64>) -> String {
    let mut health = clamp(get(m, "health", 80.0) + get(m, "d_health", 0.0), 0.0, 100.0);
    let happiness = clamp(get(m, "happiness", 80.0) + get(m, "d_happiness", 0.0), 0.0, 100.0);
    let smarts = clamp(get(m, "smarts", 50.0) + get(m, "d_smarts", 0.0), 0.0, 100.0);
    let mut stress = clamp(get(m, "stress", 20.0) + get(m, "d_stress", 0.0), 0.0, 100.0);
    let money = get(m, "money", 3000000.0) + get(m, "d_money", 0.0);
    let gpa = clamp(get(m, "gpa", 2.5) + get(m, "d_gpa", 0.0), 0.0, 4.0);
    let required_credits = get(m, "required_credits", 150.0).max(1.0);
    let credits = clamp(get(m, "credits", 0.0) + get(m, "d_credits", 0.0), 0.0, required_credits);
    let failed_count = (get(m, "failed_count", 0.0) + get(m, "d_failed", 0.0)).max(0.0);
    let english = if get(m, "set_english", 0.0) > 0.5 || get(m, "english_passed", 0.0) > 0.5 { 1 } else { 0 };

    let rel_friends = clamp(get(m, "rel_friends", 45.0) + get(m, "d_friends", 0.0), 0.0, 100.0);
    let rel_teachers = clamp(get(m, "rel_teachers", 30.0) + get(m, "d_teachers", 0.0), 0.0, 100.0);
    let rel_romance = clamp(get(m, "rel_romance", 25.0) + get(m, "d_romance", 0.0), 0.0, 100.0);
    let rel_parents = clamp(get(m, "rel_parents", 60.0) + get(m, "d_parents", 0.0), 0.0, 100.0);

    let d_exp = get(m, "d_exp", 0.0);
    let teacher_exp_bonus = if rel_teachers >= 60.0 && (d_exp > 0.0 || get(m, "d_smarts", 0.0) > 0.0) {
        rand_range_i64(2, 6) as f64
    } else {
        0.0
    };
    let exp = (get(m, "exp", 10.0) + d_exp + teacher_exp_bonus).max(0.0);

    let mut warning = "";
    let mut burnout_penalty = 0i64;
    if stress >= 95.0 {
        burnout_penalty = rand_range_i64(-18, -10);
        health = clamp(health + burnout_penalty as f64, 0.0, 100.0);
        stress = rand_range_i64(78, 86) as f64;
        warning = "BURNOUT";
    }

    let mut rank = "";
    let status = if health <= 0.0 {
        "DROPPED_OUT"
    } else if failed_count >= 6.0 {
        "EXPELLED"
    } else if money <= -6000000.0 {
        warning = "DEBT_EXPELLED";
        "EXPELLED_DEBT"
    } else if credits >= required_credits && failed_count == 0.0 && english == 1 && gpa >= 2.0 {
        rank = if gpa >= 3.6 {
            "Xuat sac"
        } else if gpa >= 3.2 {
            "Gioi"
        } else if gpa >= 2.5 {
            "Kha"
        } else {
            "Trung binh"
        };
        "GRADUATED"
    } else {
        if money < 0.0 {
            warning = "IN_DEBT";
        }
        "ACTIVE"
    };

    format!(
        "{{\"health\":{:.1},\"happiness\":{:.1},\"smarts\":{:.1},\"stress\":{:.1},\"money\":{:.0},\"gpa\":{:.2},\"credits\":{:.0},\"failed_count\":{:.0},\"english_passed\":{},\"rel_friends\":{:.1},\"rel_teachers\":{:.1},\"rel_romance\":{:.1},\"rel_parents\":{:.1},\"exp\":{:.0},\"teacher_exp_bonus\":{:.0},\"status\":\"{}\",\"rank\":\"{}\",\"warning\":\"{}\",\"burnout_penalty\":{}}}",
        health, happiness, smarts, stress, money, gpa, credits, failed_count,
        if english == 1 { "true" } else { "false" },
        rel_friends, rel_teachers, rel_romance, rel_parents, exp, teacher_exp_bonus,
        status, rank, warning, burnout_penalty
    )
}

fn handle_advance_semester(m: &HashMap<String, f64>) -> String {
    let semester = get(m, "semester", 1.0) + 1.0;
    let max_semesters = get(m, "max_semesters", 8.0);
    let required_credits = get(m, "required_credits", 150.0);
    let smarts = get(m, "smarts", 50.0);
    let mut stress = get(m, "stress", 30.0);
    let mut happiness = get(m, "happiness", 75.0);
    let mut money = get(m, "money", 3000000.0);
    let old_gpa = get(m, "gpa", 2.5);
    let mut credits = get(m, "credits", 0.0);
    let failed_count = get(m, "failed_count", 0.0);
    let english = get(m, "english_passed", 0.0) > 0.5;
    let passed_finals = get(m, "passed_finals", 1.0) > 0.5;
    let tuition = get(m, "tuition", 7500000.0);

    let rel_friends = get(m, "rel_friends", 45.0);
    let rel_teachers = get(m, "rel_teachers", 30.0);
    let rel_romance = get(m, "rel_romance", 25.0);
    let rel_parents = get(m, "rel_parents", 60.0);
    let mut exp = get(m, "exp", 10.0);

    let is_extra = semester > max_semesters;
    let extra_num = if is_extra { (semester - max_semesters) as i64 } else { 0 };

    let raw_sem_credits = if is_extra {
        if passed_finals { rand_range_i64(8, 12) as f64 } else { rand_range_i64(4, 7) as f64 }
    } else if max_semesters <= 8.0 {
        if passed_finals { rand_range_i64(15, 17) as f64 } else { rand_range_i64(8, 11) as f64 }
    } else if passed_finals {
        rand_range_i64(13, 15) as f64
    } else {
        rand_range_i64(7, 10) as f64
    };
    let old_credits = credits.min(required_credits);
    credits = clamp(old_credits + raw_sem_credits, 0.0, required_credits);
    let sem_credits = (credits - old_credits).max(0.0);

    let mut rel_hap_delta = 0.0;
    let mut rel_stress_delta = 0.0;
    let mut dating_cost = 0.0;
    let mut teacher_sem_exp = 0.0;
    let mut teacher_gpa_mod = 0.0;

    if rel_friends >= 65.0 {
        rel_hap_delta += 6.0;
        rel_stress_delta -= 5.0;
        exp += 4.0;
    } else if rel_friends < 25.0 {
        rel_hap_delta -= 8.0;
        rel_stress_delta += 5.0;
    }

    if rel_teachers >= 60.0 {
        teacher_sem_exp = rand_range_i64(15, 28) as f64;
        exp += teacher_sem_exp;
        teacher_gpa_mod = 0.06;
    } else if rel_teachers < 25.0 {
        teacher_gpa_mod = -0.06;
    } else {
        exp += rand_range_i64(4, 8) as f64;
    }

    if rel_romance >= 65.0 {
        rel_hap_delta += 8.0;
        rel_stress_delta -= 6.0;
        dating_cost = 0.0;
    } else if rel_romance >= 35.0 && rel_romance < 55.0 {
        rel_hap_delta -= 5.0;
        rel_stress_delta += 6.0;
    }

    if rel_parents >= 75.0 {
        rel_hap_delta += 4.0;
    } else if rel_parents < 25.0 {
        rel_hap_delta -= 5.0;
        rel_stress_delta += 4.0;
    }

    if is_extra {
        rel_hap_delta -= 6.0;
        rel_stress_delta += 5.0;
    }

    happiness = clamp(happiness + rel_hap_delta, 0.0, 100.0);
    stress = clamp(stress + rel_stress_delta, 0.0, 100.0);

    let gpa_jitter = rand_range_f64(-0.12, 0.12);
    let sem_gpa = clamp(
        (smarts / 25.0) - (stress / 120.0) + if passed_finals { 0.3 } else { -0.5 } + teacher_gpa_mod + gpa_jitter,
        1.0,
        4.0,
    );
    let new_gpa = ((old_gpa * (semester - 2.0).max(1.0)) + sem_gpa) / (semester - 1.0).max(1.0);
    let new_gpa = clamp(new_gpa, 0.0, 4.0);

    // Deduct exact semester tuition so students learn to budget and save
    let living_allowance = 0.0;
    let actual_tuition = if is_extra { (tuition * 0.5).round() } else { tuition };
    let misc_expense = 0.0;
    money -= actual_tuition;

    let mut rank = "";
    let status = if failed_count >= 6.0 || new_gpa < 1.0 {
        "EXPELLED"
    } else if credits >= required_credits && failed_count == 0.0 && english && new_gpa >= 2.0 {
        rank = if new_gpa >= 3.6 {
            "Xuat sac"
        } else if new_gpa >= 3.2 {
            "Gioi"
        } else if new_gpa >= 2.5 {
            "Kha"
        } else {
            "Trung binh"
        };
        "GRADUATED"
    } else if semester > max_semesters + 4.0 {
        "EXPELLED"
    } else if semester > max_semesters {
        "DELAYED"
    } else {
        "ACTIVE"
    };

    format!(
        "{{\"semester\":{:.0},\"credits\":{:.0},\"sem_credits\":{:.0},\"gpa\":{:.2},\"money\":{:.0},\"happiness\":{:.1},\"stress\":{:.1},\"exp\":{:.0},\"teacher_sem_exp\":{:.0},\"dating_cost\":{:.0},\"living_allowance\":{:.0},\"actual_tuition\":{:.0},\"misc_expense\":{:.0},\"is_extra_semester\":{},\"extra_semester_num\":{},\"status\":\"{}\",\"rank\":\"{}\"}}",
        semester, credits, sem_credits, new_gpa, money, happiness, stress, exp,
        teacher_sem_exp, dating_cost, living_allowance, actual_tuition, misc_expense,
        if is_extra { "true" } else { "false" }, extra_num, status, rank
    )
}

fn read_http_request(stream: &mut TcpStream) -> Option<(String, String)> {
    let mut buf = Vec::new();
    let mut tmp = [0u8; 2048];
    let header_end;

    loop {
        let n = stream.read(&mut tmp).ok()?;
        if n == 0 { return None; }
        buf.extend_from_slice(&tmp[..n]);
        if let Some(pos) = buf.windows(4).position(|w| w == b"\r\n\r\n") {
            header_end = pos + 4;
            break;
        }
        if buf.len() > 65536 { return None; }
    }

    let headers = String::from_utf8_lossy(&buf[..header_end]).to_string();
    let path = headers.lines().next()?.split_whitespace().nth(1)?.to_string();

    let mut content_len: usize = 0;
    for line in headers.lines() {
        if line.to_ascii_lowercase().starts_with("content-length:") {
            if let Some(v) = line.split(':').nth(1) {
                content_len = v.trim().parse().unwrap_or(0);
            }
        }
    }

    while buf.len() < header_end + content_len {
        let n = stream.read(&mut tmp).ok()?;
        if n == 0 { break; }
        buf.extend_from_slice(&tmp[..n]);
    }

    let body = String::from_utf8_lossy(&buf[header_end..buf.len().min(header_end + content_len)]).to_string();
    Some((path, body))
}

fn handle_client(mut stream: TcpStream) {
    if let Some((path, body)) = read_http_request(&mut stream) {
        let form = parse_form(&body);
        let resp_body = match path.as_str() {
            "/health" => "{\"service\":\"rust_core\",\"ok\":true}".to_string(),
            "/apply" => handle_apply(&form),
            "/advance-semester" => handle_advance_semester(&form),
            _ => "{\"error\":\"not_found\"}".to_string(),
        };
        let resp = format!(
            "HTTP/1.1 200 OK\r\nContent-Type: application/json\r\nContent-Length: {}\r\nConnection: close\r\n\r\n{}",
            resp_body.len(),
            resp_body
        );
        let _ = stream.write_all(resp.as_bytes());
    }
}

fn main() {
    let port = std::env::var("RUST_PORT").unwrap_or_else(|_| "4001".to_string());
    let addr = format!("127.0.0.1:{}", port);
    let listener = TcpListener::bind(&addr).expect("Cannot bind Rust Core port");
    println!("Rust Core Engine running on http://{}", addr);
    for stream in listener.incoming().flatten() {
        handle_client(stream);
    }
}
