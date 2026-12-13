# DUT Life Simulator — Trường Đại học Bách Khoa (Đại học Đà Nẵng)

Bản Gộp Hoàn Chỉnh (All-in-One) gồm Backend đa ngôn ngữ (**Node.js + Rust + C++17 + Python**) và Frontend (kèm sẵn **Logo Đại học Bách Khoa Đà Nẵng - DUT**), chạy cùng cổng `http://127.0.0.1:3000` (không lỗi CORS, không mất kết nối).

## Điểm nổi bật phiên bản DUT
- **8 Ngành đào tạo chuẩn Bách Khoa Đà Nẵng**: Công nghệ Thông tin (CNTT), Kỹ thuật Máy tính (KTMT), Điện tử - Viễn thông (DTVT), Điều khiển & Tự động hóa (TDH), Kỹ thuật Cơ khí (CK), Kỹ thuật Ô tô (OT), Kỹ thuật Xây dựng (XDDD), Kỹ thuật Hóa học & Thực phẩm (KTHH) — đầy đủ khung tín chỉ và hệ thống đồ án **PBL1–PBL6**.
- **Cốt truyện 100% đậm chất DUT & Đà Nẵng**: Cổng 54 Nguyễn Lương Bằng, cổng phụ Ngô Sĩ Liên, leo cầu thang Khu F, thí nghiệm Khu C, Trung tâm Học liệu DUT, xưởng Khu H, săn tín chỉ `sv.dut.udn.vn`, mưa ngập Mẹ Suốt — Liên Chiểu, phượt Đèo Hải Vân / Sơn Trà, BKDN Techshow, DUT Job Fair, thực tập FPT Complex & Khu Công nghệ cao Đà Nẵng, chuẩn đầu ra VSTEP.
- **💖 Cơ chế Hẹn hò ĐẶC BIỆT Bách Khoa x Sư Phạm (DUT ❤️ UED)**:
  - Chi phí hẹn hò siêu tiết kiệm (`40k..120k`), cộng vượt trội Tình cảm (`+14..22`), Tinh thần (`+13..21`), Học lực (`+4..8`), EXP (`+5..10`) và Sức khỏe (`+1..5`).
  - Khi độ gắn kết với người yêu **UED** đạt `≥ 50`: kích hoạt buff nội tại **+6% tỉ lệ đậu chuẩn đầu ra Tiếng Anh (VSTEP)** và **+4% tỉ lệ đậu thi cuối kỳ**.
  - Chuỗi 5 sự kiện hẹn hò **độc quyền DUT ❤️ UED** và kết cục tương lai huyền thoại **"💍 Bách Khoa x Sư Phạm"**.

## Cách chạy (Chỉ 1 cú nhấp chuột)
1. Giải nén file `dut_life_simulator_v3.zip`.
2. Nhấp đúp vào **`START_GAME.bat`**.
3. Script sẽ tự động biên dịch `C++17 RNG` (`rng_cpp/engine.exe`) và `Rust Core` (`core_rust/target/release/dut_core.exe`) ở lần chạy đầu, khởi động toàn bộ dịch vụ và tự mở trình duyệt tại `http://127.0.0.1:3000`.
4. Nếu cần biên dịch lại C++ / Rust sau khi chỉnh sửa code: chạy **`REBUILD.bat`**.

## Cập nhật phiên bản v17 (Cân bằng học phí, rớt môn & đời thường)
- **Giới hạn tối đa 2 mối tình (`max_partners = 2`)**: Theo dõi xuyên suốt khóa học (`Mối tình: X/2`), không thể ghép đôi người yêu thứ 3 sau khi đã trải qua 2 mối tình.
- **Tăng tỉ lệ rớt môn chuẩn Bách Khoa**: Nâng tỉ lệ rớt thi cuối kỳ, đồ án PBL, VSTEP, thi lại và đăng ký tín chỉ (`26% / 42% / 60%`).
- **Trừ đúng tiền học phí mỗi kỳ**: Khi qua kỳ mới trừ trực tiếp đúng mức học phí từng ngành (`8.2M–8.6M/kỳ`, kỳ ngoài `50%`) không còn trợ cấp tự động gánh thay, giúp sinh viên chủ động tiết kiệm.
- **Tăng lương làm thêm & Gia sư**: Đi làm thêm nâng lên `1.8M–2.8M/lượt` (tối đa `3/3` lượt/kỳ), Gia sư `1.2M–1.9M/lượt`.
- **Giới hạn các cơ chế đời thường & quan hệ mỗi kỳ**: Tự học (`3/3`), Nghỉ ngơi (`2/2`), Tập thể thao (`2/2`), Chơi game (`2/2`), CLB (`2/2`), Hẹn hò (`2/2`), Trà tắc hội bạn (`2/2`), Gặp thầy cô (`2/2`), Gọi Ba Mẹ (`2/2`), reset sạch khi sang kỳ mới.
- **Đa dạng câu mở đầu & tăng tính ngẫu nhiên cốt truyện**: Thay mới toàn bộ câu mở đầu theo năm/ngành, thêm biến cố bối cảnh DUT ngẫu nhiên, chống lặp sự kiện (`seen_events`) và phân nhánh sự kiện linh hoạt ngay từ đầu kỳ.

## Cập nhật phiên bản v18.0 (Data Refactor, Seeded RNG, Xuất thân & Hiệu ứng Cánh bướm)
- **Tách dữ liệu cốt truyện mô-đun (`shared_data/`)**: Toàn bộ Xuất thân (`origins.json`), kho sinh NPC (`npc_pool.json`) và 30 kịch bản động (`storylets/hoc_tap.json`, `doi_song.json`, `lam_them.json`, `tinh_cam.json`) dùng chung cho cả Backend Python và Frontend Offline (đồng bộ 1 lệnh qua `tools/sync_shared_data.py` hoặc `REBUILD.bat`).
- **World Seed & C++17 Seeded PRNG (`rng_cpp/engine.cpp`)**: Thêm các chế độ `new_seed`, `weighted`, `chance` và seed cố định theo lượt chơi (`world_seed`). Người chơi có thể nhập chung mã Seed để thử thách cùng hoàn cảnh hoặc để hệ thống sinh mới hoàn toàn mỗi ván.
- **6 Xuất thân & Đặc tính khởi đầu (Origins & Traits)**: *Dân chuyên tỉnh lẻ ở KTX*, *Thổ địa Đà Nẵng*, *Cú đêm hệ C++*, *Thủ khoa đầu vào DUT*, *Sinh viên Tự lập Thực chiến*, *Con nhà nòi Kỹ thuật* — hỗ trợ **🎲 Quay 3 chọn 1**, kèm Buff/Debuff nội tại thực tế và sự kiện riêng theo xuất thân.
- **Sinh NPC theo thủ tục (Procedural NPCs)**: Mỗi ván chơi tự tạo 5 nhân vật riêng (*Bạn cùng phòng*, *Cố vấn/GV*, *Đồng đội PBL*, *Đàn anh/chị DUT*, *Chủ trọ/KTX*) với họ tên, tính cách và thanh độ thân thiết (`bond`) lồng trực tiếp vào lời thoại cốt truyện.
- **Hệ thống Story Director, Biến ẩn (`story_flags`) & Hiệu ứng Cánh bướm (`delayed_events`)**: Các quyết định từ năm 1–2 sẽ gieo mầm biến cố đặc biệt (`🦋 HỆ QUẢ CÁNH BƯỚM`) kích hoạt sau 4–6 lượt (được giới thiệu thực tập sớm, bài báo Lab Nhà S, sản phẩm lên BKDN Techshow, giảm tiền trọ, khách freelance đặt hợp đồng dài hạn, bưu thiếp DUT ❤️ UED...) và ghi dấu vào Kết cục Tốt nghiệp.

## Cập nhật phiên bản v19.0 (Story Expansion, 5 Chiến dịch Nhiều Chặng, Bối cảnh Niên khóa & NPC Sâu)
- **Gấp đôi kho cốt truyện động (30 → 60 Storylets trong `shared_data/storylets/`)**: Bổ sung 2 gói dữ liệu lớn `arc_campaigns.json` và `npc_personal.json`, đồng bộ 100% giữa Backend Python và Offline JS.
- **5 Chiến dịch Cốt truyện Nhiều Chặng (Multi-stage Story Arcs — mỗi tuyến 3 chặng liên hoàn)** kèm bảng theo dõi tiến độ **Story Arcs Tracker**:
  1. ⚡ *Đội Đồ Án Tử Thần* (`arc_pbl_squad`)
  2. 🔬 *Phòng Lab NCKH & Đua Giải Robocon/ICPC* (`arc_lab_olympiad`)
  3. ⛈️ *Bão Lớn Hòa Khánh & Sinh tồn Xóm trọ* (`arc_hoa_khanh_storm`)
  4. 💼 *Thực Tập Sớm & Tiền Tươi vs. GPA* (`arc_early_career`)
  5. 💖 *Tình Duyên Cụm ĐH Đà Nẵng* (`arc_danang_romance`)
- **Tương tác Trực tiếp với từng NPC & Đặc quyền Tri kỷ (`♥ ≥ 75`)**: Bổ sung nút **💬 Gặp** (`2/2` lượt/kỳ) trên từng thẻ NPC để mở chuỗi sự kiện cá nhân riêng (`npc_personal.json`) hoặc hội thoại tùy biến; đạt mốc `♥ ≥ 75` mở khóa **Đặc quyền nội tại ★** (giảm stress học/nghỉ, tăng tỉ lệ đậu PBL/thi, thưởng tiền làm thêm, giảm 400k tiền trọ mỗi kỳ) và mở khóa **nhánh lựa chọn ẩn `★ [Tri kỷ]`** trong các Chiến dịch cốt truyện.
- **5 Bối cảnh Niên khóa ngẫu nhiên theo Seed (`world_eras.json`)**: Mỗi ván chơi tự quay 1 bối cảnh riêng (*Cơn Sốt Bán Dẫn & AI*, *Mùa Bão Lịch Sử Miền Trung*, *Khóa Siết Chặt Chuẩn Đầu Ra*, *Làn Sóng Khởi Nghiệp Sinh Viên*, *Mùa Thanh Xuân Rực Rỡ Cụm ĐHĐN*) tác động trực tiếp đến tỉ lệ sự kiện, thu nhập làm thêm, học bổng và độ gắn kết NPC.
- **Đóng gói All-in-One đầy đủ 100%**: Bao gồm sẵn `START_GAME.bat`, `STOP_GAME.bat`, `REBUILD.bat`, bản đồ 2D gốc `dut_map_2d_custom.png` và logo DUT — giải nén là chạy ngay.

## Cập nhật phiên bản v20.0 (Living 2D Campus — Hotspot Bản đồ, Thời tiết/Ngày-Đêm & Mini-game)
- **Bản đồ 2D Sống Động (`map2d.js`) với 18 kịch bản vị trí (`shared_data/storylets/campus_2d.json`, nâng tổng lên 78 Storylets)**:
  - Mỗi giai đoạn, Bản đồ 2D tự động xuất hiện **3 điểm Hotspot sự kiện** phát sáng theo phân loại: **🟡 Cơ hội** (học bổng Khu A, sổ đề Khu L, tình báo Căn tin, Tech Talk Hội trường F...), **🔴 Biến cố** (đứt cầu chì máy đo Khu C, kiểm tra đột xuất Khu F, ngập Cổng phụ C...), và **🟣 Bí mật Đêm khuya** (Lab Nhà S sáng đèn 21h, ban công KTX, cà phê 24h Cổng phụ B, phố DUT ↔ UED).
  - Thêm bảng **🎯 SỰ KIỆN ĐANG MỞ** ngay trên giao diện Bản đồ 2D (bấm dịch chuyển nhanh) và huy hiệu đếm số sự kiện ngay trên nút `🗺️ Bản đồ 2D` ở thanh Topbar.
- **Chu kỳ Ngày / Chiều Hoàng Hôn / Đêm Khuya & Hệ thống Thời tiết Đà Nẵng**:
  - 4 kiểu thời tiết (`☀️ Nắng đẹp Đà Nẵng`, `🌤️ Nắng nóng gió Lào`, `🌧️ Mưa rào Liên Chiểu`, `⛈️ Mưa bão Hòa Khánh`) cùng 3 khung giờ (`🌅 Buổi sáng`, `🌇 Chiều hoàng hôn`, `🌙 Đêm khuya`) hiển thị trực tiếp bằng hiệu ứng Canvas 2D (hạt mưa rơi chéo, chớp bão, nắng chiều, đèn đường & đèn tòa nhà vàng ấm về đêm, đèn pin nhân vật).
  - Tác động thực tế vào gameplay: mưa bão tăng tốn sức khi làm việc/thể thao ngoài trời nhưng tăng hiệu quả giảm áp lực khi tự học Khu L hoặc nghỉ KTX; khung giờ Đêm mở khóa loạt sự kiện bí mật ban đêm.
- **2 Mini-game Kỹ sư DUT tương tác trực tiếp** (mở từ tab *Học vụ* hoặc ngay tại Khu A/F và Khu C/Nhà S trên Bản đồ 2D, mỗi trò 1 lượt/kỳ miễn phí `0đ`):
  - **⚡ Săn Tín Chỉ 00:00 (`sv.dut.udn.vn`)**: Canh nhịp server xanh 3 lần trong 12 giây — thắng nhận `+1 TC`, `+Học lực`, `+EXP` và giảm áp lực!
  - **🔌 Gỡ Bug / Nối Mạch Bảo Vệ PBL**: Sửa 6 module lỗi nhấp nháy đỏ trên lưới 3×3 trong 14 giây — thắng nhận `+250k..450k` hỗ trợ dự án, `+Học lực`, `+Thầy cô`, `+EXP`!

## Cập nhật phiên bản v21.0 (Replayability & Polish — 17 Kết cục, Codex Thành tựu, Timeline & DUT Wrapped PNG)
- **Hệ thống 17 Kết cục đa dạng (`shared_data/endings.json`)** phân cấp độ hiếm (`MYTHIC`, `EPIC`, `RARE`, `SECRET`, `UNCOMMON`, `COMMON`):
  - *12 Kết cục Tốt nghiệp*: **🎓 Thủ Khoa Xuất Sắc — Học Bổng Toàn Phần Quốc Tế**, **💍 Huyền Thoại Bách Khoa × Sư Phạm (DUT ❤️ UED)**, **🔬 Con Cưng Phòng Lab Nhà S**, **💼 Kỹ Sư Săn Đầu Người (Pre-Offer)**, **⚡ Chiến Thần Đồ Án PBL & Techshow**, **💰 Đại Gia Sinh Viên Hòa Khánh**, **🌸 Mùa Xuân Hoa Phượng Đỏ**, **🛡️ Chiến Thần Kỳ Ngoài**, **🤝 Thủ Lĩnh Hội Anh Em Bách Khoa**, **⛈️ Hiệp Sĩ Xóm Trọ Hòa Khánh**, **🌟 Tân Kỹ Sư Giỏi**, **📈 Kỹ Sư Bách Khoa Vững Vàng**.
  - *5 Kết cục Đặc biệt / Ẩn*: **🌾 [ENDING ẨN] Nợ Môn Quá Nhiều, Về Quê Trồng Rau Nuôi Cá!** (mở khóa quyết định rút hồ sơ bí mật ở tab Đời thường khi nợ ≥ 3 môn hoặc Áp lực ≥ 80 & nợ ≥ 2 môn), **🚀 Bỏ Học Khởi Nghiệp — Senior Sớm**, cùng 3 kết cục học vụ/sức khỏe/tài chính.
- **Bộ Sưu Tập Codex & 20 Thành Tựu vĩnh viễn (`🏆 Codex` trên Topbar)**:
  - Theo dõi xuyên suốt các lần chơi (`localStorage`): **Kết cục (X/17)** kèm gợi ý mở khóa, **Thành tựu (X/20)**, **Thư viện Cốt truyện (X/78 Storylets)**.
  - **4 Seed Thử Thách tuyển chọn (`shared_data/seed_challenges.json`)**: Bấm 1 nút để nạp thẳng Seed + Ngành + Xuất thân và thách đấu cùng bạn bè!
- **Timeline 4 năm (`📜 Timeline`) & Xuất ảnh tổng kết DUT Wrapped (PNG 1080×1350)**:
  - Tự động ghi lại các cột mốc lớn xuyên suốt khóa học (nhập học, đạt VSTEP, hoàn thành Chiến dịch 3/3, Hiệu ứng Cánh bướm, đạt Tri kỷ NPC, thắng Mini-game, kết cục).
  - Nút **📸 Xuất ảnh DUT Wrapped (PNG)** vẽ poster tổng kết độ phân giải cao trực tiếp bằng HTML5 Canvas (kèm logo DUT, Seed, Xuất thân, Bối cảnh Niên khóa, Kết cục, 4 chỉ số KPI, NPC thân nhất và Timeline) để lưu và chia sẻ ngay!

## Cập nhật phiên bản v22.0 (Major Story Engine + Cốt truyện Độc quyền CNTT & KTMT)
- **Bộ máy Cốt truyện Chuyên ngành (`shared_data/storylets/majors/*.json`)**:
  - Hỗ trợ điều kiện lọc ngành `require_majors` / `forbid_majors` đồng bộ trên cả Backend Python (`story_service.py`), Node Gateway (`server.js`) và Offline JS (`offline_engine.js`), cộng hệ số ưu tiên **×1.8** cho kịch bản đúng ngành và **×2.4** cho điểm Hotspot 2D đúng khoa.
  - Nâng tổng kho dữ liệu lên **94 Storylets**, **19 Kết cục** và **22 Thành tựu**.
- **8 Kịch bản Độc quyền ngành CNTT (`majors/cntt.json`)**:
  - Chiến dịch 3 chặng `💻 CNTT: Sprint & Production`: Chọn Tech Stack PBL3 → Cứu sập server Production `502 Bad Gateway` 15 phút trước giờ chấm → Bảo vệ Hội đồng trước Technical Lead FPT Complex.
  - 5 biến cố & cánh bướm đặc sản: Đêm kinh hoàng `git merge conflict` 87 file → 🦋 *Repo cán mốc 1.000 Stars GitHub*; Kỳ thi Lập trình ICPC Miền Trung (tối ưu TLE); Vòng Live Coding FPT Complex Ngũ Hành Sơn; Tranh slot cụm GPU Lab AI Tòa Nhà S (Hotspot 2D).
- **8 Kịch bản Độc quyền ngành KTMT (`majors/ktmt.json`)**:
  - Chiến dịch 3 chặng `🧩 KTMT: PCB → Vi Mạch`: Ủi mạch & ngâm bột sắt Proteus 8 (LM358N + Photodiode + 2N3904 + Buzzer) → Debug thanh ghi STM32 & mô phỏng FPGA Verilog → Demo SoC / Nhúng trước Doanh nghiệp Bán dẫn Khu CNC Hòa Liên.
  - 5 biến cố & cánh bướm đặc sản: Bốc khói IC LM358N vì cắm ngược nguồn 12V (gắn diode 1N4007) → 🦋 *Kèo thiết kế mạch PCB 2 lớp chuẩn xưởng*; Cầm đồng hồ vạn năng dò lỗi hở chân POT-HG; Khóa tập huấn Vi mạch VLSI Đà Nẵng; Canh xung PWM trên Oscilloscope Khu C (Hotspot 2D).
- **2 Kết cục MYTHIC & 2 Thành tựu Độc quyền mới**:
  - `💻 Kiến Trúc Sư Phần Mềm FPT / Global Tech` (độc quyền CNTT) & `🧩 Kỹ Sư Vi Mạch Bán Dẫn Khu CNC Đà Nẵng` (độc quyền KTMT).
- **Mini-game PBL tùy biến theo đủ 8 ngành**: Lưới 9 module sửa lỗi tự động đổi sang thuật ngữ chuẩn của từng ngành (`DOCKER`/`SQL`/`API` cho CNTT, `STM32`/`LM358`/`VERILOG` cho KTMT, `PLC-S7`/`SCADA` cho TĐH, `ETABS`/`BIM-3D` cho XDDD, `ECU`/`OBD-II` cho Ô tô, `HYSYS`/`pH-LAB` cho KTHH...).
- **Bộ lọc Chuyên ngành trong Codex**: Tab *Cốt truyện* bổ sung thanh lọc nhanh (`Tất cả`, `💻 Độc quyền CNTT`, `🧩 Độc quyền KTMT`, `⚡ Chiến dịch`, `🗺️ Bản đồ 2D`, `💬 NPC`, `🦋 Cánh bướm`).

## Cập nhật phiên bản v23.0 (Cốt truyện Độc quyền Nhóm Điện: ĐT-VT & TĐH)
- **Nâng quy mô dữ liệu lên 110 Storylets, 21 Kết cục & 24 Thành tựu** (đồng bộ 100% giữa Backend Python, Node Gateway & Offline JS).
- **8 Kịch bản Độc quyền ngành Điện tử - Viễn thông (`shared_data/storylets/majors/dtvt.json`)**:
  - Chiến dịch 3 chặng `📡 ĐT-VT: Anten RF → 5G` (`arc_dtvt_5g`): Đại chiến Trường Điện Từ & Biến đổi Fourier Khu F → Leo sân thượng Khu C đo đồ thị bức xạ Anten vi dải 2.4GHz giữa nắng 38°C → Tối ưu phủ sóng trạm 5G cùng kỹ sư Viettel / VNPT Đà Nẵng.
  - 5 biến cố, cánh bướm & Hotspot 2D: Đứt cầu chì máy hiện sóng Oscilloscope Khu C → 🦋 *Thực tập hiện trường trạm BTS Viettel/VNPT Đà Nẵng*; Lọc nhiễu âm thanh đường Nguyễn Lương Bằng bằng bộ lọc số DSP MATLAB; Hotspot 2D Lab Khu C (hàn mạch khuếch đại & đo méo hài THD); Hotspot 2D Khu E (Hội thảo Vi mạch tương tự Analog IC & cáp quang DWDM).
- **8 Kịch bản Độc quyền ngành Điều khiển & Tự động hóa (`shared_data/storylets/majors/tdh.json`)**:
  - Chiến dịch 3 chặng `🤖 TĐH: PLC → Robocon` (`arc_tdh_robocon`): Đấu nối tủ điện khởi động từ 3 pha Xưởng Khu H (khoảnh khắc thầy gạt cầu dao) → Lập trình PLC Siemens S7-1200 & dây chuyền phân loại SCADA/HMI lúc 2h sáng → Đêm Chung Kết Robocon DUT bùng cháy nhà thi đấu.
  - 5 biến cố, cánh bướm & Hotspot 2D: Đêm vẽ tay Biểu đồ Bode & Quỹ đạo nghiệm số → 🦋 *Kèo bảo trì biến tần & PID tại KCN Hòa Khánh*; Dự án Năng lượng Mặt trời & Lưới điện Thông minh MPPT; Hotspot 2D Xưởng Khu H (đấu tủ điện công nghiệp); Hotspot 2D Gara Robot Khu K (thử cảm biến LiDAR & Servo).
- **2 Kết cục MYTHIC & 2 Thành tựu Độc quyền mới**:
  - `📡 Chuyên Gia Hạ Tầng 5G & Siêu Cao Tần RF` (ĐT-VT) & `🤖 Thủ Lĩnh Robocon & Tự Động Hóa Nhà Máy` (TĐH).
- **Nâng cấp Bộ lọc Codex**: Bổ sung bộ lọc nhanh `📡 Độc quyền ĐT-VT` và `🤖 Độc quyền TĐH` ngay trong tab Cốt truyện của modal Codex.

## Cập nhật phiên bản v24.0 (Cốt truyện Độc quyền Nhóm Cơ khí: Cơ khí Chế tạo & Kỹ thuật Ô tô)
- **Nâng quy mô dữ liệu lên 126 Storylets, 23 Kết cục & 26 Thành tựu** (đồng bộ 100% giữa Backend Python, Node Gateway & Offline JS).
- **8 Kịch bản Độc quyền ngành Kỹ thuật Cơ khí (`shared_data/storylets/majors/ck.json`)**:
  - Chiến dịch 3 chặng `⚙️ Cơ khí: Xưởng H → CNC` (`arc_ck_precision`): Dũa phôi thép sai số < 0.1mm tại Xưởng Nguội - Hàn Khu H → Ôm cuộn bản vẽ Hộp Giảm Tốc 2 cấp khổ A0 xếp hàng hành lang Khu E chờ ký thông bài → Lập trình gia công khuôn dập CNC 5 trục & Thực tập Nhà máy THACO / KCN Liên Chiểu.
  - 5 biến cố, cánh bướm & Hotspot 2D: Lệch dung sai 0.1mm trên máy tiện Khu H → 🦋 *Kèo thiết kế Khuôn ép nhựa & Bản vẽ 3D SolidWorks cho Xưởng Cơ khí Đà Nẵng*; Ác mộng 'lọc máu' Sức Bền Vật Liệu; Hotspot 2D Xưởng Khu H (Thiết kế Ngược & In 3D công nghiệp); Hotspot 2D Khu D (Phòng thí nghiệm kéo nén thép & mô phỏng Phần tử hữu hạn ANSYS).
- **8 Kịch bản Độc quyền ngành Kỹ thuật Ô tô (`shared_data/storylets/majors/ot.json`)**:
  - Chiến dịch 3 chặng `🏎️ Ô tô: Động cơ → Xe EV` (`arc_ot_eco_ev`): Bổ máy Động cơ 4 kỳ tại Xưởng Động lực → Chẩn đoán ECU, OBD-II & mạng CAN-bus bắt bệnh đèn Check Engine → Đua Xe Tiết Kiệm Nhiên Liệu & Dự án Xe Điện EV trước kỹ sư THACO Chu Lai.
  - 5 biến cố, cánh bướm & Hotspot 2D: Lắp ngược thứ tự đánh lửa 1-3-4-2 sát giờ chấm → 🦋 *Thực tập Cố vấn Dịch vụ & Kỹ thuật viên tại Showroom Ô tô Đà Nẵng / THACO*; Chuyên đề Pin Xe Điện EV & Trạm sạc nhanh; Hotspot 2D Xưởng Khu D (Cân chỉnh phanh ABS & Hộp số tự động cắt bổ); Hotspot 2D Gara Khu K (Chế tạo khung gầm khí động học đội Xe Sinh Thái DUT).
- **2 Kết cục MYTHIC & 2 Thành tựu Độc quyền mới**:
  - `⚙️ Bậc Thầy Chế Tạo Máy & Khuôn Mẫu Miền Trung` (CK) & `🏎️ Kỹ Sư Trưởng Động Lực & Xe Điện (EV)` (OT).
- **Nâng cấp Bộ lọc Codex**: Bổ sung bộ lọc nhanh `⚙️ Độc quyền Cơ khí` và `🏎️ Độc quyền Ô tô` ngay trong tab Cốt truyện, cập nhật poster **DUT Wrapped v24**.

## Cập nhật phiên bản v25.0 (Hoàn thiện Đủ 8/8 Ngành: XDDD, KTHH & Đồ án Liên ngành)
- **Hoàn tất lộ trình chuyên ngành với 148 Storylets, 25 Kết cục & 29 Thành tựu** (đủ 8/8 ngành có Chiến dịch 3 chặng độc quyền, biến cố đặc sản, Hotspot 2D, Kết cục MYTHIC & Thành tựu riêng, đồng bộ 100% Backend Python, Node Gateway & Offline JS).
- **8 Kịch bản Độc quyền ngành Kỹ thuật Xây dựng (`shared_data/storylets/majors/xddd.json`)**:
  - Chiến dịch 3 chặng `🏗️ XDDD: Trắc địa → Chống bão` (`arc_xddd_storm_tower`): Thực tập Trắc địa nắng 38°C sân Khu A (cân máy kinh vĩ khép vòng < 2mm) → Bão Đồ án BTCT & ETABS/BIM Revit lúc 2h sáng → Công trường Tòa nhà ven biển Mỹ Khê nghiệm thu cốt thép nút khung trước áp thấp nhiệt đới.
  - 5 biến cố, cánh bướm & Hotspot 2D: Nén mẫu bê tông Khu C vỡ sớm chưa đạt mác → 🦋 *Kèo bóc tách khối lượng & dựng mô hình BIM Revit cho Công ty Xây dựng Đà Nẵng*; Đêm chiến đấu Cơ Học Kết Cấu; Hotspot 2D hành lang Khu F (treo bản vẽ A1 thông bài); Hotspot 2D sân Khu A (Flycam khảo sát UAV-BIM 3D).
- **8 Kịch bản Độc quyền ngành Kỹ thuật Hóa học & Thực phẩm (`shared_data/storylets/majors/kthh.json`)**:
  - Chiến dịch 3 chặng `🧪 Hóa/TP: Chuẩn độ → Dung Quất` (`arc_kthh_process`): Phòng Lab Khu C nín thở canh giọt chuẩn độ màu hồng phớt → Đồ án Tháp Chưng Cất khổ A1 & xử lý ngập lụt đĩa trên Aspen HYSYS → Thực tập Nhà máy Lọc dầu Dung Quất & kiểm nghiệm chuẩn ISO/HACCP.
  - 5 biến cố, cánh bướm & Hotspot 2D: Nghiên cứu Phát triển Sản phẩm Trà thảo mộc & Snack dinh dưỡng → 🦋 *Top Khởi nghiệp Sản phẩm Thực phẩm Xanh Đà Nẵng*; Áo blouse trắng & cân phân tích 4 chữ số thập phân; Hotspot 2D Lab Khu C (soi vi sinh & đo pH/COD); Hotspot 2D Khu L (chứng chỉ HACCP / ISO 22000).
- **6 Sự kiện Đồ án Liên ngành 8 Khoa (`shared_data/storylets/interdisciplinary.json`)**:
  - *Nông nghiệp Thông minh Hòa Vang* (CNTT × KTMT × TĐH × Hóa/TP), *Xe Điện Tự Hành Mini Sân Trường* (Ô tô × Cơ khí × KTMT × CNTT), *Tòa Nhà Xanh Chống Bão Mỹ Khê* (Xây dựng × TĐH × ĐT-VT), *Dây Chuyền Đóng Gói Đặc Sản Tự Động* (Hóa/TP × Cơ khí × TĐH), *Drone Cứu Hộ Mùa Bão Miền Trung* (ĐT-VT × KTMT × Cơ khí × CNTT) và *Đêm Chung Kết Liên Quân 8 Khoa tại Hội Trường F*.
- **2 Kết cục MYTHIC & 3 Thành tựu mới**:
  - `🏗️ Chỉ Huy Trưởng Công Trình Chịu Bão Đà Nẵng` (XDDD), `🧪 Kỹ Sư Công Nghệ Quy Trình & Thực Phẩm Xanh` (KTHH), cùng 3 thành tựu *Chỉ Huy Trưởng Chống Bão DUT*, *Bậc Thầy Chuẩn Độ & Quy Trình* và *Cầu Nối Liên Ngành 8 Khoa*.
- **Codex Chuyên ngành Hoàn chỉnh**: Thanh lọc nhanh đầy đủ cả 8 ngành (`CNTT`, `KTMT`, `DTVT`, `TDH`, `CK`, `OT`, `XDDD`, `KTHH`) + `🤝 Liên ngành 8 Khoa`, cập nhật poster **DUT Wrapped v25**.

## 🚀 Hướng dẫn Deploy lên Render (v25.1 Render-Ready)
Dự án đã tích hợp sẵn **`Dockerfile`**, **`render.yaml`**, **`package.json`**, **`.gitignore`** và **`scripts/render_build.js`**.

### Cách 1 (Khuyên dùng — 1 cú nhấp qua Render Blueprint / Docker):
Đảm bảo chạy đủ **Node.js Gateway + Python 3 AI Story Service + C++17 Seeded RNG** trong cùng 1 container miễn phí trên Render:
1. Giải nén thư mục `dut_life_simulator`, đẩy toàn bộ file bên trong lên một repository **GitHub** (lưu ý `package.json`, `Dockerfile`, `render.yaml` nằm ngay thư mục gốc của repo).
2. Vào [Render Dashboard](https://dashboard.render.com/) → chọn **New + → Blueprint** (hoặc **Web Service → Runtime: Docker**).
3. Chọn repo GitHub của bạn → Render tự đọc `render.yaml` / `Dockerfile`, tự cài Python 3 + biên dịch C++17 RNG và kiểm tra sẵn sàng qua `/healthz`.

### Cách 2 (Manual Web Service — Runtime: Node):
Nếu muốn tạo **New Web Service** bằng môi trường **Node** trực tiếp trên Render:
- **Build Command**: `npm run build`
- **Start Command**: `npm start`
- **Health Check Path**: `/healthz`
- *(Tùy chọn)* Nếu gắn thêm **Render Persistent Disk** để giữ `saves.json` không mất khi ngủ đông, thêm biến môi trường `SAVE_DIR=/var/data`. Trên gói Free chưa gắn Disk, người chơi cũng có thể chọn chế độ **Offline độc lập** ngay trên web để lưu vĩnh viễn trên trình duyệt.

## Cập nhật phiên bản v26.0 (Giao diện Không Cuộn + Mobile App UX + Khóa chặt Sự kiện Người yêu)
- **Giao diện Desktop Không Cuộn (`100dvh` Fixed Viewport)**:
  - Khóa gọn toàn bộ 3 cột trong đúng 1 khung màn hình khi vào game, không phải cuộn trang lên/xuống.
  - Cột trái chia **3 Tab nội bộ** (`📊 Chỉ số`, `👥 Quan hệ & NPC`, `🏆 Hành trình`) kèm lưới thanh chỉ số `2×2` siêu gọn.
  - Cột giữa dồn diện tích cho **Khung Sự kiện**; **Nhật ký sinh viên** rút gọn 2–3 dòng mới nhất kèm nút **`📖 Xem đầy đủ`** mở Modal toàn bộ lịch sử.
  - Cột phải (**Đời thường**) xếp **lưới 2 cột** gọn gàng, thao tác 1 cú nhấp chuột không cần kéo trang.
- **Tích hợp Trải nghiệm Mobile hoàn chỉnh (`≤ 960px`)**:
  - **Sticky Mini-HUD** trên cùng luôn hiển thị nhanh `Kỳ • Ví tiền • ❤️SK • 📘HL • 🔥AL • 🎓TC`.
  - **Bottom Navigation Bar 4 tab** (`🎯 Sự kiện` kèm chấm báo sự kiện mới, `⚡ Hoạt động`, `🎓 Hồ sơ`, `📜 Nhật ký`) tự động chuyển sang tab Sự kiện khi gặp NPC hoặc mở cốt truyện mới.
  - **Bản đồ 2D cho Mobile**: Hỗ trợ **chạm 2 ngón phóng to/thu nhỏ (Pinch-to-Zoom)** và thu gọn bảng Sự kiện / Chọn khu thành 2 nút bật tắt (`🎯 Sự kiện`, `🗺️ Khu`) để bản đồ luôn thoáng trên màn hình dọc.
- **Khóa chặt Logic Sự kiện Người yêu (Strict Partner Gate — Python + Offline + JSON)**:
  - Sửa triệt để hàm `is_ued_partner` và toàn bộ sự kiện đặc biệt DUT ❤️ UED, ăn mừng qua môn, sự kiện Năm 3, tạch VSTEP, có bầu, chia tay và hiệu ứng cánh bướm tình cảm: **chỉ kích hoạt khi nhân vật thực sự đang có người yêu (`partner_school` khác rỗng)**.
  - Khi chia tay (`breakup` / `clear_partner`), tự động dọn sạch các sự kiện cánh bướm tình cảm đang hẹn giờ; cập nhật nhãn khu vực UED trên Bản đồ 2D theo đúng trạng thái tình cảm.
- **Giữ nguyên đầy đủ cấu hình Render** (`Dockerfile`, `render.yaml`, `package.json`, `/healthz`).

## Cập nhật phiên bản v26.1 (Mobile Touch Polish, 2D Pinch/Tap, Phím tắt Desktop & Render 4/4 Service)
- **Tối ưu Mobile Touch & Swipe mượt như App**:
  - Hỗ trợ **vuốt ngang chuyển giữa 4 tab chính** (`Sự kiện ↔ Hoạt động ↔ Hồ sơ ↔ Nhật ký`).
  - Màn hình Nhập học trên điện thoại chuyển danh sách 6 Xuất thân thành **thanh trượt ngang (`scroll-snap`)** gọn mắt, không cần kéo dài.
  - Bổ sung meta `viewport-fit=cover` + `apple-mobile-web-app-capable` để thêm ra màn hình chính điện thoại chạy toàn màn hình.
  - Chuyển 2 Mini-game (`Săn Tín Chỉ` & `Gỡ Bug PBL`) sang sự kiện **`pointerdown` độ trễ 0ms** giúp bấm cực nhạy trên màn hình cảm ứng.
- **Nâng cấp Bản đồ 2D cảm ứng (`map2d.js`, `map2d.css`)**:
  - Bổ sung **giới hạn kéo bản đồ (`clampPan`)** không bao giờ kéo lạc khỏi khung nhìn, **chạm dính khu vực (`Tap-to-Zone`)**, **nhấn đúp phóng to/thu nhỏ (`Double-Tap Zoom`)**, nút `×` đóng nhanh bảng drawer mobile và tự đóng drawer khi chạm vào bản đồ.
- **Tối ưu Laptop `1366×768` & Phím tắt Desktop**:
  - Thêm chế độ siêu gọn cho màn hình chiều cao `≤ 790px` để không bị cuộn trang trên laptop HD.
  - Phím tắt nhanh trên máy tính: **`1` / `2` / `3`** chọn phương án sự kiện, **`Enter`** sang giai đoạn tiếp theo, **`M`** mở nhanh Bản đồ 2D.
- **Render Full 4/4 Service (`Dockerfile` + `scripts/render_build.js`)**:
  - Tích hợp cài đặt **`rustc`** ngay trong `Dockerfile` và hỗ trợ `RUST_PORT` trong `core_rust/src/main.rs` để bật xanh đủ cả **4/4 service** (*Node Gateway + Rust Core + C++17 RNG + Python AI*) khi deploy trên Render!

## Cập nhật phiên bản v26.2 (Tinh gọn giao diện trung tâm & Thẻ sinh viên)
- **Bỏ thanh Lộ trình tuyến tính (`K1..K9`)** ở cột giữa để giao diện thoáng và ít nhiễu hơn.
- **Đưa thanh Nhật ký sinh viên lên trên cùng cột giữa** (ngay phía trên khung Sự kiện) để tiện theo dõi diễn biến mới nhất ngay trong tầm mắt mà không cần cuộn trang.
- **Ẩn 4 nhãn phụ trên Thẻ sinh viên** (*Xuất thân KTX DUT*, *Bối cảnh niên khóa*, *Thời tiết/Khung giờ* và *#World Seed*) giúp thẻ sinh viên gọn gàng, sạch mắt hơn (mọi cơ chế xuất thân, thời tiết, bối cảnh & seed vẫn hoạt động đầy đủ ở hậu trường).

## Cập nhật phiên bản v26.3 (Tab Nhật ký nâng cấp thay thế Hành trình)
- **Chuyển Nhật ký sinh viên thành tab `📜 Nhật ký` thay thế `🏆 Hành trình`** ở cột trái (cùng bộ đếm số dòng nhật ký trực tiếp), giải phóng toàn bộ chiều cao cột giữa cho Khung Sự kiện rộng thoáng.
- **Nâng cấp thanh Nhật ký toàn diện**:
  - **5 bộ lọc nhanh**: `Tất cả`, `⭐ Tốt`, `⚠️ Cảnh báo`, `⚡ Hoạt động` và `🏆 Chiến dịch` (tích hợp xem Chiến dịch nhiều chặng, Dấu ấn cốt truyện và Lối tắt nhanh ngay bên trong).
  - **Ô tìm kiếm tức thì (`🔍 Lọc nhanh nhật ký...`)** lọc nhật ký theo từ khóa môn học/sự kiện.
  - **Thẻ Nhật ký thế hệ mới**: Tự tách nhãn ngữ cảnh (`[Kỳ X]`, `[Hành động]`, `[Học phí]`, `[Tổng kết kỳ]`, `[Tri kỷ NPC ★]`...), gắn biểu tượng phân loại màu sắc rõ ràng và huy hiệu **`MỚI`** cho dòng mới nhất.
- **Tương thích mượt cả Desktop & Mobile**: Tab `📜 Nhật ký` dưới thanh Bottom Nav trên điện thoại mở toàn màn hình Nhật ký kèm bộ lọc, ô tìm kiếm và 3 phím tắt nhanh (Bản đồ 2D, Codex, Timeline).

## Cập nhật phiên bản v26.4 (Tinh chỉnh Học vụ/Tài chính, Căn chỉnh Khung cốt truyện & List Đời thường)
- **Đơn giản hóa bảng Học vụ & Tài chính**: Gom **Ví tiền**, **GPA** và **VSTEP** thành 1 dải 3 ô gọn gàng; gộp **Tín chỉ (`0 / 150`)** thẳng vào thanh tiến độ mảnh không còn bị lặp; thu gọn **Nợ môn** thành 1 hàng tối giản.
- **Căn chỉnh lại Khung Cốt truyện sát lên trên**: Sửa lỗi `justify-content: center` khiến khung sự kiện bị đẩy lệch xuống giữa cột — toàn bộ tiêu đề, mô tả và lựa chọn giờ bám sát trên cùng, thẳng hàng ngay ngắn với cột trái và cột phải.
- **Chuyển tab Đời thường sang dạng danh sách dọc (List)**: Bỏ kiểu chia 2 ô chật hẹp, chuyển toàn bộ hoạt động trong tab **Đời thường** về danh sách dọc 1 cột đồng nhất, thẻ giới hạn lượt (`Còn X/Y`) căn phải gọn gàng dễ nhìn.

## Cập nhật phiên bản v26.5 (Sửa lỗi nhảy Tab Đời thường + Hệ thống Lưu Game & Codex cho Render Free)
- **Sửa triệt để lỗi tab Đời thường bị dính sang tab Quan hệ / Học vụ / Đỏ đen**:
  - Loại bỏ `display: flex !important` ghi đè class `.hidden` trên `#tab-life` và bổ sung quy tắc bảo vệ `.tab-pane.hidden` / `.left-pane.hidden { display: none !important; }` để các tab chuyển đổi sạch sẽ 100%.
- **Hệ thống Lưu Game & Bảo vệ Tiến trình Codex cho Render gói Free (`💾 Save`)**:
  - **Tự động Sao lưu & Tự phục hồi lên Render (`POST /api/game/restore`)**: Sau mỗi lượt chơi, toàn bộ trạng thái hồ sơ được tự động lưu bản sao trên trình duyệt (`localStorage`). Nếu Render Free ngủ đông sau 15 phút và xóa mất `saves.json` trên server, game sẽ **tự động đồng bộ lại hồ sơ từ trình duyệt lên Render** ngay khi bạn bấm tiếp tục hoặc chọn hành động kế tiếp — không bị mất game!
  - **3 Ô Lưu Game trên trình duyệt (Save Slots 1–3)**: Lưu nhiều nhân vật / ngành khác nhau để thử nghiệm, tải lại bất kỳ lúc nào ở cả chế độ Render Online lẫn Offline.
  - **Xuất / Nhập File Backup (`.json`) & Mã Save nhanh (`DUTSAVE1:...`)**: Lưu trọn bộ **Hồ sơ đang chơi + 3 Ô lưu + Toàn bộ Codex (25 Kết cục, 29 Thành tựu, 148 Cốt truyện)** để chuyển tiến trình qua lại giữa Máy tính ↔ Điện thoại hoặc giữ vĩnh viễn kể cả khi xóa cache trình duyệt (tự động gộp Codex không bị mất thành tựu cũ).
