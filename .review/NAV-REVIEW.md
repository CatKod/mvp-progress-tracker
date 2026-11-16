# BÁO CÁO ĐÁNH GIÁ TRỰC QUAN GIAO DIỆN NAVIGATION MỚI (VISUAL UI PASS)

**Ứng dụng:** MVP Progress Tracker  
**Môi trường:** `http://localhost:3000` (Next.js 16.4.6, Turbopack, React 19)  
**Ngày thực hiện:** 15/11/2026  
**Công cụ kiểm thử:** Playwright MCP (headless browser, snapshot & coordinate verification)  

---

## Đánh giá

### A1. Desktop 1440x900 — Dashboard (`/`)
- **Ảnh chụp:** [NAV-A1-desktop-dashboard.png](file:///D:/GitHub/mvp-progress-tracker/.review/screenshots/NAV-A1-desktop-dashboard.png)
- **Nhận xét:** ĐẠT (PASS). Thanh sidebar bên trái đã được gom nhóm rất gọn gàng thành đúng 5 nhóm câu chuyện: **HÔM NAY** (3 mục), **VIỆC CỦA TÔI** (3 mục), **NHÓM** (2 mục), **THEO DÕI** (2 mục), **CÀI ĐẶT** (1 mục) — tổng cộng 11 lựa chọn rõ ràng thay vì 24 mục dàn trải như trước. Người dùng mới dễ dàng định hướng ngay các tác vụ quan trọng trong ngày. Hàng "XEM THÊM" ở cuối dashboard hiển thị 2 nút dạng chip có viền rõ ràng (`Bảng khối lượng →`, `Bình chọn lịch họp →`), độ tương phản chuẩn, đọc tốt và dễ bấm.

### A2. Desktop 1440x900 — Màn hình khởi đầu (`/start`)
- **Ảnh chụp:** [NAV-A2-desktop-start.png](file:///D:/GitHub/mvp-progress-tracker/.review/screenshots/NAV-A2-desktop-start.png)
- **Nhận xét:** ĐẠT (PASS). Màn hình `/start` hiển thị full-screen căn giữa, không có sidebar, tạo cảm giác nhẹ nhàng, tập trung và chào đón người dùng mới. Câu hỏi "Bạn muốn bắt đầu từ đâu?" to rõ, dễ tiếp nhận. Cả 3 lựa chọn chính (*Xếp lịch tuần của tôi*, *Phân loại việc của tôi*, *Theo dõi nhóm của tôi*) được thiết kế dạng card nổi bật với icon teal, tiêu đề đậm và mũi tên điều hướng trực quan, rất rõ ràng là các vùng bấm được. Tùy chọn bỏ qua ở dưới cùng được đặt tinh tế.

### A3. Lịch tuần — Cột giờ Sticky (`/week`)
- **Ảnh chụp:** 
  - [NAV-A3-desktop-week.png](file:///D:/GitHub/mvp-progress-tracker/.review/screenshots/NAV-A3-desktop-week.png)
  - [NAV-A3-mobile-week.png](file:///D:/GitHub/mvp-progress-tracker/.review/screenshots/NAV-A3-mobile-week.png)
  - [NAV-A3-mobile-week-scrolled.png](file:///D:/GitHub/mvp-progress-tracker/.review/screenshots/NAV-A3-mobile-week-scrolled.png)
- **Nhận xét:** ĐẠT (PASS). 
  - Ở màn hình desktop 1440px: Bảng tuần có `min-w-[900px]` hiển thị vừa vặn trong khung nội dung, không bị tràn ngang. Cột "Giờ" có thuộc tính `sticky left-0 z-10`.
  - Ở màn hình mobile 390px: Bảng có thanh cuộn ngang `overflow-x-auto`. Khi cuộn sang phải (thực nghiệm cuộn 200px), cột mốc giờ ("Giờ", "7:00", "8:00"...) bám dính chắc chắn ở mép trái (`left: 0`, `z-index: 10`) với nền đặc không trong suốt (`bg-muted` cho header, `bg-card` cho các ô giờ), các cột ngày T2, T3 trượt mượt mà phía dưới mà không làm đè chữ hay che mất mốc giờ.

### A4. Task Board — Dark mode Eisenhower Matrix (`/board`)
- **Ảnh chụp:** [NAV-A4-desktop-board-dark.png](file:///D:/GitHub/mvp-progress-tracker/.review/screenshots/NAV-A4-desktop-board-dark.png)
- **Nhận xét:** ĐẠT (PASS). Khi chuyển sang chế độ tối bằng cách thêm class `.dark`, 4 góc ma trận Eisenhower hiển thị với các màu nền tối chuyên biệt rất dịu mắt:
  - *Quan trọng & Khẩn cấp*: Nền đỏ đậm trầm tinh tế với viền đỏ sẫm.
  - *Quan trọng & Không khẩn cấp*: Nền xanh navy thẫm với viền xanh dương.
  - *Không quan trọng & Khẩn cấp*: Nền hổ phách/nâu đen trầm với viền vàng hổ phách.
  - *Không quan trọng & Không khẩn cấp*: Nền xám đen slate trầm.
  Hoàn toàn không có hiện tượng nền trắng lóa (blinding white) trong dark mode. Các nhãn trạng thái và nút "Thêm task" hiển thị rõ nét, tương phản đạt chuẩn.

### B5. Mobile 390x844 — Dashboard (`/`)
- **Ảnh chụp:** 
  - [NAV-B5-mobile-dashboard.png](file:///D:/GitHub/mvp-progress-tracker/.review/screenshots/NAV-B5-mobile-dashboard.png)
  - [NAV-B5-mobile-dashboard-scrolled.png](file:///D:/GitHub/mvp-progress-tracker/.review/screenshots/NAV-B5-mobile-dashboard-scrolled.png)
- **Nhận xét:** ĐẠT (PASS). Thanh bottom nav bar được cố định chắc chắn ở đáy màn hình (`fixed bottom-0`) gồm đúng 4 icon chính (*Trang chủ, Đánh giá & Ưu tiên, Lịch tuần, Nhóm học tập*) và 1 nút *Tất cả màn hình*. Nút hamburger 3 vạch nằm ở góc trên bên trái header. Nội dung trang có lớp đệm đáy `pb-24` đầy đủ, đảm bảo khi cuộn xuống tận cùng, cụm "XEM THÊM" và các phần tử cuối trang hoàn toàn hiển thị phía trên bottom nav, không bị che khuất.

### B6. Mobile 390x844 — Hamburger Sheet Mở
- **Ảnh chụp:** [NAV-B6-mobile-hamburger.png](file:///D:/GitHub/mvp-progress-tracker/.review/screenshots/NAV-B6-mobile-hamburger.png)
- **Nhận xét:** ĐẠT (PASS). Khi bấm nút hamburger ở header, sheet trượt êm ái từ mép trái màn hình sang (`w-[280px]`). Liệt kê rành mạch 5 nhóm chức năng kèm nhãn nhóm in hoa: HÔM NAY, VIỆC CỦA TÔI, NHÓM, THEO DÕI, CÀI ĐẶT. Vùng danh sách bên trong có `overflow-y-auto`, cuộn độc lập mượt mà. Nút đóng (X) và liên kết "Hồ sơ sinh viên" ở chân sheet hoạt động đúng thiết kế.

### B7. Mobile 390x844 — Bottom Sheet "Tất cả màn hình"
- **Ảnh chụp:** [NAV-B7-mobile-all-screens.png](file:///D:/GitHub/mvp-progress-tracker/.review/screenshots/NAV-B7-mobile-all-screens.png)
- **Nhận xét:** ĐẠT (PASS). Khi bấm vào "Tất cả màn hình" trên thanh bottom nav, bottom sheet trượt lên từ đáy màn hình với góc bo tròn trên. Header có tiêu đề rõ ràng kèm mô tả: "Toàn bộ màn hình của app. Dành cho khi bạn đã biết app và muốn tới thẳng một màn." Danh sách hiển thị đầy đủ và chính xác tất cả 18 màn hình (từ Task Board #7 đến Bình chọn lịch họp #24) kèm theo số thứ tự màn hình căn lề phải màu xám nhạt rất chuyên nghiệp, cuộn dọc dễ dàng.

### C8. Desktop 1440x900 — Kiểm tra Đa ngôn ngữ (VI / JA / EN)
- **Ảnh chụp:** 
  - [NAV-C8-lang-ja.png](file:///D:/GitHub/mvp-progress-tracker/.review/screenshots/NAV-C8-lang-ja.png)
  - [NAV-C8-lang-en.png](file:///D:/GitHub/mvp-progress-tracker/.review/screenshots/NAV-C8-lang-en.png)
- **Nhận xét:** ĐẠT (PASS). 
  - Khi mở dropdown ngôn ngữ trên header và chọn **日本語**: Giao diện tức thì chuyển đổi toàn diện sang tiếng Nhật mà không phát sinh lỗi render hay crash. Cả các nhãn tĩnh trong sidebar/header (今日, 自分の作業, グループ, 追跡, 設定, ホーム, タスクボード...), các cột thứ trong tuần (月, 火, 水...), lẫn các chuỗi văn bản dữ liệu đã seed (lời chào "こんにちは、Nguyễn Văn A さん...", thông báo trống "タスクがまだありません") đều được bản địa hóa đồng bộ. Nút bấm trên header chuyển thành `JA v` với `aria-label="言語"`.
  - Khi chọn tiếp sang **English**: Mọi thành phần chuyển mượt sang tiếng Anh ("TODAY", "MY WORK", "Home — weekly dashboard", "Hello Nguyễn Văn A...", "MVP PROGRESS"...). Nút header cập nhật thành `EN v`.

---

## Lỗi console

Trong suốt phiên kiểm thử tương tác và chuyển đổi các màn hình / ngôn ngữ:
- **Lỗi từ ứng dụng React:** **Không có** (Không phát sinh bất kỳ React hydration error, runtime exception hay component render error nào).
- **Lỗi hệ thống / hạ tầng dev ghi nhận:**
  ```text
  [ERROR] WebSocket connection to 'ws://localhost:3000/_next/hmr?id=...' failed: Error in connection establishment: net::ERR_CONNECTION_REFUSED
  SecurityError: Failed to read the 'localStorage' property from 'Window': Access is denied for this document. (phát sinh khi addInitScript chạy lúc page đang ở about:blank trước khi load domain)
  ```
  *(Các lỗi WebSocket Turbopack HMR xảy ra do dev server được khởi động lại; khi server chạy ổn định, không có lỗi runtime mới phát sinh).*

---

## Vấn đề phát hiện

1. **[P1] Trùng vị trí cố định giữa Next.js Dev Badge và Profile Footer ở Sidebar Desktop**
   - **Vị trí:** Góc dưới cùng bên trái của thanh Sidebar Desktop (`/` và các trang có sidebar).
   - **Mô tả:** Khối profile người dùng ("Nguyễn Văn A / test@example.com / Hồ sơ sinh viên / Đăng xuất") được đặt ở sát góc dưới bên trái (`fixed` hoặc `absolute bottom-0 left-0`). Trong môi trường dev, Next.js 15/16 tự động hiển thị nút dev indicator badge tròn màu đen (`<nextjs-portal>`) ở đúng toạ độ `bottom-4 left-4`, đè trực tiếp lên avatar và dòng chữ email/hồ sơ sinh viên.
   - **Hệ quả:** Gây khó khăn khi tương tác với profile/đăng xuất trong môi trường dev, và nếu sau này ứng dụng tích hợp widget hỗ trợ/chat ở góc trái thì sẽ bị xung đột tương tự.

2. **[P2] Văn bản hướng dẫn tại màn hình `/start` nhắc tới "thanh bên trái" nhưng trang không có thanh bên**
   - **Vị trí:** Màn hình `/start` ([NAV-A2-desktop-start.png](file:///D:/GitHub/mvp-progress-tracker/.review/screenshots/NAV-A2-desktop-start.png)).
   - **Mô tả:** Đoạn phụ đề ghi: *"Chọn việc bạn cần làm trước. Bạn có thể đổi ý bất cứ lúc nào — phía bên trái là các màn hình chính."* Tuy nhiên, màn hình `/start` được thiết kế dạng full-screen độc lập và cố ý ẩn hoàn toàn thanh sidebar bên trái.
   - **Hệ quả:** Người dùng lần đầu mở màn hình này có thể nhìn sang lề trái tìm kiếm thanh menu nhưng không thấy, gây bối rối nhẹ.

3. **[P2] Dòng timestamp kỹ thuật xuất hiện lẻ loi trên giao diện Dashboard**
   - **Vị trí:** Màn hình `/` ([NAV-A1-desktop-dashboard.png](file:///D:/GitHub/mvp-progress-tracker/.review/screenshots/NAV-A1-desktop-dashboard.png)).
   - **Mô tả:** Phía trên khối "XEM THÊM" xuất hiện một dòng văn bản dạng `21:48:32 15/11/2026`.
   - **Hệ quả:** Trông giống một vết tích debug chưa dọn dẹp hoặc thiếu nhãn mô tả (ví dụ "Cập nhật lần cuối: 21:48").

4. **[P2] Khoảng cách thị giác giữa các nhóm trong Mobile Hamburger Sheet**
   - **Vị trí:** Mobile Hamburger Sheet ([NAV-B6-mobile-hamburger.png](file:///D:/GitHub/mvp-progress-tracker/.review/screenshots/NAV-B6-mobile-hamburger.png)).
   - **Mô tả:** Khoảng cách lề giữa mục cuối của nhóm trước và tiêu đề in hoa của nhóm tiếp theo hơi hẹp, khiến khi cuộn lướt nhanh trên màn hình cảm ứng, người dùng có cảm giác các mục nằm khá liền kề nhau.

---

## Đề xuất

1. **Cải thiện vị trí Profile Footer trong Sidebar:**
   - Đảm bảo khu vực profile ở chân sidebar có padding-bottom hoặc khoảng cách tối thiểu `pb-6` hoặc `mb-2` so với mép dưới viewport, đồng thời thêm `z-index` và `cursor-pointer` rõ ràng để không bị các overlay tiện ích che mất.
2. **Điều chỉnh câu chữ hướng dẫn tại `/start`:**
   - Đổi dòng phụ đề thành: *"Chọn việc bạn cần làm trước. Bạn có thể đổi ý bất cứ lúc nào — sau khi vào ứng dụng, thanh bên trái sẽ cung cấp đầy đủ các màn hình chính."* để nhất quán với việc `/start` là màn hình chào không có sidebar.
3. **Chuẩn hóa hoặc loại bỏ timestamp debug trên Dashboard:**
   - Nếu timestamp là tính năng cần thiết: định dạng lại thành "Cập nhật lúc 21:48, 15/11/2026" với font chữ nhỏ `text-xs text-muted-foreground` đặt cạnh tiêu đề hoặc trong footer.
   - Nếu là dữ liệu debug còn sót: loại bỏ khỏi layout chính.
4. **Tăng nhẹ margin giữa các story group trên Mobile Sheet:**
   - Thêm `space-y-3` hoặc `mt-4` trước mỗi tiêu đề group (HÔM NAY, VIỆC CỦA TÔI,...) trên mobile sheet để cấu trúc phân nhóm bật lên rõ ràng hơn khi quét mắt bằng điện thoại.
