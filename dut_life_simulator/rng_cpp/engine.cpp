#include <algorithm>
#include <cmath>
#include <cstdint>
#include <iomanip>
#include <iostream>
#include <random>
#include <string>
#include <vector>

static double clampd(double v, double lo, double hi) {
    return std::max(lo, std::min(hi, v));
}

static uint64_t mix_seed(uint64_t seed, uint64_t salt) {
    uint64_t z = seed + salt * 0x9E3779B97F4A7C15ULL;
    z = (z ^ (z >> 30)) * 0xBF58476D1CE4E5B9ULL;
    z = (z ^ (z >> 27)) * 0x94D049BB133111EBULL;
    return z ^ (z >> 31);
}

static long long roll_int(std::mt19937_64& rng, long long a, long long b) {
    long long lo = std::min(a, b);
    long long hi = std::max(a, b);
    if (lo == hi) return lo;
    std::uniform_int_distribution<long long> dist(lo, hi);
    return dist(rng);
}

static long long roll_money(std::mt19937_64& rng, long long a, long long b) {
    long long lo = std::min(a, b);
    long long hi = std::max(a, b);
    if (lo == hi) return lo;
    if (hi - lo >= 10000) {
        long long step_lo = (lo >= 0) ? ((lo + 9999) / 10000) : (lo / 10000);
        long long step_hi = (hi >= 0) ? (hi / 10000) : ((hi - 9999) / 10000);
        if (step_lo <= step_hi) {
            std::uniform_int_distribution<long long> dist(step_lo, step_hi);
            return dist(rng) * 10000;
        }
    }
    return roll_int(rng, lo, hi);
}

static double roll_float2(std::mt19937_64& rng, double a, double b) {
    double lo = std::min(a, b);
    double hi = std::max(a, b);
    if (std::fabs(hi - lo) < 1e-9) return std::round(lo * 100.0) / 100.0;
    std::uniform_real_distribution<double> dist(lo, hi);
    double v = std::round(dist(rng) * 100.0) / 100.0;
    return clampd(v, lo, hi);
}

int main(int argc, char* argv[]) {
    std::string mode = (argc > 1) ? argv[1] : "turn";

    std::random_device rd;
    uint64_t auto_seed = (static_cast<uint64_t>(rd()) << 32) ^ static_cast<uint64_t>(rd());
    std::mt19937_64 rng(auto_seed);
    std::uniform_real_distribution<double> u01(0.0, 1.0);

    // v18: Generate a fresh World Seed (numeric string safe for JS Number <= 2^53-1)
    if (mode == "new_seed") {
        uint64_t safe_seed = (auto_seed % 899999999999ULL) + 100000000000ULL;
        std::cout << "{\"seed\":" << safe_seed << "}\n";
        return 0;
    }

    // v18: Deterministic weighted pick: engine weighted <seed> <salt> <w0> <w1> ...
    if (mode == "weighted" && argc >= 5) {
        uint64_t seed = std::stoull(argv[2]);
        uint64_t salt = std::stoull(argv[3]);
        std::vector<double> weights;
        double total = 0.0;
        for (int i = 4; i < argc; ++i) {
            double w = std::stod(argv[i]);
            if (w < 0.0) w = 0.0;
            weights.push_back(w);
            total += w;
        }
        if (total <= 0.0) {
            std::cout << "{\"index\":-1}\n";
            return 0;
        }
        std::mt19937_64 srng(mix_seed(seed, salt));
        std::uniform_real_distribution<double> dist(0.0, total);
        double roll = dist(srng);
        double acc = 0.0;
        int picked = static_cast<int>(weights.size()) - 1;
        for (size_t i = 0; i < weights.size(); ++i) {
            acc += weights[i];
            if (roll <= acc) {
                picked = static_cast<int>(i);
                break;
            }
        }
        std::cout << "{\"index\":" << picked << ",\"seed\":" << seed << ",\"salt\":" << salt << "}\n";
        return 0;
    }

    // v18: Deterministic chance check: engine chance <seed> <salt> <prob_0_to_1>
    if (mode == "chance" && argc >= 5) {
        uint64_t seed = std::stoull(argv[2]);
        uint64_t salt = std::stoull(argv[3]);
        double prob = clampd(std::stod(argv[4]), 0.0, 1.0);
        std::mt19937_64 srng(mix_seed(seed, salt + 777ULL));
        double r = u01(srng);
        std::cout << std::fixed << std::setprecision(4)
                  << "{\"hit\":" << (r < prob ? "true" : "false")
                  << ",\"roll\":" << r << "}\n";
        return 0;
    }

    if (mode == "roll_deltas") {
        long long h_lo   = (argc > 2)  ? std::stoll(argv[2])  : 0;
        long long h_hi   = (argc > 3)  ? std::stoll(argv[3])  : 0;
        long long hap_lo = (argc > 4)  ? std::stoll(argv[4])  : 0;
        long long hap_hi = (argc > 5)  ? std::stoll(argv[5])  : 0;
        long long sm_lo  = (argc > 6)  ? std::stoll(argv[6])  : 0;
        long long sm_hi  = (argc > 7)  ? std::stoll(argv[7])  : 0;
        long long st_lo  = (argc > 8)  ? std::stoll(argv[8])  : 0;
        long long st_hi  = (argc > 9)  ? std::stoll(argv[9])  : 0;
        long long m_lo   = (argc > 10) ? std::stoll(argv[10]) : 0;
        long long m_hi   = (argc > 11) ? std::stoll(argv[11]) : 0;
        double g_lo      = (argc > 12) ? std::stod(argv[12])  : 0.0;
        double g_hi      = (argc > 13) ? std::stod(argv[13])  : 0.0;
        long long fr_lo  = (argc > 14) ? std::stoll(argv[14]) : 0;
        long long fr_hi  = (argc > 15) ? std::stoll(argv[15]) : 0;
        long long tc_lo  = (argc > 16) ? std::stoll(argv[16]) : 0;
        long long tc_hi  = (argc > 17) ? std::stoll(argv[17]) : 0;
        long long rm_lo  = (argc > 18) ? std::stoll(argv[18]) : 0;
        long long rm_hi  = (argc > 19) ? std::stoll(argv[19]) : 0;
        long long xp_lo  = (argc > 20) ? std::stoll(argv[20]) : 0;
        long long xp_hi  = (argc > 21) ? std::stoll(argv[21]) : 0;
        long long pa_lo  = (argc > 22) ? std::stoll(argv[22]) : 0;
        long long pa_hi  = (argc > 23) ? std::stoll(argv[23]) : 0;
        long long cr_lo  = (argc > 24) ? std::stoll(argv[24]) : 0;
        long long cr_hi  = (argc > 25) ? std::stoll(argv[25]) : 0;

        if (argc > 27) {
            uint64_t seed = std::stoull(argv[26]);
            uint64_t salt = std::stoull(argv[27]);
            if (seed > 0) rng.seed(mix_seed(seed, salt + 31337ULL));
        }

        long long d_health    = roll_int(rng, h_lo, h_hi);
        long long d_happiness = roll_int(rng, hap_lo, hap_hi);
        long long d_smarts    = roll_int(rng, sm_lo, sm_hi);
        long long d_stress    = roll_int(rng, st_lo, st_hi);
        long long d_money     = roll_money(rng, m_lo, m_hi);
        double d_gpa          = roll_float2(rng, g_lo, g_hi);
        long long d_friends   = roll_int(rng, fr_lo, fr_hi);
        long long d_teachers  = roll_int(rng, tc_lo, tc_hi);
        long long d_romance   = roll_int(rng, rm_lo, rm_hi);
        long long d_exp       = roll_int(rng, xp_lo, xp_hi);
        long long d_parents   = roll_int(rng, pa_lo, pa_hi);
        long long d_credits   = roll_int(rng, cr_lo, cr_hi);

        std::cout << std::fixed << std::setprecision(2)
                  << "{"
                  << "\"d_health\":" << d_health << ","
                  << "\"d_happiness\":" << d_happiness << ","
                  << "\"d_smarts\":" << d_smarts << ","
                  << "\"d_stress\":" << d_stress << ","
                  << "\"d_money\":" << d_money << ","
                  << "\"d_gpa\":" << d_gpa << ","
                  << "\"d_friends\":" << d_friends << ","
                  << "\"d_teachers\":" << d_teachers << ","
                  << "\"d_romance\":" << d_romance << ","
                  << "\"d_exp\":" << d_exp << ","
                  << "\"d_parents\":" << d_parents << ","
                  << "\"d_credits\":" << d_credits
                  << "}\n";
        return 0;
    }

    if (mode == "gamble") {
        std::string game = (argc > 2) ? argv[2] : "taixiu";
        double win_p = 0.30;
        if (game == "taixiu") win_p = 0.32;
        else if (game == "lode") win_p = 0.18;
        else if (game == "football") win_p = 0.28;
        else if (game == "cards") win_p = 0.35;
        bool won = u01(rng) < win_p;
        std::cout << std::fixed << std::setprecision(4)
                  << "{\"won\":" << (won ? "true" : "false")
                  << ",\"win_chance\":" << win_p
                  << ",\"loss_chance\":" << (1.0 - win_p) << "}\n";
        return 0;
    }

    if (mode == "course_roll") {
        double fail_rate = (argc > 2) ? std::stod(argv[2]) : 0.25;
        double smarts    = (argc > 3) ? std::stod(argv[3]) : 50.0;
        double exp       = (argc > 4) ? std::stod(argv[4]) : 10.0;
        double adj_fail  = clampd(fail_rate - (smarts - 50.0) * 0.0022 - std::min(0.08, exp * 0.0004), 0.14, 0.90);
        bool passed = u01(rng) >= adj_fail;
        std::cout << std::fixed << std::setprecision(4)
                  << "{\"passed\":" << (passed ? "true" : "false")
                  << ",\"fail_chance\":" << adj_fail << "}\n";
        return 0;
    }

    std::string major = (argc > 2) ? argv[2] : "CNTT";
    int semester      = (argc > 3) ? std::stoi(argv[3]) : 1;
    int phase         = (argc > 4) ? std::stoi(argv[4]) : 0;
    double smarts     = (argc > 5) ? std::stod(argv[5]) : 50.0;
    double health     = (argc > 6) ? std::stod(argv[6]) : 80.0;
    double stress     = (argc > 7) ? std::stod(argv[7]) : 20.0;
    int english_passed= (argc > 8) ? std::stoi(argv[8]) : 0;
    int failed_count  = (argc > 9) ? std::stoi(argv[9]) : 0;
    double rel_friends  = (argc > 10) ? std::stod(argv[10]) : 45.0;
    double rel_teachers = (argc > 11) ? std::stod(argv[11]) : 30.0;
    double rel_romance  = (argc > 12) ? std::stod(argv[12]) : 25.0;
    double exp          = (argc > 13) ? std::stod(argv[13]) : 10.0;
    int max_semesters   = (argc > 14) ? std::stoi(argv[14]) : 8;
    int has_partner     = (argc > 15) ? std::stoi(argv[15]) : 0;
    int ued_special     = (argc > 16) ? std::stoi(argv[16]) : 0;
    // v18 optional deterministic args: world_seed, turn_count, origin_exam_mod, origin_proj_mod
    uint64_t world_seed = (argc > 17) ? std::stoull(argv[17]) : 0ULL;
    uint64_t turn_count = (argc > 18) ? std::stoull(argv[18]) : 0ULL;
    double origin_exam_mod = (argc > 19) ? std::stod(argv[19]) : 0.0;
    double origin_proj_mod = (argc > 20) ? std::stod(argv[20]) : 0.0;
    int can_pregnancy      = (argc > 21) ? std::stoi(argv[21]) : 1;

    if (world_seed > 0) {
        rng.seed(mix_seed(world_seed, turn_count * 1009ULL + static_cast<uint64_t>(semester * 17 + phase * 3)));
    }

    double major_project_hard = (major == "KTMT" || major == "DTVT" || major == "TDH" || major == "CK" || major == "OT" || major == "XDDD" || major == "KTHH") ? 0.11 : 0.05;

    double teacher_proj_mod = 0.0;
    if (rel_teachers < 25.0) teacher_proj_mod = -0.16;
    else if (rel_teachers < 40.0) teacher_proj_mod = -0.07;
    else if (rel_teachers >= 60.0) teacher_proj_mod = 0.10 + (rel_teachers - 60.0) * 0.003;
    else teacher_proj_mod = (rel_teachers - 40.0) * 0.0035;

    double teacher_exam_mod = (rel_teachers >= 60.0) ? (0.04 + (rel_teachers - 60.0) * 0.0015)
                            : (rel_teachers < 20.0 ? -0.05 : 0.0);
    double friend_exam_mod  = (rel_friends - 40.0) * 0.0014;
    double romance_mod      = (rel_romance >= 70.0) ? 0.03 : ((rel_romance >= 35.0 && rel_romance < 50.0) ? -0.03 : 0.0);

    double exp_proj_mod = std::min(0.18, exp * 0.0009);
    double exp_exam_mod = std::min(0.12, exp * 0.0006);
    double exp_eng_mod  = std::min(0.10, exp * 0.0005);
    double ued_exam_mod = (ued_special == 1) ? 0.04 : 0.0;
    double ued_eng_mod  = (ued_special == 1) ? 0.06 : 0.0;

    double pass_exam_p = clampd(
        0.16 + smarts * 0.0060 - stress * 0.0045 + health * 0.0008 + teacher_exam_mod + friend_exam_mod + romance_mod + exp_exam_mod + ued_exam_mod + origin_exam_mod,
        0.05, 0.86
    );
    double pass_proj_p = clampd(
        0.22 + smarts * 0.0064 - stress * 0.0048 - major_project_hard + teacher_proj_mod + exp_proj_mod + origin_proj_mod,
        0.05, 0.88
    );
    double pass_eng_p = clampd(
        0.14 + smarts * 0.0058 - stress * 0.0032 + exp_eng_mod + (rel_friends >= 65.0 ? 0.03 : 0.0) + ued_eng_mod,
        0.08, 0.84
    );
    double fail_eng_p = 1.0 - pass_eng_p;
    double disrupt_p = clampd(0.09 + (100.0 - health) * 0.0030 + stress * 0.0014, 0.06, 0.42);
    double pregnancy_p = (rel_romance > 90.0 && has_partner == 1 && can_pregnancy == 1) ? 0.34 : 0.0;
    double breakup_p = (rel_romance <= 20.0 && has_partner == 1) ? 0.65 : 0.0;

    if (mode == "retake") {
        double retake_p = clampd(pass_exam_p + 0.06 + (rel_teachers >= 60.0 ? 0.04 : 0.0), 0.10, 0.86);
        bool passed = u01(rng) < retake_p;
        std::cout << std::fixed << std::setprecision(4)
                  << "{\"passed\":" << (passed ? "true" : "false")
                  << ",\"chance\":" << retake_p
                  << ",\"fail_chance\":" << (1.0 - retake_p) << "}\n";
        return 0;
    }

    if (mode == "english") {
        bool passed = u01(rng) < pass_eng_p;
        std::cout << std::fixed << std::setprecision(4)
                  << "{\"passed\":" << (passed ? "true" : "false")
                  << ",\"chance\":" << pass_eng_p
                  << ",\"fail_chance\":" << fail_eng_p << "}\n";
        return 0;
    }

    bool exam_passed = u01(rng) < pass_exam_p;
    bool project_passed = u01(rng) < pass_proj_p;
    bool eng_passed_now = (english_passed == 1) || (u01(rng) < pass_eng_p);
    bool is_extra = semester > max_semesters;

    std::string event_type = "major_story";
    int severity = 1;

    if (phase == 0) {
        if (is_extra) {
            event_type = "extra_semester_story";
        } else if (semester == 1) {
            event_type = "major_story";
        } else {
            double r0 = u01(rng);
            if (r0 < 0.32) {
                event_type = "course_registration";
            } else if (r0 < 0.60) {
                event_type = "major_story";
            } else if (r0 < 0.82) {
                event_type = "daily_life";
            } else if (r0 < 0.92) {
                event_type = "relationship_event";
            } else {
                event_type = "mishap_event";
                severity = 2;
            }
        }
    } else if (phase == 1) {
        if (pregnancy_p > 0.0 && u01(rng) < pregnancy_p) {
            event_type = "pregnancy_alert";
            severity = 3;
        } else if (breakup_p > 0.0 && u01(rng) < breakup_p) {
            event_type = "breakup_event";
            severity = 2;
        } else {
            double r = u01(rng);
            double proj_w = (semester >= 3) ? 0.30 : ((semester == 2) ? 0.20 : 0.0);
            if (r < disrupt_p) {
                event_type = (u01(rng) < 0.45) ? "mishap_event" : "exam_disruption";
                severity = (health < 45.0) ? 3 : 2;
            } else if (proj_w > 0.0 && r < disrupt_p + proj_w) {
                event_type = project_passed ? "project_milestone" : "fail_project";
                severity = project_passed ? 1 : 3;
            } else if (r < disrupt_p + proj_w + 0.27) {
                event_type = "relationship_event";
                severity = 1;
            } else {
                event_type = "daily_life";
            }
        }
    } else {
        if (pregnancy_p > 0.0 && u01(rng) < pregnancy_p * 0.65) {
            event_type = "pregnancy_alert";
            severity = 3;
        } else if (breakup_p > 0.0 && u01(rng) < breakup_p * 0.6) {
            event_type = "breakup_event";
            severity = 2;
        } else if (!exam_passed) {
            event_type = "fail_course";
            severity = (failed_count >= 3) ? 3 : 2;
        } else if (semester >= 5 && english_passed == 0 && !eng_passed_now) {
            event_type = "fail_english";
            severity = 2;
        } else if (u01(rng) < disrupt_p * 0.55) {
            event_type = (u01(rng) < 0.28) ? "mishap_event" : "exam_disruption";
            severity = 3;
        } else {
            event_type = "exam_pass";
        }
    }

    std::cout << std::fixed << std::setprecision(4)
              << "{"
              << "\"event_type\":\"" << event_type << "\","
              << "\"exam_passed\":" << (exam_passed ? "true" : "false") << ","
              << "\"project_passed\":" << (project_passed ? "true" : "false") << ","
              << "\"english_roll_passed\":" << (eng_passed_now ? "true" : "false") << ","
              << "\"severity\":" << severity << ","
              << "\"prob_exam\":" << pass_exam_p << ","
              << "\"prob_project\":" << pass_proj_p << ","
              << "\"prob_english\":" << pass_eng_p << ","
              << "\"fail_english_rate\":" << fail_eng_p << ","
              << "\"pregnancy_chance\":" << pregnancy_p << ","
              << "\"breakup_chance\":" << breakup_p << ","
              << "\"teacher_project_mod\":" << teacher_proj_mod << ","
              << "\"exp_project_mod\":" << exp_proj_mod << ","
              << "\"world_seed\":" << world_seed
              << "}\n";
    return 0;
}
