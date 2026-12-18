window.DUTOfflineEngine = (function () {
  const STORAGE_KEY = "dut_life_offline_saves_v1";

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

  const MAJORS = {"CNTT": {"code": "CNTT", "name": "Công nghệ Thông tin (Khoa CNTT - DUT)", "max_semesters": 8, "required_credits": 150, "tuition": 8500000, "start_bonus": {"smarts": 60, "health": 76, "happiness": 76}, "curriculum": {"1": [{"name": "Giải tích 1", "credits": 3}, {"name": "Đại số tuyến tính", "credits": 3}, {"name": "Nhập môn Lập trình C/C++", "credits": 3}, {"name": "Triết học Mác-Lênin", "credits": 3}, {"name": "Pháp luật đại cương", "credits": 2}, {"name": "Giáo dục QP&AN (Hòa Khánh)", "credits": 3}, {"name": "Giáo dục Thể chất 1", "credits": 2}], "2": [{"name": "Giải tích 2", "credits": 3}, {"name": "Toán rời rạc", "credits": 3}, {"name": "Vật lý đại cương", "credits": 3}, {"name": "Kỹ thuật lập trình & PBL1", "credits": 3}, {"name": "Kinh tế chính trị Mác-Lênin", "credits": 2}, {"name": "Nhập môn Khoa CNTT", "credits": 2}, {"name": "Giáo dục Thể chất 2", "credits": 2}], "3": [{"name": "Cấu trúc dữ liệu & Giải thuật", "credits": 4}, {"name": "Lập trình hướng đối tượng (C++/Java)", "credits": 3}, {"name": "Kiến trúc máy tính", "credits": 3}, {"name": "Xác suất thống kê", "credits": 3}, {"name": "PBL2 - Đồ án Cơ sở Lập trình", "credits": 2}, {"name": "Chủ nghĩa xã hội khoa học", "credits": 2}, {"name": "Tiếng Anh chuyên ngành CNTT", "credits": 3}], "4": [{"name": "Hệ điều hành", "credits": 3}, {"name": "Cơ sở dữ liệu", "credits": 3}, {"name": "Mạng máy tính", "credits": 3}, {"name": "Công nghệ phần mềm", "credits": 3}, {"name": "PBL3 - Đồ án Công nghệ PM", "credits": 3}, {"name": "Lịch sử Đảng CSVN", "credits": 2}, {"name": "Kỹ năng mềm & Làm việc nhóm", "credits": 2}], "5": [{"name": "Lập trình Web chuyên sâu", "credits": 3}, {"name": "Lập trình di động", "credits": 3}, {"name": "Phân tích & Thiết kế giải thuật", "credits": 3}, {"name": "PBL4 - Hệ điều hành & Mạng", "credits": 3}, {"name": "Tư tưởng Hồ Chí Minh", "credits": 2}, {"name": "An toàn thông tin", "credits": 2}, {"name": "Lập trình song song & Phân tán", "credits": 3}], "6": [{"name": "Trí tuệ nhân tạo (AI)", "credits": 3}, {"name": "Học máy (Machine Learning)", "credits": 3}, {"name": "Điện toán đám mây (Cloud)", "credits": 3}, {"name": "PBL5 - Kỹ thuật Máy tính / AI", "credits": 3}, {"name": "Phân tích dữ liệu lớn", "credits": 2}, {"name": "DevOps & Triển khai hệ thống", "credits": 3}, {"name": "Phát triển ứng dụng IoT", "credits": 2}], "7": [{"name": "Xử lý ảnh & Thị giác máy tính", "credits": 3}, {"name": "Kiểm thử & Đảm bảo chất lượng PM", "credits": 3}, {"name": "PBL6 - Đồ án Chuyên ngành CNTT", "credits": 3}, {"name": "Thực tập doanh nghiệp (FPT Complex)", "credits": 4}, {"name": "Khởi nghiệp & Đổi mới sáng tạo", "credits": 3}, {"name": "Tối ưu hóa hệ thống", "credits": 3}], "8": [{"name": "Chuyên đề Công nghệ mới", "credits": 2}, {"name": "Quản trị dự án phần mềm", "credits": 2}, {"name": "Đồ án Tốt nghiệp CNTT", "credits": 10}, {"name": "Seminar Chuyên ngành CNTT", "credits": 3}]}, "projects": ["PBL1 - Dự án Lập trình tính toán (2 TC)", "PBL3 - Đồ án Công nghệ phần mềm (3 TC)", "PBL4 - Đồ án Hệ thống & Mạng (3 TC)", "PBL6 - Đồ án Chuyên ngành (3 TC)", "Đồ án Tốt nghiệp CNTT (10 TC)"], "subjects": ["Giải tích 1 (3 TC)", "Đại số tuyến tính (3 TC)", "Nhập môn Lập trình C/C++ (3 TC)", "Triết học Mác-Lênin (3 TC)", "Pháp luật đại cương (2 TC)", "Giáo dục QP&AN (Hòa Khánh) (3 TC)", "Giáo dục Thể chất 1 (2 TC)", "Giải tích 2 (3 TC)", "Toán rời rạc (3 TC)", "Vật lý đại cương (3 TC)", "Kỹ thuật lập trình & PBL1 (3 TC)", "Kinh tế chính trị Mác-Lênin (2 TC)", "Nhập môn Khoa CNTT (2 TC)", "Giáo dục Thể chất 2 (2 TC)", "Cấu trúc dữ liệu & Giải thuật (4 TC)", "Lập trình hướng đối tượng (C++/Java) (3 TC)", "Kiến trúc máy tính (3 TC)", "Xác suất thống kê (3 TC)", "PBL2 - Đồ án Cơ sở Lập trình (2 TC)", "Chủ nghĩa xã hội khoa học (2 TC)", "Tiếng Anh chuyên ngành CNTT (3 TC)", "Hệ điều hành (3 TC)", "Cơ sở dữ liệu (3 TC)", "Mạng máy tính (3 TC)", "Công nghệ phần mềm (3 TC)", "PBL3 - Đồ án Công nghệ PM (3 TC)", "Lịch sử Đảng CSVN (2 TC)", "Kỹ năng mềm & Làm việc nhóm (2 TC)", "Lập trình Web chuyên sâu (3 TC)", "Lập trình di động (3 TC)", "Phân tích & Thiết kế giải thuật (3 TC)", "PBL4 - Hệ điều hành & Mạng (3 TC)", "Tư tưởng Hồ Chí Minh (2 TC)", "An toàn thông tin (2 TC)", "Lập trình song song & Phân tán (3 TC)", "Trí tuệ nhân tạo (AI) (3 TC)", "Học máy (Machine Learning) (3 TC)", "Điện toán đám mây (Cloud) (3 TC)", "PBL5 - Kỹ thuật Máy tính / AI (3 TC)", "Phân tích dữ liệu lớn (2 TC)", "DevOps & Triển khai hệ thống (3 TC)", "Phát triển ứng dụng IoT (2 TC)", "Xử lý ảnh & Thị giác máy tính (3 TC)", "Kiểm thử & Đảm bảo chất lượng PM (3 TC)", "PBL6 - Đồ án Chuyên ngành CNTT (3 TC)", "Thực tập doanh nghiệp (FPT Complex) (4 TC)", "Khởi nghiệp & Đổi mới sáng tạo (3 TC)", "Tối ưu hóa hệ thống (3 TC)", "Chuyên đề Công nghệ mới (2 TC)", "Quản trị dự án phần mềm (2 TC)", "Đồ án Tốt nghiệp CNTT (10 TC)", "Seminar Chuyên ngành CNTT (3 TC)"]}, "KTMT": {"code": "KTMT", "name": "Kỹ thuật Máy tính (Hệ thống nhúng & Vi mạch)", "max_semesters": 9, "required_credits": 150, "tuition": 8600000, "start_bonus": {"smarts": 58, "health": 78, "happiness": 75}, "curriculum": {"1": [{"name": "Giải tích 1", "credits": 3}, {"name": "Đại số tuyến tính", "credits": 3}, {"name": "Vật lý đại cương 1", "credits": 3}, {"name": "Nhập môn Lập trình C++", "credits": 3}, {"name": "Triết học Mác-Lênin", "credits": 3}, {"name": "Giáo dục QP&AN (Hòa Khánh)", "credits": 3}, {"name": "Giáo dục Thể chất 1", "credits": 1}], "2": [{"name": "Giải tích 2", "credits": 3}, {"name": "Vật lý đại cương 2 & Thí nghiệm", "credits": 3}, {"name": "Kỹ thuật số (Logic số)", "credits": 3}, {"name": "Mạch điện cơ bản", "credits": 3}, {"name": "Kinh tế chính trị Mác-Lênin", "credits": 2}, {"name": "PBL1 - Mạch điện tử cơ bản", "credits": 2}, {"name": "Giáo dục Thể chất 2", "credits": 2}], "3": [{"name": "Cấu trúc dữ liệu & Giải thuật", "credits": 3}, {"name": "Điện tử tương tự & Mô phỏng Proteus", "credits": 3}, {"name": "Thiết kế mạch in PCB", "credits": 2}, {"name": "Xác suất thống kê", "credits": 3}, {"name": "Kiến trúc máy tính", "credits": 3}, {"name": "Chủ nghĩa xã hội khoa học", "credits": 2}, {"name": "Tiếng Anh chuyên ngành KTMT", "credits": 3}], "4": [{"name": "Vi xử lý & Vi điều khiển (STM32/ARM)", "credits": 4}, {"name": "Hệ điều hành nhúng (Linux)", "credits": 3}, {"name": "Lập trình hướng đối tượng", "credits": 3}, {"name": "PBL2 - Thiết kế mạch & Vi điều khiển", "credits": 3}, {"name": "Lịch sử Đảng CSVN", "credits": 2}, {"name": "Kỹ năng giao tiếp kỹ sư", "credits": 2}], "5": [{"name": "Thiết kế hệ thống số (FPGA / Verilog)", "credits": 3}, {"name": "Mạng máy tính & Truyền thông", "credits": 3}, {"name": "Xử lý tín hiệu số (DSP)", "credits": 3}, {"name": "PBL3 - Hệ thống nhúng & IoT", "credits": 3}, {"name": "Tư tưởng Hồ Chí Minh", "credits": 2}, {"name": "Lập trình nhúng nâng cao", "credits": 3}], "6": [{"name": "Thiết kế Vi mạch số (VLSI / ASIC)", "credits": 3}, {"name": "Hệ thống thời gian thực (RTOS)", "credits": 3}, {"name": "Trí tuệ nhân tạo biên (Edge AI)", "credits": 3}, {"name": "PBL4 - Thiết kế Hệ thống Máy tính", "credits": 3}, {"name": "An toàn hệ thống nhúng", "credits": 2}, {"name": "Thiết kế hệ thống số nâng cao", "credits": 3}], "7": [{"name": "Kiến trúc SoC & Vi mạch bán dẫn", "credits": 3}, {"name": "Robotics & Cảm biến thông minh", "credits": 3}, {"name": "PBL5 - Đồ án Vi mạch / Nhúng", "credits": 3}, {"name": "Thực tập Khu Công nghệ cao ĐN", "credits": 4}, {"name": "Chuẩn đoán & Kiểm thử bo mạch", "credits": 3}], "8": [{"name": "Kiểm chứng thiết kế phần cứng", "credits": 3}, {"name": "Chuyên đề Kỹ thuật Máy tính", "credits": 3}, {"name": "PBL6 - Dự án Tổng hợp KTMT", "credits": 3}, {"name": "Thiết kế Vi mạch hỗn hợp", "credits": 3}, {"name": "Đạo đức & Pháp lý Kỹ sư", "credits": 3}], "9": [{"name": "Quản trị dự án kỹ thuật", "credits": 2}, {"name": "Đồ án Tốt nghiệp Kỹ sư KTMT", "credits": 10}]}, "projects": ["PBL1 - Hàn mạch & PCB Proteus (2 TC)", "PBL2 - Vi điều khiển STM32 (3 TC)", "PBL3 - Hệ thống Nhúng & IoT (3 TC)", "PBL5 - Thiết kế FPGA/SoC (3 TC)", "Đồ án Tốt nghiệp Kỹ sư KTMT (10 TC)"], "subjects": ["Giải tích 1 (3 TC)", "Đại số tuyến tính (3 TC)", "Vật lý đại cương 1 (3 TC)", "Nhập môn Lập trình C++ (3 TC)", "Triết học Mác-Lênin (3 TC)", "Giáo dục QP&AN (Hòa Khánh) (3 TC)", "Giáo dục Thể chất 1 (1 TC)", "Giải tích 2 (3 TC)", "Vật lý đại cương 2 & Thí nghiệm (3 TC)", "Kỹ thuật số (Logic số) (3 TC)", "Mạch điện cơ bản (3 TC)", "Kinh tế chính trị Mác-Lênin (2 TC)", "PBL1 - Mạch điện tử cơ bản (2 TC)", "Giáo dục Thể chất 2 (2 TC)", "Cấu trúc dữ liệu & Giải thuật (3 TC)", "Điện tử tương tự & Mô phỏng Proteus (3 TC)", "Thiết kế mạch in PCB (2 TC)", "Xác suất thống kê (3 TC)", "Kiến trúc máy tính (3 TC)", "Chủ nghĩa xã hội khoa học (2 TC)", "Tiếng Anh chuyên ngành KTMT (3 TC)", "Vi xử lý & Vi điều khiển (STM32/ARM) (4 TC)", "Hệ điều hành nhúng (Linux) (3 TC)", "Lập trình hướng đối tượng (3 TC)", "PBL2 - Thiết kế mạch & Vi điều khiển (3 TC)", "Lịch sử Đảng CSVN (2 TC)", "Kỹ năng giao tiếp kỹ sư (2 TC)", "Thiết kế hệ thống số (FPGA / Verilog) (3 TC)", "Mạng máy tính & Truyền thông (3 TC)", "Xử lý tín hiệu số (DSP) (3 TC)", "PBL3 - Hệ thống nhúng & IoT (3 TC)", "Tư tưởng Hồ Chí Minh (2 TC)", "Lập trình nhúng nâng cao (3 TC)", "Thiết kế Vi mạch số (VLSI / ASIC) (3 TC)", "Hệ thống thời gian thực (RTOS) (3 TC)", "Trí tuệ nhân tạo biên (Edge AI) (3 TC)", "PBL4 - Thiết kế Hệ thống Máy tính (3 TC)", "An toàn hệ thống nhúng (2 TC)", "Thiết kế hệ thống số nâng cao (3 TC)", "Kiến trúc SoC & Vi mạch bán dẫn (3 TC)", "Robotics & Cảm biến thông minh (3 TC)", "PBL5 - Đồ án Vi mạch / Nhúng (3 TC)", "Thực tập Khu Công nghệ cao ĐN (4 TC)", "Chuẩn đoán & Kiểm thử bo mạch (3 TC)", "Kiểm chứng thiết kế phần cứng (3 TC)", "Chuyên đề Kỹ thuật Máy tính (3 TC)", "PBL6 - Dự án Tổng hợp KTMT (3 TC)", "Thiết kế Vi mạch hỗn hợp (3 TC)", "Đạo đức & Pháp lý Kỹ sư (3 TC)", "Quản trị dự án kỹ thuật (2 TC)", "Đồ án Tốt nghiệp Kỹ sư KTMT (10 TC)"]}, "DTVT": {"code": "DTVT", "name": "Kỹ thuật Điện tử - Viễn thông", "max_semesters": 9, "required_credits": 150, "tuition": 8600000, "start_bonus": {"smarts": 57, "health": 78, "happiness": 76}, "curriculum": {"1": [{"name": "Giải tích 1", "credits": 3}, {"name": "Đại số tuyến tính", "credits": 3}, {"name": "Vật lý đại cương 1", "credits": 3}, {"name": "Triết học Mác-Lênin", "credits": 3}, {"name": "Pháp luật đại cương", "credits": 2}, {"name": "Giáo dục QP&AN (Hòa Khánh)", "credits": 3}, {"name": "Giáo dục Thể chất 1", "credits": 2}], "2": [{"name": "Giải tích 2", "credits": 3}, {"name": "Vật lý đại cương 2", "credits": 3}, {"name": "Lập trình C cho kỹ thuật", "credits": 3}, {"name": "Lý thuyết mạch điện", "credits": 3}, {"name": "Kinh tế chính trị Mác-Lênin", "credits": 2}, {"name": "Thực hành đo lường điện tử", "credits": 2}, {"name": "Giáo dục Thể chất 2", "credits": 2}], "3": [{"name": "Điện tử tương tự", "credits": 3}, {"name": "Kỹ thuật số", "credits": 3}, {"name": "Tín hiệu và Hệ thống", "credits": 3}, {"name": "Trường điện từ", "credits": 3}, {"name": "Xác suất thống kê", "credits": 3}, {"name": "Chủ nghĩa xã hội khoa học", "credits": 2}, {"name": "Tiếng Anh chuyên ngành ĐT-VT", "credits": 3}], "4": [{"name": "Xử lý tín hiệu số (DSP)", "credits": 3}, {"name": "Thông tin tương tự & Số", "credits": 4}, {"name": "Vi điều khiển ứng dụng", "credits": 3}, {"name": "PBL1 - Mạch điện tử ứng dụng", "credits": 2}, {"name": "Lịch sử Đảng CSVN", "credits": 2}, {"name": "Kỹ thuật đo lường & Cảm biến", "credits": 3}], "5": [{"name": "Anten và Truyền sóng", "credits": 3}, {"name": "Kỹ thuật siêu cao tần (RF)", "credits": 3}, {"name": "Thông tin quang", "credits": 3}, {"name": "PBL2 - Hệ thống Viễn thông", "credits": 3}, {"name": "Tư tưởng Hồ Chí Minh", "credits": 2}, {"name": "Kỹ thuật truyền số liệu", "credits": 3}], "6": [{"name": "Mạng viễn thông & 5G", "credits": 3}, {"name": "Thiết kế Vi mạch tương tự (IC)", "credits": 3}, {"name": "Xử lý ảnh & Audio số", "credits": 3}, {"name": "PBL3 - Thiết kế Hệ thống ĐT-VT", "credits": 3}, {"name": "Hệ thống thông tin vệ tinh", "credits": 3}], "7": [{"name": "Thông tin di động thế hệ mới", "credits": 3}, {"name": "Hệ thống IoT & Mạng cảm biến", "credits": 3}, {"name": "PBL4 - Dự án Vi mạch / Viễn thông", "credits": 3}, {"name": "Thực tập Viettel / VNPT Đà Nẵng", "credits": 4}, {"name": "Tối ưu mạng di động 5G", "credits": 3}], "8": [{"name": "Độ tin cậy & Tương thích điện từ", "credits": 3}, {"name": "Chuyên đề Công nghệ bán dẫn", "credits": 3}, {"name": "PBL5 - Tổng hợp chuyên ngành", "credits": 3}, {"name": "Thiết kế mạch RF ứng dụng", "credits": 4}, {"name": "Quản trị dự án Viễn thông", "credits": 3}], "9": [{"name": "Đạo đức nghề nghiệp kỹ sư", "credits": 2}, {"name": "Đồ án Tốt nghiệp Kỹ sư ĐT-VT", "credits": 10}]}, "projects": ["PBL1 - Mạch khuếch đại & Lọc (2 TC)", "PBL2 - Truyền dẫn tín hiệu số (3 TC)", "PBL3 - Anten & Mạch RF (3 TC)", "PBL4 - Thiết kế IC / 5G (3 TC)", "Đồ án Tốt nghiệp ĐT-VT (10 TC)"], "subjects": ["Giải tích 1 (3 TC)", "Đại số tuyến tính (3 TC)", "Vật lý đại cương 1 (3 TC)", "Triết học Mác-Lênin (3 TC)", "Pháp luật đại cương (2 TC)", "Giáo dục QP&AN (Hòa Khánh) (3 TC)", "Giáo dục Thể chất 1 (2 TC)", "Giải tích 2 (3 TC)", "Vật lý đại cương 2 (3 TC)", "Lập trình C cho kỹ thuật (3 TC)", "Lý thuyết mạch điện (3 TC)", "Kinh tế chính trị Mác-Lênin (2 TC)", "Thực hành đo lường điện tử (2 TC)", "Giáo dục Thể chất 2 (2 TC)", "Điện tử tương tự (3 TC)", "Kỹ thuật số (3 TC)", "Tín hiệu và Hệ thống (3 TC)", "Trường điện từ (3 TC)", "Xác suất thống kê (3 TC)", "Chủ nghĩa xã hội khoa học (2 TC)", "Tiếng Anh chuyên ngành ĐT-VT (3 TC)", "Xử lý tín hiệu số (DSP) (3 TC)", "Thông tin tương tự & Số (4 TC)", "Vi điều khiển ứng dụng (3 TC)", "PBL1 - Mạch điện tử ứng dụng (2 TC)", "Lịch sử Đảng CSVN (2 TC)", "Kỹ thuật đo lường & Cảm biến (3 TC)", "Anten và Truyền sóng (3 TC)", "Kỹ thuật siêu cao tần (RF) (3 TC)", "Thông tin quang (3 TC)", "PBL2 - Hệ thống Viễn thông (3 TC)", "Tư tưởng Hồ Chí Minh (2 TC)", "Kỹ thuật truyền số liệu (3 TC)", "Mạng viễn thông & 5G (3 TC)", "Thiết kế Vi mạch tương tự (IC) (3 TC)", "Xử lý ảnh & Audio số (3 TC)", "PBL3 - Thiết kế Hệ thống ĐT-VT (3 TC)", "Hệ thống thông tin vệ tinh (3 TC)", "Thông tin di động thế hệ mới (3 TC)", "Hệ thống IoT & Mạng cảm biến (3 TC)", "PBL4 - Dự án Vi mạch / Viễn thông (3 TC)", "Thực tập Viettel / VNPT Đà Nẵng (4 TC)", "Tối ưu mạng di động 5G (3 TC)", "Độ tin cậy & Tương thích điện từ (3 TC)", "Chuyên đề Công nghệ bán dẫn (3 TC)", "PBL5 - Tổng hợp chuyên ngành (3 TC)", "Thiết kế mạch RF ứng dụng (4 TC)", "Quản trị dự án Viễn thông (3 TC)", "Đạo đức nghề nghiệp kỹ sư (2 TC)", "Đồ án Tốt nghiệp Kỹ sư ĐT-VT (10 TC)"]}, "TDH": {"code": "TDH", "name": "Kỹ thuật Điều khiển & Tự động hóa (Khoa Điện)", "max_semesters": 9, "required_credits": 150, "tuition": 8600000, "start_bonus": {"smarts": 57, "health": 80, "happiness": 75}, "curriculum": {"1": [{"name": "Giải tích 1", "credits": 3}, {"name": "Đại số tuyến tính", "credits": 3}, {"name": "Vật lý đại cương 1", "credits": 3}, {"name": "Hình họa - Vẽ kỹ thuật", "credits": 3}, {"name": "Triết học Mác-Lênin", "credits": 3}, {"name": "Giáo dục QP&AN (Hòa Khánh)", "credits": 3}, {"name": "Giáo dục Thể chất 1", "credits": 2}], "2": [{"name": "Giải tích 2", "credits": 3}, {"name": "Vật lý đại cương 2", "credits": 3}, {"name": "Lập trình C/MATLAB", "credits": 3}, {"name": "Mạch điện 1", "credits": 3}, {"name": "Kinh tế chính trị Mác-Lênin", "credits": 2}, {"name": "Thực tập Điện cơ bản Khu H", "credits": 2}, {"name": "Giáo dục Thể chất 2", "credits": 2}], "3": [{"name": "Mạch điện 2", "credits": 3}, {"name": "Máy điện 1", "credits": 3}, {"name": "Kỹ thuật điện tử", "credits": 3}, {"name": "Đo lường & Cảm biến công nghiệp", "credits": 3}, {"name": "Phương pháp tính", "credits": 2}, {"name": "Chủ nghĩa xã hội khoa học", "credits": 2}, {"name": "Tiếng Anh chuyên ngành Điện - TĐH", "credits": 3}], "4": [{"name": "Lý thuyết Điều khiển Tự động 1", "credits": 4}, {"name": "Điện tử công suất", "credits": 3}, {"name": "Khí cụ điện & Trang bị điện", "credits": 3}, {"name": "PBL1 - Thiết kế mạch điều khiển", "credits": 2}, {"name": "Lịch sử Đảng CSVN", "credits": 2}, {"name": "Vi điều khiển ứng dụng TĐH", "credits": 3}], "5": [{"name": "Lý thuyết Điều khiển Tự động 2", "credits": 3}, {"name": "Điều khiển lập trình PLC (Siemens)", "credits": 4}, {"name": "Truyền động điện", "credits": 3}, {"name": "PBL2 - Hệ thống điều khiển PLC", "credits": 3}, {"name": "Tư tưởng Hồ Chí Minh", "credits": 2}, {"name": "Mô phỏng hệ thống điều khiển", "credits": 3}], "6": [{"name": "Mạng truyền thông công nghiệp", "credits": 3}, {"name": "Hệ thống SCADA & HMI", "credits": 3}, {"name": "Điều khiển quá trình", "credits": 3}, {"name": "PBL3 - Tự động hóa dây chuyền", "credits": 3}, {"name": "Thiết bị đóng cắt & Bảo vệ", "credits": 3}], "7": [{"name": "Robot công nghiệp & Robocon", "credits": 3}, {"name": "Điều khiển thông minh (Fuzzy/AI)", "credits": 3}, {"name": "PBL4 - Hệ thống TĐH tích hợp", "credits": 3}, {"name": "Thực tập Nhà máy KCN Hòa Khánh", "credits": 4}, {"name": "Tích hợp hệ thống IIoT", "credits": 3}], "8": [{"name": "Cung cấp điện nhà máy", "credits": 3}, {"name": "Năng lượng tái tạo & Lưới điện thông minh", "credits": 3}, {"name": "Chuyên đề Tự động hóa", "credits": 2}, {"name": "Kỹ thuật chiếu sáng & Tiết kiệm năng lượng", "credits": 4}, {"name": "Quản trị vận hành nhà máy", "credits": 3}], "9": [{"name": "An toàn điện công nghiệp", "credits": 2}, {"name": "Đồ án Tốt nghiệp Kỹ sư TĐH", "credits": 10}]}, "projects": ["PBL1 - Mạch Điện tử công suất (2 TC)", "PBL2 - Tủ điện & Lập trình PLC (3 TC)", "PBL3 - Dây chuyền SCADA/HMI (3 TC)", "PBL4 - Robot Tự hành / Robocon (3 TC)", "Đồ án Tốt nghiệp Kỹ sư TĐH (10 TC)"], "subjects": ["Giải tích 1 (3 TC)", "Đại số tuyến tính (3 TC)", "Vật lý đại cương 1 (3 TC)", "Hình họa - Vẽ kỹ thuật (3 TC)", "Triết học Mác-Lênin (3 TC)", "Giáo dục QP&AN (Hòa Khánh) (3 TC)", "Giáo dục Thể chất 1 (2 TC)", "Giải tích 2 (3 TC)", "Vật lý đại cương 2 (3 TC)", "Lập trình C/MATLAB (3 TC)", "Mạch điện 1 (3 TC)", "Kinh tế chính trị Mác-Lênin (2 TC)", "Thực tập Điện cơ bản Khu H (2 TC)", "Giáo dục Thể chất 2 (2 TC)", "Mạch điện 2 (3 TC)", "Máy điện 1 (3 TC)", "Kỹ thuật điện tử (3 TC)", "Đo lường & Cảm biến công nghiệp (3 TC)", "Phương pháp tính (2 TC)", "Chủ nghĩa xã hội khoa học (2 TC)", "Tiếng Anh chuyên ngành Điện - TĐH (3 TC)", "Lý thuyết Điều khiển Tự động 1 (4 TC)", "Điện tử công suất (3 TC)", "Khí cụ điện & Trang bị điện (3 TC)", "PBL1 - Thiết kế mạch điều khiển (2 TC)", "Lịch sử Đảng CSVN (2 TC)", "Vi điều khiển ứng dụng TĐH (3 TC)", "Lý thuyết Điều khiển Tự động 2 (3 TC)", "Điều khiển lập trình PLC (Siemens) (4 TC)", "Truyền động điện (3 TC)", "PBL2 - Hệ thống điều khiển PLC (3 TC)", "Tư tưởng Hồ Chí Minh (2 TC)", "Mô phỏng hệ thống điều khiển (3 TC)", "Mạng truyền thông công nghiệp (3 TC)", "Hệ thống SCADA & HMI (3 TC)", "Điều khiển quá trình (3 TC)", "PBL3 - Tự động hóa dây chuyền (3 TC)", "Thiết bị đóng cắt & Bảo vệ (3 TC)", "Robot công nghiệp & Robocon (3 TC)", "Điều khiển thông minh (Fuzzy/AI) (3 TC)", "PBL4 - Hệ thống TĐH tích hợp (3 TC)", "Thực tập Nhà máy KCN Hòa Khánh (4 TC)", "Tích hợp hệ thống IIoT (3 TC)", "Cung cấp điện nhà máy (3 TC)", "Năng lượng tái tạo & Lưới điện thông minh (3 TC)", "Chuyên đề Tự động hóa (2 TC)", "Kỹ thuật chiếu sáng & Tiết kiệm năng lượng (4 TC)", "Quản trị vận hành nhà máy (3 TC)", "An toàn điện công nghiệp (2 TC)", "Đồ án Tốt nghiệp Kỹ sư TĐH (10 TC)"]}, "CK": {"code": "CK", "name": "Kỹ thuật Cơ khí (Chế tạo máy & Cơ điện tử)", "max_semesters": 9, "required_credits": 150, "tuition": 8400000, "start_bonus": {"smarts": 54, "health": 86, "happiness": 76}, "curriculum": {"1": [{"name": "Giải tích 1", "credits": 3}, {"name": "Đại số tuyến tính", "credits": 3}, {"name": "Hình họa - Vẽ kỹ thuật 1", "credits": 3}, {"name": "Vật lý đại cương 1", "credits": 3}, {"name": "Triết học Mác-Lênin", "credits": 3}, {"name": "Giáo dục QP&AN (Hòa Khánh)", "credits": 3}, {"name": "Giáo dục Thể chất 1", "credits": 2}], "2": [{"name": "Giải tích 2", "credits": 3}, {"name": "Cơ học lý thuyết", "credits": 4}, {"name": "Vẽ kỹ thuật AutoCAD/SolidWorks", "credits": 3}, {"name": "Vật liệu học & Xử lý nhiệt", "credits": 3}, {"name": "Kinh tế chính trị Mác-Lênin", "credits": 2}, {"name": "Thực tập Nguội - Hàn Xưởng Khu H", "credits": 2}, {"name": "Giáo dục Thể chất 2", "credits": 2}], "3": [{"name": "Sức bền vật liệu 1", "credits": 3}, {"name": "Nguyên lý máy", "credits": 3}, {"name": "Dung sai & Kỹ thuật đo", "credits": 3}, {"name": "Kỹ thuật gia công cơ khí", "credits": 3}, {"name": "Thực tập Tiện - Phay Xưởng Khu H", "credits": 2}, {"name": "Chủ nghĩa xã hội khoa học", "credits": 2}, {"name": "Tiếng Anh chuyên ngành Cơ khí", "credits": 3}], "4": [{"name": "Chi tiết máy", "credits": 4}, {"name": "Sức bền vật liệu 2", "credits": 3}, {"name": "Thủy lực & Khí nén", "credits": 3}, {"name": "PBL1 - Đồ án Chi tiết máy", "credits": 2}, {"name": "Lịch sử Đảng CSVN", "credits": 2}, {"name": "Kỹ thuật nhiệt cơ bản", "credits": 3}], "5": [{"name": "Công nghệ Chế tạo máy 1", "credits": 3}, {"name": "Máy công cụ & Trang bị công nghệ", "credits": 3}, {"name": "Kỹ thuật CAD/CAM/CNC", "credits": 3}, {"name": "PBL2 - Đồ án Công nghệ CTM", "credits": 3}, {"name": "Tư tưởng Hồ Chí Minh", "credits": 2}, {"name": "Công nghệ hàn & Gia công áp lực", "credits": 3}], "6": [{"name": "Công nghệ Chế tạo máy 2", "credits": 3}, {"name": "Thiết kế khuôn mẫu", "credits": 3}, {"name": "Hệ thống Cơ điện tử", "credits": 3}, {"name": "PBL3 - Thiết kế máy tự động", "credits": 3}, {"name": "Bảo trì & Độ tin cậy thiết bị", "credits": 3}], "7": [{"name": "Lập trình gia công CNC nhiều trục", "credits": 3}, {"name": "Mô phỏng phần tử hữu hạn (ANSYS)", "credits": 3}, {"name": "PBL4 - Dự án Chế tạo sản phẩm", "credits": 3}, {"name": "Thực tập Nhà máy THACO / KCN Liên Chiểu", "credits": 4}, {"name": "Kỹ thuật Robot công nghiệp", "credits": 3}], "8": [{"name": "Tự động hóa sản xuất cơ khí", "credits": 3}, {"name": "Quản trị sản xuất tinh gọn (Lean)", "credits": 3}, {"name": "Chuyên đề Cơ khí hiện đại", "credits": 2}, {"name": "Thiết kế ngược & In 3D công nghiệp", "credits": 4}, {"name": "Kinh tế kỹ thuật cơ khí", "credits": 3}], "9": [{"name": "An toàn xưởng & Môi trường", "credits": 2}, {"name": "Đồ án Tốt nghiệp Kỹ sư Cơ khí", "credits": 10}]}, "projects": ["Thực tập Xưởng Khu H (2 TC)", "PBL1 - Đồ án Chi tiết máy (2 TC)", "PBL2 - Đồ án Công nghệ CTM (3 TC)", "PBL3 - Gia công CNC & Khuôn mẫu (3 TC)", "Đồ án Tốt nghiệp Cơ khí (10 TC)"], "subjects": ["Giải tích 1 (3 TC)", "Đại số tuyến tính (3 TC)", "Hình họa - Vẽ kỹ thuật 1 (3 TC)", "Vật lý đại cương 1 (3 TC)", "Triết học Mác-Lênin (3 TC)", "Giáo dục QP&AN (Hòa Khánh) (3 TC)", "Giáo dục Thể chất 1 (2 TC)", "Giải tích 2 (3 TC)", "Cơ học lý thuyết (4 TC)", "Vẽ kỹ thuật AutoCAD/SolidWorks (3 TC)", "Vật liệu học & Xử lý nhiệt (3 TC)", "Kinh tế chính trị Mác-Lênin (2 TC)", "Thực tập Nguội - Hàn Xưởng Khu H (2 TC)", "Giáo dục Thể chất 2 (2 TC)", "Sức bền vật liệu 1 (3 TC)", "Nguyên lý máy (3 TC)", "Dung sai & Kỹ thuật đo (3 TC)", "Kỹ thuật gia công cơ khí (3 TC)", "Thực tập Tiện - Phay Xưởng Khu H (2 TC)", "Chủ nghĩa xã hội khoa học (2 TC)", "Tiếng Anh chuyên ngành Cơ khí (3 TC)", "Chi tiết máy (4 TC)", "Sức bền vật liệu 2 (3 TC)", "Thủy lực & Khí nén (3 TC)", "PBL1 - Đồ án Chi tiết máy (2 TC)", "Lịch sử Đảng CSVN (2 TC)", "Kỹ thuật nhiệt cơ bản (3 TC)", "Công nghệ Chế tạo máy 1 (3 TC)", "Máy công cụ & Trang bị công nghệ (3 TC)", "Kỹ thuật CAD/CAM/CNC (3 TC)", "PBL2 - Đồ án Công nghệ CTM (3 TC)", "Tư tưởng Hồ Chí Minh (2 TC)", "Công nghệ hàn & Gia công áp lực (3 TC)", "Công nghệ Chế tạo máy 2 (3 TC)", "Thiết kế khuôn mẫu (3 TC)", "Hệ thống Cơ điện tử (3 TC)", "PBL3 - Thiết kế máy tự động (3 TC)", "Bảo trì & Độ tin cậy thiết bị (3 TC)", "Lập trình gia công CNC nhiều trục (3 TC)", "Mô phỏng phần tử hữu hạn (ANSYS) (3 TC)", "PBL4 - Dự án Chế tạo sản phẩm (3 TC)", "Thực tập Nhà máy THACO / KCN Liên Chiểu (4 TC)", "Kỹ thuật Robot công nghiệp (3 TC)", "Tự động hóa sản xuất cơ khí (3 TC)", "Quản trị sản xuất tinh gọn (Lean) (3 TC)", "Chuyên đề Cơ khí hiện đại (2 TC)", "Thiết kế ngược & In 3D công nghiệp (4 TC)", "Kinh tế kỹ thuật cơ khí (3 TC)", "An toàn xưởng & Môi trường (2 TC)", "Đồ án Tốt nghiệp Kỹ sư Cơ khí (10 TC)"]}, "OT": {"code": "OT", "name": "Kỹ thuật Cơ khí Động lực (Kỹ thuật Ô tô)", "max_semesters": 9, "required_credits": 150, "tuition": 8500000, "start_bonus": {"smarts": 55, "health": 85, "happiness": 78}, "curriculum": {"1": [{"name": "Giải tích 1", "credits": 3}, {"name": "Đại số tuyến tính", "credits": 3}, {"name": "Hình họa - Vẽ kỹ thuật", "credits": 3}, {"name": "Vật lý đại cương", "credits": 3}, {"name": "Triết học Mác-Lênin", "credits": 3}, {"name": "Giáo dục QP&AN (Hòa Khánh)", "credits": 3}, {"name": "Giáo dục Thể chất 1", "credits": 2}], "2": [{"name": "Giải tích 2", "credits": 3}, {"name": "Cơ học lý thuyết", "credits": 4}, {"name": "Kỹ thuật nhiệt & Truyền nhiệt", "credits": 3}, {"name": "Vật liệu cơ khí", "credits": 3}, {"name": "Kinh tế chính trị Mác-Lênin", "credits": 2}, {"name": "Thực tập Xưởng Động lực", "credits": 2}, {"name": "Giáo dục Thể chất 2", "credits": 2}], "3": [{"name": "Sức bền vật liệu", "credits": 4}, {"name": "Nguyên lý & Chi tiết máy", "credits": 3}, {"name": "Kết cấu Ô tô 1 (Động cơ)", "credits": 3}, {"name": "Cơ học chất lỏng", "credits": 3}, {"name": "Chủ nghĩa xã hội khoa học", "credits": 2}, {"name": "Tiếng Anh chuyên ngành Ô tô", "credits": 3}], "4": [{"name": "Nguyên lý Động cơ đốt trong", "credits": 4}, {"name": "Kết cấu Ô tô 2 (Khung gầm)", "credits": 3}, {"name": "Lý thuyết Ô tô", "credits": 3}, {"name": "PBL1 - Tháo lắp & Đo kiểm Động cơ", "credits": 2}, {"name": "Lịch sử Đảng CSVN", "credits": 2}, {"name": "Kỹ thuật thủy khí trên Ô tô", "credits": 3}], "5": [{"name": "Hệ thống Điện - Điện tử Ô tô", "credits": 4}, {"name": "Tính toán thiết kế Ô tô", "credits": 3}, {"name": "Hệ thống điều khiển tự động trên Ô tô", "credits": 3}, {"name": "PBL2 - Đồ án Thiết kế cụm Ô tô", "credits": 3}, {"name": "Tư tưởng Hồ Chí Minh", "credits": 2}, {"name": "Hệ thống điều hòa & Tiện nghi Ô tô", "credits": 3}], "6": [{"name": "Chẩn đoán & Bảo dưỡng kỹ thuật Ô tô", "credits": 3}, {"name": "Ô tô điện (EV) & Xe Hybrid", "credits": 3}, {"name": "Hệ thống phanh ABS & An toàn chủ động", "credits": 3}, {"name": "PBL3 - Chẩn đoán & Điện Ô tô", "credits": 3}, {"name": "Kỹ thuật thử nghiệm Ô tô", "credits": 3}], "7": [{"name": "Công nghệ sản xuất & Lắp ráp Ô tô", "credits": 3}, {"name": "Quản trị dịch vụ & Cố vấn xưởng", "credits": 3}, {"name": "PBL4 - Dự án Xe tiết kiệm nhiên liệu", "credits": 3}, {"name": "Thực tập THACO Chu Lai / Showroom ĐN", "credits": 4}, {"name": "Công nghệ pin & Trạm sạc EV", "credits": 3}], "8": [{"name": "Khí thải & Nhiên liệu sạch", "credits": 3}, {"name": "Mô phỏng khí động học Ô tô", "credits": 3}, {"name": "Chuyên đề Xe tự hành ADAS", "credits": 2}, {"name": "Thiết kế khung vỏ & Khí động học", "credits": 4}, {"name": "Quản lý xưởng dịch vụ Ô tô", "credits": 3}], "9": [{"name": "Luật Giao thông & Đăng kiểm", "credits": 2}, {"name": "Đồ án Tốt nghiệp Kỹ sư Ô tô", "credits": 10}]}, "projects": ["PBL1 - Tháo lắp Động cơ Xưởng Ô tô (2 TC)", "PBL2 - Thiết kế Hệ thống truyền lực (3 TC)", "PBL3 - Mạch Điện & Chẩn đoán OBD-II (3 TC)", "PBL4 - Xe tiết kiệm nhiên liệu (3 TC)", "Đồ án Tốt nghiệp Kỹ sư Ô tô (10 TC)"], "subjects": ["Giải tích 1 (3 TC)", "Đại số tuyến tính (3 TC)", "Hình họa - Vẽ kỹ thuật (3 TC)", "Vật lý đại cương (3 TC)", "Triết học Mác-Lênin (3 TC)", "Giáo dục QP&AN (Hòa Khánh) (3 TC)", "Giáo dục Thể chất 1 (2 TC)", "Giải tích 2 (3 TC)", "Cơ học lý thuyết (4 TC)", "Kỹ thuật nhiệt & Truyền nhiệt (3 TC)", "Vật liệu cơ khí (3 TC)", "Kinh tế chính trị Mác-Lênin (2 TC)", "Thực tập Xưởng Động lực (2 TC)", "Giáo dục Thể chất 2 (2 TC)", "Sức bền vật liệu (4 TC)", "Nguyên lý & Chi tiết máy (3 TC)", "Kết cấu Ô tô 1 (Động cơ) (3 TC)", "Cơ học chất lỏng (3 TC)", "Chủ nghĩa xã hội khoa học (2 TC)", "Tiếng Anh chuyên ngành Ô tô (3 TC)", "Nguyên lý Động cơ đốt trong (4 TC)", "Kết cấu Ô tô 2 (Khung gầm) (3 TC)", "Lý thuyết Ô tô (3 TC)", "PBL1 - Tháo lắp & Đo kiểm Động cơ (2 TC)", "Lịch sử Đảng CSVN (2 TC)", "Kỹ thuật thủy khí trên Ô tô (3 TC)", "Hệ thống Điện - Điện tử Ô tô (4 TC)", "Tính toán thiết kế Ô tô (3 TC)", "Hệ thống điều khiển tự động trên Ô tô (3 TC)", "PBL2 - Đồ án Thiết kế cụm Ô tô (3 TC)", "Tư tưởng Hồ Chí Minh (2 TC)", "Hệ thống điều hòa & Tiện nghi Ô tô (3 TC)", "Chẩn đoán & Bảo dưỡng kỹ thuật Ô tô (3 TC)", "Ô tô điện (EV) & Xe Hybrid (3 TC)", "Hệ thống phanh ABS & An toàn chủ động (3 TC)", "PBL3 - Chẩn đoán & Điện Ô tô (3 TC)", "Kỹ thuật thử nghiệm Ô tô (3 TC)", "Công nghệ sản xuất & Lắp ráp Ô tô (3 TC)", "Quản trị dịch vụ & Cố vấn xưởng (3 TC)", "PBL4 - Dự án Xe tiết kiệm nhiên liệu (3 TC)", "Thực tập THACO Chu Lai / Showroom ĐN (4 TC)", "Công nghệ pin & Trạm sạc EV (3 TC)", "Khí thải & Nhiên liệu sạch (3 TC)", "Mô phỏng khí động học Ô tô (3 TC)", "Chuyên đề Xe tự hành ADAS (2 TC)", "Thiết kế khung vỏ & Khí động học (4 TC)", "Quản lý xưởng dịch vụ Ô tô (3 TC)", "Luật Giao thông & Đăng kiểm (2 TC)", "Đồ án Tốt nghiệp Kỹ sư Ô tô (10 TC)"]}, "XDDD": {"code": "XDDD", "name": "Kỹ thuật Xây dựng (Dân dụng & Công nghiệp)", "max_semesters": 9, "required_credits": 150, "tuition": 8200000, "start_bonus": {"smarts": 55, "health": 83, "happiness": 76}, "curriculum": {"1": [{"name": "Giải tích 1", "credits": 3}, {"name": "Đại số tuyến tính", "credits": 3}, {"name": "Hình họa - Vẽ kỹ thuật", "credits": 3}, {"name": "Triết học Mác-Lênin", "credits": 3}, {"name": "Pháp luật đại cương", "credits": 2}, {"name": "Giáo dục QP&AN (Hòa Khánh)", "credits": 3}, {"name": "Giáo dục Thể chất 1", "credits": 2}], "2": [{"name": "Giải tích 2", "credits": 3}, {"name": "Vật lý đại cương", "credits": 3}, {"name": "Cơ học lý thuyết", "credits": 4}, {"name": "Vẽ kỹ thuật AutoCAD", "credits": 2}, {"name": "Kinh tế chính trị Mác-Lênin", "credits": 2}, {"name": "Trắc địa đại cương", "credits": 3}, {"name": "Giáo dục Thể chất 2", "credits": 2}], "3": [{"name": "Sức bền vật liệu 1", "credits": 3}, {"name": "Vật liệu xây dựng", "credits": 3}, {"name": "Địa chất công trình", "credits": 2}, {"name": "Xác suất thống kê", "credits": 3}, {"name": "Kiến trúc dân dụng", "credits": 3}, {"name": "Chủ nghĩa xã hội khoa học", "credits": 2}, {"name": "Tiếng Anh chuyên ngành Xây dựng", "credits": 3}], "4": [{"name": "Sức bền vật liệu 2", "credits": 3}, {"name": "Cơ học kết cấu 1", "credits": 3}, {"name": "Cơ học đất", "credits": 3}, {"name": "Thủy lực công trình", "credits": 2}, {"name": "PBL1 - Đồ án Kiến trúc", "credits": 2}, {"name": "Lịch sử Đảng CSVN", "credits": 2}, {"name": "Kỹ thuật cấp thoát nước công trình", "credits": 2}], "5": [{"name": "Cơ học kết cấu 2", "credits": 3}, {"name": "Kết cấu Bê tông cốt thép 1", "credits": 4}, {"name": "Nền và Móng", "credits": 3}, {"name": "PBL2 - Đồ án Bê tông cốt thép 1", "credits": 2}, {"name": "Tư tưởng Hồ Chí Minh", "credits": 2}, {"name": "Kỹ thuật thi công nâng cao", "credits": 3}], "6": [{"name": "Kết cấu Bê tông cốt thép 2", "credits": 3}, {"name": "Kết cấu thép", "credits": 3}, {"name": "Kỹ thuật thi công 1", "credits": 3}, {"name": "PBL3 - Đồ án Nền Móng & BTCT 2", "credits": 3}, {"name": "An toàn lao động", "credits": 2}, {"name": "Tin học ứng dụng trong Kết cấu", "credits": 3}], "7": [{"name": "Tổ chức thi công", "credits": 3}, {"name": "Dự toán & Định mức XD", "credits": 3}, {"name": "Kết cấu chịu gió bão miền Trung", "credits": 3}, {"name": "PBL4 - Đồ án Thi công & BIM", "credits": 3}, {"name": "Thực tập công trường Đà Nẵng", "credits": 4}], "8": [{"name": "Nhà cao tầng bê tông cốt thép", "credits": 3}, {"name": "BIM & Revit kết cấu", "credits": 3}, {"name": "Quản lý dự án xây dựng", "credits": 2}, {"name": "Pháp luật xây dựng & Đấu thầu", "credits": 3}, {"name": "An toàn PCCC công trình", "credits": 2}], "9": [{"name": "Thiết kế công trình chịu động đất", "credits": 3}, {"name": "Đồ án Tốt nghiệp Kỹ sư Xây dựng", "credits": 10}]}, "projects": ["PBL1 - Đồ án Kiến trúc (2 TC)", "PBL2 - Đồ án BTCT 1 (2 TC)", "PBL3 - Đồ án Nền Móng & BTCT 2 (3 TC)", "PBL4 - Tổ chức thi công & BIM (3 TC)", "Đồ án Tốt nghiệp Kỹ sư XD (10 TC)"], "subjects": ["Giải tích 1 (3 TC)", "Đại số tuyến tính (3 TC)", "Hình họa - Vẽ kỹ thuật (3 TC)", "Triết học Mác-Lênin (3 TC)", "Pháp luật đại cương (2 TC)", "Giáo dục QP&AN (Hòa Khánh) (3 TC)", "Giáo dục Thể chất 1 (2 TC)", "Giải tích 2 (3 TC)", "Vật lý đại cương (3 TC)", "Cơ học lý thuyết (4 TC)", "Vẽ kỹ thuật AutoCAD (2 TC)", "Kinh tế chính trị Mác-Lênin (2 TC)", "Trắc địa đại cương (3 TC)", "Giáo dục Thể chất 2 (2 TC)", "Sức bền vật liệu 1 (3 TC)", "Vật liệu xây dựng (3 TC)", "Địa chất công trình (2 TC)", "Xác suất thống kê (3 TC)", "Kiến trúc dân dụng (3 TC)", "Chủ nghĩa xã hội khoa học (2 TC)", "Tiếng Anh chuyên ngành Xây dựng (3 TC)", "Sức bền vật liệu 2 (3 TC)", "Cơ học kết cấu 1 (3 TC)", "Cơ học đất (3 TC)", "Thủy lực công trình (2 TC)", "PBL1 - Đồ án Kiến trúc (2 TC)", "Lịch sử Đảng CSVN (2 TC)", "Kỹ thuật cấp thoát nước công trình (2 TC)", "Cơ học kết cấu 2 (3 TC)", "Kết cấu Bê tông cốt thép 1 (4 TC)", "Nền và Móng (3 TC)", "PBL2 - Đồ án Bê tông cốt thép 1 (2 TC)", "Tư tưởng Hồ Chí Minh (2 TC)", "Kỹ thuật thi công nâng cao (3 TC)", "Kết cấu Bê tông cốt thép 2 (3 TC)", "Kết cấu thép (3 TC)", "Kỹ thuật thi công 1 (3 TC)", "PBL3 - Đồ án Nền Móng & BTCT 2 (3 TC)", "An toàn lao động (2 TC)", "Tin học ứng dụng trong Kết cấu (3 TC)", "Tổ chức thi công (3 TC)", "Dự toán & Định mức XD (3 TC)", "Kết cấu chịu gió bão miền Trung (3 TC)", "PBL4 - Đồ án Thi công & BIM (3 TC)", "Thực tập công trường Đà Nẵng (4 TC)", "Nhà cao tầng bê tông cốt thép (3 TC)", "BIM & Revit kết cấu (3 TC)", "Quản lý dự án xây dựng (2 TC)", "Pháp luật xây dựng & Đấu thầu (3 TC)", "An toàn PCCC công trình (2 TC)", "Thiết kế công trình chịu động đất (3 TC)", "Đồ án Tốt nghiệp Kỹ sư Xây dựng (10 TC)"]}, "KTHH": {"code": "KTHH", "name": "Kỹ thuật Hóa học & Công nghệ Thực phẩm", "max_semesters": 9, "required_credits": 150, "tuition": 8300000, "start_bonus": {"smarts": 56, "health": 80, "happiness": 79}, "curriculum": {"1": [{"name": "Giải tích 1", "credits": 3}, {"name": "Hóa đại cương", "credits": 3}, {"name": "Vật lý đại cương", "credits": 3}, {"name": "Triết học Mác-Lênin", "credits": 3}, {"name": "Pháp luật đại cương", "credits": 2}, {"name": "Giáo dục QP&AN (Hòa Khánh)", "credits": 3}, {"name": "Giáo dục Thể chất 1", "credits": 2}], "2": [{"name": "Giải tích 2", "credits": 3}, {"name": "Hóa vô cơ & Thí nghiệm Khu C", "credits": 4}, {"name": "Hóa phân tích", "credits": 3}, {"name": "Hình họa - Vẽ kỹ thuật", "credits": 2}, {"name": "Kinh tế chính trị Mác-Lênin", "credits": 2}, {"name": "Giáo dục Thể chất 2", "credits": 2}, {"name": "Thí nghiệm Hóa phân tích", "credits": 2}], "3": [{"name": "Hóa hữu cơ 1", "credits": 3}, {"name": "Hóa lý 1 (Nhiệt động học)", "credits": 3}, {"name": "Vi sinh vật đại cương", "credits": 3}, {"name": "Xác suất thống kê", "credits": 3}, {"name": "Chủ nghĩa xã hội khoa học", "credits": 2}, {"name": "Tiếng Anh chuyên ngành Hóa - TP", "credits": 3}, {"name": "Thí nghiệm Hóa hữu cơ", "credits": 2}], "4": [{"name": "Hóa lý 2 (Động học & Điện hóa)", "credits": 3}, {"name": "Quá trình & Thiết bị CNHH 1", "credits": 4}, {"name": "Hóa sinh thực phẩm", "credits": 3}, {"name": "PBL1 - Phân tích mẫu phòng Lab", "credits": 2}, {"name": "Lịch sử Đảng CSVN", "credits": 2}, {"name": "Tự động hóa quá trình hóa học", "credits": 3}], "5": [{"name": "Quá trình & Thiết bị CNHH 2", "credits": 4}, {"name": "Công nghệ lọc - hóa dầu", "credits": 3}, {"name": "Công nghệ chế biến thực phẩm", "credits": 3}, {"name": "PBL2 - Tính toán thiết bị truyền nhiệt", "credits": 3}, {"name": "Tư tưởng Hồ Chí Minh", "credits": 2}, {"name": "Kỹ thuật xúc tác & Ứng dụng", "credits": 3}], "6": [{"name": "Vật liệu Polymer & Composite", "credits": 3}, {"name": "An toàn & Kiểm nghiệm chất lượng (HACCP)", "credits": 3}, {"name": "Kỹ thuật phản ứng hóa học", "credits": 3}, {"name": "PBL3 - Thiết kế dây chuyền sản xuất", "credits": 3}, {"name": "Đảm bảo chất lượng ISO / GMP", "credits": 3}, {"name": "Công nghệ sinh học thực phẩm", "credits": 3}], "7": [{"name": "Công nghệ xử lý chất thải công nghiệp", "credits": 3}, {"name": "Mô phỏng quy trình (Aspen HYSYS)", "credits": 3}, {"name": "PBL4 - Phát triển sản phẩm mới", "credits": 3}, {"name": "Thực tập Lọc dầu Dung Quất / KCN Hòa Khánh", "credits": 4}, {"name": "Thiết kế nhà máy hóa chất", "credits": 3}], "8": [{"name": "Quản trị sản xuất nhà máy hóa chất", "credits": 3}, {"name": "Kinh tế kỹ thuật hóa học", "credits": 2}, {"name": "Chuyên đề Năng lượng xanh", "credits": 3}, {"name": "Phát triển bền vững & Kinh tế tuần hoàn", "credits": 3}, {"name": "Kỹ năng quản lý phòng Lab", "credits": 2}], "9": [{"name": "An toàn hóa chất & PCCC", "credits": 2}, {"name": "Đồ án Tốt nghiệp Kỹ sư Hóa/TP", "credits": 10}]}, "projects": ["Thí nghiệm Hóa vô cơ Khu C (2 TC)", "PBL1 - Phân tích kiểm nghiệm (2 TC)", "PBL2 - Tháp chưng cất & Truyền nhiệt (3 TC)", "PBL3 - Dây chuyền sản xuất (3 TC)", "Đồ án Tốt nghiệp Kỹ sư Hóa (10 TC)"], "subjects": ["Giải tích 1 (3 TC)", "Hóa đại cương (3 TC)", "Vật lý đại cương (3 TC)", "Triết học Mác-Lênin (3 TC)", "Pháp luật đại cương (2 TC)", "Giáo dục QP&AN (Hòa Khánh) (3 TC)", "Giáo dục Thể chất 1 (2 TC)", "Giải tích 2 (3 TC)", "Hóa vô cơ & Thí nghiệm Khu C (4 TC)", "Hóa phân tích (3 TC)", "Hình họa - Vẽ kỹ thuật (2 TC)", "Kinh tế chính trị Mác-Lênin (2 TC)", "Giáo dục Thể chất 2 (2 TC)", "Thí nghiệm Hóa phân tích (2 TC)", "Hóa hữu cơ 1 (3 TC)", "Hóa lý 1 (Nhiệt động học) (3 TC)", "Vi sinh vật đại cương (3 TC)", "Xác suất thống kê (3 TC)", "Chủ nghĩa xã hội khoa học (2 TC)", "Tiếng Anh chuyên ngành Hóa - TP (3 TC)", "Thí nghiệm Hóa hữu cơ (2 TC)", "Hóa lý 2 (Động học & Điện hóa) (3 TC)", "Quá trình & Thiết bị CNHH 1 (4 TC)", "Hóa sinh thực phẩm (3 TC)", "PBL1 - Phân tích mẫu phòng Lab (2 TC)", "Lịch sử Đảng CSVN (2 TC)", "Tự động hóa quá trình hóa học (3 TC)", "Quá trình & Thiết bị CNHH 2 (4 TC)", "Công nghệ lọc - hóa dầu (3 TC)", "Công nghệ chế biến thực phẩm (3 TC)", "PBL2 - Tính toán thiết bị truyền nhiệt (3 TC)", "Tư tưởng Hồ Chí Minh (2 TC)", "Kỹ thuật xúc tác & Ứng dụng (3 TC)", "Vật liệu Polymer & Composite (3 TC)", "An toàn & Kiểm nghiệm chất lượng (HACCP) (3 TC)", "Kỹ thuật phản ứng hóa học (3 TC)", "PBL3 - Thiết kế dây chuyền sản xuất (3 TC)", "Đảm bảo chất lượng ISO / GMP (3 TC)", "Công nghệ sinh học thực phẩm (3 TC)", "Công nghệ xử lý chất thải công nghiệp (3 TC)", "Mô phỏng quy trình (Aspen HYSYS) (3 TC)", "PBL4 - Phát triển sản phẩm mới (3 TC)", "Thực tập Lọc dầu Dung Quất / KCN Hòa Khánh (4 TC)", "Thiết kế nhà máy hóa chất (3 TC)", "Quản trị sản xuất nhà máy hóa chất (3 TC)", "Kinh tế kỹ thuật hóa học (2 TC)", "Chuyên đề Năng lượng xanh (3 TC)", "Phát triển bền vững & Kinh tế tuần hoàn (3 TC)", "Kỹ năng quản lý phòng Lab (2 TC)", "An toàn hóa chất & PCCC (2 TC)", "Đồ án Tốt nghiệp Kỹ sư Hóa/TP (10 TC)"]}};
  const LINEAR_ARCS = {"CNTT": {"1": ["Tân sinh viên DUT — Bước qua cổng 54 Nguyễn Lương Bằng", "Bạn nhận thẻ sinh viên Bách Khoa Đà Nẵng, ngơ ngác tìm phòng học dãy Khu F 5 tầng và nghe đàn anh rỉ tai truyền thuyết 'bộ đôi lọc máu' Giải tích 1 — Đại số tuyến tính."], "2": ["Đêm thức trắng cày PBL1 & Toán rời rạc", "Lần đầu trải nghiệm đặc sản PBL của DUT: màn hình VS Code đỏ lòm lỗi biên dịch C++ lúc 2 giờ sáng trong phòng trọ đường Ngô Sĩ Liên."], "3": ["Cấu trúc dữ liệu & Bão đăng ký tín chỉ sv.dut.udn.vn", "0 giờ đêm bấm F5 liên tục trên sv.dut.udn.vn săn lớp thầy 'dễ thở', vừa ôm đồ án PBL2 vừa leo cầu thang Khu F muốn rớt phổi."], "4": ["PBL3 Công nghệ phần mềm & Cơ sở dữ liệu", "Cả nhóm 4 người ngồi kín bàn Trung tâm Học liệu DUT vẽ sơ đồ ERD và chạy sprint xuyên đêm trước buổi chấm phản biện với giảng viên khoa CNTT."], "5": ["PBL4 Hệ điều hành & Mạng — Mùa mưa ngập Liên Chiểu", "Trời Đà Nẵng mưa như trút tháng 11, nước ngập đường Mẹ Suốt nhưng server demo web của nhóm sập đúng 15 phút trước giờ báo cáo!"], "6": ["AI, Machine Learning & Chạy đua VSTEP đầu ra", "Vừa train model AI cho PBL5 trên laptop kêu như phản lực, vừa đăng ký ôn thi chứng chỉ Tiếng Anh chuẩn đầu ra ĐH Đà Nẵng."], "7": ["Thực tập FPT Complex & Đồ án PBL6", "Chạy xe từ Hòa Khánh vượt nửa thành phố sang FPT Complex Ngũ Hành Sơn thực tập ban ngày, tối về viết báo cáo PBL6."], "8": ["Bảo vệ Đồ án Tốt nghiệp CNTT trước Hội đồng DUT", "Mặc sơ mi trắng lịch lãm đứng trước hội đồng Khu C/Khu F demo sản phẩm trực tiếp, cầu mong Wi-Fi trường không đứt gánh phút chót!"]}, "KTMT": {"1": ["Nhập học Kỹ thuật Máy tính — Cổng 54 Nguyễn Lương Bằng", "Tân sinh viên DUT chập chững làm quen C++, Giải tích 1 và những buổi tập quân sự nắng cháy da ở Trung tâm GDQP Hòa Khánh."], "2": ["Kỹ thuật số & Hàn mạch PBL1 đầu tay", "Mùi nhựa thông và thiếc hàn phủ kín phòng trọ Phạm Như Xương. Lần đầu vẽ mạch trên Proteus 8 và cháy khét 2 con IC vì cắm ngược nguồn 12V!"], "3": ["Điện tử tương tự & Thiết kế mạch in PCB", "Ủi mạch, ngâm bột sắt ăn mòn đến vàng cả tay, ngồi soi đồng hồ vạn năng đo từng đường đồng trước buổi nộp mạch tại Khu C."], "4": ["Chạm trán Vi điều khiển STM32 & PBL2", "Vừa học Linux nhúng vừa debug thanh ghi STM32 xuyên đêm. Một chân hàn hở làm cả hệ thống không chạy ngay trước mặt thầy hướng dẫn."], "5": ["FPGA, Verilog & Hệ thống IoT (PBL3)", "Kỳ học nặng đô nhất năm 3: mô phỏng mạch số Verilog dài hàng nghìn dòng và dựng hệ thống IoT trình diễn ở hành lang Khu E."], "6": ["Thiết kế Vi mạch VLSI & Chuẩn đầu ra Tiếng Anh", "Đà Nẵng bùng nổ ngành bán dẫn, bạn vừa cày lab thiết kế chip vừa chạy nước rút thi chứng chỉ Tiếng Anh VSTEP."], "7": ["Thực tập Khu Công nghệ cao Đà Nẵng & PBL5", "Chạy xe lên Khu Công nghệ cao Hòa Liên thực tập kỹ sư nhúng/vi mạch, lần đầu cầm những bo mạch công nghiệp đắt giá."], "8": ["PBL6 & Hoàn thiện tín chỉ chuyên ngành", "Rà soát sạch nợ môn trên sv.dut.udn.vn, chọn đề tài tốt nghiệp với thầy trưởng bộ môn và chốt bản thiết kế phần cứng."], "9": ["Bảo vệ Đồ án Tốt nghiệp Kỹ sư KTMT tại DUT", "Đặt bộ kit phần cứng hoàn chỉnh lên bàn hội đồng Khu F, bật nguồn demo chạy mượt mà trước sự gật gù của các thầy cô!"]}, "DTVT": {"1": ["Tân sinh viên Điện tử - Viễn thông DUT", "Bắt đầu hành trình tại giảng đường Khu F với Giải tích 1, Vật lý đại cương và ước mơ làm chủ sóng vô tuyến cùng vi mạch."], "2": ["Lý thuyết mạch & Thí nghiệm đo lường Khu C", "Lần đầu vặn máy hiện sóng Oscilloscope tại phòng lab Khu C, chỉ sợ làm đứt cầu chì thầy bắt viết tường trình."], "3": ["Tín hiệu & Hệ thống — Trường điện từ", "Hai môn 'sát thủ' kinh điển của dân ĐT-VT DUT! Biến đổi Fourier và phương trình Maxwell ám ảnh cả trong giấc ngủ."], "4": ["Xử lý tín hiệu số (DSP) & PBL1", "Lập trình lọc nhiễu tín hiệu trên MATLAB và lắp ráp mạch khuếch đại âm thanh hoàn chỉnh cho buổi chấm PBL1."], "5": ["Anten, Truyền sóng & Siêu cao tần RF", "Lên sân thượng đo độ lợi anten giữa nắng gió Đà Nẵng và hoàn thiện mô hình truyền dẫn số PBL2."], "6": ["Mạng 5G, Thiết kế IC & Chạy đua VSTEP", "Khối lượng bài tập lớn tăng vọt song song áp lực vượt qua kỳ thi Tiếng Anh chuẩn đầu ra ĐH Đà Nẵng."], "7": ["Thực tập Viettel / VNPT Đà Nẵng & PBL4", "Trải nghiệm thực tế trạm phát sóng và hạ tầng mạng lõi tại trung tâm Đà Nẵng, tích lũy kinh nghiệm dày dạn."], "8": ["Công nghệ bán dẫn & Tổng hợp PBL5", "Dốc sức hoàn thành các tín chỉ cuối cùng và chốt đề tài đồ án tốt nghiệp cùng giảng viên hướng dẫn."], "9": ["Bảo vệ Đồ án Tốt nghiệp Kỹ sư ĐT-VT", "Trình bày kết quả đo đạc hệ thống và thiết kế vi mạch sắc bén trước hội đồng Khoa Điện tử - Viễn thông DUT."]}, "TDH": {"1": ["Nhập học Khoa Điện — Cổng Nguyễn Lương Bằng", "Mang trong mình chất lửa của dân Khoa Điện DUT, bạn bước vào kỳ 1 đầy tự hào cùng lịch học Đại cương dày đặc."], "2": ["Mạch điện 1 & Thực tập Điện cơ bản Xưởng Khu H", "Lần đầu tự đấu nối tủ điện khởi động từ tại Xưởng Khu H, tim đập thình thịch mỗi lần thầy gạt cầu dao kiểm tra ngắn mạch!"], "3": ["Máy điện, Cảm biến & Phương pháp tính", "Những buổi thí nghiệm quay máy phát điện ầm ầm ở Khu C và đêm thức trắng giải bài tập Mạch điện 2."], "4": ["Lý thuyết Điều khiển Tự động & Điện tử công suất", "Biểu đồ Bode, quỹ đạo nghiệm số và mạch nghịch lưu khiến cả lớp vò đầu bứt tai trước mùa thi giữa kỳ."], "5": ["Lập trình PLC Siemens & PBL2 Tủ điện", "Cả nhóm thức trắng 2 đêm ở phòng lab Khoa Điện đi dây gọn gàng từng sợi cáp cho mô hình băng tải phân loại sản phẩm."], "6": ["SCADA, HMI & Chuẩn đầu ra Tiếng Anh", "Vừa lập trình giao diện giám sát nhà máy vừa ôn luyện Tiếng Anh VSTEP để kịp điều kiện nhận đồ án năm cuối."], "7": ["Robot công nghiệp, Robocon DUT & Thực tập KCN Hòa Khánh", "Không khí chế tạo robot bùng cháy tại nhà thi đấu DUT, ban ngày thực tập bảo trì dây chuyền ở KCN Hòa Khánh."], "8": ["Năng lượng tái tạo & Hoàn thiện tín chỉ", "Nghiên cứu hệ thống điện mặt trời, lưới điện thông minh và thanh toán nốt các học phần còn nợ."], "9": ["Bảo vệ Đồ án Tốt nghiệp Kỹ sư Tự động hóa", "Cho chạy thử mô hình dây chuyền điều khiển PLC hoàn chỉnh ngay giữa phòng bảo vệ Khoa Điện DUT!"]}, "CK": {"1": ["Nhập học Khoa Cơ khí — Sảnh Khu A DUT", "Tân sinh viên Cơ khí với tinh thần thép, sắm ngay bộ thước vẽ kỹ thuật A1 và bắt đầu chinh chiến Đại cương."], "2": ["Cơ lý thuyết & Thực tập Nguội - Hàn Xưởng Khu H", "Mặc bộ áo bảo hộ xanh Bách Khoa, dũa phôi thép đến phồng rộp tay giữa cái nóng rực lửa của Xưởng Khu H!"], "3": ["Sức bền vật liệu & Tiện - Phay cơ khí", "Vừa chống chọi môn 'lọc máu' Sức bền vật liệu vừa đứng máy tiện cắt ren chính xác từng phần trăm milimet."], "4": ["PBL1 Đồ án Chi tiết máy — Hộp giảm tốc huyền thoại", "Cầm cuộn bản vẽ lắp Hộp giảm tốc khổ A0 chạy ngược chạy xuôi chờ thầy ký thông bài tại hành lang Khu E."], "5": ["Công nghệ Chế tạo máy & CAD/CAM/CNC", "Thiết kế chi tiết 3D trên SolidWorks, lập quy trình công nghệ gia công và mô phỏng đường chạy dao CNC."], "6": ["Thiết kế Khuôn mẫu & Chuẩn đầu ra Ngoại ngữ", "Vừa căng não thiết kế khuôn ép nhựa cho PBL3 vừa ôn thi VSTEP trước khi bước sang năm cuối."], "7": ["Thực tập Nhà máy THACO / KCN Liên Chiểu", "Khoác áo kỹ sư xuống phân xưởng sản xuất thực tế, lần đầu chứng kiến dây chuyền robot hàn và máy phay CNC 5 trục."], "8": ["Tự động hóa sản xuất & Hoàn thiện tín chỉ", "Chốt đề tài tốt nghiệp, rà soát sạch môn nợ trên sv.dut.udn.vn và tối ưu bản vẽ mô phỏng ANSYS."], "9": ["Bảo vệ Đồ án Tốt nghiệp Kỹ sư Cơ khí DUT", "Treo dàn bản vẽ A0 sắc nét kín bảng và bảo vệ tự tin trước hội đồng các thầy kỳ cựu Khoa Cơ khí!"]}, "OT": {"1": ["Nhập học Khoa Cơ khí Giao thông — DUT", "Đam mê tiếng gầm động cơ đưa bạn tới cổng 54 Nguyễn Lương Bằng, khởi đầu với những môn Đại cương nền tảng."], "2": ["Cơ học lý thuyết, Nhiệt kỹ thuật & Xưởng Động lực", "Mùi dầu nhớt đặc trưng ở Xưởng Động lực DUT khiến bạn phấn khích dù tay lúc nào cũng lấm lem mỡ máy."], "3": ["Sức bền vật liệu & Kết cấu Động cơ", "Vừa vẽ biểu đồ ứng suất vừa học tường tận từng chi tiết trục khuỷu, thanh truyền, piston trong động cơ 4 kỳ."], "4": ["PBL1 Tháo lắp Động cơ & Lý thuyết Ô tô", "Cả nhóm hì hụi bổ máy, đo khe hở xupáp rồi lắp lại cho động cơ nổ giòn tan ngay tại xưởng thực hành DUT!"], "5": ["Hệ thống Điện - Điện tử Ô tô & PBL2", "Làm quen sơ đồ mạch ECU, cảm biến oxy và mạng CAN-bus hiện đại thay vì chỉ cơ khí thuần túy."], "6": ["Ô tô điện (EV), Hybrid & Chuẩn đầu ra VSTEP", "Cập nhật công nghệ pin xe điện, phanh ABS cùng cuộc đua vượt chuẩn Tiếng Anh đầu ra ĐH Đà Nẵng."], "7": ["Thực tập THACO Chu Lai & Xe tiết kiệm nhiên liệu", "Cùng đội DUT chế tạo xe chạy cuộc thi lái xe sinh thái và đi thực tập thực tế tại tổ hợp cơ khí ô tô."], "8": ["Khí động học & Công nghệ xe tự hành ADAS", "Hoàn tất các tín chỉ chuyên ngành cuối cùng và chuẩn bị mô hình thực nghiệm cho đồ án tốt nghiệp."], "9": ["Bảo vệ Đồ án Tốt nghiệp Kỹ sư Ô tô DUT", "Trình bày bản thiết kế và kết quả chẩn đoán thực tế đầy thuyết phục trước hội đồng Khoa Cơ khí Giao thông."]}, "XDDD": {"1": ["Tân sinh viên Khoa Xây dựng Dân dụng — DUT", "Bước qua cổng 54 Nguyễn Lương Bằng, làm quen bạn mới và bắt đầu những đêm trải giấy A1 vẽ Hình họa dưới ánh đèn bàn."], "2": ["Cơ lý thuyết, AutoCAD & Thực tập Trắc địa", "Vác máy kinh vĩ đo đạc giữa sân trường DUT nắng chang chang 38 độ, lệch vài milimet là cả tổ phải đo lại từ đầu!"], "3": ["Sức bền vật liệu & Vật liệu xây dựng", "Nén mẫu bê tông tại phòng thí nghiệm Khu C và chiến đấu với biểu đồ mô-men uốn huyền thoại của dân Xây dựng."], "4": ["Cơ học kết cấu, Cơ học đất & PBL1 Kiến trúc", "Làm quen SAP2000/ETABS và những buổi xếp hàng dài ở hành lang Khu F chờ thầy gạch bút đỏ thông bài."], "5": ["Bão PBL2 Bê tông cốt thép 1 & Nền Móng", "Nhóm bạn tụ tập quán cà phê 24h Hòa Khánh cày xuyên đêm tính thép sàn, dầm, cột cho kịp tiến độ."], "6": ["Kết cấu thép, Thi công & Chuẩn đầu ra VSTEP", "Chạy song song đồ án PBL3 và lớp luyện thi Tiếng Anh chuẩn đầu ra để không lỡ nhịp tốt nghiệp."], "7": ["Kết cấu chịu bão miền Trung & Thực tập công trường ĐN", "Đội mũ bảo hộ xuống công trường tòa nhà ven biển Mỹ Khê, lần đầu thấy thép thực tế khác xa bản vẽ."], "8": ["Nhà cao tầng, BIM Revit & Chốt tín chỉ", "Hoàn thiện kỹ năng dựng mô hình BIM và quét sạch mọi học phần còn tồn đọng trên cổng sv.dut.udn.vn."], "9": ["Bảo vệ Đồ án Tốt nghiệp Kỹ sư Xây dựng DUT", "Treo bộ bản vẽ A1 kiến trúc - kết cấu - thi công kín bảng, hít thở sâu trả lời phản biện trước hội đồng DUT!"]}, "KTHH": {"1": ["Nhập học Khoa Hóa — Trường ĐH Bách Khoa ĐN", "Khoác áo blouse trắng lần đầu tại phòng thí nghiệm Khu C, làm quen Hóa đại cương và Giải tích 1."], "2": ["Hóa vô cơ, Hóa phân tích & Thí nghiệm Khu C", "Những buổi chuẩn độ dung dịch nín thở canh giọt đổi màu hồng nhạt, lố một giọt là đổ đi làm lại từ đầu!"], "3": ["Hóa hữu cơ, Hóa lý & Vi sinh vật", "Công thức phản ứng hữu cơ dài hàng trang giấy cùng những bài toán nhiệt động học khiến đầu óc quay cuồng."], "4": ["Quá trình & Thiết bị CNHH 1 & PBL1", "Bắt đầu bước vào khối kiến thức kỹ sư công nghệ thực thụ: bơm, quạt, trao đổi nhiệt và phân tích mẫu thực phẩm."], "5": ["Công nghệ Lọc hóa dầu, Chế biến TP & PBL2", "Thức trắng tính toán cân bằng vật chất — năng lượng cho tháp chưng cất khổ lớn và vẽ bản vẽ thiết bị A1."], "6": ["Polymer, Kiểm nghiệm HACCP & Thi VSTEP", "Vừa hoàn thành đồ án thiết kế dây chuyền PBL3 vừa tăng tốc thi qua chứng chỉ Tiếng Anh đầu ra ĐH Đà Nẵng."], "7": ["Thực tập Lọc dầu Dung Quất / KCN Hòa Khánh", "Mặc đồ bảo hộ tiến vào nhà máy hóa chất & thực phẩm quy mô lớn, mở mang tầm mắt về quy trình công nghiệp."], "8": ["Aspen HYSYS & Chuyên đề Năng lượng xanh", "Mô phỏng tối ưu quy trình nhà máy trên máy tính và chọn đề tài nghiên cứu cho Đồ án Tốt nghiệp."], "9": ["Bảo vệ Đồ án Tốt nghiệp Kỹ sư Hóa / Thực phẩm DUT", "Trình bày bản vẽ dây chuyền công nghệ và mẫu sản phẩm thử nghiệm trước hội đồng Khoa Hóa DUT!"]}};

  const ACTION_RANGES = {
    study:            { d_health: [-6, -2], d_happiness: [-3, 1], d_smarts: [4, 9], d_stress: [5, 10], d_money: [0, 0], d_exp: [3, 7] },
    rest:             { d_health: [8, 16], d_happiness: [5, 12], d_stress: [-18, -10], d_money: [0, 0] },
    exercise:         { d_health: [10, 17], d_happiness: [5, 10], d_smarts: [0, 1], d_stress: [-15, -8], d_money: [-90000, -40000], d_exp: [1, 3] },
    play_game:        { d_health: [-4, -1], d_happiness: [9, 16], d_smarts: [-3, -1], d_stress: [-17, -9], d_money: [0, 0], d_friends: [1, 4] },
    join_club:        { d_health: [-5, -2], d_happiness: [6, 12], d_smarts: [1, 3], d_stress: [-8, -3], d_money: [0, 0], d_friends: [6, 12], d_exp: [6, 12] },
    part_time:        { d_health: [-12, -6], d_happiness: [-4, 1], d_smarts: [0, 2], d_stress: [8, 14], d_money: [1800000, 2800000], d_exp: [6, 12] },
    hangout_friends:  { d_health: [-4, 1], d_happiness: [7, 14], d_smarts: [1, 3], d_stress: [-14, -6], d_money: [-160000, -70000], d_friends: [6, 12], d_exp: [2, 6] },
    visit_teacher:    { d_health: [-5, -2], d_happiness: [1, 5], d_smarts: [3, 6], d_stress: [3, 7], d_money: [0, 0], d_teachers: [7, 13], d_exp: [10, 20] },
    date_romance:     { d_health: [-3, 2], d_happiness: [9, 17], d_smarts: [0, 2], d_stress: [-15, -7], d_money: [-380000, -160000], d_romance: [8, 15], d_exp: [1, 4] },
    date_neighbor:    { d_health: [-1, 3], d_happiness: [10, 18], d_smarts: [2, 5], d_stress: [-16, -8], d_money: [-200000, -80000], d_romance: [10, 17], d_exp: [3, 6] },
    date_special_ued: { d_health: [1, 5], d_happiness: [13, 21], d_smarts: [4, 8], d_stress: [-22, -12], d_money: [-120000, -40000], d_romance: [14, 22], d_exp: [5, 10] },
    call_parents:     { d_health: [2, 5], d_happiness: [7, 13], d_stress: [-11, -5], d_money: [0, 0], d_parents: [8, 14] },
    ask_parents_high: { d_health: [0, 2], d_happiness: [3, 8], d_stress: [-6, -2], d_money: [700000, 1300000], d_parents: [-6, -3] },
    ask_parents_mid:  { d_health: [0, 1], d_happiness: [-2, 3], d_stress: [-2, 3], d_money: [350000, 700000], d_parents: [-9, -5] },
    ask_parents_low:  { d_health: [-2, 0], d_happiness: [-10, -4], d_stress: [5, 10], d_money: [0, 150000], d_parents: [-7, -2] },
    retake_pass:      { d_health: [-6, -2], d_happiness: [7, 14], d_smarts: [2, 5], d_stress: [-12, -5], d_money: [-1800000, -1300000], d_gpa: [0.10, 0.22], d_exp: [6, 12], d_credits: [2, 3] },
    retake_fail:      { d_health: [-8, -3], d_happiness: [-15, -8], d_smarts: [0, 2], d_stress: [9, 16], d_money: [-1800000, -1300000], d_gpa: [-0.08, -0.02], d_exp: [2, 5] },
    english_pass:     { d_health: [-4, 0], d_happiness: [12, 20], d_smarts: [3, 6], d_stress: [-16, -8], d_money: [-1400000, -1000000], d_exp: [10, 16] },
    english_fail:     { d_health: [-6, -2], d_happiness: [-14, -7], d_smarts: [1, 3], d_stress: [7, 14], d_money: [-1400000, -1000000], d_exp: [3, 6] },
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
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const randInt = (a, b) => { const lo = Math.min(a, b), hi = Math.max(a, b); return lo === hi ? lo : Math.floor(Math.random() * (hi - lo + 1)) + lo; };
  const randMoney = (a, b) => {
    const lo = Math.min(a, b), hi = Math.max(a, b);
    if (lo === hi) return lo;
    if (hi - lo >= 10000) {
      const sLo = Math.ceil(lo / 10000), sHi = Math.floor(hi / 10000);
      if (sLo <= sHi) return randInt(sLo, sHi) * 10000;
    }
    return randInt(lo, hi);
  };
  const randFloat2 = (a, b) => { const lo = Math.min(a, b), hi = Math.max(a, b); return Math.abs(hi - lo) < 1e-9 ? Math.round(lo * 100) / 100 : clamp(Math.round((lo + Math.random() * (hi - lo)) * 100) / 100, lo, hi); };
  const toRange = (v) => Array.isArray(v) && v.length === 2 ? [Number(v[0]) || 0, Number(v[1]) || 0] : [Number(v) || 0, Number(v) || 0];

  function loadSaves() { try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}"); } catch { return {}; } }
  function writeSaves(d) { localStorage.setItem(STORAGE_KEY, JSON.stringify(d)); }

  // --- v18 Shared Storylets, Origins, Seeded PRNG & Story Director ---
  function getSharedData() {
    const d = (typeof window !== "undefined" && window.DUT_SHARED_DATA) || {};
    return {
      origins: Array.isArray(d.origins) ? d.origins : [],
      world_eras: Array.isArray(d.world_eras) ? d.world_eras : [],
      npc_pool: d.npc_pool || {},
      endings: Array.isArray(d.endings) ? d.endings : [],
      achievements: Array.isArray(d.achievements) ? d.achievements : [],
      seed_challenges: Array.isArray(d.seed_challenges) ? d.seed_challenges : [],
      storylets: Array.isArray(d.storylets) ? d.storylets : []
    };
  }

  function pushTimeline(player, icon, title, detail, kind = "milestone") {
    if (!Array.isArray(player.timeline)) player.timeline = [];
    const sem = Number(player.semester || 1);
    player.timeline.push({ sem, year: Math.ceil(sem / 2), phase: Number(player.phase || 0), icon: icon || "📌", title: String(title || ""), detail: String(detail || ""), kind });
    if (player.timeline.length > 60) player.timeline = player.timeline.slice(-60);
  }

  function resolveEnding(player) {
    const ends = getSharedData().endings;
    const byId = Object.fromEntries(ends.map((e) => [e.id, e]));
    const pickE = (id) => ({ ...(byId[id] || { id, title: "Kết thúc hành trình DUT", icon: "🎓", rarity: "COMMON", badge: "TỔNG KẾT", desc: "" }) });
    const status = String(player.status || "ACTIVE");
    const gpa = Number(player.gpa || 2.5);
    const money = Number(player.money || 0);
    const exp = Number(player.exp || 10);
    const extra = Number(player.extra_semesters || 0);
    const relT = Number(player.rel_teachers || 30);
    const relF = Number(player.rel_friends || 45);
    const relR = Number(player.rel_romance || 25);
    const partner = String(player.partner_school || "");
    const ued = isUedSpecialActive(player) || partner.includes("UED") || (partner.includes("Sư phạm") && !partner.includes("Kỹ thuật"));
    const flags = new Set(player.story_flags || []);
    const soulmates = Object.values(player.npcs || {}).filter((n) => Number((n && n.bond) || 0) >= 75).length;
    const hasAny = (...arr) => arr.some((x) => flags.has(x));

    if (status === "FARM_RETREAT") return pickE("farm_retreat_secret");
    if (status !== "GRADUATED") {
      if ((status === "EXPELLED" || status === "DROPPED_OUT") && (money >= 12000000 || hasAny("startup_core_member", "senior_freelancer"))) return pickE("dropout_founder");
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

  function finalizeOfflineEnding(player) {
    if (player.status === "ACTIVE" || player.status === "DELAYED") return;
    if (player.status === "GRADUATED") player.future_outcome = buildFutureOutcome(player);
    player.ending_data = resolveEnding(player);
    if (!player._ending_logged) {
      player._ending_logged = true;
      const ed = player.ending_data;
      pushTimeline(player, ed.icon || "🏁", ed.title || "Kết thúc hành trình", ed.desc || "", player.status === "GRADUATED" ? "good" : (player.status === "FARM_RETREAT" ? "secret" : "warn"));
    }
  }

  function pickWorldEra(seed) {
    const eras = getSharedData().world_eras;
    if (!eras.length) return null;
    const rng = makeSeededPrng(seed, 7777);
    return { ...eras[Math.floor(rng() * eras.length)] };
  }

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

  function computeCampusEnv(player) {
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
    let r = rng(), wid = "sunny";
    for (let i = 0; i < ids.length; i++) {
      r -= weights[i];
      if (r <= 0) { wid = ids[i]; break; }
    }
    const weather = { ...WEATHER_PROFILES[wid] };
    const time_of_day = { ...(TIME_PROFILES[phase % 3] || TIME_PROFILES[0]) };

    const rngH = makeSeededPrng(seed, turn * 521 + sem * 37 + phase * 11);
    const mapPool = getSharedData().storylets.filter((ev) => ev.zone_id);
    const eligible = mapPool.filter((ev) => {
      if (ev.night_only && time_of_day.id !== "night") return false;
      return checkStoryletConditions(ev, player);
    });
    const picked = [];
    const usedZones = new Set();
    for (let k = 0; k < 3; k++) {
      const avail = eligible.filter((ev) => !usedZones.has(ev.zone_id));
      if (!avail.length) break;
      const ws = avail.map((ev) => {
        let w = Number(ev.weight || 15);
        if (ev.night_only && time_of_day.id === "night") w *= 2.4;
        if (Array.isArray(ev.weather_tags) && ev.weather_tags.includes(weather.id)) w *= 2.5;
        const cm = String(player.major || "");
        if (ev.major_tag === cm) w *= 2.4;
        const majZones = {
          CNTT: ["nha_s", "khu_l", "khu_f"], KTMT: ["khu_c", "nha_s", "khu_e"],
          DTVT: ["khu_c", "khu_e"], TDH: ["khu_h", "khu_c", "khu_k", "khu_d"],
          CK: ["khu_h", "khu_d", "khu_k"], OT: ["khu_h", "khu_d", "khu_k"],
          XDDD: ["khu_f", "khu_a", "khu_c"], KTHH: ["khu_c", "khu_l"]
        };
        if ((majZones[cm] || []).includes(ev.zone_id)) w *= 1.35;
        return w;
      });
      let tot = ws.reduce((a, b) => a + b, 0);
      let roll = rngH() * tot;
      let chosen = avail[avail.length - 1];
      for (let i = 0; i < avail.length; i++) {
        roll -= ws[i];
        if (roll <= 0) { chosen = avail[i]; break; }
      }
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
    player.weather = weather;
    player.time_of_day = time_of_day;
    player.map_hotspots = picked;
  }

  function generateMapHotspotEvent(zoneId, storyletId, player) {
    const m = MAJORS[player.major] || MAJORS.CNTT;
    const subject = getSemesterSubject(m, player.semester || 1);
    const rng = makeSeededPrng(player.world_seed || 1, (player.turn_count || 1) * 709 + zoneId.length * 19);
    const found = storyletId ? getSharedData().storylets.find((s) => s.id === storyletId) : null;
    if (found) {
      const mat = materializeStorylet(found, player, m, subject, rng);
      mat.event_type = "map_hotspot_event";
      mat.zone_id = zoneId;
      return mat;
    }
    const zNames = {
      khu_a: "Khu A (Hiệu bộ)", khu_b: "Khu B", khu_c: "Khu C (Lab)", khu_d: "Khu D",
      khu_e: "Khu E1/E2", khu_f: "Khu F", khu_h: "Khu H", khu_l: "Khu L (Trung tâm Học liệu)",
      nha_s: "Tòa Nhà S", can_tin: "Căn tin Bách Khoa", ktx: "Ký túc xá DUT",
      khoa_gdtc: "Khoa GDTC", cong_ued: "Phố DUT ↔ UED", cong_phu_b: "Cổng phụ B",
      cong_phu_c: "Cổng phụ C", cong_chinh: "Cổng chính 54 NLB"
    };
    const zname = zNames[zoneId] || "Khuôn viên DUT";
    const wName = (player.weather && player.weather.name) || "Đà Nẵng";
    const tName = (player.time_of_day && player.time_of_day.name) || "trong ngày";
    return {
      event_type: "map_hotspot_event",
      zone_id: zoneId,
      title: `📍 [Khám phá 2D • ${zname}] Tình huống bất ngờ lúc ${tName.toLowerCase()}`,
      description: `Dưới tiết trời ${wName}, bạn đi dạo qua ${zname} và bắt gặp nhóm sinh viên khoa ${m.code} đang tụ tập trao đổi bài tập ${subject} kèm vài kèo thú vị.`,
      choices: [
        { label: `Ghép nhóm trao đổi bài tập ${subject} & chia sẻ tài liệu (0đ)`, d_health: [-3, 1], d_happiness: [6, 11], d_smarts: [5, 9], d_stress: [-8, -3], d_money: [0, 0], d_friends: [6, 11], d_exp: [8, 14], result: `Buổi dừng chân tại ${zname} mang lại thêm kiến thức và nhiều bạn mới!` },
        { label: "Mua ly nước mát ngồi nghỉ hóng gió quan sát khuôn viên", d_health: [4, 8], d_happiness: [8, 14], d_stress: [-14, -7], d_money: [-35000, -15000], result: `Không khí tại ${zname} giúp bạn nạp lại năng lượng nhanh chóng!` }
      ]
    };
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

  function generateProceduralNpcs(seed, gender = "male") {
    const p = getSharedData().npc_pool || {};
    const rng = makeSeededPrng(seed, 4242);
    const pickR = (arr) => arr[Math.floor(rng() * arr.length)];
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
    const used = new Set();
    const mkName = (isF) => {
      for (let i = 0; i < 12; i++) {
        const nm = `${pickR(sn)} ${pickR(isF ? fm : mm)} ${pickR(isF ? fg : mg)}`;
        if (!used.has(nm)) { used.add(nm); return nm; }
      }
      return "Nguyễn Minh Khoa";
    };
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

  function renderTemplateText(text, player, m, subject) {
    if (typeof text !== "string") return text;
    const npcs = player.npcs || {};
    const g = (role, key, fb) => (npcs[role] && npcs[role][key]) || fb;
    const map = {
      "{npc_roommate}": g("roommate", "name", "bạn cùng phòng"),
      "{npc_roommate_trait}": g("roommate", "trait", "vui tính"),
      "{npc_advisor}": g("advisor", "name", "thầy cố vấn"),
      "{npc_advisor_trait}": g("advisor", "trait", "nghiêm khắc"),
      "{npc_teammate}": g("teammate", "name", "bạn chung nhóm PBL"),
      "{npc_teammate_trait}": g("teammate", "trait", "năng động"),
      "{npc_senior}": g("senior", "name", "đàn anh khóa trên"),
      "{npc_senior_trait}": g("senior", "trait", "giàu kinh nghiệm"),
      "{npc_landlord}": g("landlord", "name", "cô chủ trọ"),
      "{npc_landlord_trait}": g("landlord", "trait", "dễ tính"),
      "{major}": m.code || "DUT",
      "{major_name}": m.name || "Kỹ thuật",
      "{subject}": subject,
      "{semester}": String(player.semester || 1)
    };
    let out = text;
    for (const [k, v] of Object.entries(map)) {
      if (out.includes(k)) out = out.split(k).join(v);
    }
    return out;
  }

  function checkStoryletConditions(ev, player) {
    const cond = ev.conditions || {};
    const year = Math.ceil((player.semester || 1) / 2);
    const seen = new Set(player.seen_storylets || []);
    if (ev.once_only && seen.has(ev.id)) return false;
    if (cond.min_year !== undefined && year < cond.min_year) return false;
    if (cond.max_year !== undefined && year > cond.max_year) return false;
    if (cond.min_gpa !== undefined && (player.gpa || 2.8) < cond.min_gpa) return false;
    if (cond.max_gpa !== undefined && (player.gpa || 2.8) > cond.max_gpa) return false;
    const flags = new Set(player.story_flags || []);
    if ((cond.require_flags || []).some((f) => !flags.has(f))) return false;
    if ((cond.forbid_flags || []).some((f) => flags.has(f))) return false;
    const traits = new Set(player.traits || []);
    if ((cond.require_traits || []).some((t) => !traits.has(t))) return false;
    if ((cond.forbid_traits || []).some((t) => traits.has(t))) return false;
    const hasPartner = Boolean(player.partner_school);
    if (cond.require_partner && !hasPartner) return false;
    if (cond.forbid_partner && hasPartner) return false;
    const curMajor = String(player.major || "");
    if (Array.isArray(cond.require_majors) && cond.require_majors.length && !cond.require_majors.includes(curMajor)) return false;
    if (Array.isArray(cond.forbid_majors) && cond.forbid_majors.includes(curMajor)) return false;
    return true;
  }

  function choiceUnlocked(rawC, player) {
    const flags = new Set(player.story_flags || []);
    if ((rawC.require_flags || []).some((f) => !flags.has(f))) return false;
    if (rawC.min_npc_bond && typeof rawC.min_npc_bond === "object") {
      const npcs = player.npcs || {};
      for (const [role, minB] of Object.entries(rawC.min_npc_bond)) {
        const curB = Number((npcs[role] && npcs[role].bond) ?? 50);
        if (curB < Number(minB)) return false;
      }
    }
    return true;
  }

  function materializeStorylet(ev, player, m, subject, rng) {
    const canNewP = !player.partner_school && (player.partner_count || 0) < (player.max_partners || 2);
    const allowPartner = Boolean(player.partner_school) || canNewP;
    const rawChoices = ev.choices || [];
    let unlocked = rawChoices.filter((c) => choiceUnlocked(c, player));
    if (!unlocked.length && rawChoices.length) unlocked = [rawChoices[rawChoices.length - 1]];
    const choices = unlocked.map((raw) => {
      const c = { ...raw };
      c.label = renderTemplateText(c.label || "", player, m, subject);
      c.result = renderTemplateText(c.result || "", player, m, subject);
      if (!allowPartner && c.set_partner_school) delete c.set_partner_school;
      return c;
    });
    if (choices.length > 1 && !String(choices[0].label || "").startsWith("★") && rng() < 0.45) {
      choices.sort(() => rng() - 0.5);
    }
    const res = {
      event_type: ev.arc_id ? "arc_event" : (ev.butterfly ? "butterfly_event" : "storylet_event"),
      storylet_id: ev.id,
      story_arc: ev.arc || "dut_dynamic",
      butterfly: Boolean(ev.butterfly),
      title: renderTemplateText(ev.title || "Biến cố DUT", player, m, subject),
      description: renderTemplateText(ev.description || "", player, m, subject),
      choices
    };
    if (ev.arc_id) {
      res.arc_id = ev.arc_id;
      res.arc_stage = Number(ev.arc_stage || 1);
      res.arc_total = Number(ev.arc_total || 3);
    }
    if (ev.npc_role) res.npc_role = ev.npc_role;
    if (ev.major_tag) res.major_tag = ev.major_tag;
    if (ev.interdisciplinary) res.interdisciplinary = true;
    return res;
  }

  function pickDirectorStorylet(player, m, preferredCategories = null, delayedOnly = false) {
    const sd = getSharedData();
    const storylets = sd.storylets;
    if (!storylets.length) return null;
    const byId = Object.fromEntries(storylets.map((s) => [s.id, s]));
    const turn = player.turn_count || 1;
    const rng = makeSeededPrng(player.world_seed || 1, turn * 97 + (player.semester || 1) * 13);
    const subject = getSemesterSubject(m, player.semester || 1);

    for (const item of (player.delayed_events || [])) {
      if ((item.trigger_turn || 999999) <= turn && byId[item.storylet_id]) {
        const ev = byId[item.storylet_id];
        if (checkStoryletConditions(ev, player)) {
          const mat = materializeStorylet(ev, player, m, subject, rng);
          mat.triggered_delayed_id = item.storylet_id;
          return mat;
        }
      }
    }
    if (delayedOnly) return null;

    const era = (sd.world_eras || []).find((e) => e.id === player.world_era_id) || null;
    const eraCatBoosts = (era && era.category_boosts) || {};
    const eraArcBoosts = new Set((era && era.arc_boosts) || []);

    const prefSet = preferredCategories ? new Set(preferredCategories) : null;
    const filterPool = (usePref) => {
      const cands = [];
      let total = 0;
      for (const ev of storylets) {
        let w = Number(ev.weight || 0);
        if (w <= 0) continue;
        if (!checkStoryletConditions(ev, player)) continue;
        if (usePref && prefSet && !prefSet.has(ev.category)) continue;
        const curMaj = String((m && m.code) || player.major || "");
        const reqM = (ev.conditions && ev.conditions.require_majors) || [];
        if (ev.major_tag === curMaj || (curMaj && reqM.includes(curMaj))) w *= 1.80;
        if (ev.arc === "origin_special") w *= 1.55;
        if (ev.arc_id && eraArcBoosts.has(ev.arc_id)) w *= 1.60;
        if (ev.category && eraCatBoosts[ev.category]) w *= Number(eraCatBoosts[ev.category]);
        cands.push({ ev, w });
        total += w;
      }
      return { cands, total };
    };

    let { cands, total } = filterPool(true);
    if (!cands.length && prefSet) ({ cands, total } = filterPool(false));
    if (!cands.length || total <= 0) return null;

    let roll = rng() * total;
    let picked = cands[cands.length - 1].ev;
    for (const item of cands) {
      roll -= item.w;
      if (roll <= 0) { picked = item.ev; break; }
    }
    return materializeStorylet(picked, player, m, subject, rng);
  }

  function generateNpcInteractionEvent(role, player) {
    const m = MAJORS[player.major] || MAJORS.CNTT;
    const subject = getSemesterSubject(m, player.semester || 1);
    const rng = makeSeededPrng(player.world_seed || 1, (player.turn_count || 1) * 193 + (player.npc_interact_count_sem || 0) * 29 + role.length * 7);
    const roleStorylets = getSharedData().storylets.filter((ev) => ev.npc_role === role && checkStoryletConditions(ev, player));
    if (roleStorylets.length) {
      const picked = roleStorylets[Math.floor(rng() * roleStorylets.length)];
      const mat = materializeStorylet(picked, player, m, subject, rng);
      mat.event_type = "npc_event";
      return mat;
    }
    const npc = (player.npcs && player.npcs[role]) || { name: "Bạn DUT", role: "NPC", trait: "Hòa đồng", bond: 50 };
    const nm = npc.name, tr = npc.trait, bond = Math.round(npc.bond ?? 50);
    const templates = {
      roommate: {
        title: `💬 Gặp gỡ ${nm} (Bạn cùng phòng • ${tr})`,
        description: `Tối nay rảnh tiết, bạn và ${nm} (độ thân ♥ ${bond}/100) rủ nhau xả hơi và trao đổi chuyện học kỳ ${player.semester}.`,
        choices: [
          { label: `Cùng ${nm} ôn nhanh đề cương ${subject} rồi tâm sự (0đ)`, d_health: [-2, 2], d_happiness: [7, 12], d_smarts: [3, 6], d_stress: [-10, -5], d_money: [0, 0], d_friends: [5, 9], npc_bond: { roommate: 12 }, result: `Vừa nhớ thêm bài vừa hiểu ${nm} hơn hẳn!` },
          { label: `Rủ ${nm} ra cổng phụ B làm 2 ly trà tắc & bánh tráng kẹp`, d_health: [1, 4], d_happiness: [11, 17], d_stress: [-15, -8], d_money: [-55000, -30000], d_friends: [8, 13], npc_bond: { roommate: 16 }, result: `Hai anh em tám chuyện rôm rả — gắn kết với ${nm} tăng vọt!` }
        ]
      },
      advisor: {
        title: `💬 Trao đổi học thuật với ${nm} (Cố vấn • ${tr})`,
        description: `Bạn ghé văn phòng khoa Khu E gặp ${nm} (độ thân ♥ ${bond}/100) hỏi định hướng đồ án và cách nâng GPA.`,
        choices: [
          { label: `Hỏi ${nm} cách tối ưu bài tập lớn môn ${subject} (0đ)`, d_health: [-3, 0], d_happiness: [4, 9], d_smarts: [5, 9], d_stress: [-4, 2], d_money: [0, 0], d_teachers: [7, 12], d_exp: [8, 14], npc_bond: { advisor: 14 }, result: `${nm} khen tinh thần chủ động của bạn và chỉ tài liệu cực sát đề!` },
          { label: `Xin phụ ${nm} sắp xếp thiết bị phòng Lab Khu C (0đ)`, d_health: [-6, -2], d_happiness: [5, 10], d_smarts: [3, 6], d_stress: [1, 5], d_money: [0, 0], d_teachers: [9, 14], d_exp: [12, 18], npc_bond: { advisor: 17 }, result: `${nm} rất quý sự nhiệt tình của bạn — uy tín ở khoa tăng mạnh!` }
        ]
      },
      teammate: {
        title: `💬 Họp nhóm cùng ${nm} (Đồng đội PBL • ${tr})`,
        description: `Bạn hẹn ${nm} (độ thân ♥ ${bond}/100) tại Trung tâm Học liệu Khu L rà soát tiến độ PBL.`,
        choices: [
          { label: `Ngồi pair-coding / vẽ sơ đồ chung với ${nm} (0đ)`, d_health: [-4, 0], d_happiness: [6, 11], d_smarts: [5, 9], d_stress: [-6, -1], d_money: [0, 0], d_friends: [6, 10], d_exp: [9, 15], npc_bond: { teammate: 14 }, result: `Hai bạn phối hợp ngày càng ăn ý!` },
          { label: `Mời ${nm} ly cà phê sữa đá bàn chiến thuật bảo vệ điểm A`, d_health: [-2, 1], d_happiness: [9, 14], d_smarts: [4, 7], d_stress: [-10, -4], d_money: [-55000, -30000], d_friends: [8, 12], d_exp: [10, 16], npc_bond: { teammate: 17 }, result: `${nm} cam kết đồng hành cùng bạn các kỳ PBL tiếp theo!` }
        ]
      },
      senior: {
        title: `💬 Cà phê học hỏi đàn anh ${nm} (${tr})`,
        description: `Bạn hẹn gặp đàn anh ${nm} (độ thân ♥ ${bond}/100) trước cổng trường nghe kinh nghiệm thực tập & sinh tồn DUT.`,
        choices: [
          { label: `Mời ${nm} ly cà phê Hòa Khánh nghe kinh nghiệm thực chiến`, d_health: [0, 2], d_happiness: [8, 13], d_smarts: [4, 8], d_stress: [-9, -4], d_money: [-60000, -35000], d_friends: [6, 10], d_exp: [13, 21], npc_bond: { senior: 16 }, result: `${nm} chia sẻ hàng loạt bí kíp quý giá!` },
          { label: `Nhắn tin hỏi ${nm} kinh nghiệm qua môn ${subject} (0đ)`, d_health: [0, 2], d_happiness: [5, 9], d_smarts: [4, 7], d_stress: [-6, -2], d_money: [0, 0], d_exp: [7, 12], npc_bond: { senior: 11 }, result: `${nm} gửi ngay link tài liệu cũ kèm lời chúc qua môn!` }
        ]
      },
      landlord: {
        title: `💬 Trò chuyện cùng ${nm} (Chủ trọ / KTX • ${tr})`,
        description: `Gặp ${nm} (độ thân ♥ ${bond}/100) ở sân dãy trọ, bạn dừng lại hỏi thăm sức khỏe và chuyện sinh hoạt.`,
        choices: [
          { label: `Phụ ${nm} dọn dẹp sân chung & kiểm tra bóng đèn (0đ)`, d_health: [-2, 2], d_happiness: [8, 13], d_stress: [-9, -4], d_money: [0, 0], d_exp: [4, 7], npc_bond: { landlord: 16 }, result: `${nm} khen bạn ngoan ngoãn tháo vát nhất dãy trọ!` },
          { label: `Biếu ${nm} túi trái cây nhỏ mua ở chợ Hòa Khánh`, d_health: [0, 2], d_happiness: [10, 16], d_stress: [-10, -5], d_money: [-65000, -35000], npc_bond: { landlord: 20 }, result: `${nm} cảm động — hứa sẽ ưu ái giảm tiền phòng khi thân thiết!` }
        ]
      }
    };
    const t = templates[role] || templates.roommate;
    return { event_type: "npc_event", npc_role: role, title: t.title, description: t.description, choices: t.choices };
  }

  function buildFutureOutcome(player) {
    const flags = new Set(player.story_flags || []);
    const parts = [`🎓 Chúc mừng tốt nghiệp loại ${player.rank || "Khá"} với đủ 150/150 tín chỉ! Kinh nghiệm tích lũy: ${player.exp || 10} EXP.`];
    if (player.origin_name) parts.push(`🌱 Xuất thân '${player.origin_name}' đã tạo nên bản sắc rất riêng cho hành trình DUT của bạn.`);
    const marks = [];
    if (flags.has("published_paper")) marks.push("tác giả bài báo khoa học Phòng Lab Nhà S");
    if (flags.has("techshow_winner")) marks.push("giải Ấn tượng BKDN Techshow");
    if (flags.has("hackathon_champion")) marks.push("chiến thần Hackathon 24h");
    if (flags.has("talent_scholarship")) marks.push("chủ nhân Học bổng Tài năng DUT");
    if (flags.has("startup_core_member") || flags.has("senior_freelancer")) marks.push("kỹ sư thực chiến kiếm tiền từ ghế nhà trường");
    if (flags.has("campus_entrepreneur")) marks.push("tay buôn khởi nghiệp đất Hòa Khánh");
    if (flags.has("dut_ued_soulmate")) marks.push("mối duyên áo mưa huyền thoại DUT ❤️ UED");
    if (flags.has("arc_pbl_master")) marks.push("Chiến thần Bảo vệ PBL 9.5/10");
    if (flags.has("arc_lab_champion")) marks.push("Quán quân Đội tuyển Học thuật DUT");
    if (flags.has("hoa_khanh_guardian")) marks.push("Anh hùng chống bão xóm trọ Hòa Khánh");
    if (flags.has("early_engineer_offer")) marks.push("sở hữu Offer Kỹ sư chính thức trước khi ra trường");
    if (flags.has("campus_love_legend")) marks.push("chuyện tình hoa phượng đỏ Hội trường Khu F");
    if (flags.has("cntt_architect_master")) marks.push("Kiến trúc sư Phần mềm Khoa CNTT (A+)");
    if (flags.has("cntt_icpc_medal")) marks.push("Huy chương ICPC Miền Trung");
    if (flags.has("cntt_fpt_passed")) marks.push("Vượt ải Live Coding FPT Complex");
    if (flags.has("cntt_oss_star")) marks.push("Chủ nhân Repo 1.000 Stars GitHub");
    if (flags.has("ktmt_silicon_master")) marks.push("Chuyên gia Thiết kế SoC / Vi mạch Khu CNC");
    if (flags.has("ktmt_vlsi_cert")) marks.push("Chứng nhận Thiết kế Vi mạch VLSI Đà Nẵng");
    if (flags.has("ktmt_pcb_freelancer")) marks.push("Kỹ sư Layout PCB 2 lớp chuẩn công nghiệp");
    if (flags.has("dtvt_5g_master")) marks.push("Chuyên gia Tối ưu Hạ tầng 5G & Anten RF");
    if (flags.has("dtvt_bts_intern")) marks.push("Thực tập hiện trường trạm BTS Viettel/VNPT Đà Nẵng");
    if (flags.has("dtvt_analog_ic_cert")) marks.push("Nghiên cứu Thiết kế Vi mạch tương tự Analog IC");
    if (flags.has("tdh_robocon_champion")) marks.push("Nhà Vô Địch Robocon DUT");
    if (flags.has("tdh_factory_pro")) marks.push("Kỹ sư bảo trì dây chuyền KCN Hòa Khánh");
    if (flags.has("tdh_green_grid")) marks.push("Chuyên đề Lưới điện Thông minh & Năng lượng Mặt trời");
    if (flags.has("ck_cnc_master")) marks.push("Bậc thầy Gia công CNC 5 trục tại THACO / Liên Chiểu");
    if (flags.has("ck_mold_designer")) marks.push("Thiết kế Khuôn ép nhựa SolidWorks chuẩn công nghiệp");
    if (flags.has("ck_3d_print_pro")) marks.push("Làm chủ Thiết kế Ngược & In 3D công nghiệp Khu H");
    if (flags.has("ot_ev_champion")) marks.push("Phá kỷ lục Xe sinh thái & Dự án EV THACO Chu Lai");
    if (flags.has("ot_showroom_pro")) marks.push("Thực chiến Cố vấn Dịch vụ Showroom Ô tô Đà Nẵng");
    if (flags.has("ot_ev_specialist")) marks.push("Chuyên đề Pin Xe Điện EV & Hệ thống Tản nhiệt");
    if (flags.has("xddd_storm_commander")) marks.push("Chỉ huy trưởng Nghiệm thu Công trình ven biển Mỹ Khê");
    if (flags.has("xddd_bim_freelancer")) marks.push("Chuyên gia Mô hình BIM Revit & Dự toán Đà Nẵng");
    if (flags.has("xddd_uav_survey")) marks.push("Khảo sát địa hình UAV-BIM 3D sân trường DUT");
    if (flags.has("kthh_process_master")) marks.push("Thực tập Tối ưu Quy trình Lọc dầu Dung Quất");
    if (flags.has("kthh_green_startup")) marks.push("Top Khởi nghiệp Sản phẩm Thực phẩm Xanh Đà Nẵng");
    if (flags.has("kthh_haccp_cert")) marks.push("Chứng chỉ Kiểm nghiệm Chất lượng HACCP / ISO");
    if (flags.has("dut_interdisciplinary_star")) marks.push("Cầu nối Dự án Liên ngành 8 Khoa DUT");
    if (marks.length) parts.push("🏆 Dấu ấn đặc biệt: " + marks.join(", ") + ".");
    if (player.world_era_name) parts.push(`🌏 Dấu ấn niên khóa: ${player.world_era_name}.`);
    const soulmates = Object.values(player.npcs || {}).filter((n) => Number(n.bond || 0) >= 75).map((n) => n.name);
    if (soulmates.length) parts.push("🤝 Tri kỷ thời DUT: " + soulmates.join(", ") + ".");
    return parts.join(" ");
  }


  function isUedSpecialActive(p) {
    const partner = String((p && p.partner_school) || "");
    const isUed = partner.includes("UED") || (partner.includes("Sư phạm") && !partner.includes("Kỹ thuật"));
    return isUed && Number((p && p.rel_romance) ?? 0) >= 50;
  }

  function enrich(p) {
    p.required_credits = 150;
    p.credits = clamp(Math.round(p.credits || 0), 0, p.required_credits);
    const expMod = Math.min(0.10, (p.exp ?? 10) * 0.0005);
    const fMod = (p.rel_friends ?? 45) >= 65 ? 0.03 : 0;
    const uedMod = isUedSpecialActive(p) ? 0.06 : 0;
    const pEng = clamp(0.14 + (p.smarts ?? 50) * 0.0058 - (p.stress ?? 20) * 0.0032 + expMod + fMod + uedMod, 0.08, 0.84);
    p.ued_special_active = isUedSpecialActive(p);
    p.english_pass_rate = Math.round(pEng * 100);
    p.english_fail_rate = 100 - p.english_pass_rate;
    if (p.work_count_sem === undefined) p.work_count_sem = 0;
    p.max_work_per_sem = 3;
    if (p.study_count_sem === undefined) p.study_count_sem = 0;
    p.max_study_per_sem = 3;
    if (p.rest_count_sem === undefined) p.rest_count_sem = 0;
    p.max_rest_per_sem = 2;
    if (p.exercise_count_sem === undefined) p.exercise_count_sem = 0;
    p.max_exercise_per_sem = 2;
    if (p.play_game_count_sem === undefined) p.play_game_count_sem = 0;
    p.max_play_game_per_sem = 2;
    if (p.join_club_count_sem === undefined) p.join_club_count_sem = 0;
    p.max_join_club_per_sem = 2;
    if (p.date_count_sem === undefined) p.date_count_sem = 0;
    p.max_date_per_sem = 2;
    if (p.hangout_count_sem === undefined) p.hangout_count_sem = 0;
    p.max_hangout_per_sem = 2;
    if (p.visit_teacher_count_sem === undefined) p.visit_teacher_count_sem = 0;
    p.max_visit_teacher_per_sem = 2;
    if (p.call_parents_count_sem === undefined) p.call_parents_count_sem = 0;
    p.max_call_parents_per_sem = 2;
    if (p.partner_count === undefined) p.partner_count = p.partner_school ? 1 : 0;
    p.max_partners = 2;
    if (p.pregnancy_count === undefined) {
      const hadPreg = Array.isArray(p.log) && p.log.some((l) => String(l).includes("CÓ BẦU"));
      p.pregnancy_count = hadPreg ? 1 : 0;
    }
    p.max_pregnancies = 1;
    if (!Array.isArray(p.seen_events)) p.seen_events = [];
    if (p.ask_parents_count_sem === undefined) p.ask_parents_count_sem = 0;
    if (p.rel_parents === undefined) p.rel_parents = 60;
    if (!p.preferred_school) p.preferred_school = "UED";
    if (p.daily_story_count_sem === undefined) p.daily_story_count_sem = 0;
    if (p.debt_warnings === undefined) p.debt_warnings = 0;
    if (p.max_debt_turns === undefined) p.max_debt_turns = 2;
    if (p.sell_items_sem === undefined) p.sell_items_sem = 0;
    if (p.tutoring_sem === undefined) p.tutoring_sem = 0;
    if (p.borrow_friends_sem === undefined) p.borrow_friends_sem = 0;
    if (p.money >= 0) p.debt_warnings = 0;
    if (!p.world_seed) p.world_seed = Math.floor(100000000000 + Math.random() * 899999999999);
    if (p.turn_count === undefined) p.turn_count = 1;
    if (!Array.isArray(p.traits)) p.traits = [];
    if (!Array.isArray(p.story_flags)) p.story_flags = [];
    if (!Array.isArray(p.seen_storylets)) p.seen_storylets = [];
    if (!Array.isArray(p.delayed_events)) p.delayed_events = [];
    if (!p.npcs || typeof p.npcs !== "object") p.npcs = generateProceduralNpcs(p.world_seed, p.gender || "male");
    if (!p.arc_progress || typeof p.arc_progress !== "object") p.arc_progress = {};
    if (p.npc_interact_count_sem === undefined) p.npc_interact_count_sem = 0;
    p.max_npc_interact_per_sem = 2;
    if (!p.world_era_id) {
      const eraObj = pickWorldEra(p.world_seed);
      if (eraObj) {
        p.world_era_id = eraObj.id; p.world_era_name = eraObj.name;
        p.world_era_short = eraObj.short || eraObj.name; p.world_era_icon = eraObj.icon || "🌏";
        p.world_era_desc = eraObj.desc || ""; p.world_era_buff = eraObj.buff || ""; p.world_era_debuff = eraObj.debuff || "";
      }
    }
    const era = getSharedData().world_eras.find((e) => e.id === p.world_era_id) || null;
    const tSet = new Set(p.traits);
    const yr = Math.ceil((p.semester || 1) / 2);
    let oExam = (tSet.has("fast_self_study") && yr <= 2 ? 0.06 : 0) + (tSet.has("engineering_legacy") ? 0.04 : 0);
    let oProj = (tSet.has("night_coder") ? 0.08 : 0) + (tSet.has("engineering_legacy") ? 0.04 : 0);
    const activePerks = [];
    if (p.npcs && p.npcs.roommate && Number(p.npcs.roommate.bond || 0) >= 75) activePerks.push("roommate");
    if (p.npcs && p.npcs.advisor && Number(p.npcs.advisor.bond || 0) >= 75) { oProj += 0.04; oExam += 0.03; activePerks.push("advisor"); }
    if (p.npcs && p.npcs.teammate && Number(p.npcs.teammate.bond || 0) >= 75) { oProj += 0.05; activePerks.push("teammate"); }
    if (p.npcs && p.npcs.senior && Number(p.npcs.senior.bond || 0) >= 75) activePerks.push("senior");
    if (p.npcs && p.npcs.landlord && Number(p.npcs.landlord.bond || 0) >= 75) activePerks.push("landlord");
    p.active_npc_perks = activePerks;
    if (era) { oExam += Number(era.exam_mod || 0); oProj += Number(era.proj_mod || 0); }
    p.origin_exam_mod = Math.round(oExam * 1000) / 1000;
    p.origin_proj_mod = Math.round(oProj * 1000) / 1000;
    if (p.map_hotspot_count_sem === undefined) p.map_hotspot_count_sem = 0;
    p.max_map_hotspot_per_sem = 3;
    if (p.minigame_credit_sem === undefined) p.minigame_credit_sem = 0;
    if (p.minigame_pbl_sem === undefined) p.minigame_pbl_sem = 0;
    if (!Array.isArray(p.timeline)) p.timeline = [];
    if (p.butterflies_triggered === undefined) p.butterflies_triggered = 0;
    if (p.map_hotspots_total === undefined) p.map_hotspots_total = 0;
    if (p.night_hotspot_claimed === undefined) p.night_hotspot_claimed = false;
    if (p.minigame_credit_won === undefined) p.minigame_credit_won = false;
    if (p.minigame_pbl_won === undefined) p.minigame_pbl_won = false;
    p.can_farm_retreat = Boolean((p.failed_courses && p.failed_courses.length >= 3) || ((p.stress || 0) >= 80 && p.failed_courses && p.failed_courses.length >= 2));
    if (!p.weather || !p.time_of_day || !Array.isArray(p.map_hotspots)) {
      computeCampusEnv(p);
    }
  }

  function rollDeltas(spec) {
    const r = (k, fn) => { const [a, b] = toRange(spec[k]); return fn(a, b); };
    return {
      d_health: r("d_health", randInt), d_happiness: r("d_happiness", randInt), d_smarts: r("d_smarts", randInt),
      d_stress: r("d_stress", randInt), d_money: r("d_money", randMoney), d_gpa: r("d_gpa", randFloat2),
      d_friends: r("d_friends", randInt), d_teachers: r("d_teachers", randInt), d_romance: r("d_romance", randInt),
      d_parents: r("d_parents", randInt), d_exp: r("d_exp", randInt), d_credits: r("d_credits", randInt)
    };
  }

  function applyStats(player, d, setEnglish = false) {
    player.health = clamp(Math.round((player.health + d.d_health) * 10) / 10, 0, 100);
    player.happiness = clamp(Math.round((player.happiness + d.d_happiness) * 10) / 10, 0, 100);
    player.smarts = clamp(Math.round((player.smarts + d.d_smarts) * 10) / 10, 0, 100);
    player.stress = clamp(Math.round((player.stress + d.d_stress) * 10) / 10, 0, 100);
    player.money = Math.round(player.money + d.d_money);
    player.gpa = clamp(Math.round((player.gpa + d.d_gpa) * 100) / 100, 0, 4);
    const reqCr = player.required_credits || 150;
    player.credits = clamp(Math.round((player.credits || 0) + (d.d_credits || 0)), 0, reqCr);
    player.rel_friends = clamp(Math.round(((player.rel_friends ?? 45) + (d.d_friends || 0)) * 10) / 10, 0, 100);
    player.rel_teachers = clamp(Math.round(((player.rel_teachers ?? 30) + (d.d_teachers || 0)) * 10) / 10, 0, 100);
    player.rel_romance = clamp(Math.round(((player.rel_romance ?? 25) + (d.d_romance || 0)) * 10) / 10, 0, 100);
    player.rel_parents = clamp(Math.round(((player.rel_parents ?? 60) + (d.d_parents || 0)) * 10) / 10, 0, 100);
    const teacherBonus = (player.rel_teachers >= 60 && ((d.d_exp || 0) > 0 || (d.d_smarts || 0) > 0)) ? randInt(2, 6) : 0;
    player.exp = Math.max(0, Math.round((player.exp ?? 10) + (d.d_exp || 0) + teacherBonus));
    if (teacherBonus > 0) player.log.push(`[Thân thầy cô] Nhận thưởng thêm +${teacherBonus} EXP!`);
    if (setEnglish) player.english_passed = true;

    if (player.stress >= 95) {
      const pen = randInt(-18, -10);
      player.health = clamp(player.health + pen, 0, 100);
      player.stress = randInt(78, 86);
      player.log.push(`[Cảnh báo] BURNOUT (SK ${pen})`);
    }
    if (player.health <= 0) player.status = "DROPPED_OUT";
    else if (player.failed_courses.length >= 6) player.status = "EXPELLED";
    else if (player.money <= -6000000) {
      player.status = "EXPELLED_DEBT";
      player.log.push("[ĐUỔI HỌC - VỠ NỢ] Số dư chạm mức âm 6.000.000đ, bị buộc thôi học!");
    } else if (player.credits >= reqCr && player.failed_courses.length === 0 && player.english_passed && player.gpa >= 2.0) {
      player.rank = player.gpa >= 3.6 ? "Xuat sac" : player.gpa >= 3.2 ? "Gioi" : player.gpa >= 2.5 ? "Kha" : "Trung binh";
      player.status = "GRADUATED";
      player.pending_event = null;
      player.future_outcome = buildFutureOutcome(player);
      player.log.push(`🎓 Đạt đủ 150/150 tín chỉ! Tốt nghiệp ĐH Bách Khoa Đà Nẵng (DUT) loại ${player.rank} với GPA ${player.gpa}!`);
    } else {
      player.status = player.semester > player.max_semesters ? "DELAYED" : "ACTIVE";
    }
    if (player.status !== "ACTIVE" && player.status !== "DELAYED") finalizeOfflineEnding(player);
    enrich(player);
  }

  function getSemesterCourseObj(m, sem) {
    const cur = m.curriculum || {};
    const keys = Object.keys(cur).map(Number);
    const maxK = keys.length ? Math.max(...keys) : 1;
    const pool = cur[Math.min(sem, maxK)] || cur[String(Math.min(sem, maxK))] || [{ name: "Học phần chuyên ngành", credits: 3 }];
    return pick(pool);
  }
  function getSemesterSubject(m, sem) {
    const c = getSemesterCourseObj(m, sem);
    return `${c.name} (${c.credits} TC)`;
  }

  function rollTurn(player) {
    const hard = (player.major === "KTMT" || player.major === "DTVT" || player.major === "TDH" || player.major === "CK" || player.major === "OT" || player.major === "XDDD" || player.major === "KTHH") ? 0.11 : 0.05;
    const rt = player.rel_teachers ?? 30, rf = player.rel_friends ?? 45, rr = player.rel_romance ?? 25, exp = player.exp ?? 10;
    let tProj = rt < 25 ? -0.16 : rt < 40 ? -0.07 : rt >= 60 ? (0.10 + (rt - 60) * 0.003) : (rt - 40) * 0.0035;
    const tExam = rt >= 60 ? (0.04 + (rt - 60) * 0.0015) : (rt < 20 ? -0.05 : 0);
    const fExam = (rf - 40) * 0.0014;
    const rMod = rr >= 70 ? 0.03 : (rr >= 35 && rr < 50 ? -0.03 : 0);
    const expProj = Math.min(0.18, exp * 0.0009), expExam = Math.min(0.12, exp * 0.0006), expEng = Math.min(0.10, exp * 0.0005);

    const uedExam = isUedSpecialActive(player) ? 0.04 : 0;
    const uedEng = isUedSpecialActive(player) ? 0.06 : 0;
    const oExam = player.origin_exam_mod || 0;
    const oProj = player.origin_proj_mod || 0;
    const prob_exam = clamp(0.16 + player.smarts * 0.0060 - player.stress * 0.0045 + player.health * 0.0008 + tExam + fExam + rMod + expExam + uedExam + oExam, 0.05, 0.86);
    const prob_project = clamp(0.22 + player.smarts * 0.0064 - player.stress * 0.0048 - hard + tProj + expProj + oProj, 0.05, 0.88);
    const prob_eng = clamp(0.14 + player.smarts * 0.0058 - player.stress * 0.0032 + expEng + (rf >= 65 ? 0.03 : 0) + uedEng, 0.08, 0.84);
    const disrupt_p = clamp(0.09 + (100 - player.health) * 0.0030 + player.stress * 0.0014, 0.06, 0.42);
    const canPreg = (player.pregnancy_count || 0) < (player.max_pregnancies || 1);
    const pregnancy_p = (rr > 90 && player.partner_school && canPreg) ? 0.34 : 0;
    const breakup_p = (rr <= 20 && player.partner_school) ? 0.65 : 0;

    const exam_passed = Math.random() < prob_exam;
    const project_passed = Math.random() < prob_project;
    const english_roll_passed = player.english_passed || Math.random() < prob_eng;
    const is_extra = player.semester > player.max_semesters;

    let event_type = "major_story";
    if (player.phase === 0) {
      if (is_extra) event_type = "extra_semester_story";
      else if (player.semester === 1) event_type = "major_story";
      else {
        const r0 = Math.random();
        if (r0 < 0.34) event_type = "course_registration";
        else if (r0 < 0.68) event_type = "major_story";
        else if (r0 < 0.84) event_type = "daily_life";
        else if (r0 < 0.93) event_type = "relationship_event";
        else event_type = "mishap_event";
      }
    } else if (player.phase === 1) {
      if (pregnancy_p > 0 && Math.random() < pregnancy_p) event_type = "pregnancy_alert";
      else if (breakup_p > 0 && Math.random() < breakup_p) event_type = "breakup_event";
      else {
        const r = Math.random();
        const projW = player.semester >= 3 ? 0.32 : (player.semester === 2 ? 0.20 : 0);
        if (r < disrupt_p) event_type = Math.random() < 0.45 ? "mishap_event" : "exam_disruption";
        else if (projW > 0 && r < disrupt_p + projW) event_type = project_passed ? "project_milestone" : "fail_project";
        else if (r < disrupt_p + projW + 0.28) event_type = "relationship_event";
        else event_type = "daily_life";
      }
    } else {
      if (pregnancy_p > 0 && Math.random() < pregnancy_p * 0.65) event_type = "pregnancy_alert";
      else if (!exam_passed) event_type = "fail_course";
      else if (player.semester >= 5 && !player.english_passed && !english_roll_passed) event_type = "fail_english";
      else if (Math.random() < disrupt_p * 0.55) event_type = Math.random() < 0.28 ? "mishap_event" : "exam_disruption";
      else event_type = "exam_pass";
    }
    return {
      event_type, exam_passed, project_passed, english_roll_passed,
      prob_exam: Math.round(prob_exam * 10000) / 10000, prob_project: Math.round(prob_project * 10000) / 10000,
      prob_english: Math.round(prob_eng * 10000) / 10000, fail_english_rate: Math.round((1 - prob_eng) * 10000) / 10000,
      pregnancy_chance: pregnancy_p
    };
  }

  function generateEvent(player, eventType) {
    const m = MAJORS[player.major] || MAJORS.CNTT;
    const sem = player.semester, year = Math.ceil(sem / 2);
    const subject = getSemesterSubject(m, sem);
    const project = m.projects[Math.min(m.projects.length - 1, Math.max(0, Math.floor((sem - 1) / 2)))];
    const prefObj = PARTNER_SCHOOLS.find((s) => s.code === player.preferred_school) || PARTNER_SCHOOLS[0];

    // v18 Story Director: Butterfly Delayed Events & Modular Storylets
    if (!["pregnancy_alert", "breakup_event", "fail_course", "fail_project", "fail_english", "exam_pass"].includes(eventType)) {
      const bfEvt = pickDirectorStorylet(player, m, null, true);
      if (bfEvt) return bfEvt;
      const dRng = makeSeededPrng(player.world_seed || 1, (player.turn_count || 1) * 53 + sem);
      if (eventType === "daily_life" && dRng() < 0.72) {
        const stEvt = pickDirectorStorylet(player, m, ["hoc_tap", "doi_song", "lam_them", "tinh_cam"]);
        if (stEvt) return stEvt;
      }
      if (eventType === "relationship_event" && dRng() < 0.42) {
        const stEvt = pickDirectorStorylet(player, m, ["tinh_cam", "doi_song"]);
        if (stEvt) return stEvt;
      }
      if (eventType === "major_story" && sem >= 2 && dRng() < 0.42) {
        const stEvt = pickDirectorStorylet(player, m, ["hoc_tap", "lam_them"]);
        if (stEvt) return stEvt;
      }
    }

    if (eventType === "pregnancy_alert") {
      if (!player.partner_school || (player.pregnancy_count || 0) >= (player.max_pregnancies || 1)) return generateEvent(player, "daily_life");
      if (player.gender === "female") {
        return {
          event_type: "pregnancy_alert", red_alert: true,
          title: "🚨 CẢNH BÁO ĐỎ: SỰ KIỆN CÓ BẦU!",
          description: `Mối quan hệ vượt ngưỡng 90 với người yêu (${player.partner_school}) khiến que thử hiện 2 vạch! Sức khỏe và việc học bị ảnh hưởng nặng.`,
          choices: [
            { label: "Báo ba mẹ hai bên và nhờ hỗ trợ để cố bám lớp", d_health: [-24, -14], d_happiness: [-10, -3], d_smarts: [-12, -6], d_stress: [14, 22], d_money: [400000, 900000], d_gpa: [-0.20, -0.08], d_parents: [-16, -8], result: "Sức khỏe và học lực giảm mạnh nhưng có gia đình đỡ đần." },
            { label: "Giấu gia đình, tự xoay xở vừa dưỡng thai vừa chạy bài", d_health: [-30, -18], d_happiness: [-18, -10], d_smarts: [-16, -9], d_stress: [20, 30], d_money: [0, 0], d_gpa: [-0.28, -0.14], result: "Sức khỏe suy kiệt và học tập tụt dốc nghiêm trọng!" }
          ]
        };
      }
      return {
        event_type: "pregnancy_alert", red_alert: true,
        title: "🚨 CẢNH BÁO ĐỎ: NGƯỜI YÊU BÁO TIN CÓ BẦU!",
        description: `Bạn gái bên ${player.partner_school} nhắn tin báo que thử lên 2 vạch! Tinh thần bạn chấn động cực mạnh.`,
        choices: [
          { label: "Nhận trách nhiệm, cùng bạn gái về thưa chuyện với ba mẹ hai bên", d_health: [-8, -3], d_happiness: [-26, -16], d_smarts: [-6, -2], d_stress: [20, 30], d_money: [0, 0], d_parents: [-18, -9], d_romance: [6, 12], result: "Tinh thần chịu áp lực cực đại từ hai gia đình." },
          { label: "Bình tĩnh trấn an bạn gái, bàn phương án giải quyết ổn thỏa", d_health: [-6, -2], d_happiness: [-22, -13], d_smarts: [-4, -1], d_stress: [16, 24], d_money: [0, 0], result: "Tinh thần nặng trĩu lo âu nhưng tránh được quyết định bốc đồng." }
        ]
      };
    }

    if (eventType === "breakup_event") {
      if (!player.partner_school) return generateEvent(player, "daily_life");
      return {
        event_type: "breakup_event", red_alert: true,
        title: `💔 KHỦNG HOẢNG TÌNH CẢM: NGUY CƠ CHIA TAY (${player.partner_school || "người yêu"})`,
        description: "Điểm gắn kết tụt xuống quá thấp (≤ 20). Người yêu nhắn tin đề nghị dừng lại...",
        choices: [
          { label: "Chấp nhận chia tay êm đẹp, tập trung học tập (0đ)", clear_partner: true, d_health: [-5, -1], d_happiness: [-20, -12], d_smarts: [2, 5], d_stress: [6, 12], d_money: [0, 0], d_romance: [-15, -5], result: "Hai bạn chính thức đường ai nấy đi." },
          { label: "Mua quà chạy qua trường xin lỗi & níu kéo lần cuối", d_health: [-6, -2], d_happiness: [-4, 6], d_stress: [5, 11], d_money: [-350000, -180000], d_romance: [16, 26], result: "Người yêu mủi lòng cho thêm một cơ hội!" }
        ]
      };
    }

    if (eventType === "course_registration") {
      const cur = m.curriculum || {};
      const pool = [...(cur[Math.min(sem, m.max_semesters)] || cur[String(Math.min(sem, m.max_semesters))] || [])];
      while (pool.length < 3) pool.push({ name: "Học phần tự chọn", credits: 2 });
      const p3 = pool.sort(() => Math.random() - 0.5).slice(0, 3).sort((a, b) => a.credits - b.credits);
      const fmt = (c) => `${c.name} (${c.credits} TC)`;
      return {
        event_type: "course_registration",
        title: `[Đăng ký tín chỉ Kỳ ${sem}] Chọn học phần theo khung chương trình`,
        description: "Mỗi môn học ghi rõ số tín chỉ, tỉ lệ rớt và phần thưởng GPA/EXP riêng.",
        choices: [
          { label: `[An toàn • Rớt ~26%] ${fmt(p3[0])}`, course_pick: true, course_name: fmt(p3[0]), course_fail_rate: 0.26, d_smarts: [2, 5], d_gpa: [0.03, 0.07], d_exp: [4, 8], d_credits: [p3[0].credits, p3[0].credits], d_money: [0, 0], result: `Qua môn ${fmt(p3[0])}!` },
          { label: `[Cân bằng • Rớt ~42%] ${fmt(p3[1])}`, course_pick: true, course_name: fmt(p3[1]), course_fail_rate: 0.42, d_smarts: [5, 9], d_gpa: [0.06, 0.12], d_exp: [9, 15], d_credits: [p3[1].credits, p3[1].credits], d_money: [0, 0], result: `Qua môn ${fmt(p3[1])}!` },
          { label: `[Sát thủ • Rớt ~60%] ${fmt(p3[2])} • Thưởng lớn!`, course_pick: true, course_name: fmt(p3[2]), course_fail_rate: 0.60, d_smarts: [8, 13], d_gpa: [0.12, 0.22], d_exp: [16, 26], d_credits: [p3[2].credits, p3[2].credits], d_money: [0, 0], result: `Chinh phục ${fmt(p3[2])}!` }
        ]
      };
    }

    if (eventType === "exam_pass") {
      const titles = [`Vượt ải thi cuối kỳ: ${subject}`, `Lội ngược dòng phòng thi: ${subject}`, `Bùng nổ điểm số: ${subject}`, `Qua môn ngoạn mục: ${subject}`];
      const freeOpt = { label: "Về phòng ngủ sâu giữ sức & giữ tiền", d_health: [6, 12], d_happiness: [5, 10], d_smarts: [2, 5], d_stress: [-14, -8], d_money: [0, 0], d_gpa: [0.06, 0.13], d_credits: [2, 3], result: "Bảo toàn sức khỏe lẫn ví tiền, cộng thêm tín chỉ!" };
      const pool3 = [
        { label: "Ăn nướng / lẩu chợ đêm Hòa Khánh cùng hội bạn DUT", d_health: [2, 6], d_happiness: [10, 18], d_stress: [-19, -11], d_money: [-260000, -140000], d_gpa: [0.08, 0.16], d_friends: [6, 11], d_credits: [2, 3], result: "Qua môn an toàn, tinh thần lên cao!" },
        { label: "Gọi điện khoe điểm với ba mẹ ở quê", d_health: [2, 5], d_happiness: [8, 14], d_stress: [-12, -6], d_money: [150000, 350000], d_gpa: [0.07, 0.14], d_parents: [7, 13], d_credits: [2, 3], result: "Ba mẹ thưởng nóng ăn mừng!" },
        (player.partner_school
          ? { label: `Rủ người yêu (${player.partner_school}) đi ăn kem bờ biển xả hơi`, d_health: [1, 5], d_happiness: [11, 18], d_stress: [-18, -10], d_money: [-220000, -110000], d_gpa: [0.06, 0.14], d_romance: [7, 13], d_credits: [2, 3], result: "Buổi hẹn ăn mừng sau thi cực ngọt ngào!" }
          : { label: "Tự thưởng ly cà phê muối & hóng gió biển Nguyễn Tất Thành xả hơi", d_health: [3, 7], d_happiness: [10, 17], d_stress: [-18, -10], d_money: [-85000, -40000], d_gpa: [0.06, 0.14], d_exp: [5, 10], d_credits: [2, 3], result: "Gió biển Đà Nẵng thổi bay mọi mệt mỏi sau kỳ thi!" })
      ].sort(() => Math.random() - 0.5).slice(0, 2);
      return { event_type: "exam_pass", title: pick(titles), description: `Bạn hoàn thành xuất sắc bài thi môn ${subject}!`, choices: [freeOpt, ...pool3] };
    }

    if (eventType === "exam_disruption") {
      return {
        event_type: "exam_disruption",
        title: `Sự cố sát giờ thi ${subject}: Ngủ quên / Hỏng xe!`,
        description: `Mưa ngập đường Ngô Sĩ Liên kèm báo thức tịt ngòi ngay trước giờ thi Khu F ngay trước giờ thi ${subject}!`,
        choices: [
          { label: "Bắt xe ôm công nghệ phóng gấp vào trường", d_health: [-5, -2], d_stress: [5, 10], d_money: [-120000, -60000], result: "Tốn tiền xe nhưng kịp vào phòng thi đúng giờ!" },
          { label: "Chạy bộ nước rút hết sức lực (miễn phí)", d_health: [-14, -8], d_happiness: [-8, -3], d_stress: [9, 15], d_money: [0, 0], d_gpa: [-0.08, -0.02], result: "Mệt đứt hơi và vào muộn vài phút." }
        ]
      };
    }

    if (eventType === "relationship_event") {
      const partner = player.partner_school || "";
      const relR = Number(player.rel_romance || 25);
      const canNewPartner = !partner && (player.partner_count || 0) < (player.max_partners || 2);
      if (partner && String(partner).includes("UED") && Math.random() < 0.50) {
        const uedName = "Đại học Sư phạm - ĐH Đà Nẵng (UED)";
        return {
          event_type: "relationship_event",
          special_ued: true,
          title: "💖 [ĐẶC BIỆT Bách Khoa x Sư Phạm] Hộp cơm Khu F & Hoàng hôn Nguyễn Tất Thành",
          description: "Người yêu bên UED đi bộ từ cổng 459 Tôn Đức Thắng mang hộp cơm nóng sang Khu F cho bạn lúc đang chạy PBL, kèm hẹn tối cùng ôn VSTEP và dạo biển Nguyễn Tất Thành!",
          choices: [
            { label: "Đón người yêu ăn chung rồi dạo Biển Nguyễn Tất Thành (0đ)", d_health: [5, 10], d_happiness: [15, 23], d_smarts: [4, 8], d_stress: [-22, -13], d_money: [0, 0], d_romance: [15, 23], d_exp: [6, 12], set_partner_school: uedName, result: "Cả hành lang Khu F ghen tị! Hồi sức & tinh thần tăng vọt!" },
            { label: "Sang Thư viện UED luyện đề VSTEP cùng nhau rồi ăn bánh tráng kẹp", d_health: [3, 7], d_happiness: [14, 21], d_smarts: [7, 12], d_stress: [-18, -10], d_money: [-90000, -40000], d_romance: [16, 24], d_exp: [8, 15], set_partner_school: uedName, result: "Được gia sư Sư phạm kèm 1-1 siêu có tâm, học lực & VSTEP lên vù vù!" }
          ]
        };
      }
      if (partner && relR >= 35) {
        const partnerPool = [
          {
            title: `💕 Hẹn hò cuối tuần: Ngắm Cầu Rồng phun lửa cùng người yêu (${partner})`,
            description: `Tối thứ Bảy trời Đà Nẵng gió mát, người yêu bên ${partner} nhắn tin rủ bạn chở đi xem Cầu Rồng phun lửa rồi ăn ốc hút ven sông Hàn.`,
            choices: [
              { label: "Chở người yêu đi lượn sông Hàn & bao chầu ốc hút nóng hổi", d_health: [2, 5], d_happiness: [14, 22], d_stress: [-18, -10], d_money: [-180000, -90000], d_romance: [14, 22], result: "Hai đứa cười nói suốt tối, kỷ niệm ngọt ngào khó quên dưới ánh đèn sông Hàn!" },
              { label: "Đi dạo bờ sông ngắm Cầu Rồng rồi uống trà chanh vỉa hè", d_health: [2, 5], d_happiness: [11, 17], d_stress: [-14, -7], d_money: [-50000, -25000], d_romance: [10, 16], result: "Giản dị mà cực kỳ lãng mạn!" }
            ]
          },
          {
            title: `📚 Học chung tại Trung tâm Học liệu DUT cùng người yêu (${partner})`,
            description: `Mùa thi sắp tới, bạn và người yêu bên ${partner} hẹn nhau lên Trung tâm Học liệu DUT ngồi học chung, vừa kèm nhau ôn bài vừa tiếp thêm động lực.`,
            choices: [
              { label: "Ngồi cạnh nhau ôn đề cương nghiêm túc, xong đi ăn bánh tráng kẹp", d_health: [1, 4], d_happiness: [12, 19], d_smarts: [7, 12], d_stress: [-14, -7], d_money: [-70000, -30000], d_romance: [12, 19], d_exp: [7, 13], result: "Vừa tình cảm vừa năng suất, kiến thức vào đầu nhanh gấp đôi!" },
              { label: "Mang nước ở nhà lên Trung tâm Học liệu DUT học chung (0đ)", d_health: [2, 5], d_happiness: [10, 16], d_smarts: [6, 11], d_stress: [-12, -5], d_money: [0, 0], d_romance: [10, 16], d_exp: [6, 11], result: "Buổi học chung 0 đồng siêu chất lượng!" }
            ]
          },
          {
            title: `🌅 Chạy xe ngắm hoàng hôn biển Nguyễn Tất Thành cùng người yêu`,
            description: `Chiều tan học sớm, nắng vàng rực rỡ trên vịnh Đà Nẵng. Người yêu bên ${partner} rủ bạn chạy xe 5 phút ra bờ biển Nguyễn Tất Thành hóng gió.`,
            choices: [
              { label: "Mua 2 ly trà tắc ra bờ kè ngồi ngắm hoàng hôn & chụp ảnh", d_health: [3, 6], d_happiness: [14, 21], d_stress: [-18, -10], d_money: [-45000, -20000], d_romance: [13, 21], result: "Hoàng hôn Đà Nẵng đẹp mê hồn, tình cảm hai đứa thêm sâu đậm!" },
              { label: "Đi bộ dọc bờ biển trò chuyện về dự định tương lai (0đ)", d_health: [4, 8], d_happiness: [12, 18], d_stress: [-15, -8], d_money: [0, 0], d_romance: [11, 18], result: "Hai đứa hiểu nhau hơn rất nhiều sau buổi chiều bình yên này." }
            ]
          },
          {
            title: `🎬 Xem phim rạp & ăn vặt chợ Hòa Khánh cùng người yêu (${partner})`,
            description: `Bộ phim cả hai mong chờ vừa ra rạp cuối tuần, người yêu rủ bạn đi xem suất tối rồi ghé chợ Hòa Khánh ăn vặt.`,
            choices: [
              { label: "Đặt vé đôi & bắp nước đi xem phim cùng người yêu", d_health: [1, 4], d_happiness: [15, 23], d_stress: [-19, -11], d_money: [-240000, -140000], d_romance: [15, 23], result: "Buổi hẹn hò điểm 10! Người yêu khen bạn cực kỳ tâm lý." },
              { label: "Rủ người yêu về phòng trọ xem phim trên laptop & làm đồ ăn vặt", d_health: [2, 5], d_happiness: [11, 17], d_stress: [-14, -7], d_money: [-60000, -30000], d_romance: [11, 18], result: "Không gian riêng tư ấm cúng mà lại tiết kiệm ví tiền!" }
            ]
          },
          {
            title: `🏍️ Chuyến đi phượt nhẹ Bán đảo Sơn Trà cùng người yêu`,
            description: `Ngày Chủ nhật nắng đẹp, hai đứa chạy xe lên bán đảo Sơn Trà ghé Chùa Linh Ứng, ngắm toàn cảnh thành phố Đà Nẵng từ trên cao.`,
            choices: [
              { label: "Lên đường ngay — ghé quán cà phê view biển trên đường về", d_health: [2, 6], d_happiness: [16, 24], d_stress: [-22, -13], d_money: [-160000, -80000], d_romance: [16, 25], result: "Bộ ảnh đôi trên Sơn Trà đẹp như phim, bao nhiêu mệt mỏi tan biến!" },
              { label: "Đi dạo Chùa Linh Ứng rồi về ăn cơm bình dân cùng nhau", d_health: [3, 6], d_happiness: [12, 19], d_stress: [-16, -8], d_money: [-70000, -35000], d_romance: [12, 19], result: "Một ngày Chủ nhật trọn vẹn và bình yên bên nhau." }
            ]
          },
          {
            title: `🌧️ Đón người yêu tan học dưới cơn mưa bất chợt Đà Nẵng`,
            description: `Chiều tan tầm trời Đà Nẵng đổ mưa rào bất ngờ, người yêu bên ${partner} quên mang áo mưa đang đứng đợi trước cổng trường.`,
            choices: [
              { label: "Phi xe mang áo mưa qua đón người yêu về tận phòng trọ (0đ)", d_health: [-4, 0], d_happiness: [13, 20], d_stress: [-10, -4], d_money: [0, 0], d_romance: [16, 24], result: "Người yêu cảm động rưng rưng vì sự chu đáo của bạn!" },
              { label: "Đặt xe công nghệ cho người yêu về trước vì đang kẹt giờ lab", d_health: [0, 2], d_happiness: [5, 10], d_stress: [-4, 1], d_money: [-65000, -35000], d_romance: [7, 13], result: "Người yêu hiểu bạn bận học và rất vui vì bạn luôn quan tâm." }
            ]
          },
          {
            title: `🤒 Chăm sóc người yêu bị cảm sốt mùa mưa gió`,
            description: `Người yêu bên ${partner} nhắn tin báo bị cảm sốt nằm bẹp ở phòng trọ, không ra ngoài mua đồ ăn được.`,
            choices: [
              { label: "Mua cháo nóng, cam tươi và thuốc cảm mang sang chăm sóc tận tình", d_health: [-3, 1], d_happiness: [11, 18], d_stress: [-8, -3], d_money: [-130000, -70000], d_romance: [18, 26], result: "Người yêu mau khỏe hẳn và càng trân trọng bạn hơn bao giờ hết!" },
              { label: "Đặt ship cháo nóng & gọi video hỏi thăm liên tục giữa giờ học", d_health: [0, 2], d_happiness: [6, 11], d_stress: [-3, 2], d_money: [-90000, -50000], d_romance: [8, 14], result: "Sự quan tâm kịp thời làm người yêu rất ấm lòng." }
            ]
          },
          {
            title: `😤 Người yêu giận dỗi vì bạn mải cày deadline quên nhắn tin!`,
            description: `Cả ngày nay bạn cắm mặt vào code/đồ án PBL quên rep tin nhắn. Tối mở điện thoại thấy người yêu bên ${partner} nhắn một dấu chấm lạnh lùng.`,
            choices: [
              { label: "Chạy qua gặp trực tiếp, mang ly trà sữa yêu thích xin lỗi chân thành", d_health: [-2, 1], d_happiness: [9, 15], d_stress: [-10, -4], d_money: [-85000, -40000], d_romance: [12, 20], result: "Cơn giận tan biến trong 30 giây! Hai đứa làm hòa ngọt ngào." },
              { label: "Gọi điện dỗ dành thật lâu và hứa cuối tuần bù đắp (0đ)", d_health: [0, 2], d_happiness: [5, 10], d_stress: [-5, 1], d_money: [0, 0], d_romance: [6, 12], result: "Người yêu nguôi giận và nhắc bạn giữ sức khỏe." },
              { label: "Cãi lại rằng mình đang bận học chứ có đi chơi đâu (0đ)", d_health: [-2, 1], d_happiness: [-10, -5], d_stress: [6, 12], d_money: [0, 0], d_romance: [-18, -10], result: "Chiến tranh lạnh nổ ra, tình cảm rạn nứt nghiêm trọng!" }
            ]
          },
          {
            title: `🎉 Kỷ niệm đặc biệt ngày yêu nhau cùng người yêu (${partner})`,
            description: `Hôm nay đánh dấu cột mốc kỷ niệm ngày hai bạn chính thức quen nhau. Cả hai muốn tạo một buổi tối thật đáng nhớ.`,
            choices: [
              { label: "Đặt bàn quán ăn ấm cúng ven biển & tặng món quà nhỏ ý nghĩa", d_health: [2, 5], d_happiness: [16, 25], d_stress: [-20, -12], d_money: [-320000, -180000], d_romance: [18, 28], result: "Buổi tối kỷ niệm đẹp như mơ, tình cảm đạt đỉnh cao hạnh phúc!" },
              { label: "Tự tay nấu bữa tối tại phòng trọ & viết thiệp tay tặng người yêu", d_health: [2, 5], d_happiness: [14, 21], d_stress: [-16, -9], d_money: [-120000, -60000], d_romance: [16, 24], result: "Món quà tự tay chuẩn bị khiến người yêu xúc động mãi không quên!" }
            ]
          },
          {
            title: `🧋 Người yêu mang trà sữa tiếp sức lúc bạn đang cày đồ án PBL`,
            description: `Bạn đang mệt nhoài với đồ án PBL lúc 9 giờ tối thì người yêu bên ${partner} bất ngờ ghé cổng trọ mang theo ly trà sữa và hộp bánh mì nóng hổi.`,
            choices: [
              { label: "Nghỉ tay 30 phút ngồi ăn cùng người yêu rồi quay lại cày tiếp (0đ)", d_health: [4, 8], d_happiness: [14, 21], d_smarts: [3, 6], d_stress: [-16, -9], d_money: [0, 0], d_romance: [14, 22], d_exp: [4, 8], result: "Năng lượng hồi phục 200%! Bạn hoàn thành nốt đồ án cực mượt." },
              { label: "Mời người yêu ngồi cạnh xem mình demo sản phẩm (0đ)", d_health: [2, 5], d_happiness: [12, 18], d_smarts: [4, 7], d_stress: [-12, -6], d_money: [0, 0], d_romance: [12, 18], d_exp: [6, 10], result: "Người yêu trầm trồ khen dân Bách Khoa quá đỉnh!" }
            ]
          }
        ];
        return { event_type: "relationship_event", ...pick(partnerPool) };
      }
      if (canNewPartner) {
        return {
          event_type: "relationship_event",
          title: `Ghép đôi hàng xóm: Sinh viên ${prefObj.name}`,
          description: `Bạn tình cờ gặp một sinh viên cực hợp gu bên ${prefObj.name} ngay khu ĐH Đà Nẵng (DUT — UED — DUE).`,
          choices: [
            { label: "Mời đi trà chanh làm quen ngay", d_happiness: [10, 17], d_stress: [-11, -5], d_money: [-140000, -70000], d_romance: [15, 24], set_partner_school: prefObj.name, result: `Chính thức tìm hiểu sinh viên ${prefObj.name}!` },
            { label: "Đi dạo bộ nói chuyện quanh trường (0đ)", d_health: [1, 4], d_happiness: [7, 13], d_stress: [-8, -3], d_money: [0, 0], d_romance: [10, 17], set_partner_school: prefObj.name, result: `Buổi đi dạo 0 đồng nhưng cực kỳ ấm áp!` }
          ]
        };
      }
      return {
        event_type: "relationship_event",
        title: "Hội bạn cùng lớp rủ cày đêm chạy đồ án PBL",
        description: "Cả nhóm đang bí chung một phần bài tập lớn, rủ nhau qua phòng trọ đường Ngô Sĩ Liên hỗ trợ lẫn nhau và gọi về báo tin ba mẹ.",
        choices: [
          { label: "Xách laptop qua phòng trọ bạn cày chung (0đ)", d_health: [-8, -3], d_happiness: [7, 13], d_smarts: [5, 9], d_stress: [-4, 3], d_money: [0, 0], d_friends: [9, 15], d_exp: [7, 14], result: "Gỡ được nút thắt lúc 3 giờ sáng, tình anh em Bách Khoa keo sơn!" },
          { label: "Gọi video tâm sự với ba mẹ rồi ngủ sớm giữ sức (0đ)", d_health: [4, 9], d_happiness: [6, 11], d_stress: [-10, -5], d_money: [150000, 350000], d_parents: [8, 14], result: "Ba mẹ vui lắm và gửi thêm ít tiền mua đồ ăn tẩm bổ!" }
        ]
      };
    }

    if (eventType === "fail_project") {
      return {
        event_type: "fail_project", title: `Rớt thông bài: ${project}`, description: `Giảng viên gạch đỏ bản vẽ ${project}.`,
        choices: [
          { label: "Thức trắng 3 đêm sửa lại bảo vệ đợt 2", d_health: [-22, -13], d_stress: [15, 24], d_money: [-450000, -250000], d_exp: [8, 14], result: "Kịp cứu đồ án phút chót!" },
          { label: "Chấp nhận nợ đồ án kỳ sau", d_happiness: [-20, -12], d_stress: [7, 14], d_gpa: [-0.20, -0.10], d_money: [0, 0], d_failed: 1, course_name: project, result: `Chính thức nợ ${project}.` }
        ]
      };
    }

    if (eventType === "project_milestone") {
      return {
        event_type: "project_milestone", title: `Thông bài mượt mà: ${project}`, description: `Thầy ký duyệt ${project} ra bảo vệ.`,
        choices: [
          { label: "Đầu tư in ấn chỉn chu lấy điểm A", d_happiness: [8, 14], d_money: [-350000, -180000], d_gpa: [0.10, 0.20], d_teachers: [5, 10], d_exp: [12, 20], d_credits: [2, 3], result: "Bảo vệ xuất sắc!" },
          { label: "Nộp bản mềm tiết kiệm (0đ)", d_happiness: [4, 8], d_money: [0, 0], d_gpa: [0.03, 0.08], d_exp: [6, 10], d_credits: [2, 2], result: "Qua đồ án nhẹ nhàng!" }
        ]
      };
    }

    if (eventType === "fail_course") {
      const fScens = [
        [`Rớt môn: ${subject}`, `Đề thi cuối kỳ Bách Khoa ra lệch tủ hoàn toàn! Cổng sv.dut.udn.vn hiện chữ F đỏ chót cho học phần ${subject}.`],
        [`Cú sốc bảng điểm DUT: Tạch ${subject}`, `Thiếu đúng 0.3 điểm tổng kết do trừ điểm chuyên cần và câu lý thuyết hóc búa — bạn chính thức rớt ${subject}.`],
        [`Đề 'lọc máu' Khu F hạ gục bạn: ${subject}`, `Hơn nửa lớp cùng chung số phận với đề thi năm nay. Học phần ${subject} bị ghi thẳng vào sổ nợ môn!`]
      ];
      const [ft, fd] = pick(fScens);
      return {
        event_type: "fail_course", title: ft, description: fd,
        choices: [
          { label: "Ghi vào sổ nợ môn & xin thầy tài liệu ôn lại (0đ)", d_health: [-7, -2], d_happiness: [-20, -12], d_smarts: [2, 5], d_stress: [10, 18], d_money: [0, 0], d_gpa: [-0.28, -0.15], d_teachers: [3, 6], d_exp: [4, 8], d_failed: 1, course_name: subject, result: `Bạn nợ môn ${subject}.` },
          { label: "Làm đơn phúc khảo & rủ hội bạn ăn vặt Hòa Khánh giải sầu", d_health: [-8, -3], d_happiness: [-12, -5], d_stress: [6, 12], d_money: [-260000, -140000], d_gpa: [-0.25, -0.13], d_friends: [4, 8], d_failed: 1, course_name: subject, result: `Vẫn nợ ${subject} nhưng nhờ hội bạn nên đỡ suy sụp.` }
        ]
      };
    }

    if (eventType === "fail_english") {
      return {
        event_type: "fail_english", title: "Tạch chuẩn đầu ra Tiếng Anh!", description: "Điểm thi chuẩn đầu ra Tiếng Anh thiếu sát nút.",
        choices: [
          { label: "Đăng ký khóa luyện cấp tốc", d_smarts: [6, 11], d_money: [-1800000, -1200000], d_exp: [8, 14], result: "Nền tảng cải thiện hẳn cho lần sau." },
          { label: "Tự cày đề ở nhà (0đ)", d_smarts: [3, 6], d_money: [0, 0], d_exp: [4, 8], result: "Tiết kiệm tiền để kỳ sau thi lại." }
        ]
      };
    }

    if (eventType === "mishap_event" || eventType === "stomach_ache") {
      const mishaps = [
        {
          event_type: "mishap_event",
          title: "Ngập lụt đường Mẹ Suốt & kẹt xe ngã ba Huế giờ cao điểm!",
          description: "Mưa bão miền Trung đổ ập từ rạng sáng khiến đoạn đường Mẹ Suốt ngập ngang bánh xe, ngã ba Huế ùn tắc kéo dài ngay sát giờ vào lớp.",
          choices: [
            { label: "Mặc áo mưa lội nước dắt xe bằng mọi giá tới trường (0đ)", d_health: [-12, -6], d_happiness: [-7, -3], d_stress: [6, 12], d_money: [0, 0], d_teachers: [3, 6], result: "Ướt sũng từ đầu tới chân nhưng bạn vẫn kịp vào lớp điểm danh!" },
            { label: "Gửi xe quán gần đó, đặt xe công nghệ đi đường vòng cho kịp giờ", d_health: [-3, 1], d_happiness: [-2, 2], d_stress: [2, 6], d_money: [-90000, -45000], result: "Tốn chút tiền xe nhưng người khô ráo và không bị lỡ buổi học." },
            { label: "Xin phép giảng viên nghỉ buổi này vì ngập nặng (0đ)", d_health: [2, 5], d_happiness: [-2, 2], d_stress: [-4, 1], d_money: [0, 0], d_gpa: [-0.06, -0.01], d_teachers: [-4, -1], result: "An toàn ở nhà nhưng phải tự mượn vở bạn chép bù bài." }
          ]
        },
        {
          event_type: "mishap_event",
          title: "Laptop màn hình xanh (BSOD) ngay sát giờ báo cáo PBL!",
          description: "Chỉ còn 2 tiếng nữa là bảo vệ đồ án PBL, chiếc laptop bỗng dưng hiện màn hình xanh và khởi động lại liên tục!",
          choices: [
            { label: "Bình tĩnh vào Safe Mode cứu dữ liệu & mượn laptop bạn demo (0đ)", d_health: [-8, -4], d_happiness: [2, 6], d_smarts: [3, 6], d_stress: [8, 14], d_money: [0, 0], d_friends: [4, 8], d_exp: [6, 11], result: "Tim đập chân run nhưng bạn cứu kịp file trước giờ G 15 phút!" },
            { label: "Mang gấp ra tiệm sửa máy tính đường Ngô Sĩ Liên cài lại gấp", d_health: [-4, -1], d_happiness: [-5, -2], d_stress: [5, 10], d_money: [-250000, -120000], result: "Tốn tiền sửa gấp nhưng máy chạy lại ổn định kịp buổi báo cáo." }
          ]
        },
        {
          event_type: "mishap_event",
          title: "Cúp điện đột xuất khu trọ Hòa Khánh lúc 1 giờ sáng!",
          description: "Bạn đang chạy nước rút bài tập lớn nộp 7h sáng thì cả khu trọ tối om vì cúp điện, Wi-Fi mất sạch và pin laptop chỉ còn 14%.",
          choices: [
            { label: "Bật 4G, xách laptop ra quán cà phê 24h Hòa Khánh cày tiếp", d_health: [-10, -5], d_happiness: [-2, 3], d_smarts: [4, 8], d_stress: [6, 11], d_money: [-65000, -35000], d_exp: [5, 9], result: "Thức trắng nhưng nộp bài đúng hạn 100%!" },
            { label: "Lưu bản nháp ngủ sớm, 5h sáng dậy lên Trung tâm Học liệu DUT làm tiếp (0đ)", d_health: [3, 7], d_happiness: [1, 4], d_smarts: [2, 5], d_stress: [-4, 1], d_money: [0, 0], result: "Ngủ đủ giấc nên sáng lên Trung tâm Học liệu DUT gõ bài nhanh bất ngờ." }
          ]
        },
        {
          event_type: "mishap_event",
          title: "Xe máy thủng lốp giữa đường Nguyễn Lương Bằng sát giờ thi!",
          description: "Đang chạy bon bon tới cổng 54 Nguyễn Lương Bằng thì bánh sau đảo mạnh — cán trúng đinh ngay sát giờ vào phòng thi!",
          choices: [
            { label: "Dắt bộ vào tiệm vá xe ven đường rồi chạy nước rút vào trường", d_health: [-6, -2], d_happiness: [-4, -1], d_stress: [6, 11], d_money: [-50000, -25000], result: "Mồ hôi nhễ nhại nhưng vẫn kịp vào phòng thi trước khi phát đề!" },
            { label: "Gửi tạm xe quán nước quen, gọi bạn ra cổng đón vào phòng thi trước", d_health: [-2, 1], d_happiness: [1, 5], d_stress: [3, 7], d_money: [-40000, -20000], d_friends: [5, 9], result: "Nhờ đồng đội ứng cứu kịp thời, thi xong mới quay lại vá xe." }
          ]
        },
        {
          event_type: "mishap_event",
          title: "Ngủ quên sáng tiết 1 (7h00) môn điểm danh gắt!",
          description: "Đêm qua cày bài tới 3 giờ sáng nên sáng nay tắt báo thức trong vô thức. Mở mắt ra đã 7h15!",
          choices: [
            { label: "Lao thẳng tới giảng đường xin thầy vào lớp (0đ)", d_health: [-5, -2], d_happiness: [-3, 1], d_stress: [5, 9], d_money: [0, 0], d_teachers: [-2, 2], result: "Bị thầy nhắc nhẹ nhưng vẫn được ghi nhận đi học." },
            { label: "Nhắn tin xin lỗi thầy, tự ôn lại bài giảng ở phòng trọ (0đ)", d_health: [4, 8], d_happiness: [-2, 2], d_smarts: [1, 4], d_stress: [-5, -1], d_money: [0, 0], d_teachers: [-5, -2], result: "Mất điểm chuyên cần buổi này nhưng đầu óc tỉnh táo hẳn." }
          ]
        },
        {
          event_type: "mishap_event",
          title: "Cảm cúm, sốt cao do dầm mưa gió mùa Đà Nẵng!",
          description: "Trời Đà Nẵng trở lạnh đột ngột kèm mưa rào liên miên, bạn bị cảm sốt và đau đầu dữ dội ngay giữa tuần học.",
          choices: [
            { label: "Mua thuốc cảm, nấu tô cháo nóng và nghỉ ngơi 1 ngày hồi sức", d_health: [4, 10], d_happiness: [-2, 3], d_stress: [-8, -3], d_money: [-120000, -60000], result: "Nghỉ ngơi đúng lúc giúp bạn cắt sốt nhanh." },
            { label: "Uống viên hạ sốt rồi cố lết lên lớp nghe giảng", d_health: [-14, -7], d_happiness: [-8, -4], d_stress: [7, 13], d_money: [-25000, -10000], d_smarts: [1, 4], result: "Không lỡ bài giảng nhưng cơ thể kiệt sức mất mấy ngày." }
          ]
        },
        {
          event_type: "stomach_ache",
          title: "Đau bụng đột ngột do ăn vội vỉa hè!",
          description: "Ăn vội đồ ăn đêm đường Phạm Như Xương khiến bụng bạn bỗng quặn đau ngay sát giờ học.",
          choices: [
            { label: "Mua men tiêu hóa & xin nghỉ sớm về phòng nghỉ ngơi", d_health: [-6, -2], d_happiness: [-4, -1], d_stress: [-2, 3], d_money: [-140000, -70000], result: "Uống thuốc kịp thời nên bụng dịu lại nhanh chóng." },
            { label: "Cố cắn răng ngồi học hết tiết cho khỏi mất điểm danh (0đ)", d_health: [-16, -9], d_happiness: [-9, -4], d_stress: [7, 13], d_money: [0, 0], d_gpa: [-0.06, -0.01], result: "Ngồi hết giờ nhưng mặt xanh lét." }
          ]
        }
      ];
      return pick(mishaps);
    }

    if (eventType === "daily_life") {
      const dailyPool = [
        { title: "Tranh chỗ có ổ cắm tại Trung tâm Học liệu DUT", description: "Mùa thi đến gần, Trung tâm Học liệu DUT đông nghịt sinh viên. Bạn vừa tìm được chiếc bàn gần ổ cắm thì nhóm bạn cùng khoa cũng đang tìm chỗ.", choices: [{ label: "Gọi nhóm bạn lại ghép bàn ôn thi chung (0đ)", d_health: [-3, 1], d_happiness: [6, 11], d_smarts: [6, 10], d_stress: [-6, -2], d_money: [0, 0], d_friends: [7, 12], d_exp: [6, 11], result: "Cả nhóm ôn bài cực hiệu quả tại Trung tâm Học liệu DUT!" }, { label: "Đeo tai nghe tập trung tự học một mình (0đ)", d_health: [-4, 0], d_happiness: [1, 4], d_smarts: [8, 12], d_stress: [2, 6], d_money: [0, 0], d_exp: [5, 9], result: "Hoàn thành toàn bộ đề cương chỉ trong một buổi." }] },
        { title: "Kẹt thang máy Khu F giờ cao điểm — Leo bộ 5 tầng", description: "7h05 sáng, thang máy Khu F chật cứng sinh viên xếp hàng dài, trong khi lớp học ở tầng 5 sắp điểm danh.", choices: [{ label: "Chạy bộ một mạch 5 tầng cầu thang Khu F (0đ)", d_health: [-5, -1], d_happiness: [1, 4], d_smarts: [2, 5], d_stress: [2, 5], d_money: [0, 0], d_teachers: [3, 6], result: "Thở không ra hơi nhưng kịp giờ điểm danh!" }, { label: "Đứng chờ thang máy chấp nhận trễ 5 phút (0đ)", d_health: [1, 3], d_happiness: [-2, 2], d_stress: [-2, 2], d_money: [0, 0], d_teachers: [-4, -1], result: "Đỡ mệt nhưng bị thầy nhắc nhẹ." }] },
        { title: "Quên thẻ sinh viên & rơi vé xe ở bãi giữ xe cổng DUT", description: "Sáng đi học vội để quên thẻ sinh viên, lúc lấy xe về còn tìm không thấy vé xe đâu.", choices: [{ label: "Xuất trình CCCD + giấy tờ xe cho bác bảo vệ kiểm tra", d_health: [-2, 1], d_happiness: [-3, 1], d_stress: [3, 7], d_money: [-25000, -10000], result: "Đóng phí làm lại vé nhưng mọi chuyện êm xuôi." }, { label: "Nhờ bạn cùng phòng chạy về lấy thẻ & vé dự phòng", d_health: [0, 2], d_happiness: [2, 6], d_stress: [-2, 2], d_money: [-30000, -15000], d_friends: [5, 9], result: "Mời thằng bạn ly trà tắc cảm ơn!" }] },
        { title: "Cúp nước đột xuất khu trọ Phạm Như Xương ngày nắng 39°C", description: "Trưa Đà Nẵng nắng như đổ lửa, cả dãy trọ thông báo cúp nước đến tối muộn.", choices: [{ label: "Ra quán cà phê máy lạnh gần cổng trường ngồi học tránh nóng", d_health: [2, 6], d_happiness: [5, 9], d_smarts: [3, 7], d_stress: [-8, -3], d_money: [-45000, -25000], result: "Điều hòa mát rượi, xong luôn bài tập lớn." }, { label: "Sang phòng trọ bạn cùng lớp tắm nhờ & chơi game (0đ)", d_health: [1, 4], d_happiness: [7, 12], d_stress: [-10, -4], d_money: [0, 0], d_friends: [6, 11], result: "Một buổi tối cười nghiêng ngả!" }] },
        { title: "Thử món Mì Quảng & Bún chả cá quán ruột chợ Hòa Khánh", description: "Tan học sớm, hội bạn rủ nhau đi càn quét quán mì Quảng ếch và bún chả cá nổi tiếng khu Hòa Khánh.", choices: [{ label: "Đi ăn no nê cùng hội bạn nạp năng lượng", d_health: [4, 8], d_happiness: [8, 14], d_stress: [-10, -4], d_money: [-65000, -35000], d_friends: [5, 10], result: "Tô mì Quảng nóng hổi chuẩn vị Đà Nẵng!" }, { label: "Về phòng tự nấu cơm cho tiết kiệm tiền (0đ)", d_health: [2, 5], d_happiness: [1, 4], d_stress: [-4, -1], d_money: [0, 0], result: "Giữ ví tiền an toàn cho cuối tháng." }] },
        { title: "CLB Học thuật / Đội Robocon & ICPC DUT tuyển quân", description: "Bản tin sinh viên DUT tuyển thành viên cho CLB Lập trình ICPC, Đội Robocon và CLB NCKH.", choices: [{ label: "Nộp đơn phỏng vấn vào CLB để cọ xát thực chiến (0đ)", d_health: [-5, -1], d_happiness: [6, 11], d_smarts: [6, 11], d_stress: [3, 8], d_money: [0, 0], d_friends: [7, 12], d_exp: [12, 20], result: "Trúng tuyển vào CLB! Quen nhiều đàn anh siêu giỏi." }, { label: "Tạm hoãn để tập trung giữ GPA các môn trên lớp (0đ)", d_health: [2, 5], d_happiness: [1, 4], d_smarts: [3, 6], d_stress: [-5, -1], d_money: [0, 0], result: "Lịch học nhẹ nhàng hơn." }] },
        { title: "Bạn cùng phòng trọ trổ tài nấu ăn... cháy khét cả nồi!", description: "Thằng bạn cùng phòng mải lướt điện thoại làm cháy đen nồi thịt kho, khói bay mù mịt.", choices: [{ label: "Cùng nó dọn dẹp rồi ra đầu ngõ ăn cơm bình dân", d_health: [1, 4], d_happiness: [5, 10], d_stress: [-7, -2], d_money: [-55000, -30000], d_friends: [6, 11], result: "Cười ra nước mắt với pha đầu bếp bất đắc dĩ!" }, { label: "Nhắc nó dọn sạch rồi tự úp gói mì ăn tạm (0đ)", d_health: [-3, 0], d_happiness: [-2, 2], d_stress: [1, 4], d_money: [0, 0], d_friends: [-3, 1], result: "Phòng sạch lại ngay nhưng hơi gượng gạo." }] },
        { title: "Dạo Cầu Rồng phun lửa & ăn ốc hút ven sông Hàn tối thứ Bảy", description: "Tối cuối tuần mát rượi, hội bạn rủ nhau chạy xe xuống trung tâm xem Cầu Rồng phun lửa lúc 21h.", choices: [{ label: "Lên xe đi ngắm Cầu Rồng và làm đĩa ốc hút nóng hổi", d_health: [1, 4], d_happiness: [11, 18], d_stress: [-16, -9], d_money: [-110000, -60000], d_friends: [8, 14], result: "Gió sông Hàn lồng lộng, stress tan biến hết!" }, { label: "Ở nhà gọi điện về cho ba mẹ và ngủ sớm (0đ)", d_health: [5, 9], d_happiness: [5, 9], d_stress: [-10, -4], d_money: [0, 0], d_parents: [6, 11], result: "Một buổi tối bình yên và hồi sức tuyệt vời." }] },
        { title: "Săn Học bổng Khuyến khích Học tập & Điểm rèn luyện DUT", description: "Phòng CTSV chốt điểm rèn luyện. Tham gia thêm hội thảo kỹ năng là bạn đạt mức Xuất sắc.", choices: [{ label: "Đăng ký hội thảo kỹ năng tại Hội trường Khu F (0đ)", d_health: [-2, 1], d_happiness: [5, 9], d_smarts: [3, 6], d_stress: [-2, 2], d_money: [0, 0], d_exp: [8, 14], d_teachers: [3, 6], result: "Điểm rèn luyện chạm mốc Xuất sắc!" }, { label: "Bỏ qua vì lịch học tuần này đã quá kín (0đ)", d_health: [2, 5], d_happiness: [0, 3], d_stress: [-4, -1], d_money: [0, 0], result: "Thêm thời gian nghỉ ngơi." }] },
        { title: "Cựu sinh viên DUT về khoa chia sẻ kinh nghiệm thực tập & phỏng vấn", description: "Đàn anh kỹ sư trưởng tại FPT / Bosch / THACO ghé khoa chia sẻ bí kíp phỏng vấn và lộ trình nghề nghiệp.", choices: [{ label: "Tham dự đầy đủ, đặt câu hỏi và xin kết nối đàn anh (0đ)", d_health: [-2, 1], d_happiness: [6, 11], d_smarts: [5, 9], d_stress: [-4, 1], d_money: [0, 0], d_exp: [14, 22], d_teachers: [4, 8], result: "Đàn anh chia sẻ cực nhiều bí kíp thực chiến!" }, { label: "Xin slide tài liệu từ bạn cùng lớp đọc sau (0đ)", d_health: [1, 3], d_happiness: [1, 4], d_smarts: [2, 5], d_stress: [-2, 1], d_money: [0, 0], d_exp: [4, 7], result: "Nắm được ý chính cơ bản." }] }
      ];
      const seen = new Set(player.seen_events || []);
      const freshDaily = dailyPool.filter((x) => !seen.has(x.title));
      const pickedDaily = pick(freshDaily.length ? freshDaily : dailyPool);
      return { event_type: "daily_life", ...pickedDaily };
    }

    const campusTwists = [
      "Sáng nay trời Đà Nẵng bất chợt đổ mưa rào, đường Nguyễn Lương Bằng kẹt xe nhẹ nhưng giảng đường vẫn đông kín.",
      "Nhóm chat lớp trên Zalo nổ hơn 200 tin nhắn từ sáng sớm bàn tán lịch điểm danh và bộ đề cũ từ đàn anh khóa trên.",
      "Trưa Hòa Khánh nắng gắt 37°C, quạt trần Khu F quay hết công suất trong khi thầy nhắc tuần sau kiểm tra giữa chương.",
      "Cổng sv.dut.udn.vn bất ngờ đổi phòng học sang dãy Khu C khiến cả lớp chạy tán loạn ngay trước giờ vào tiết.",
      "Phòng trọ đường Ngô Sĩ Liên vừa thông báo tăng nhẹ tiền điện, nhắc bạn phải tiết kiệm chặt để đóng học phí cuối kỳ.",
      "Đàn anh cùng khoa vừa gửi bộ tài liệu quý kèm lời cảnh báo: 'Kỳ này chấm điểm gắt hơn hẳn mọi năm!'"
    ];
    const majorArcs = LINEAR_ARCS[m.code] || LINEAR_ARCS.CNTT || {};
    const arcKeys = Object.keys(majorArcs).map(Number);
    const maxArcK = arcKeys.length ? Math.max(...arcKeys) : 1;
    const arcPair = majorArcs[String(Math.min(sem, maxArcK))] || majorArcs[Math.min(sem, maxArcK)] || [`Chặng mới tại DUT`, `Một học kỳ đầy thử thách tại Bách Khoa Đà Nẵng đang mở ra.`];
    const openingHooks = {
      1: [
        [`Tiếng chuông giảng đường Khu F — Chào tân binh ${m.code}`, `Cầm thẻ sinh viên Bách Khoa còn thơm mùi nhựa mới qua cổng 54 Nguyễn Lương Bằng, bạn chính thức chạm trán ${subject}. ${arcPair[1]}`],
        [`Tuần đầu hỗn loạn trên sv.dut.udn.vn (${m.code})`, `Mở thời khóa biểu kín mít tiết học Đại cương và lịch điểm danh gắt gao, bạn bước vào lớp ${subject} với quyết tâm không rớt môn đầu tay. ${arcPair[1]}`],
        [`Nắng gió Hòa Khánh & Màn chào sân ngành ${m.code}`, `Chưa kịp thuộc hết lối tắt từ Khu A sang Khu C, bạn đã nghe đàn anh rỉ tai về độ 'lọc máu' của ${subject}. ${arcPair[1]}`],
        [`Khởi động đời sinh viên tự lập — ${m.code}`, `Rời gia đình đến khu trọ Liên Chiểu, buổi học đầu tiên với ${subject} mở ra chuỗi ngày tự quản lý học phí và chạy deadline. ${arcPair[1]}`]
      ],
      2: [
        [`Cơn bão chuyên ngành cơ sở (${m.code})`, `Năm 2 tại DUT không còn dễ thở như đại cương: lịch thí nghiệm Khu C dày đặc và ${subject} đang chờ ngay trước mắt. ${arcPair[1]}`],
        [`Thức trắng cùng cà phê Hòa Khánh — ${m.code}`, `Bàn học phòng trọ ngổn ngang tài liệu, nhóm PBL vừa chốt đề tài còn lịch kiểm tra ${subject} đã treo sẵn. ${arcPair[1]}`],
        [`Vượt ải đăng ký tín chỉ 0 giờ đêm (${m.code})`, `Sau pha bấm F5 nghẹt thở trên sv.dut.udn.vn, bạn bước vào kỳ học mới cùng thử thách nặng đô mang tên ${subject}. ${arcPair[1]}`]
      ],
      3: [
        [`Cao trào đồ án PBL & Tín chỉ nặng đô (${m.code})`, `Bước sang năm 3, áp lực ngành ${m.name} dồn dập hơn bao giờ hết với trọng tâm là ${subject}. ${arcPair[1]}`],
        [`Mùa gió bão Liên Chiểu & Thử thách phòng Lab (${m.code})`, `Giữa những đêm mưa trắng trời Đà Nẵng, cả nhóm tất bật hoàn thiện báo cáo và ôn sâu ${subject}. ${arcPair[1]}`],
        [`Tăng tốc đường đua Kỹ sư DUT (${m.code})`, `Vừa lo tích góp học phí, vừa chạy song song đồ án PBL và ${subject} — kỳ này đòi hỏi cái đầu lạnh thực sự. ${arcPair[1]}`]
      ],
      4: [
        [`Chặng nước rút năm cuối — Ngành ${m.code}`, `Cánh cổng thực tập doanh nghiệp và chuẩn đầu ra VSTEP đã cận kề, trước hết bạn phải chinh phục ${subject}. ${arcPair[1]}`],
        [`Rà soát bảng điểm sv.dut.udn.vn (${m.code})`, `Từng tín chỉ còn lại đều quý như vàng! Bạn siết chặt kỷ luật chi tiêu và dồn toàn lực cho ${subject}. ${arcPair[1]}`],
        [`Hơi thở Hội đồng Bảo vệ DUT (${m.code})`, `Chỉ còn vài bước chân nữa là chạm tay vào tấm bằng Kỹ sư Bách Khoa — hãy khởi đầu thật sắc bén với ${subject}. ${arcPair[1]}`]
      ]
    };
    const yKey = Math.min(4, Math.max(1, year));
    const useHook = Math.random() < 0.72;
    const pickedHook = pick(openingHooks[yKey] || openingHooks[1]);
    const finalTitle = eventType === "extra_semester_story"
      ? `[Kỳ ngoài ${sem - player.max_semesters}/4] Nỗ lực về đích — ${subject}`
      : `[Năm ${year} • Kỳ ${sem}] ${useHook ? pickedHook[0] : arcPair[0]}`;
    const finalDesc = eventType === "extra_semester_story"
      ? `Quay lại cổng 54 Nguyễn Lương Bằng ở học kỳ gia hạn để trả sạch nợ tín chỉ với tâm điểm ${subject}. ${pick(campusTwists)}`
      : `${useHook ? pickedHook[1] : `${arcPair[1]} Học phần trọng tâm đợt này là ${subject}.`} ${pick(campusTwists)}`;
    const canNewP = !player.partner_school && (player.partner_count || 0) < (player.max_partners || 2);
    const storyChoices = [
      { label: "Bám sát thầy cô & phụ việc phòng lab bộ môn (0đ)", d_health: [-6, -2], d_smarts: [5, 9], d_stress: [4, 9], d_money: [0, 0], d_teachers: [8, 14], d_exp: [10, 18], result: "Thầy cô đánh giá rất cao sự cầu tiến của bạn!" },
      { label: "Lập quỹ tiết kiệm học phí & gọi về hỏi thăm ba mẹ (0đ)", d_health: [2, 6], d_happiness: [6, 11], d_smarts: [3, 7], d_stress: [-6, -2], d_money: [250000, 500000], d_parents: [6, 11], result: "Ba mẹ khen bạn biết tính toán chi tiêu và gửi thêm ít tiền mở quỹ học phí!" },
      { label: "Rủ hội bạn cùng khoa săn đề cương cũ & lập nhóm học (0đ)", d_health: [-3, 1], d_happiness: [6, 11], d_smarts: [4, 8], d_stress: [-5, 1], d_money: [0, 0], d_friends: [8, 14], d_exp: [6, 11], result: "Cả nhóm gom được bộ đề cương vàng của đàn anh khóa trên!" }
    ];
    if (sem === 1 && canNewP) {
      storyChoices.push({ label: "💖 Giao lưu CLB liên kết Bách Khoa x Sư Phạm (UED sát vách)", d_health: [-2, 2], d_happiness: [10, 16], d_smarts: [3, 6], d_stress: [-10, -4], d_money: [-90000, -40000], d_friends: [6, 12], d_romance: [14, 22], d_exp: [5, 10], set_partner_school: "Đại học Sư phạm - ĐH Đà Nẵng (UED)", result: "Khởi đầu truyền thuyết cặp đôi Bách Khoa x Sư Phạm ngay từ học kỳ đầu tiên!" });
    }
    const shuffledChoices = storyChoices.sort(() => Math.random() - 0.5).slice(0, 3);
    return {
      event_type: eventType === "extra_semester_story" ? "extra_semester_story" : "major_story",
      title: finalTitle,
      description: finalDesc,
      choices: shuffledChoices
    };
  }

  return {
    getMajors() { const sd = getSharedData(); return { majors: Object.values(MAJORS), partner_schools: PARTNER_SCHOOLS, origins: sd.origins, world_eras: sd.world_eras, endings: sd.endings, achievements: sd.achievements, seed_challenges: sd.seed_challenges, role_perks: (sd.npc_pool && sd.npc_pool.role_perks) || {}, arcs_meta: (sd.npc_pool && sd.npc_pool.arcs_meta) || {} }; },
    getOrigins() { return { origins: getSharedData().origins, storylets_count: getSharedData().storylets.length }; },
    newGame({ name, major, gender, origin_id, world_seed }) {
      const m = MAJORS[major] || MAJORS.CNTT;
      const id = "off_" + Math.random().toString(16).slice(2, 10);
      let rawSeed = Number(String(world_seed || "").replace(/[^0-9]/g, ""));
      if (!Number.isFinite(rawSeed) || rawSeed <= 0) {
        rawSeed = Math.floor(100000000000 + Math.random() * 899999999999);
      }
      const seedVal = Math.floor(rawSeed % 9007199254740000);
      const origins = getSharedData().origins;
      let origin = origins.find((o) => o.id === origin_id);
      if (!origin && origins.length) {
        const oRng = makeSeededPrng(seedVal, 101);
        origin = origins[Math.floor(oRng() * origins.length)];
      }
      const od = (origin && origin.start_deltas) || {};
      const gVal = gender === "female" ? "female" : "male";
      const npcs = generateProceduralNpcs(seedVal, gVal);
      const era = pickWorldEra(seedVal);
      const player = {
        id, name: name || "Sinh viên DUT", gender: gVal,
        major: m.code, major_name: m.name,
        world_seed: seedVal, turn_count: 1,
        origin_id: origin ? origin.id : "standard",
        origin_name: origin ? origin.name : "Sinh viên tiêu chuẩn",
        origin_short: origin ? origin.short : "Tiêu chuẩn",
        origin_icon: origin ? origin.icon : "🎓",
        origin_buff: origin ? origin.buff : "",
        origin_debuff: origin ? origin.debuff : "",
        traits: origin ? [...(origin.traits || [])] : [],
        world_era_id: era ? era.id : "", world_era_name: era ? era.name : "",
        world_era_short: era ? (era.short || era.name) : "", world_era_icon: era ? (era.icon || "🌏") : "🌏",
        world_era_desc: era ? (era.desc || "") : "", world_era_buff: era ? (era.buff || "") : "", world_era_debuff: era ? (era.debuff || "") : "",
        story_flags: [], seen_storylets: [], delayed_events: [], arc_progress: {},
        npc_interact_count_sem: 0, max_npc_interact_per_sem: 2, npcs,
        semester: 1, phase: 0,
        max_semesters: m.max_semesters, required_credits: m.required_credits, tuition: m.tuition,
        health: clamp(m.start_bonus.health + (od.health || 0), 20, 100),
        happiness: clamp(m.start_bonus.happiness + (od.happiness || 0), 20, 100),
        smarts: clamp(m.start_bonus.smarts + (od.smarts || 0), 20, 100),
        stress: clamp(15 + (od.stress || 0), 0, 90),
        money: Math.round(9500000 + (od.money || 0)),
        gpa: clamp(Math.round((2.8 + (od.gpa || 0)) * 100) / 100, 1.5, 4.0),
        credits: 0, english_passed: false, failed_courses: [],
        last_exam_passed: true,
        rel_friends: clamp(45 + (od.rel_friends || 0), 0, 100),
        rel_teachers: clamp(30 + (od.rel_teachers || 0), 0, 100),
        rel_romance: clamp(25 + (od.rel_romance || 0), 0, 100),
        rel_parents: clamp(60 + (od.rel_parents || 0), 0, 100),
        exp: Math.max(0, 10 + (od.exp || 0)),
        preferred_school: "UED", partner_school: "", partner_count: 0, max_partners: 2, pregnancy_count: 0, max_pregnancies: 1, seen_events: [],
        work_count_sem: 0, max_work_per_sem: 3, study_count_sem: 0, max_study_per_sem: 3,
        rest_count_sem: 0, max_rest_per_sem: 2, exercise_count_sem: 0, max_exercise_per_sem: 2,
        play_game_count_sem: 0, max_play_game_per_sem: 2, join_club_count_sem: 0, max_join_club_per_sem: 2,
        date_count_sem: 0, max_date_per_sem: 2, hangout_count_sem: 0, max_hangout_per_sem: 2,
        visit_teacher_count_sem: 0, max_visit_teacher_per_sem: 2, call_parents_count_sem: 0, max_call_parents_per_sem: 2,
        ask_parents_count_sem: 0, extra_semesters: 0, future_outcome: "", status: "ACTIVE", rank: "",
        pending_event: null,
        log: [
          `Nhập học ĐH Bách Khoa Đà Nẵng (DUT) ngành ${m.name}`,
          `[Xuất thân] ${origin ? `${origin.icon} ${origin.name}` : "Tiêu chuẩn"} • Seed: #${seedVal}${era ? ` • Bối cảnh: ${era.icon} ${era.name}` : ""}`
        ]
      };
      enrich(player);
      computeCampusEnv(player);
      pushTimeline(player, origin ? origin.icon : "🎓", `Nhập học DUT — Ngành ${m.code}`, `Xuất thân: ${origin ? origin.name : "Tiêu chuẩn"}${era ? ` • Bối cảnh: ${era.icon} ${era.name}` : ""} • Seed #${seedVal}`, "start");
      player.pending_event = generateEvent(player, "major_story");
      if (player.pending_event && player.pending_event.title) player.seen_events.push(player.pending_event.title);
      const saves = loadSaves(); saves[id] = player; writeSaves(saves);
      return { player_id: id, state: player, event: player.pending_event };
    },
    getState(id) {
      const saves = loadSaves();
      if (!saves[id]) throw new Error("Không tìm thấy hồ sơ Offline");
      enrich(saves[id]);
      return { state: saves[id] };
    },
    restoreState(rawState) {
      if (!rawState || typeof rawState !== "object" || !rawState.major) {
        throw new Error("Dữ liệu hồ sơ khôi phục không hợp lệ!");
      }
      const state = JSON.parse(JSON.stringify(rawState));
      if (!state.id) state.id = "off_" + Math.random().toString(16).slice(2, 10);
      if (!Array.isArray(state.failed_courses)) state.failed_courses = [];
      if (!Array.isArray(state.log)) state.log = [];
      enrich(state);
      const saves = loadSaves();
      saves[state.id] = state;
      writeSaves(saves);
      return { ok: true, restored: true, player_id: state.id, state };
    },
    selectSchool({ player_id, school_code }) {
      const saves = loadSaves();
      const player = saves[player_id];
      player.preferred_school = school_code || "UED";
      writeSaves(saves);
      return { state: player };
    },
    dailyStory({ player_id }) {
      const saves = loadSaves();
      const player = saves[player_id];
      enrich(player);
      if (player.pending_event) throw new Error("Hãy xử lý tình huống hiện tại trước!");
      if (player.daily_story_count_sem >= 2) throw new Error("Kỳ này đã hết lượt cốt truyện đời thường ngoài giờ!");
      player.daily_story_count_sem += 1;
      const mObj = MAJORS[player.major] || MAJORS.CNTT;
      const dsRng = makeSeededPrng(player.world_seed || 1, (player.turn_count || 1) * 131 + player.daily_story_count_sem * 17);
      if (dsRng() < 0.72) {
        const stEvt = pickDirectorStorylet(player, mObj);
        if (stEvt) {
          player.pending_event = stEvt;
          if (stEvt.storylet_id && !player.seen_storylets.includes(stEvt.storylet_id)) player.seen_storylets.push(stEvt.storylet_id);
          if (stEvt.triggered_delayed_id) player.delayed_events = player.delayed_events.filter((x) => x.storylet_id !== stEvt.triggered_delayed_id);
          writeSaves(saves);
          return { event: player.pending_event, state: player };
        }
      }
      const stories = [
        { title: "[Đời sống Đà Nẵng] Phượt Đèo Hải Vân & Bán đảo Sơn Trà cùng hội lớp DUT", description: "Cuối tuần nắng đẹp, nhóm bạn Bách Khoa rủ nhau lên Đèo Hải Vân đón bình minh rồi ghé Sơn Trà nướng BBQ.", choices: [{ label: "Xách balo đi cùng lớp!", d_happiness: [13, 21], d_stress: [-20, -12], d_money: [-320000, -180000], d_friends: [10, 16], result: "Chuyến đi thanh xuân tuyệt vời!" }, { label: "Ở phòng trọ ngủ bù & ôn bài (0đ)", d_health: [6, 11], d_smarts: [3, 6], d_stress: [-8, -3], d_money: [0, 0], result: "Tiết kiệm tiền và hồi sức tốt." }] },
        { title: "[Đời sống Đà Nẵng] Hiến máu nhân đạo tại Sảnh Khu A — DUT", description: "Đoàn trường ĐH Bách Khoa tổ chức hiến máu, tặng sữa, phụ cấp và điểm rèn luyện.", choices: [{ label: "Đăng ký hiến máu (0đ)", d_health: [-8, -4], d_happiness: [10, 16], d_money: [150000, 250000], d_exp: [6, 11], result: "Lòng vui phơi phới và được cộng điểm rèn luyện DUT!" }, { label: "Phụ phát nước đường tình nguyện (0đ)", d_happiness: [5, 9], d_friends: [5, 9], d_money: [0, 0], result: "Một ngày tình nguyện ấm áp." }] },
        { title: "[Đời sống Đà Nẵng] Triển lãm BKDN Techshow & NCKH DUT", description: "Trường phát động BKDN Techshow & giải NCKH cấp trường, làm đẹp CV cực mạnh.", choices: [{ label: "Lập đội đăng ký & xin thầy hướng dẫn (0đ)", d_health: [-10, -5], d_smarts: [7, 12], d_stress: [8, 14], d_money: [0, 0], d_teachers: [9, 15], d_exp: [18, 28], result: "Đề tài lọt vòng chung khảo! EXP tăng vọt." }, { label: "Dạo gian hàng công nghệ học hỏi (0đ)", d_smarts: [2, 5], d_exp: [5, 9], d_money: [0, 0], result: "Thu lượm nhiều ý tưởng hay." }] },
        { title: "[Đời sống Đà Nẵng] Chủ trọ khu Hòa Khánh tăng giá điện nước!", description: "Cô chủ trọ đường Phạm Như Xương báo tăng tiền điện lên 4.200đ/số giữa tháng.", choices: [{ label: "Đóng thêm để giữ phòng gần cổng Ngô Sĩ Liên", d_happiness: [-7, -3], d_stress: [4, 9], d_money: [-280000, -160000], result: "Đau ví nhưng đi bộ 3 phút tới lớp." }, { label: "Rủ bạn cùng khoa ở ghép chia đôi tiền phòng (0đ)", d_happiness: [2, 6], d_money: [120000, 260000], d_friends: [5, 10], result: "Nhẹ gánh chi phí hẳn!" }] },
        { title: "[Đời sống Đà Nẵng] Tranh chỗ có ổ cắm tại Trung tâm Học liệu DUT", description: "Mùa thi đến gần, Trung tâm Học liệu DUT đông nghịt sinh viên từ sáng sớm.", choices: [{ label: "Gọi nhóm bạn ghép bàn ôn thi chung (0đ)", d_health: [-3, 1], d_happiness: [6, 11], d_smarts: [6, 10], d_stress: [-6, -2], d_money: [0, 0], d_friends: [7, 12], d_exp: [6, 11], result: "Ôn bài cực năng suất tại Trung tâm Học liệu DUT!" }, { label: "Đeo tai nghe tập trung tự học một mình (0đ)", d_health: [-4, 0], d_smarts: [8, 12], d_stress: [2, 6], d_money: [0, 0], d_exp: [5, 9], result: "Xong sạch đề cương trong một buổi." }] },
        { title: "[Đời sống Đà Nẵng] Dạo Cầu Rồng phun lửa & ăn ốc hút ven sông Hàn", description: "Tối thứ Bảy mát rượi, hội bạn rủ nhau chạy xe xuống trung tâm xem Cầu Rồng phun lửa.", choices: [{ label: "Đi ngắm Cầu Rồng & ăn ốc hút nóng hổi", d_health: [1, 4], d_happiness: [11, 18], d_stress: [-16, -9], d_money: [-110000, -60000], d_friends: [8, 14], result: "Gió sông Hàn lồng lộng, bay sạch stress!" }, { label: "Ở nhà gọi điện về cho ba mẹ & ngủ sớm (0đ)", d_health: [5, 9], d_happiness: [5, 9], d_stress: [-10, -4], d_money: [0, 0], d_parents: [6, 11], result: "Buổi tối bình yên và hồi sức tuyệt vời." }] }
      ];
      player.pending_event = { event_type: "daily_life", ...pick(stories) };
      writeSaves(saves);
      return { event: player.pending_event, state: player };
    },
    npcInteract({ player_id, role }) {
      const saves = loadSaves();
      const player = saves[player_id];
      enrich(player);
      if (player.pending_event) throw new Error("Hãy xử lý tình huống hiện tại trước khi gặp NPC!");
      if (player.npc_interact_count_sem >= player.max_npc_interact_per_sem) {
        throw new Error(`Kỳ này bạn đã dùng hết ${player.max_npc_interact_per_sem}/${player.max_npc_interact_per_sem} lượt gặp gỡ NPC!`);
      }
      if (!player.npcs || !player.npcs[role]) throw new Error("Không tìm thấy NPC này!");
      player.npc_interact_count_sem += 1;
      const evt = generateNpcInteractionEvent(role, player);
      player.pending_event = evt;
      if (evt && evt.storylet_id && !player.seen_storylets.includes(evt.storylet_id)) player.seen_storylets.push(evt.storylet_id);
      writeSaves(saves);
      return { event: evt, state: player };
    },
    mapHotspot({ player_id, zone_id }) {
      const saves = loadSaves();
      const player = saves[player_id];
      enrich(player);
      if (player.pending_event) throw new Error("Hãy xử lý tình huống hiện tại trước khi khám phá sự kiện 2D!");
      if (player.map_hotspot_count_sem >= player.max_map_hotspot_per_sem) {
        throw new Error(`Kỳ này bạn đã săn đủ ${player.max_map_hotspot_per_sem}/${player.max_map_hotspot_per_sem} điểm sự kiện Bản đồ 2D!`);
      }
      const hs = (player.map_hotspots || []).find((h) => h.zone_id === zone_id && !h.claimed);
      if (!hs) throw new Error("Khu vực này hiện không có sự kiện đang mở hoặc bạn đã hoàn thành rồi!");
      hs.claimed = true;
      player.map_hotspot_count_sem += 1;
      player.map_hotspots_total = (player.map_hotspots_total || 0) + 1;
      if (hs.night_only || (player.time_of_day && player.time_of_day.id === "night" && hs.kind === "secret")) player.night_hotspot_claimed = true;
      const evt = generateMapHotspotEvent(hs.zone_id, hs.storylet_id || "", player);
      player.pending_event = evt;
      if (evt && evt.storylet_id && !player.seen_storylets.includes(evt.storylet_id)) player.seen_storylets.push(evt.storylet_id);
      writeSaves(saves);
      return { event: evt, state: player };
    },
    minigameReward({ player_id, game_type, score, won }) {
      const saves = loadSaves();
      const player = saves[player_id];
      enrich(player);
      const sc = Math.max(0, Math.min(10, Number(score || 0)));
      let spec, msg;
      if (game_type === "credit_rush") {
        if (player.minigame_credit_sem >= 1) throw new Error("Kỳ này bạn đã tham gia Mini-game Săn Tín Chỉ rồi (1/1)!");
        player.minigame_credit_sem += 1;
        if (won) {
          player.minigame_credit_won = true;
          pushTimeline(player, "⚡", "Thắng Săn Tín Chỉ 00:00", `Chốt chuẩn ${sc}/3 nhịp trên sv.dut.udn.vn!`, "good");
          spec = { d_health: [-3, -1], d_happiness: [7, 13], d_smarts: [3, 6], d_stress: [-8, -3], d_exp: [8, 14], d_credits: sc >= 3 ? [1, 1] : [0, 0] };
          msg = `⚡ [Mini-game Săn Tín Chỉ sv.dut.udn.vn] THẮNG (${sc}/3 nhịp chuẩn)! Giữ chỗ thành công lớp xịn!`;
        } else {
          spec = { d_health: [-4, -1], d_happiness: [-5, -1], d_smarts: [1, 2], d_stress: [4, 9], d_exp: [2, 4] };
          msg = `⚡ [Mini-game Săn Tín Chỉ sv.dut.udn.vn] Nghẽn mạng phút chót (${sc}/3 nhịp) — rút kinh nghiệm kỳ sau!`;
        }
      } else if (game_type === "pbl_debug") {
        if (player.minigame_pbl_sem >= 1) throw new Error("Kỳ này bạn đã tham gia Mini-game Gỡ Bug / Nối Mạch PBL rồi (1/1)!");
        player.minigame_pbl_sem += 1;
        if (won) {
          player.minigame_pbl_won = true;
          pushTimeline(player, "🔌", "Thắng Gỡ Bug / Nối Mạch PBL", `Sửa sạch ${sc}/6 lỗi trước giờ bảo vệ!`, "good");
          spec = { d_health: [-4, -1], d_happiness: [8, 14], d_smarts: [5, 9], d_stress: [-6, -2], d_money: [250000, 450000], d_teachers: [5, 9], d_exp: [10, 18] };
          msg = `🔌 [Mini-game Gỡ Bug / Nối Mạch PBL] THẮNG (${sc}/6 lỗi)! Mạch & code chạy mượt trước giờ bảo vệ!`;
        } else {
          spec = { d_health: [-5, -2], d_happiness: [-6, -2], d_smarts: [2, 4], d_stress: [5, 10], d_exp: [3, 6] };
          msg = `🔌 [Mini-game Gỡ Bug / Nối Mạch PBL] Chưa kịp xử lý hết lỗi (${sc}/6) — vẫn kịp rút kinh nghiệm!`;
        }
      } else {
        throw new Error("Loại mini-game không hợp lệ!");
      }
      const rolled = rollDeltas(spec);
      applyStats(player, rolled);
      player.log.push(`[Mini-game] ${msg}`);
      writeSaves(saves);
      return { message: msg, rolled_delta: rolled, state: player };
    },
    makeChoice({ player_id, choice_index }) {
      const saves = loadSaves();
      const player = saves[player_id];
      const choice = player.pending_event.choices[choice_index];
      const mr = toRange(choice.d_money);
      if (player.money < 0 && (mr[0] < 0 || mr[1] < 0)) throw new Error("Đang nợ tiền! Không thể chọn phương án có trừ tiền.");

      let rolled, resultText = choice.result;
      if (choice.course_pick) {
        const adjFail = clamp((choice.course_fail_rate || 0.35) - (player.smarts - 50) * 0.0022 - Math.min(0.08, player.exp * 0.0004), 0.14, 0.90);
        if (Math.random() >= adjFail) {
          rolled = rollDeltas(choice);
          resultText = `[ĐẬU MÔN • Rớt ${Math.round(adjFail * 100)}%] ${choice.result}`;
        } else {
          player.failed_courses.push(choice.course_name);
          rolled = rollDeltas(ACTION_RANGES.course_fail);
          resultText = `[RỚT MÔN • Rớt ${Math.round(adjFail * 100)}%] Rất tiếc! Bạn rớt môn ${choice.course_name}.`;
        }
      } else {
        if (choice.d_failed > 0 && choice.course_name) player.failed_courses.push(choice.course_name);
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
        if (choice.clear_partner) { player.partner_school = ""; player.delayed_events = (player.delayed_events || []).filter((x) => !["arc_romance_s2", "arc_romance_s3", "st_delayed_ued_thanks"].includes(x.storylet_id)); }
        rolled = rollDeltas(choice);
      }
      const pTraits = new Set(player.traits || []);
      if (pTraits.has("night_coder") && player.pending_event.event_type === "project_milestone") {
        rolled.d_exp = (rolled.d_exp || 0) + 4;
      }
      if (choice.d_failed > 0 || (choice.course_pick && resultText.startsWith("[RỚT MÔN"))) {
        if (pTraits.has("perfectionist")) { rolled.d_stress = (rolled.d_stress || 0) + 6; rolled.d_happiness = (rolled.d_happiness || 0) - 5; }
        if (pTraits.has("family_expectation")) { rolled.d_parents = (rolled.d_parents || 0) - 5; }
      }
      enrich(player);
      if (player.pending_event.storylet_id && !player.seen_storylets.includes(player.pending_event.storylet_id)) {
        player.seen_storylets.push(player.pending_event.storylet_id);
      }
      if (player.pending_event.triggered_delayed_id) {
        player.delayed_events = player.delayed_events.filter((x) => x.storylet_id !== player.pending_event.triggered_delayed_id);
        player.butterflies_triggered = (player.butterflies_triggered || 0) + 1;
        pushTimeline(player, "🦋", player.pending_event.title, resultText, "butterfly");
      }
      if (Array.isArray(choice.set_flags)) {
        for (const fl of choice.set_flags) { if (fl && !player.story_flags.includes(fl)) player.story_flags.push(fl); }
      }
      if (Array.isArray(choice.clear_flags)) {
        player.story_flags = player.story_flags.filter((f) => !choice.clear_flags.includes(f));
      }
      if (Array.isArray(choice.schedule_delayed)) {
        for (const dl of choice.schedule_delayed) {
          if (dl && dl.storylet_id && !player.delayed_events.some((x) => x.storylet_id === dl.storylet_id)) {
            player.delayed_events.push({ storylet_id: dl.storylet_id, trigger_turn: (player.turn_count || 1) + Math.max(1, Number(dl.delay_turns) || 3) });
          }
        }
      }
      if (player.npcs && player.npcs.teammate && Number(player.npcs.teammate.bond || 0) >= 75 && player.pending_event.event_type === "project_milestone") {
        rolled.d_exp = (rolled.d_exp || 0) + 4;
      }
      if (player.pending_event.arc_id) {
        const aid = player.pending_event.arc_id;
        const stg = Number(player.pending_event.arc_stage || 1);
        const tot = Number(player.pending_event.arc_total || 3);
        const prev = player.arc_progress[aid] || { stage: 0, total: tot, completed: false };
        const newlyDone = !prev.completed && stg >= tot;
        player.arc_progress[aid] = { stage: Math.max(prev.stage || 0, stg), total: tot, completed: prev.completed || stg >= tot };
        if (newlyDone) pushTimeline(player, "🏆", `Hoàn thành Chiến dịch: ${player.pending_event.title}`, resultText, "arc");
      }
      if (choice.npc_bond && typeof choice.npc_bond === "object" && player.npcs) {
        const curEra = getSharedData().world_eras.find((e) => e.id === player.world_era_id);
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
              pushTimeline(player, "🤝", `Tri kỷ: ${player.npcs[role].name}`, `Đạt ♥ ≥ 75 với ${player.npcs[role].role}, mở khóa đặc quyền!`, "npc");
            }
          }
        }
      }
      applyStats(player, rolled);
      player.log.push(`[Kỳ ${player.semester}] ${player.pending_event.title} -> ${resultText}`);
      player.pending_event = null;
      writeSaves(saves);
      return { result: resultText, rolled_delta: rolled, state: player };
    },
    nextTurn({ player_id }) {
      const saves = loadSaves();
      const player = saves[player_id];
      enrich(player);
      if (player.money < 0) {
        player.debt_warnings = (player.debt_warnings || 0) + 1;
        if (player.debt_warnings > player.max_debt_turns) {
          player.status = "EXPELLED_DEBT";
          player.log.push("[ĐUỔI HỌC - NỢ TIỀN] Quá hạn 2 lượt giai đoạn mà vẫn âm tiền, bạn bị buộc thôi học!");
          finalizeOfflineEnding(player);
          writeSaves(saves);
          return { message: "EXPELLED_DEBT", state: player, event: null };
        } else {
          const left = player.max_debt_turns - player.debt_warnings + 1;
          player.log.push(`[Cảnh báo nợ tiền] Còn ${left} lượt để hồi tiền trước khi bị đuổi học!`);
        }
      } else {
        player.debt_warnings = 0;
      }
      player.turn_count = (player.turn_count || 1) + 1;
      player.phase += 1;
      if (player.phase > 2) {
        player.semester += 1;
        const isExtra = player.semester > player.max_semesters;
        player.extra_semesters = Math.max(0, player.semester - player.max_semesters);
        const reqCr = player.required_credits || 150;
        const rawGain = isExtra
          ? (player.last_exam_passed ? randInt(8, 12) : randInt(4, 7))
          : (player.max_semesters <= 8
            ? (player.last_exam_passed ? randInt(15, 17) : randInt(8, 11))
            : (player.last_exam_passed ? randInt(13, 15) : randInt(7, 10)));
        const oldCr = Math.min(reqCr, Math.max(0, player.credits || 0));
        player.credits = clamp(oldCr + rawGain, 0, reqCr);
        const gain = Math.max(0, player.credits - oldCr);
        if (player.rel_teachers >= 60) player.exp += randInt(15, 28);
        const actualTuition = isExtra ? Math.round(player.tuition * 0.5) : player.tuition;
        player.money -= actualTuition;
        const semTraits = new Set(player.traits || []);
        if (semTraits.has("no_rent")) {
          player.money += 700000;
          player.log.push("[Thổ địa Đà Nẵng] Ở nhà cùng ba mẹ tiết kiệm +700.000đ tiền trọ kỳ này!");
        }
        if (semTraits.has("high_reputation") && player.gpa >= 3.3) {
          player.money += 400000;
          player.log.push("[Thủ khoa đầu vào] Giữ GPA ≥ 3.30, nhận thêm +400.000đ thưởng khuyến khích!");
        }
        if (player.npcs && player.npcs.landlord && Number(player.npcs.landlord.bond || 0) >= 75) {
          player.money += 400000;
          player.log.push(`[Tri kỷ Chủ trọ ★] ${player.npcs.landlord.name} giảm giá phòng kỳ này: +400.000đ!`);
        }
        const semEra = getSharedData().world_eras.find((e) => e.id === player.world_era_id);
        if (semEra && semEra.gpa_bonus_money && player.gpa >= 3.2) {
          player.money += Number(semEra.gpa_bonus_money);
          player.log.push(`[${semEra.name}] Giữ GPA ≥ 3.20, nhận học bổng chuẩn đầu ra: +${Number(semEra.gpa_bonus_money).toLocaleString("vi-VN")}đ!`);
        }
        player.phase = 0;
        player.work_count_sem = 0; player.study_count_sem = 0; player.rest_count_sem = 0;
        player.exercise_count_sem = 0; player.play_game_count_sem = 0; player.join_club_count_sem = 0;
        player.date_count_sem = 0; player.hangout_count_sem = 0; player.visit_teacher_count_sem = 0;
        player.call_parents_count_sem = 0; player.ask_parents_count_sem = 0; player.daily_story_count_sem = 0; player.npc_interact_count_sem = 0; player.map_hotspot_count_sem = 0; player.minigame_credit_sem = 0; player.minigame_pbl_sem = 0;
        player.sell_items_sem = 0; player.tutoring_sem = 0; player.borrow_friends_sem = 0;
        player.log.push(`[Tổng kết kỳ] Cộng +${gain} TC (Tổng ${player.credits}/${reqCr} TC)`);
        player.log.push(`[Học phí Kỳ ${player.semester}] Trừ đúng tiền học phí ngành ${player.major}: -${actualTuition.toLocaleString("vi-VN")}đ (Số dư còn: ${player.money.toLocaleString("vi-VN")}đ)`);
        if (player.failed_courses.length >= 6 || player.gpa < 1.0) { player.status = "EXPELLED"; finalizeOfflineEnding(player); writeSaves(saves); return { state: player, event: null }; }
        if (player.money <= -6000000) { player.status = "EXPELLED_DEBT"; finalizeOfflineEnding(player); writeSaves(saves); return { state: player, event: null }; }
        if (player.credits >= reqCr && player.failed_courses.length === 0 && player.english_passed && player.gpa >= 2.0) {
          player.rank = player.gpa >= 3.6 ? "Xuat sac" : player.gpa >= 3.2 ? "Gioi" : player.gpa >= 2.5 ? "Kha" : "Trung binh";
          player.status = "GRADUATED";
          finalizeOfflineEnding(player);
          player.log.push(`🎓 Đạt đủ 150/150 tín chỉ! Tốt nghiệp ĐH Bách Khoa Đà Nẵng (DUT) loại ${player.rank} với GPA ${player.gpa}!`);
          writeSaves(saves); return { state: player, event: null };
        }
        if (player.semester > player.max_semesters + 4) { player.status = "EXPELLED"; finalizeOfflineEnding(player); writeSaves(saves); return { state: player, event: null }; }
        else if (player.semester > player.max_semesters) player.status = "DELAYED";
      }
      computeCampusEnv(player);
      const roll = rollTurn(player);
      if (player.phase === 2) player.last_exam_passed = roll.exam_passed;
      player.pending_event = generateEvent(player, roll.event_type);
      if (player.pending_event && player.pending_event.event_type === "pregnancy_alert") {
        player.pregnancy_count = (player.pregnancy_count || 0) + 1;
      }
      if (player.pending_event && player.pending_event.storylet_id && !player.seen_storylets.includes(player.pending_event.storylet_id)) {
        player.seen_storylets.push(player.pending_event.storylet_id);
      }
      if (player.pending_event && player.pending_event.triggered_delayed_id) {
        player.delayed_events = (player.delayed_events || []).filter((x) => x.storylet_id !== player.pending_event.triggered_delayed_id);
      }
      if (player.pending_event && player.pending_event.title) {
        player.seen_events.push(player.pending_event.title);
        if (player.seen_events.length > 16) player.seen_events = player.seen_events.slice(-16);
      }
      enrich(player);
      writeSaves(saves);
      return { roll, event: player.pending_event, state: player };
    },
    doAction({ player_id, action, school_code }) {
      const saves = loadSaves();
      const player = saves[player_id];
      enrich(player);
      if (player.money < 0 && PAID_ACTIONS.has(action)) throw new Error("Đang nợ tiền! Không thể thực hiện hoạt động có trừ tiền.");
      let rangeKey = action, setEng = false, msg = "";
      if (action === "study") {
        if (player.study_count_sem >= player.max_study_per_sem) throw new Error(`Kỳ này đã tự học đủ ${player.max_study_per_sem}/${player.max_study_per_sem} lượt!`);
        player.study_count_sem += 1;
        msg = `Tự học tại Trung tâm Học liệu DUT (${player.study_count_sem}/${player.max_study_per_sem})`;
      } else if (action === "rest") {
        if (player.rest_count_sem >= player.max_rest_per_sem) throw new Error(`Kỳ này đã nghỉ ngơi đủ ${player.max_rest_per_sem}/${player.max_rest_per_sem} lượt!`);
        player.rest_count_sem += 1;
        msg = `Nghỉ ngơi hồi sức (${player.rest_count_sem}/${player.max_rest_per_sem})`;
      } else if (action === "exercise") {
        if (player.exercise_count_sem >= player.max_exercise_per_sem) throw new Error(`Kỳ này đã tập thể thao đủ ${player.max_exercise_per_sem}/${player.max_exercise_per_sem} lượt!`);
        player.exercise_count_sem += 1;
        msg = `Tập gym / Đá bóng sân cỏ DUT (${player.exercise_count_sem}/${player.max_exercise_per_sem})`;
      } else if (action === "play_game") {
        if (player.play_game_count_sem >= player.max_play_game_per_sem) throw new Error(`Kỳ này đã chơi game đủ ${player.max_play_game_per_sem}/${player.max_play_game_per_sem} lượt!`);
        player.play_game_count_sem += 1;
        msg = `Chơi game / Lướt mạng xả stress (${player.play_game_count_sem}/${player.max_play_game_per_sem})`;
      } else if (action === "join_club") {
        if (player.join_club_count_sem >= player.max_join_club_per_sem) throw new Error(`Kỳ này đã tham gia CLB đủ ${player.max_join_club_per_sem}/${player.max_join_club_per_sem} lượt!`);
        player.join_club_count_sem += 1;
        msg = `Hoạt động CLB / Tình nguyện (${player.join_club_count_sem}/${player.max_join_club_per_sem})`;
      } else if (action === "call_parents") {
        if (player.call_parents_count_sem >= player.max_call_parents_per_sem) throw new Error(`Kỳ này đã gọi Ba Mẹ đủ ${player.max_call_parents_per_sem}/${player.max_call_parents_per_sem} lượt!`);
        player.call_parents_count_sem += 1;
        msg = `Gọi điện hỏi thăm Ba Mẹ (${player.call_parents_count_sem}/${player.max_call_parents_per_sem})`;
      } else if (action === "visit_teacher") {
        if (player.visit_teacher_count_sem >= player.max_visit_teacher_per_sem) throw new Error(`Kỳ này đã gặp thầy cô đủ ${player.max_visit_teacher_per_sem}/${player.max_visit_teacher_per_sem} lượt!`);
        player.visit_teacher_count_sem += 1;
        msg = `Gặp thầy cô / Phụ việc lab (${player.visit_teacher_count_sem}/${player.max_visit_teacher_per_sem})`;
      } else if (action === "hangout_friends") {
        if (player.hangout_count_sem >= player.max_hangout_per_sem) throw new Error(`Kỳ này đã tụ tập bạn bè đủ ${player.max_hangout_per_sem}/${player.max_hangout_per_sem} lượt!`);
        player.hangout_count_sem += 1;
        msg = `Trà đá / Học nhóm cùng bạn bè (${player.hangout_count_sem}/${player.max_hangout_per_sem})`;
      } else if (action === "part_time") {
        if (player.work_count_sem >= player.max_work_per_sem) throw new Error(`Đã hết lượt làm thêm trong kỳ này (${player.max_work_per_sem}/${player.max_work_per_sem})!`);
        player.work_count_sem += 1;
        msg = `Đi làm thêm lương cao (${player.work_count_sem}/${player.max_work_per_sem} kỳ này)`;
      } else if (action === "ask_parents_money") {
        if (player.ask_parents_count_sem >= 2) throw new Error("Đã hết lượt vòi tiền ba mẹ kỳ này!");
        player.ask_parents_count_sem += 1;
        rangeKey = player.rel_parents >= 65 ? "ask_parents_high" : player.rel_parents >= 35 ? "ask_parents_mid" : "ask_parents_low";
        msg = "Vòi tiền ba mẹ";
      } else if (action === "date_romance") {
        if (player.date_count_sem >= player.max_date_per_sem) throw new Error(`Kỳ này đã đi hẹn hò đủ ${player.max_date_per_sem}/${player.max_date_per_sem} lượt!`);
        const sObj = PARTNER_SCHOOLS.find((s) => s.code === (school_code || player.preferred_school)) || PARTNER_SCHOOLS[0];
        player.preferred_school = sObj.code;
        if (!player.partner_school) {
          if ((player.partner_count || 0) >= (player.max_partners || 2)) {
            throw new Error("Bạn đã đạt giới hạn tối đa 2 lần có người yêu trong đời sinh viên (2/2)!");
          }
          player.partner_school = sObj.name;
          player.partner_count = (player.partner_count || 0) + 1;
          player.date_count_sem += 1;
          rangeKey = sObj.special ? "date_special_ued" : (sObj.neighbor ? "date_neighbor" : "date_romance");
          msg = `Bắt đầu mối tình ${player.partner_count}/${player.max_partners} cùng sinh viên ${player.partner_school}`;
        } else {
          player.date_count_sem += 1;
          const curUed = String(player.partner_school).includes("UED");
          const curNb = curUed || ["DUE", "UFLS", "DUT"].some((k) => String(player.partner_school).includes(k));
          rangeKey = curUed ? "date_special_ued" : (curNb ? "date_neighbor" : "date_romance");
          msg = `Hẹn hò hâm nóng cùng người yêu (${player.partner_school}) — Lượt ${player.date_count_sem}/${player.max_date_per_sem}`;
        }
      } else if (action === "retake_course") {
        if (player.failed_courses.length === 0) throw new Error("Không có môn nợ");
        const r = rollTurn(player);
        const retakeP = clamp(r.prob_exam + 0.06 + ((player.rel_teachers ?? 30) >= 60 ? 0.04 : 0), 0.10, 0.86);
        if (Math.random() < retakeP) { const c = player.failed_courses.shift(); rangeKey = "retake_pass"; msg = `Trả nợ thành công ${c}`; }
        else { rangeKey = "retake_fail"; msg = `Thi lại vẫn rớt ${player.failed_courses[0]}`; }
      } else if (action === "sell_items") {
        if (player.sell_items_sem >= 1) throw new Error("Kỳ này đã thanh lý hết đồ cũ (1/1)!");
        player.sell_items_sem += 1; msg = "Thanh lý giáo trình cũ & đồ cá nhân hồi tiền";
      } else if (action === "tutoring") {
        if (player.tutoring_sem >= 1) throw new Error("Kỳ này đã nhận kín lịch gia sư (1/1)!");
        if (player.smarts < 45) throw new Error("Cần Học lực ≥ 45 để đi gia sư!");
        player.tutoring_sem += 1; msg = "Nhận gia sư cấp tốc cho khóa dưới";
      } else if (action === "borrow_friends") {
        if (player.borrow_friends_sem >= 1) throw new Error("Kỳ này đã vay nóng bạn bè rồi (1/1)!");
        if ((player.rel_friends ?? 45) < 40) throw new Error("Cần Bạn bè ≥ 40 để vay nóng!");
        player.borrow_friends_sem += 1; msg = "Vay nóng hội bạn thân xoay xở học phí";
      } else if (action === "breakup") {
        if (!player.partner_school) throw new Error("Bạn đang độc thân!");
        const ex = player.partner_school; player.partner_school = ""; player.delayed_events = (player.delayed_events || []).filter((x) => !["arc_romance_s2", "arc_romance_s3", "st_delayed_ued_thanks"].includes(x.storylet_id));
        rangeKey = "breakup"; msg = `Chủ động chia tay người yêu bên ${ex}`;
      } else if (action.startsWith("gamble_")) {
        const g = action.replace("gamble_", "");
        const winP = g === "taixiu" ? 0.32 : g === "lode" ? 0.18 : g === "football" ? 0.28 : 0.35;
        const lossPct = Math.round((1 - winP) * 100);
        if (Math.random() < winP) { rangeKey = `${g}_win`; msg = `🎲 Trúng lớn (${g})! (Tỉ lệ thua ${lossPct}%)`; }
        else { rangeKey = `${g}_lose`; msg = `💸 Cháy túi (${g})! (Tỉ lệ thua ${lossPct}%)`; }
      } else if (action === "farm_retreat") {
        const canFarm = (player.failed_courses.length >= 3) || (player.stress >= 80 && player.failed_courses.length >= 2);
        if (!canFarm) throw new Error("Cần nợ ≥ 3 môn (hoặc Áp lực ≥ 80 và nợ ≥ 2 môn) mới mở quyết định về quê trồng rau nuôi cá!");
        player.status = "FARM_RETREAT";
        player.pending_event = null;
        if (!player.story_flags.includes("farm_retreat_chosen")) player.story_flags.push("farm_retreat_chosen");
        finalizeOfflineEnding(player);
        player.log.push("🌾 [ENDING ẨN] Nợ môn đại học quá nhiều, bạn quyết định rút hồ sơ về quê trồng rau nuôi cá!");
        writeSaves(saves);
        return { message: "🌾 Bạn đã quyết định gấp laptop, về quê mở trang trại trồng rau nuôi cá!", rolled_delta: {}, state: player };
      } else if (action === "take_english") {
        if (player.english_passed) throw new Error("Đã đạt Tiếng Anh");
        const r = rollTurn(player);
        const failPct = Math.round((1 - r.prob_english) * 100);
        if (Math.random() < r.prob_english) { rangeKey = "english_pass"; setEng = true; pushTimeline(player, "🌐", "Đạt chuẩn Tiếng Anh VSTEP", "Vượt qua kỳ thi chuẩn đầu ra Tiếng Anh ĐHĐN!", "good"); msg = `Đạt Tiếng Anh đầu ra! (Tỉ lệ rớt ${failPct}%)`; }
        else { rangeKey = "english_fail"; msg = `Tạch Tiếng Anh đầu ra! (Tỉ lệ rớt ${failPct}%)`; }
      }
      const rolled = rollDeltas(ACTION_RANGES[rangeKey]);
      const actTraits = new Set(player.traits || []);
      if (action === "study" && actTraits.has("fast_self_study")) rolled.d_smarts = (rolled.d_smarts || 0) + 2;
      if ((action === "part_time" || action === "tutoring") && actTraits.has("street_smart")) rolled.d_money = (rolled.d_money || 0) + 350000;
      if ((action === "study" || action === "rest") && player.npcs && player.npcs.roommate && Number(player.npcs.roommate.bond || 0) >= 75) rolled.d_stress = (rolled.d_stress || 0) - 4;
      if ((action === "part_time" || action === "tutoring") && player.npcs && player.npcs.senior && Number(player.npcs.senior.bond || 0) >= 75) rolled.d_money = (rolled.d_money || 0) + 250000;
      const actEra = getSharedData().world_eras.find((e) => e.id === player.world_era_id);
      if ((action === "part_time" || action === "tutoring") && actEra && actEra.work_mult && actEra.work_mult !== 1 && rolled.d_money > 0) {
        rolled.d_money = Math.round((rolled.d_money * Number(actEra.work_mult)) / 10000) * 10000;
      }
      const curW = (player.weather && player.weather.id) || "sunny";
      if ((curW === "rain" || curW === "storm") && (action === "exercise" || action === "part_time")) rolled.d_health = (rolled.d_health || 0) - 3;
      if ((curW === "rain" || curW === "storm") && (action === "study" || action === "rest")) rolled.d_stress = (rolled.d_stress || 0) - 3;
      if (curW === "hot_lao" && action === "exercise") { rolled.d_health = (rolled.d_health || 0) - 2; rolled.d_happiness = (rolled.d_happiness || 0) + 2; }
      applyStats(player, rolled, setEng);
      player.log.push(`[Hành động] ${msg}`);
      writeSaves(saves);
      return { message: msg, rolled_delta: rolled, state: player };
    }
  };
})();
