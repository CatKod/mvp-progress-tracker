# SPEC Dự án MVP — Quản lý Thời gian & Deadline cho Sinh viên Việt Nhật

> **Tài liệu gốc:** `MVP資料_火1_雨` ([Google Sheets](https://docs.google.com/spreadsheets/d/1r7snITCBE5S0K1w6gVIBk7cTYVpIzgC-EisZHxMRddA/edit?usp=sharing))  
> **Cập nhật gần nhất trên Sheet:** 14/12/2026  
> **Cấu trúc tài liệu gốc:** 20 sheets (gồm 16 sheet nội dung dự án, 2 sheet mẫu hướng dẫn `（例）` của giảng viên và các sheet Phỏng vấn lần 2 đang chuẩn bị/chờ điền kết quả).

---

## Mục lục

1. [Tóm tắt nhanh (SPEC cốt lõi MVP Phase 2)](#1-tóm-tắt-nhanh-spec-cốt-lõi-mvp-phase-2)
2. [Giai đoạn 1: Phỏng vấn Vấn đề (Problem Interview)](#2-giai-đoạn-1-phỏng-vấn-vấn-đề-problem-interview)
3. [Giai đoạn 2: Phỏng vấn Giải pháp Lần 1 (Solution Interview 1)](#3-giai-đoạn-2-phỏng-vấn-giải-pháp-lần-1-solution-interview-1)
4. [Giai đoạn 3: Kế hoạch & Tiến độ Phát triển MVP Phase 2](#4-giai-đoạn-3-kế-hoạch--tiến-độ-phát-triển-mvp-phase-2)
5. [Giai đoạn 4: Kế hoạch Phỏng vấn Giải pháp Lần 2](#5-giai-đoạn-4-kế-hoạch-phỏng-vấn-giải-pháp-lần-2)
6. [Các điểm cần lưu ý / chưa đồng bộ trên Sheet gốc](#6-các-điểm-cần-lưu-ý--chưa-đồng-bộ-trên-sheet-gốc)
7. [Phụ lục: Danh sách 18 sinh viên tham gia phỏng vấn](#7-phụ-lục-danh-sách-18-sinh-viên-tham-gia-phỏng-vấn)

---

## 1. Tóm tắt nhanh (SPEC cốt lõi MVP Phase 2)

### Đối tượng mục tiêu
- **Nhóm trọng tâm:** Sinh viên Việt Nhật K68–K70 (đặc biệt là K68 khối CNTT — IT-E6), giai đoạn phải gánh đồng thời nhiều môn chuyên ngành, đồ án, lab, thực tập/làm thêm và hoạt động ngoại khóa.
- **Chiến lược thử nghiệm:** Pilot quy mô nhỏ trong lớp K68 CNTT để kiểm chứng tính khả thi trước khi mở rộng sang các khoa/ngành khác.

### Vấn đề (Problem — Chốt sau Problem Interview)
Sinh viên Việt Nhật K68–K70 gặp khó khăn nghiêm trọng trong việc sắp xếp thời gian khi phải đồng thời cân bằng nhiều lịch học, deadline bài tập/project từ các môn khác nhau, ca thực tập/làm thêm và hoạt động ngoại khóa. Khi nhiều đầu việc có deadline gần hoặc trùng nhau, sinh viên không xác định được việc nào cần ưu tiên trước, dẫn đến quá tải, thức khuya, bỏ thời gian nghỉ ngơi và phải chấp nhận đánh đổi (giảm thu nhập làm thêm, ảnh hưởng điểm số, suy giảm sức khỏe).

### Thách thức được chọn (Challenge ①)
> Làm sao để sinh viên không cảm thấy lo lắng vì không biết ưu tiên hay sợ hãi rằng làm việc nào cũng nửa vời khi deadline trùng nhau, mà có thể nhìn tổng quan mọi việc, hiểu rõ giới hạn của bản thân và tự tin hành động.

*(Lưu ý: Nhóm đã lược bỏ **Thách thức ②** — giảm cảm giác bị ép hy sinh nghỉ ngơi/thu nhập/điểm số — vì phạm vi quá rộng, khó đo lường và dễ làm loãng MVP.)*

### Giải pháp (Solution — Chốt sau Solution Interview Lần 1)
Đánh giá và sắp xếp thứ tự ưu tiên các công việc dựa trên thời hạn, mức độ khó và ảnh hưởng đến kết quả học tập; kết hợp thiết lập **Hạn nộp riêng (Personal Deadline)** sớm hơn hạn chính thức từ **1–2 ngày** và kiểm soát **dung lượng thời gian làm việc mỗi ngày (Daily Capacity)** nhằm chủ động phân bổ thời gian, tránh dồn việc sát deadline và thức khuya.

### Chỉ số đánh giá thành công (Success Metrics — từ phần trả lời FB)
- Giảm thời gian sắp xếp lịch mỗi ngày (mục tiêu còn khoảng **30 phút** thay vì mất nhiều giờ/bị động).
- Giảm tần suất thức khuya và số lần phải đánh đổi/bỏ một việc để hoàn thành việc khác.
- Tăng mức độ hấp dẫn định lượng ở Phỏng vấn giải pháp lần 2 so với mức trung bình **59,2%** của lần 1.

### Danh mục chức năng MVP Phase 2

| Mã | Tên chức năng | Phạm vi triển khai trong Phase 2 | Nhóm phụ trách |
|---|---|---|---|
| **Nền tảng** | Tinh gọn & phân tách không gian | Gỡ bỏ Chế độ Cao điểm, Quiet Hours, mẫu email xin gia hạn; mặc định **ẩn dữ liệu mẫu** (chỉ nạp khi bấm nút test); tạo **Switcher tách bạch chế độ Cá nhân / Nhóm** ngay từ đầu. | Nhóm A |
| **Chức năng 1** | Quản lý Task tinh gọn & Bảng tổng quan tuần *(đã gộp Chức năng 3)* | • Form Thêm/Sửa/Xóa rút gọn để nhập nhanh tại lớp, có 3 mẫu (Template): *Bài tập môn học, Báo cáo thí nghiệm, Đồ án nhóm*; validate trường bắt buộc (Tên task, Deadline chính thức, Số giờ dự kiến).<br>• Phân loại theo **Ma trận 4 góc Eisenhower** (Khẩn cấp / Quan trọng) + bộ lọc sắp xếp nhanh theo Deadline gần nhất và Ưu tiên *(thay cho thuật toán chấm điểm cũ)*.<br>• Bảng tổng quan tuần gọn nhẹ, hỗ trợ **Web Responsive** trên trình duyệt điện thoại. | Nhóm A |
| **Chức năng 2** | Lịch cố định & Cảnh báo trùng hạn / quá tải | • Nhập/sửa/xóa **lịch học và ca làm thêm/thực tập cố định** trong tuần (có kiểm tra chống nhập trùng ca), trừ thẳng vào quỹ giờ rảnh thực tế từng ngày.<br>• Tự động phát hiện task trùng/sát deadline, tính tổng số giờ cần làm trong ngày/tuần và **hiển thị cảnh báo đỏ** khi vượt quỹ giờ rảnh hoặc đè lên lịch cố định. | Nhóm A |
| **Chức năng 3** | *(Đã gộp gọn vào Chức năng 1)* | Bỏ thuật toán chấm điểm tự động phức tạp (chỉ 1/18 người chọn ở Q5 lần 1), chỉ giữ lọc & sắp xếp nhanh ngay trong danh sách Task. | Nhóm A |
| **Chức năng 4** | Personal Deadline & Thông báo nhắc việc tự động | • Trường **Personal Deadline** (mặc định gợi ý sớm hơn hạn chính thức 1–2 ngày; validate bắt buộc trước hạn chính thức ít nhất 1 ngày); hiển thị cạnh hạn chính thức và làm nổi bật task sắp chạm hạn riêng.<br>• Nhắc việc tự động qua **Email / PWA / Bot** (tránh giới hạn Web Push Notification trên trình duyệt iOS), có bật/tắt và nút gửi thử thông báo mẫu. | Nhóm B |
| **Chức năng 5** | Time-blocking & Daily Capacity Bar | • Đơn giản hóa kéo-thả / chọn nhanh khung giờ trên Lịch tuần (thân thiện thao tác chạm trên mobile).<br>• Mở rộng trục giờ ban đêm tới **02:00–03:00 sáng** phù hợp nhịp sinh hoạt sinh viên IT.<br>• **Daily Capacity Bar** hiển thị % công suất ngày đã dùng, tự động cập nhật và chuyển đỏ khi kéo task đè lịch cố định hoặc vượt **100%** công suất ngày. | Nhóm B |

### Các hạng mục chủ động loại bỏ hoặc đẩy sang giai đoạn sau
- **Loại bỏ khỏi MVP Phase 2:** Chế độ Cao điểm (Peak Mode), Khung giờ im lặng (Quiet Hours), Mẫu email xin gia hạn nộp bài (0/18 người yêu cầu ở Q6), Thuật toán chấm điểm ưu tiên phức tạp, Bảng tin Học bổng/Hỗ trợ, Bình chọn lịch họp nhóm, Bảng tải công việc nhóm (thuộc Thách thức ② đã lược bỏ).
- **Đẩy sang giai đoạn sau (do giới hạn thời gian Phase 2):** Đồng bộ tài khoản đám mây đa thiết bị, tích hợp tự động kéo bài tập từ LMS trường / Google Calendar.

---

## 2. Giai đoạn 1: Phỏng vấn Vấn đề (Problem Interview)

*(Nguồn: Sheets 01–04 — `プロブレムインタビュー項目`, `プロブレムインタビューサマリ`, `プロブレムインタビューFB`, `プロブレムインタビューサマリCheckList`)*

### 2.1. Tổng hợp kết quả phân tích (18 đáp viên)

| Câu hỏi | Phân loại định lượng | Insight chính |
|---|---|---|
| **Q1. Ngành & khóa** | K68 IT-E6: 14 • K68 IT-E10: 1 • K68 MS2: 1 • K69 IT-E6: 1 • K70 IT-E6: 1 (Tổng: 18) | ~89% là sinh viên K68 CNTT — nhóm nặng nhất về môn chuyên ngành, đồ án, lab và thực tập. |
| **Q2. Tần suất gặp vấn đề** *(quy ước tính theo cận trên)* | Trên 3 lần/tuần: 2 (11%) • 3 lần/tuần: 6 (33%) • 2 lần/tuần: 7 (39%) • 1 lần/tuần: 2 (11%) • Dưới 1 lần/tuần: 1 (6%) | 100% gặp định kỳ; **83% (15/18)** gặp từ 2 lần/tuần trở lên. |
| **Q3. Tình huống gần đây** | Nhiều bài tập/deadline cùng lúc: **10 (56%)** • Quá tải nhiều công việc/lab: 3 (17%) • Xung đột lịch thực tập & học: 2 (11%) • Trùng lịch học & làm thêm: 2 (11%) • Trùng lịch học & CLB: 1 (6%) | Áp lực lớn nhất đến từ việc nhiều môn/project dồn deadline cùng thời điểm, cộng thêm xung đột với thực tập/làm thêm. |
| **Q4. Cảm xúc** *(đa lựa chọn)* | Mệt mỏi: **10 (56%)** • Áp lực deadline & chất lượng: **6 (33%)** • Căng thẳng vì mất cân bằng: 4 (22%) • Khó xử/khó chịu: 2 (11%) • Buồn ngủ/thiếu ngủ: 2 (11%) • Lo lắng về ưu tiên: 1 (6%) | Sinh viên chịu đồng thời nhiều áp lực tinh thần và thể chất; mệt mỏi và áp lực chiếm đa số. |
| **Q5. Giải pháp hiện tại** *(đa lựa chọn)* | Chia nhỏ & ưu tiên theo deadline: **10 (56%)** • Ghi chép/lập to-do list: 5 (28%) • Sắp xếp lịch trình: 3 (17%) • Phân bổ/luân phiên nghỉ học & đi làm: 2 (11%) • Giảm ca làm thêm khi bận: 1 (6%) | Sinh viên có ý thức tự quản lý nhưng hoàn toàn thủ công, thiếu công cụ đo tải và phân biệt khi nhiều deadline ngang nhau. |
| **Q6. Đánh giá giải pháp hiện tại** *(đa lựa chọn)* | Có ích/hiệu quả một phần: 10 (56%) • **Vẫn dễ quá tải khi nhiều việc: 9 (50%)** • **Gây ảnh hưởng tiêu cực** (giảm thu nhập, tụt điểm, suy giảm sức khỏe): **4 (22%)** • Chấp nhận đánh đổi: 2 (11%) | Các giải pháp tự thân không bền vững: 10/18 người đã chia nhỏ theo deadline nhưng 9/18 vẫn bị quá tải. |

### 2.2. Thay đổi Định nghĩa Vấn đề & Thách thức ban đầu
- **Trước phỏng vấn:** Mới mô tả chung chung rằng sinh viên "chưa có cách sắp xếp thời gian hợp lý" nên hay thức khuya, bỏ nghỉ ngơi.
- **Sau phỏng vấn:** Làm rõ bối cảnh và nguyên nhân cụ thể (trùng deadline từ nhiều môn, xung đột thực tập/làm thêm), chỉ ra nút thắt là **không biết ưu tiên việc nào khi nhiều deadline sát nhau** và hậu quả đánh đổi thực tế (thu nhập, điểm số, sức khỏe).
- **Hai Thách thức ban đầu:**
  - **Thách thức ①:** Giải tỏa nỗi lo không biết ưu tiên và sợ làm nửa vời khi deadline trùng nhau → nhìn tổng quan, hiểu giới hạn bản thân, tự tin hành động.
  - **Thách thức ②:** Giảm cảm giác bị ép phải hy sinh 1 trong 3 yếu tố (nghỉ ngơi, thu nhập, điểm số) trong giai đoạn cao điểm.

### 2.3. Tóm tắt 7 câu Feedback từ các nhóm khác & hướng xử lý (Sheet 03)
1. **Nhóm ちいかわ** *(Đau điểm đánh đổi thu nhập/điểm số/sức khỏe đã được xử lý chưa?)*: Không đặt mục tiêu xóa bỏ hoàn toàn quá tải mà tập trung đo 2 chỉ số: giảm thời gian xếp lịch hằng ngày và giảm số lần phải bỏ một việc để làm việc khác.
2. **Câu hỏi 2** *(Nếu tổng giờ làm > tổng giờ có thì xếp ưu tiên có giải quyết được không?)*: Vấn đề thực tế là phân bổ sai và mất thời gian chọn việc khi nhiều deadline ngang nhau (10/18 người đã biết xếp theo deadline vẫn tắc) → MVP giúp chọn đúng việc từ đầu.
3. **Nhóm ロク** *(Challenge 2 quá rộng, đo bằng số cụ thể thế nào?)*: Thu hẹp lại bằng 2 thước đo: giảm thời gian xếp lịch xuống ~30 phút/ngày và giảm tần suất thức khuya.
4. **Nhóm ミシ** *(Tại sao 10/18 đã chia nhỏ + ưu tiên theo deadline mà 9/18 vẫn quá tải?)*: Cả 3 cách hiện tại đều vỡ khi việc dồn nhiều vì phải tự quyết định thủ công (list không cập nhật; deadline ngang nhau không có tiêu chí phân biệt; giảm ca thì mất tiền/sức khỏe).
5. **Nhóm リドサティ** *(Thu thập deadline bằng LMS/Google Calendar hay nhập tay?)*: Chọn nhập tay kèm **Template** để dùng được ngay trong vài phút; tích hợp LMS/Google Calendar để giai đoạn sau, nhưng đánh dấu đây là rủi ro cần kiểm tra ở Solution Interview.
6. **Nhóm ハリ・ヲン** *(Nhiều deadline là biểu hiện hay nguyên nhân gốc? Bài toán sản phẩm cụ thể là gì?)*: Nguyên nhân gốc (giảng viên không đồng bộ hạn, nhóm không làm sớm) nằm ngoài tầm kiểm soát của sinh viên → MVP giới hạn vào 2 bài toán sản phẩm: xác định ưu tiên khi sát hạn và giảm thời gian/đánh đổi.
7. **Nhóm ミシ** *(Pilot chỉ ở IT-E6 K68 có đủ lớn không?)*: Giới hạn giai đoạn đầu để kiểm chứng tính khả thi, không dùng kết luận tổng quát; nếu hiệu quả sẽ mở rộng sang các khoa khác.

- **CheckList Problem Interview (Sheet 04):** Đạt **10/10** cả trước khi nộp và sau khi sửa FB.

---

## 3. Giai đoạn 2: Phỏng vấn Giải pháp Lần 1 (Solution Interview 1)

*(Nguồn: Sheets 05–09 — `ソリューションインタビュー準備`, `ソリューションインタビュー項目`, `ソリューションインタビューサマリ`, `ソリューションインタビューサマリCheckList`)*

### 3.1. Các giải pháp & tính năng đề xuất trước phỏng vấn (Sheet 05)
- **Thuộc Thách thức ① (đã chọn giải pháp đánh giá công việc theo thời hạn, độ khó, mức ảnh hưởng):**
  1. Tạo/quản lý Task + Ma trận Eisenhower + Bảng tuần.
  2. Tự động cảnh báo trùng/sát deadline + Tạo template email/tin nhắn xin gia hạn giảng viên.
  3. Thuật toán tự động chấm điểm & đề xuất thứ tự ưu tiên theo Deadline / Độ khó / Mức ảnh hưởng.
  4. Hệ thống Notification nhắc nhở theo Personal Deadline.
  5. Time-blocking tích hợp Lịch (kéo-thả task vào khung giờ).
- **Thuộc Thách thức ② (giải pháp xác định giới hạn giờ làm tối đa/ngày-tuần và chủ động cắt giảm):**
  1. Lên lịch họp nhóm (Group Scheduling — biểu quyết giờ rảnh).
  2. Ngân sách thời gian (Time Capacity/Budget).
  3. Bảng theo dõi khối lượng nhóm (Team Workload Dashboard).
  4. Bảng tin Hỗ trợ & Cơ hội (Opportunities Board: học bổng, trợ cấp, việc làm thêm).
  5. Chế độ Cao điểm (Peak Mode — tự ẩn/đẩy việc CLB, sở thích sang tuần sau).
  6. Khung giờ im lặng (Quiet Hours / Do Not Disturb — tắt thông báo ban đêm, ví dụ sau 22h).

### 3.2. Kết quả phân tích Phỏng vấn Giải pháp Lần 1 (18 đáp viên)

#### Q2. Mức độ hiểu ứng dụng
- **14/18 (78%)** hiểu đúng cốt lõi: quản lý lịch tuần/deadline tổng hợp và cảnh báo trùng hạn.
- **9/18 (50%)** hiểu khía cạnh tính công suất / tải công việc.
- **6/18 (33%)** hiểu chức năng đặt Personal Deadline sớm 2 ngày.
- **8/18 (44%)** nhận diện các tính năng hỗ trợ giảm tải (Cao điểm, Quiet Hours, Ma trận 4 góc, Học bổng).
- **3/18 (17%)** bị nhầm phạm vi (tưởng app chỉ dành cho đồ án nhóm cố định do hiện sẵn dữ liệu mẫu nhóm 3 người) hoặc choáng vì quá nhiều màn hình.

#### Q3. Mức độ hấp dẫn định lượng — Trung bình đạt **~59,2%**
- **Cao (70%–80%):** 6 người *(80%: 1, 75%: 2, 70%: 3)*
- **Khá (60%–65%):** 5 người *(65%: 4, 60%: 1)* → **Tổng 11/18 người (61%) chấm từ 60% trở lên**
- **Trung bình (45%–55%):** 5 người *(55%: 1, 50%: 2, 45%: 2)*
- **Thấp (20%–25%):** 2 người *(25%: 1, 20%: 1)*
- **Lý do đánh giá:**
  - Cao/Khá (11 người): Gom lịch, cảnh báo trùng deadline, tính % quá tải và lùi hạn 2 ngày giải quyết trúng nỗi đau.
  - Trung bình (5 người): Thao tác xếp giờ rườm rà, ngại nhập tay nhiều trường.
  - Thấp (2 người): Hiện tại ít trùng deadline hoặc chưa có thói quen dùng app lập kế hoạch.

#### Q4. Bối cảnh sử dụng trong đời sống hằng ngày *(đa lựa chọn)*
- Lên kế hoạch tuần vào cuối tuần (Chủ nhật / tối thứ Bảy): **11/18 (61%)** → *Chế độ dùng trên PC*
- Kiểm tra nhanh việc gấp trước khi đi học/làm thêm hoặc trước khi ngủ (buổi tối/đêm): **9/18 (50%)** → *Chế độ dùng nhanh trên Mobile*
- Ngay khi nhận đề bài/lịch kiểm tra trên lớp để đặt hạn nộp riêng sớm 2 ngày: **4/18 (22%)**
- Trước và sau buổi họp nhóm: **4/18 (22%)**
- Chỉ mở khi quá tải: **2/18 (11%)**

#### Q5. Xếp hạng tính năng quan trọng nhất *(nhiều người chọn cặp 2 tính năng)*
1. **Cảnh báo trùng/sát deadline (kèm tổng số giờ làm):** **11/18 (61%)**
2. **Personal Deadline (lùi sớm 2 ngày) & Thông báo nhắc việc:** **8/18 (44%)**
3. Tính công suất / Bảng khối lượng nhóm & Bình chọn lịch họp: **3/18 (17%)**
4. Chế độ Cao điểm & Quiet Hours: **3/18 (17%)** *(đã lược bỏ do thuộc Thách thức ②)*
5. Lịch tuần kèm Time-blocking: **2/18 (11%)** *(vẫn giữ lại bản đơn giản hóa vì 33% đề xuất cải thiện ở Q6)*
6. Đánh giá & Chấm điểm ưu tiên tự động: **1/18 (6%)** *(đã bỏ thuật toán phức tạp, gộp lọc nhanh vào Chức năng 1)*
7. Bảng tin Cơ hội & Hỗ trợ: **1/18 (6%)**

#### Q6. Đề xuất cải thiện cần thay đổi *(đa lựa chọn)*
1. **Hỗ trợ phiên bản điện thoại (mobile responsive/app) & Push Notification hoạt động thật:** **9/18 (50%)**
2. **Giảm tải nhập liệu** (rút gọn form nhập tay, nhập lịch học/ca làm cố định, hoặc tự lấy từ LMS): **8/18 (44%)**
3. **Cải thiện Lịch tuần & Time-blocking** (kéo dài trục giờ đêm qua 2–3h sáng, cảnh báo đè lịch cố định, gợi ý khung trống, chia nhỏ subtask): **6/18 (33%)**
4. **Tách bạch chế độ Cá nhân – Nhóm**, chia ngân sách giờ theo từng nguồn việc & **xóa/ẩn dữ liệu mẫu mặc định:** **6/18 (33%)**
5. Nâng cấp tính năng nhóm & giảm tải (gửi link bầu lịch thật, trạng thái "cần làm lại", báo ngày nghỉ thực tập, tự chỉnh Quiet Hours): **5/18 (28%)**
- *(Lưu ý: **0/18 người (0%)** đề xuất giữ mẫu email xin gia hạn nộp bài.)*

#### Q7. So sánh với đối thủ (Google Calendar, Notion, Todoist, Trello)
- **Điểm vượt trội:**
  - Tự tính tổng giờ làm, đo % công suất quá tải & bắt lỗi trùng deadline (**11/18**).
  - Có sẵn khung thông minh dùng ngay (ưu tiên, hạn nộp riêng 2 ngày), không cần tự dựng như Notion (**8/18**).
  - Thiết kế sát hoàn cảnh sinh viên Việt Nhật (**5/18**).
- **Điểm thua kém:**
  - Chưa có bản điện thoại / mobile web chậm & chỉ lưu cục bộ trên trình duyệt (**11/18**).
  - Nhập liệu thủ công dài, thao tác xếp giờ rườm rà & chưa đồng bộ Google Calendar / LMS (**8/18**).
  - Thiếu tương tác nhóm realtime qua mạng & chưa tách bạch việc cá nhân (**6/18**).

### 3.3. Góp ý review (Comments) trên Sheet 07 và quyết định điều chỉnh
Trong quá trình review tài liệu ngày 28/11/2026 (bởi `Nguyễn Mạnh`, `hưng đàm`) và 17/11/2026 (`Ryo Kimura`), nhóm (`Vĩnh Hoàng Kim`) đã tiếp thu và điều chỉnh các điểm sau:
1. **Xử lý Mobile & Dữ liệu mẫu (hưng đàm):** Làm rõ trong Chức năng 1 rằng Phase 2 sẽ làm ngay *Web Responsive*, *ẩn dữ liệu mẫu mặc định* và *tách chế độ Cá nhân/Nhóm*; còn *đồng bộ đa thiết bị* đẩy sang giai đoạn sau.
2. **Gộp Chức năng 1 & 3 + Cảnh báo kỹ thuật iOS (Nguyễn Mạnh):** Do Chức năng 1 và 3 chồng chéo và chấm điểm tự động chỉ có 1/18 người chọn, nhóm gộp gọn vào Chức năng 1 và chuyển kênh thông báo sang *Email / PWA / Bot* để tránh giới hạn Push Notification trên iOS.
3. **Đơn giản hóa Time-blocking — Chức năng 5 (Nguyễn Mạnh):** Giữ lại vì có 6/18 người đề xuất cải thiện (giờ đêm, cảnh báo đè lịch), nhưng tinh giản số bước thao tác và giao diện để không gây rối.
4. **Nhất quán việc loại bỏ Chế độ Cao điểm / Quiet Hours (Nguyễn Mạnh):** Khẳng định lý do lược bỏ là vì đã chốt tập trung duy nhất vào Thách thức ① (bỏ Thách thức ②).
5. **Bổ sung số liệu chặt chẽ (hưng đàm):** Bổ sung phân loại lý do "tại sao" kèm số người ở Q3 (ô D5) và số liệu 0/18 người đề xuất mẫu email xin gia hạn ở căn cứ sửa giải pháp (ô D35).
6. **Format / Tham chiếu (Nguyễn Mạnh, Ryo Kimura):** Xóa chữ trong ô xám và sửa lệch dòng tham chiếu (đã xử lý).

- **CheckList Solution Interview 1 (Sheet 09):** Đạt **10/10** cả trước khi nộp và sau khi sửa FB.

---

## 4. Giai đoạn 3: Kế hoạch & Tiến độ Phát triển MVP Phase 2

*(Nguồn: Sheets 10–13 — `MVP(Phase2)開発進捗管理シート`, `シートA`, `シートB`, `CheckList`)*

### 4.1. Phân bổ nguồn lực (Bảng 1 — Quản lý giờ làm việc)

| Thành viên | Nhóm | Hạn mức tối thiểu (h) | Tổng ước tính (h) | Hiệu suất sử dụng | Ghi chú đối chiếu Sheet |
|---|---:|---:|---:|---:|---|
| **Hoàng Kim Vĩnh** | Nhóm A | 5.0 *(Sheet A ghi 1.0)* | 4.5 | 90.0% *(Sheet A: 450%)* | Có sai lệch ô `C4` giữa Sheet tổng (5.0h) và Sheet A (1.0h) |
| **Phan Khánh Vũ** | Nhóm A | 5.0 | 4.5 | 90.0% | Khớp cả 2 sheet |
| **Trần Đình Tuệ** | Nhóm A | 5.0 | 4.5 | 90.0% | Khớp cả 2 sheet |
| **Nguyễn Anh Tuấn** | Nhóm A | 5.0 | 4.5 | 90.0% | Khớp cả 2 sheet |
| **Dương Minh Hoàng** | Nhóm B | 5.0 | 4.5 | 90.0% | Khớp cả 2 sheet |
| **Trần Đăng Sinh** | Nhóm B | 5.5 | 5.0 | 90.9% | Khớp cả 2 sheet |
| **Nguyễn Phạm Gia Phát** | Nhóm B | 5.0 | 4.5 | 90.0% | Khớp cả 2 sheet |
| **TỔNG CỘNG (Sheet tổng)** | **7 người** | **35.5** | **32.0** | **90.1%** | Nhóm A: 18.0h ước tính • Nhóm B: 14.0h ước tính |

### 4.2. Chi tiết 14 Task phát triển (Bảng 2 — Quản lý tiến độ)

> **Lưu ý về tiến độ:** Trong **Sheet A** (Task 1–6, 12, 13) và **Sheet B** (Task 7–11, 14), **toàn bộ 14/14 task đều đã ghi nhận `100%`**. Tuy nhiên, trên **Sheet tổng** (Sheet 10), mới chỉ có Task 1, 2, 3, 5 được điền `100%`, các task còn lại đang bỏ trống ô tiến độ.

#### Phân hệ Nhóm A (8 tasks — 18.0h)

| No (Tổng / A) | Chức năng | Task & Chi tiết thực hiện | Deadline | Phụ trách chính | Ước tính | Tiến độ (Tổng / A) |
|---|---|---|---|---|---:|---|
| **1 / A1** | Nền tảng | **Gỡ tính năng thừa Phase 2, ẩn dữ liệu mẫu & tạo bộ chuyển Cá nhân/Nhóm**<br>1. Gỡ bỏ Chế độ Cao điểm, Quiet Hours, mẫu email xin gia hạn.<br>2. Mặc định ẩn dữ liệu mẫu khi mở app lần đầu (thêm nút nạp nếu cần test).<br>3. Tạo Switcher tách bạch chế độ Cá nhân và Nhóm ngay từ đầu. | 22h 05/12/2026 | Hoàng Kim Vĩnh | 2.0h | 100% / 100% |
| **2 / A2** | Chức năng 1 | **UI Tạo/Sửa/Xóa Task rút gọn kèm Template**<br>1. Rút gọn form để nhập nhanh tại lớp.<br>2. Thêm chọn nhanh 3 mẫu: Bài tập môn học, Báo cáo thí nghiệm, Đồ án nhóm.<br>3. Validate trường bắt buộc (Tên task, Deadline chính thức, Số giờ dự kiến). | 22h 06/12/2026 | Phan Khánh Vũ | 2.5h | 100% / 100% |
| **3 / A3** | Chức năng 1 | **Ma trận Eisenhower & Lọc theo Deadline/Ưu tiên (gộp Chức năng 3)**<br>1. Gỡ thuật toán chấm điểm phức tạp cũ.<br>2. Hiển thị phân loại Ma trận 4 góc Eisenhower (Khẩn cấp / Quan trọng).<br>3. Thêm bộ lọc sắp xếp nhanh theo Deadline gần nhất và mức độ Ưu tiên. | 22h 08/12/2026 | Phan Khánh Vũ | 2.0h | 100% / 100% |
| **4 / A4** | Chức năng 1 | **Bảng tổng quan tuần & Mobile Web Responsive**<br>1. Xây dựng màn hình bảng tổng quan công việc theo tuần gọn nhẹ.<br>2. Tối ưu Web Responsive cho điện thoại (xem nhanh việc gấp buổi tối/đi làm thêm).<br>3. Đảm bảo không vỡ layout khi chuyển đổi PC ↔ Mobile. | 22h 09/12/2026 | Trần Đình Tuệ | 3.0h | *(trống)* / 100% |
| **5 / A5** | Chức năng 2 | **Chức năng đăng ký lịch học & ca làm thêm cố định**<br>1. Màn hình/modal nhập lịch học và ca làm thêm/thực tập cố định trong tuần.<br>2. Lưu cấu hình để trừ vào quỹ giờ rảnh thực tế từng ngày.<br>3. Hỗ trợ chỉnh sửa hoặc xóa nhanh khung giờ cố định. | 22h 07/12/2026 | Nguyễn Anh Tuấn | 2.0h | 100% / 100% |
| **6 / A6** | Chức năng 2 | **Logic tự động phát hiện trùng/sát deadline, tính tổng giờ & cảnh báo đỏ**<br>1. Tự động phát hiện các task có deadline trùng ngày hoặc sát giờ nhau.<br>2. Tính tổng số giờ cần làm trong ngày/tuần và hiện cảnh báo màu đỏ.<br>3. Cảnh báo quá tải khi vượt quỹ giờ rảnh hoặc đè lên lịch cố định. | 22h 10/12/2026 | Nguyễn Anh Tuấn | 2.5h | *(trống)* / 100% |
| **12 / A7** | Kiểm thử | **Kiểm thử tích hợp & sửa bug luồng chính**<br>1. Test end-to-end: Tạo task → Ma trận Eisenhower → Cảnh báo trùng hạn → Đặt Personal Deadline & nhận thông báo → Xếp Time-blocking.<br>2. Ghi nhận và sửa lỗi phát sinh khi ghép chức năng. | 22h 12/12/2026 | Trần Đình Tuệ | 1.5h | *(trống)* / 100% |
| **13 / A8** | Tích hợp A+B | **So sánh, chọn lọc & gộp bản MVP của Nhóm A và Nhóm B**<br>1. Họp demo so sánh ưu/nhược điểm từng chức năng giữa 2 bản.<br>2. Chốt bản tốt nhất hoặc merge các tính năng mạnh nhất vào nhánh chính.<br>3. Xử lý xung đột code và thống nhất luồng dữ liệu sau khi gộp. | 22h 13/12/2026 | Hoàng Kim Vĩnh | 2.5h | *(trống)* / 100% |

#### Phân hệ Nhóm B (6 tasks — 14.0h)

| No (Tổng / B) | Chức năng | Task & Chi tiết thực hiện | Deadline | Phụ trách chính | Ước tính | Tiến độ (Tổng / B) |
|---|---|---|---|---|---:|---|
| **7 / B1** | Chức năng 4 | **Thiết lập Hạn nộp riêng (Personal Deadline) sớm 1–2 ngày**<br>1. Thêm trường Personal Deadline vào form task (gợi ý mặc định sớm 1–2 ngày).<br>2. Hiển thị mốc Personal Deadline cạnh Deadline chính thức trên danh sách & lịch tuần.<br>3. Đánh dấu nổi bật các task sắp chạm Personal Deadline. | 22h 08/12/2026 | Dương Minh Hoàng | 2.0h | *(trống)* / 100% |
| **8 / B2** | Chức năng 4 | **Thông báo nhắc việc tự động (Email / Bot / PWA — tránh giới hạn iOS)**<br>1. Cơ chế nhắc việc tự động theo mốc Personal Deadline.<br>2. Triển khai kênh gửi thực tế qua Email hoặc Bot/PWA để tránh giới hạn Push Notification trên iOS.<br>3. Cho phép bật/tắt và kiểm thử gửi thông báo mẫu. | 22h 10/12/2026 | Dương Minh Hoàng | 2.5h | *(trống)* / 100% |
| **9 / B3** | Chức năng 5 | **Đơn giản hóa UI kéo-thả Time-blocking & mở rộng trục giờ đêm 2–3h sáng**<br>1. Rút gọn thao tác kéo-thả / chọn nhanh khung giờ vào lịch tuần.<br>2. Mở rộng trục giờ đêm đến 02:00–03:00 sáng cho sinh viên IT.<br>3. Hỗ trợ thao tác chạm/chọn thuận tiện trên trình duyệt di động. | 22h 09/12/2026 | Trần Đăng Sinh | 3.0h | *(trống)* / 100% |
| **10 / B4** | Chức năng 5 | **Daily Capacity Bar & cảnh báo đỏ khi đè lịch cố định**<br>1. Thanh đo dung lượng giờ làm tối đa ngày (Daily Capacity Bar) hiển thị % đã dùng.<br>2. Chuyển cảnh báo đỏ khi kéo task đè lịch cố định hoặc vượt 100% công suất ngày.<br>3. Tự động cập nhật ngay khi thêm/bớt/dời khối giờ. | 22h 11/12/2026 | Trần Đăng Sinh | 2.0h | *(trống)* / 100% |
| **11 / B5** | UI/UX | **Hoàn thiện UI/UX tổng thể & tinh chỉnh trên thiết bị di động thật**<br>1. Tinh giản số màn hình, đồng bộ màu cảnh báo, font chữ, khoảng cách.<br>2. Test trên điện thoại thật (iOS/Android), sửa tràn màn hình/nút nhỏ.<br>3. Rà soát ngôn ngữ hiển thị nhất quán toàn app. | 22h 11/12/2026 | Nguyễn Phạm Gia Phát | 2.5h | *(trống)* / 100% |
| **14 / B6** | Deploy & Demo | **Kiểm thử cuối, Deploy Vercel & chuẩn bị demo Phỏng vấn lần 2**<br>1. Test lại toàn bộ MVP sau khi gộp Nhóm A + Nhóm B.<br>2. Deploy bản ổn định lên **Vercel**, kiểm tra tốc độ trên PC & Mobile.<br>3. Chuẩn bị link demo và kịch bản hướng dẫn dùng thử cho Phỏng vấn giải pháp lần 2. | 22h 14/12/2026 | Nguyễn Phạm Gia Phát | 2.0h | *(trống)* / 100% |

### 4.3. Các sự cố kỹ thuật đã ghi nhận & giải quyết
1. **Task 5 / A5 (Nguyễn Anh Tuấn — 07/12/2026):**
   - *Vấn đề:* Trùng lặp ca học khi lưu cấu hình lịch cố định lặp lại hàng tuần vào CSDL.
   - *Nguyên nhân:* Chưa validate kiểm tra overlap giữa các khung giờ cùng thứ trong tuần trước khi gửi payload POST.
   - *Đối sách & Kết quả:* Bổ sung hàm `validateCheckOverlap()` ở client, chặn submit nếu trùng giờ và hiện toast thông báo lỗi rõ ràng (**Đã giải quyết 07/12**).
2. **Task 7 / B1 (Dương Minh Hoàng — 08/12/2026):**
   - *Vấn đề:* Cho phép chọn Personal Deadline sau Official Deadline gây sai lệch luồng cảnh báo.
   - *Nguyên nhân:* DatePicker chưa cấu hình `maxDate` ràng buộc theo mốc hạn chính thức.
   - *Đối sách & Kết quả:* Thêm validator bắt buộc Personal Deadline phải trước Official Deadline ít nhất 1 ngày và hiển thị tooltip nhắc nhở rõ ràng (**Đã giải quyết 08/12**).

### 4.4. Quy tắc báo cáo tiến độ & Thang đo (Bảng 3)
- **Thang đo 6 mức bắt buộc:** `0` (Chưa bắt đầu) • `20` (Hầu như chưa bắt đầu) • `40` (Khoảng một nửa) • `60` (Gần xong) • `80` (Code xong, chưa test) • `100` (Đã xác nhận cuối OK).
- **Thời điểm cập nhật sheet:** Hằng ngày trước **22:00**, ngay khi hoàn thành task hoặc ngay khi phát sinh sự cố gây trễ.
- **Thời điểm báo cáo TL:** Ngay khi dự kiến trễ deadline, gặp vướng mắc kỹ thuật không tự gỡ được, hoặc cần phối hợp với thành viên khác.
- **Cách báo cáo:** Cập nhật tiến độ & cột *Vấn đề – Nguyên nhân – Đối sách* trên sheet trước, sau đó nhắn tóm tắt vào nhóm chat và tag TL.
- **Lưu ý quan trọng:** Code xong chưa test chỉ để tối đa **80%** (phát hiện bug phải hạ % xuống sửa); báo cáo sự cố phải nêu rõ nguyên nhân gốc rễ và đối sách hành động cụ thể, và không xóa các sự cố đã giải quyết.
- **CheckList Quản lý tiến độ (Sheet 13):** Đạt **6/6** cả Lần 1 và Lần 2.

---

## 5. Giai đoạn 4: Kế hoạch Phỏng vấn Giải pháp Lần 2

*(Nguồn: Sheets 15–20 — `2回目のソリューションインタビュー準備`, `項目`, `項目シートA`, `項目シートB`, `サマリ`, `CheckList`)*

### 5.1. Trạng thái hiện tại
- **Đã hoàn thiện:** Bộ kịch bản câu hỏi phỏng vấn riêng của **Nhóm A** (Sheet 17) và **Nhóm B** (Sheet 18), mỗi bộ 8 câu hỏi.
- **Chưa điền / Đang chờ thực hiện:** Sheet chuẩn bị gộp (Sheet 15), Sheet câu hỏi chung (Sheet 16), Sheet tổng hợp kết quả (Sheet 19) và CheckList (Sheet 20 — hiện `0/8`).

### 5.2. Bộ câu hỏi Phỏng vấn Lần 2 — Nhóm A (Sheet 17)
Tập trung kiểm chứng: tinh giản màn hình, tách Cá nhân/Nhóm, form nhập nhanh + Template, Ma trận Eisenhower, Bảng tuần Responsive, Lịch cố định & Cảnh báo đỏ trùng hạn.

1. **Ngành, khóa & lịch trình cố định hiện tại:** Nắm chân dung, giới tính và số buổi/giờ làm thêm hoặc thực tập mỗi tuần.
2. **Ấn tượng màn hình khởi đầu & chuyển chế độ Cá nhân/Nhóm:** Cho mở tự nhiên không giải thích trước; kiểm chứng xem đã hết bị choáng và hết nhầm phạm vi app chưa.
3. **Trải nghiệm tạo/sửa/xóa task bằng form rút gọn + Template (Bài tập, Thí nghiệm, Đồ án):** Kiểm chứng rào cản ngại nhập tay (44% ở lần 1); hỏi rõ trường nào gây khựng lâu nhất.
4. **Ma trận 4 góc Eisenhower + bộ lọc Deadline/Ưu tiên:** Đánh giá hiệu quả sau khi bỏ thuật toán chấm điểm cũ; hỏi người dùng thích nhìn Ma trận hay danh sách lọc hơn.
5. **Bảng tổng quan tuần trên Web Responsive (PC vs. Mobile):** So sánh trực tiếp trên máy tính và điện thoại (cỡ chữ, nút bấm, độ dễ nhìn khi cuộn trang buổi tối).
6. **Nhập lịch cố định & Cảnh báo đỏ trùng hạn/quá tải:** Cho thử nhập trùng ca để kiểm tra thông báo lỗi và tạo 2 task sát hạn; hỏi xem cảnh báo đỏ tác động thế nào đến hành động tiếp theo.
7. **Chấm điểm mức độ hấp dẫn (% hoặc /10):** Bắt buộc lấy số định lượng để so với mức **59,2%** lần 1; nếu dưới 80%, hỏi cần sửa gì để tăng thêm 10–20%.
8. **Điểm muốn chỉnh sửa nhất nếu dùng hằng ngày kỳ tới:** Phân loại rõ đâu là điểm *bắt buộc sửa mới dùng* vs. *có thêm thì tốt* trước khi gộp Nhóm A + Nhóm B.

### 5.3. Bộ câu hỏi Phỏng vấn Lần 2 — Nhóm B (Sheet 18)
Tập trung kiểm chứng: Mobile UI/UX, Personal Deadline, Thông báo tự động (Email/Bot/PWA), Time-blocking đêm 2–3h sáng, Daily Capacity Bar & Cảnh báo đè lịch.

0. **Mở đầu:** Gửi link demo để tự mở trên cả PC lẫn điện thoại, không giải thích trước cách dùng.
1. **Cập nhật bối cảnh lịch học/deadline/làm thêm:** Số buổi đi làm, khung giờ hay học đêm và thiết bị xem lịch nhiều nhất.
2. **Giao diện & bố cục mới trên PC và điện thoại cá nhân (iOS/Android):** Quan sát lỗi tràn khung, nút nhỏ, độ gọn gàng.
3. **Trải nghiệm đặt & hiển thị Personal Deadline (sớm 1–2 ngày):** Thử tạo/sửa task có Personal Deadline; kiểm tra xem có dễ nhận diện trên lịch tuần và mức lùi 1–2 ngày có hợp lý không.
4. **Thông báo nhắc việc tự động (Email / Bot / PWA):** Bấm gửi thử thông báo mẫu; hỏi kênh nào dễ chú ý nhất lúc đi làm thêm hoặc buổi tối (kiểm chứng khắc phục giới hạn iOS).
5. **Time-blocking mới & trục giờ đêm mở rộng tới 02:00–03:00 sáng:** Xếp thử 2 task sau 23h trên cả PC và mobile; quan sát xem thao tác chạm trên điện thoại có bị trượt/nhầm không.
6. **Daily Capacity Bar & Cảnh báo đỏ khi vượt 100% hoặc đè lịch cố định:** Cố tình kéo task đè lên giờ học/làm thêm hoặc vượt giờ tối đa; quan sát phản ứng tức thì và cách điều chỉnh lịch.
7. **Chấm điểm mức độ hấp dẫn (%):** So sánh trực tiếp với mức **59,2%** ở lần 1; đào sâu lý do tăng điểm hoặc rào cản khiến chưa đạt 90–100%.
8. **Điều muốn tinh chỉnh nhất để dùng đều đặn mỗi tuần vào kỳ tới:** Gom góp ý hoàn thiện cuối cùng trước buổi **Thuyết trình cuối kỳ (Buổi 15)**.

---

## 6. Các điểm cần lưu ý / chưa đồng bộ trên Sheet gốc

Khi đọc hoặc cập nhật lại Google Sheet gốc, cần lưu ý 5 điểm sau:
1. **Sheet 10 (Tiến độ tổng) chưa cập nhật đủ tiến độ từ Sheet A & Sheet B:** Sheet A (8 task) và Sheet B (6 task) đã đánh dấu `100%` toàn bộ và ghi nhận 2 sự cố đã xử lý, nhưng Sheet tổng vẫn đang để trống cột tiến độ (`N`) cho Task 4 và Task 6–14, đồng thời chưa chép lại 2 dòng sự cố ở cột `O`.
2. **Lệch hạn mức giờ của Hoàng Kim Vĩnh ở Sheet A:** Sheet tổng ghi `5.0h` (ước tính 4.5h → 90%), nhưng Sheet A ô `C4` đang ghi `1.0h` (khiến hiệu suất hiển thị 450% và tổng Nhóm A là 112.5%).
3. **Ô `D39:D43` (Căn cứ sửa đổi cho 5 chức năng) ở Sheet 07 đang bỏ trống:** Trong comment ở `C39`, nhóm có hẹn sẽ bổ sung rõ căn cứ từng chức năng vào cột Căn cứ sau khi thống nhất phạm vi Phase 2.
4. **Phỏng vấn giải pháp lần 2 chưa tổng hợp:** Các Sheet 15, 16, 19 hiện còn trống và CheckList Sheet 20 đang `0/8`; cần chọn/gộp bộ câu hỏi từ Sheet 17 (Nhóm A) & Sheet 18 (Nhóm B) và điền kết quả phỏng vấn thực tế.
5. **Hai sheet mẫu của giảng viên (`Sheet 08` & `Sheet 14`):** Chứa ví dụ minh họa không thuộc dự án này (ví dụ ứng dụng giảm ùn tắc Canteen HUST ở Sheet 08 và app hỏi đáp ẩn danh ở Sheet 14).

---

## 7. Phụ lục: Danh sách 18 sinh viên tham gia phỏng vấn

Cả Problem Interview (Sheet 01) và Solution Interview Lần 1 (Sheet 06) đều thực hiện trên cùng nhóm 18 sinh viên dưới đây:

| STT | Họ và tên | MSSV | Ngành / Khóa | Giới tính |
|---:|---|---|---|---|
| 1 | Thái Mỹ Anh | 20235654 | Việt Nhật K68 (IT-E6) | Nữ |
| 2 | Dương Hạnh Nhi | 20235802 | Việt Nhật K68 (IT-E6) | Nữ |
| 3 | Nguyễn Thị Hương Giang | 20235699 | Việt Nhật K68 (IT-E6) | Nữ |
| 4 | Nguyễn Thị Huế | 20235734 | Việt Nhật K68 (IT-E6) | Nữ |
| 5 | Nguyễn Thị Hiền Diệu | 20235678 | Việt Nhật K68 (IT-E6) | Nữ |
| 6 | Phạm Quỳnh Anh | 20235653 | Việt Nhật K68 (IT-E6) | Nữ |
| 7 | Nguyễn Thái Giang | 20235698 *(Sheet 01 ghi 2023698)* | Việt Nhật K68 (IT-E6) | Nam |
| 8 | Vũ Đức Hoàng Anh | 20235658 | Việt Nhật K68 (IT-E6) | Nam |
| 9 | Bùi Trang Nhung | 202417000 | Việt Nhật K69 (IT-E6) | Nữ |
| 10 | Trần Văn Tùng | 20235868 | Việt Nhật K68 (IT-E6) | Nam |
| 11 | Lương Quốc Khánh | 20235754 | Việt Nhật K68 (IT-E6) | Nam |
| 12 | Nguyễn Hữu Nhân | 20235798 | Việt Nhật K68 (IT-E6) | Nam |
| 13 | Nguyễn Quý Đức | 20235682 | Việt Nhật K68 (IT-E6) | Nam |
| 14 | Bùi Quang Phương | 20235809 | Việt Nhật K68 (IT-E6) | Nam |
| 15 | Nguyễn Hoàng Thái | 20235557 | ITE10 K68 | Nam |
| 16 | Hoàng Lê Minh Đức | 20237809 | MS2 K68 | Nam |
| 17 | Cao Thanh Đạt | 202516738 | Việt Nhật K70 (IT-E6) | Nam |
| 18 | Nguyễn Anh Phong | 20230096 | Việt Nhật K68 (IT-E6) | Nam |
