# Báo cáo đánh giá UI/UX — MVP Progress Tracker

> Ngày đánh giá: 15/11/2026 · Người đánh giá: Gemini (Antigravity Frontend Reviewer) · App: Next.js 16 (App Router static export) + React 19 + Tailwind CSS v4 + shadcn/ui (Base UI) + lucide-react
> Phạm vi: 24 màn hình · Viewports kiểm thử: Desktop 1440×900, Tablet 768×1024, Mobile 390×844 · Ngôn ngữ: vi / ja / en

---

## 1. Tóm tắt điều hành

- **Trạng thái tổng thể:** Ứng dụng đáp ứng tốt tinh thần công cụ quản lý năng suất (Productivity Tool) cho sinh viên theo mô hình quản lý tiến độ & công số (工数管理表 / 進捗管理表). Mật độ thông tin cao, cấu trúc dữ liệu chặt chẽ, luồng FlowGate mượt mà và hệ thống i18n 3 ngôn ngữ (vi/ja/en) có độ phủ parity 100% kèm chuyển dịch dữ liệu mẫu ấn tượng.
- **Vấn đề P0 lớn nhất — Lỗi Crash Runtime khi bấm Đổi ngôn ngữ ở Header:** Base UI ném lỗi `MenuGroupContext is missing` do thẻ `<DropdownMenuLabel>` được đặt trực tiếp trong `<DropdownMenuContent>` mà không có thẻ `<DropdownMenuGroup>` bọc ngoài (`src/components/app-shell.tsx:286-290`). Khi bấm vào dropdown ngôn ngữ trên Header ở bất kỳ màn hình nào, ứng dụng lập tức ném uncaught exception.
- **Vấn đề P0 thứ hai — Mobile 390×844 thiếu hoàn toàn hệ thống điều hướng:** Sidebar ứng dụng được đặt class `hidden lg:flex` (`src/components/app-shell.tsx:128`), nhưng trên mobile không có menu Drawer/Sheet hamburger hay thanh Bottom Navigation Bar. Người dùng trên màn hình nhỏ không có cách nào điều hướng sang các màn hình chính (màn 7–12) và màn hình con (màn 13–24).
- **Vấn đề P0 thứ ba — Màn `/week` (Lịch tuần) vỡ khả năng đọc trên Mobile:** Bảng 7 ngày × khung giờ có chiều rộng tối thiểu `min-w-[900px]` (`src/app/week/page.tsx:81`). Khi cuộn ngang trên viewport 390px, cột mốc giờ (`th.w-14` / `td: 7:00-23:00`) không được cố định (`sticky left-0`), khiến người dùng mất phương hướng khi xem các ngày từ Thứ Năm đến Chủ Nhật. Đồng thời thiếu chỉ báo thị giác (scroll affordance).
- **Vấn đề P0 thứ tư — Dark Mode phá vỡ màu nền cột Ma trận Eisenhower (`/board`):** Các cột ma trận hardcode các class Tailwind như `bg-red-50/50`, `bg-blue-50/50`, `border-red-200` (`src/lib/types.ts:121-142`) mà không có biến thể `dark:`. Khi chuyển Dark Mode, nền cột có độ sáng L=0.97 (gần như trắng xóa) nổi trên nền tối `oklch(0.19 0.03 195)`, gây chói mắt và phá vỡ tương phản.
- **Điểm mạnh nổi bật:** Phong cách Flat Design được giữ nhất quán; tỷ lệ tương phản chữ `text-muted-foreground` đo được trên thực tế đạt 5.64:1 (vượt chuẩn WCAG AA 4.5:1); màn hình Gia hạn deadline (`/extend`) cung cấp template email 3 thứ tiếng có tính ứng dụng thực tiễn rất cao cho sinh viên; dữ liệu mẫu đồng bộ theo ngôn ngữ mượt mà.

---

## 2. Bảng chấm điểm theo màn hình

| # | Màn | Route | Rõ ràng | Nhất quán | Responsive | A11y | Tổng /10 | Ghi chú 1 dòng |
|---|---|---|:---:|:---:|:---:|:---:|:---:|---|
| 1 | Khởi động (Splash) | `/splash` | 9 | 9 | 9 | 8 | **8.8** | Tối giản, mượt mà, chuyển trang tự động chuẩn xác theo trạng thái luồng. |
| 2 | Giới thiệu (Onboarding) | `/onboarding` | 8 | 8 | 8 | 6 | **7.5** | 4 bước súc tích; pagination dots 6×6px quá nhỏ vi phạm touch target, thiếu `aria-current`. |
| 3 | Đăng nhập | `/login` | 9 | 8 | 8 | 7 | **8.0** | Form rõ ràng, mock 3 phương thức tiện lợi; input email/pass chuẩn shadcn Input. |
| 4 | Kết nối Calendar | `/calendar` | 8 | 6 | 8 | 6 | **7.0** | Dùng `<input>` và checkbox thô với inline styles; `<Label>` quyền hạn thiếu `htmlFor`. |
| 5 | Hồ sơ sinh viên | `/profile` | 8 | 8 | 8 | 7 | **7.8** | Form khai báo thông tin sinh viên rõ ràng; cấu trúc 2 cột responsive tốt. |
| 6 | Dashboard tuần | `/` | 9 | 8 | 6 | 7 | **7.5** | Mật độ thông tin cao, KPI và 3 task quan trọng nổi bật; mobile mất hoàn toàn navigation. |
| 7 | Ma trận Eisenhower | `/board` | 8 | 7 | 6 | 6 | **6.8** | Trực quan hóa 4 góc tốt nhưng thiếu Drag & Drop thật; cột bị chói gắt trong Dark Mode. |
| 8 | Lịch tuần time-blocking | `/week` | 7 | 8 | 5 | 6 | **6.5** | Grid 7 ngày x 17 khung giờ tốt trên desktop; mobile tràn 900px trôi mất cột giờ. |
| 9 | Chấm điểm ưu tiên | `/priority` | 8 | 8 | 7 | 7 | **7.5** | Công thức tính điểm trực quan (Impact × Difficulty ÷ Urgency); bảng số liệu rõ ràng. |
| 10 | Nhóm học tập | `/group` | 8 | 8 | 7 | 6 | **7.3** | Quản lý thành viên & giờ rảnh tốt; bảng phân công thiếu semantic `scope="col"`. |
| 11 | Cơ hội & Hỗ trợ | `/opportunity` | 8 | 8 | 8 | 7 | **7.8** | Thẻ học bổng/trợ cấp sinh động, phân loại tab gọn gàng, CTA liên kết rõ ràng. |
| 12 | Cài đặt | `/settings` | 8 | 8 | 7 | 7 | **7.5** | Quản trị dữ liệu (JSON export/import/reset) cực kỳ tốt; thiếu UI toggle Dark Mode. |
| 13 | Chi tiết task | `/tasks/detail` | 8 | 8 | 7 | 7 | **7.5** | Hiển thị đầy đủ thông số task, liên kết time-blocks trực quan, nút thao tác rõ ràng. |
| 14 | Ngân sách thời gian | `/capacity` | 8 | 8 | 8 | 7 | **7.8** | Biểu đồ thanh tiến độ công số (đã dùng / khả dụng) sinh động, cảnh báo vượt ngưỡng tốt. |
| 15 | Hạn nộp riêng | `/personal-deadline` | 8 | 8 | 7 | 7 | **7.5** | Buffer deadline cá nhân (sớm hơn 1-2 ngày) hiển thị rõ, bảng so sánh trực quan. |
| 16 | Khối lượng nhóm | `/workload` | 8 | 8 | 6 | 6 | **7.0** | Thể hiện tỷ lệ tải (稼働率) của từng thành viên; bảng thiếu `scope="col"`, tràn trên mobile. |
| 17 | Khung giờ im lặng | `/quiet-hours` | 8 | 8 | 8 | 7 | **7.8** | Thiết lập giờ học/ngủ tránh bị làm phiền; Switch tương tác mượt, cảnh báo rõ ràng. |
| 18 | Thêm/Sửa task | `/tasks/new` | 8 | 8 | 7 | 7 | **7.5** | Form nhập liệu chi tiết, phân nhóm thông tin khoa học; thông báo lưu trực quan. |
| 19 | Cảnh báo trùng hạn | `/alerts` | 9 | 8 | 8 | 7 | **8.0** | Trực quan hóa xung đột deadline rất tốt; trạng thái rỗng (empty state) xử lý chuẩn. |
| 20 | Trung tâm thông báo | `/notifications` | 8 | 8 | 8 | 7 | **7.8** | Phân biệt rõ thông báo đã đọc/chưa đọc; tích hợp thông báo Quiet Hours tinh tế. |
| 21 | Task của tôi | `/my-tasks` | 8 | 8 | 7 | 7 | **7.5** | Lọc theo cá nhân & lịch chung của nhóm hiệu quả; badge trạng thái chuẩn màu. |
| 22 | Chế độ Cao điểm | `/peak-mode` | 8 | 8 | 8 | 7 | **7.8** | Tính năng độc đáo cho sinh viên mùa thi; tự động ẩn việc phụ (CLB/sở thích) xuất sắc. |
| 23 | Gia hạn deadline | `/extend` | 9 | 8 | 8 | 8 | **8.3** | Soạn sẵn email xin gia hạn bài tập chuẩn mực theo 3 ngôn ngữ; copy 1-click rất tiện lợi. |
| 24 | Bình chọn lịch họp | `/meeting-vote` | 8 | 8 | 7 | 7 | **7.5** | Thăm dò khung giờ họp nhóm trực quan, hiển thị tỷ lệ vote dạng thẻ phần trăm rõ ràng. |

---

## 3. Vấn đề theo mức độ ưu tiên

### 3.1 P0 — Chặn sử dụng

#### P0-1: Lỗi Crash Base UI khi bấm nút Đổi ngôn ngữ trên Header (Tất cả màn hình)
- **Mô tả:** Khi người dùng click vào nút chọn ngôn ngữ (dropdown `VI`/`JA`/`EN`) trên Header thanh điều hướng, ứng dụng xảy ra lỗi React Runtime nghiêm trọng:
  ```
  Error: Base UI: MenuGroupContext is missing. Menu group parts must be used within <Menu.Group> or <Menu.RadioGroup>.
      at useMenuGroupRootContext (node_modules/@base-ui/react/menu)
      at MenuGroupLabel (node_modules/@base-ui/react/menu)
  ```
  Nút này nằm trên thanh Header dùng chung của toàn bộ 24 màn hình, khiến thao tác đổi ngôn ngữ nhanh trên Header bị tê liệt hoàn toàn và hiện bảng lỗi Next.js Dev Overlay.
- **Bằng chứng:**
  - Route: Tất cả các route trong app (`/`, `/board`, `/week`, `/settings`, v.v.)
  - Viewport: Cả Desktop 1440×900 và Mobile 390×844
  - Ảnh chụp lỗi: `screenshots/error-dropdown-menu.png`
- **Nguyên nhân:**
  Trong file `src/components/app-shell.tsx` (dòng 286–290):
  ```tsx
  <DropdownMenuContent align="end" className="min-w-36">
    <DropdownMenuLabel>{t("common.language")}</DropdownMenuLabel>
    {locales.map((l) => (
  ```
  Component `DropdownMenuLabel` trong `src/components/ui/dropdown-menu.tsx` (dòng 55–60) được định nghĩa bọc từ `MenuPrimitive.GroupLabel` của thư viện `@base-ui/react/menu`. Theo quy tắc của Base UI, `GroupLabel` bắt buộc phải nằm bên trong context `<MenuPrimitive.Group>` (tức `<DropdownMenuGroup>`). Do thiếu thẻ bọc này, Base UI ném lỗi context missing.
- **Đề xuất sửa:**
  Bọc `<DropdownMenuLabel>` và các `<DropdownMenuItem>` bên trong `<DropdownMenuGroup>` trong `src/components/app-shell.tsx`:
  ```tsx
  import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger,
  } from "@/components/ui/dropdown-menu";

  // Thay đổi dòng 286-298 thành:
  <DropdownMenuContent align="end" className="min-w-36">
    <DropdownMenuGroup>
      <DropdownMenuLabel>{t("common.language")}</DropdownMenuLabel>
      {locales.map((l) => (
        <DropdownMenuItem
          key={l}
          onClick={() => setLocale(l)}
          className={cn(l === locale && "font-semibold text-primary")}
        >
          {labels[l]}
        </DropdownMenuItem>
      ))}
    </DropdownMenuGroup>
  </DropdownMenuContent>
  ```
- **Việc cần kiểm tra lại:** Click vào dropdown ngôn ngữ trên Header ở Desktop và Mobile, kiểm tra menu mở ra mượt mà, chọn JA/EN/VI không còn ném exception ra console.

---

#### P0-2: Mobile Viewport (390×844) thiếu hoàn toàn đường điều hướng (Navigation Trap)
- **Mô tả:** Trên màn hình di động (< 1024px), thanh Sidebar điều hướng bị ẩn hoàn toàn. Trên Header chỉ còn lại icon lịch nhỏ, tiêu đề trang hiện tại, badge quá hạn, nút ngôn ngữ và icon chuông chuyển đến `/notifications`. Không có nút Hamburger (Drawer/Sheet) hay thanh Bottom Navigation Bar. Người dùng mở app trên điện thoại hoàn toàn bị "kẹt" tại màn hình hiện tại, không thể chuyển sang bất kỳ màn nào trong số 24 màn (ngoại trừ các đường link trong bài viết trên Dashboard).
- **Bằng chứng:**
  - Route: `/`, `/board`, `/week`, `/settings`, `/personal-deadline`
  - Viewport: Mobile 390×844
  - Ảnh chụp: `screenshots/06-dashboard-mobile.png`, `screenshots/07-board-mobile.png`, `screenshots/08-week-mobile.png`
  - Snapshot DOM: `banner` chỉ chứa `[Trang chủ, button Ngôn ngữ, link Thông báo]`, hoàn toàn không có `button "Menu"` hoặc `nav`.
- **Nguyên nhân:**
  Trong file `src/components/app-shell.tsx` (dòng 128):
  ```tsx
  <aside className="hidden w-64 shrink-0 flex-col border-r border-border bg-sidebar lg:flex">
  ```
  Nhà phát triển chỉ định `hidden lg:flex` cho thanh sidebar nhưng quên xây dựng thành phần điều hướng thay thế cho breakpoint di động (`< lg`).
- **Đề xuất sửa:**
  Thêm một Bottom Navigation Bar cố định (`fixed bottom-0 z-30 flex h-14 w-full border-t border-border bg-card lg:hidden`) cho 4–5 route chính (`/`, `/board`, `/week`, `/group`, `/settings`) và 1 nút "Thêm" mở Sheet/Drawer danh sách màn hình con:
  ```tsx
  {/* Bottom Bar cho Mobile */}
  <nav className="fixed bottom-0 left-0 right-0 z-30 flex h-14 items-center justify-around border-t border-border bg-card/95 backdrop-blur lg:hidden">
    <Link href="/" className="flex flex-col items-center gap-0.5 text-[10px] text-muted-foreground hover:text-primary">
      <LayoutDashboard className="size-5" />
      <span>Trang chủ</span>
    </Link>
    <Link href="/board" className="flex flex-col items-center gap-0.5 text-[10px] text-muted-foreground hover:text-primary">
      <LayoutGrid className="size-5" />
      <span>Board</span>
    </Link>
    <Link href="/week" className="flex flex-col items-center gap-0.5 text-[10px] text-muted-foreground hover:text-primary">
      <CalendarDays className="size-5" />
      <span>Lịch tuần</span>
    </Link>
    <Link href="/settings" className="flex flex-col items-center gap-0.5 text-[10px] text-muted-foreground hover:text-primary">
      <Settings className="size-5" />
      <span>Cài đặt</span>
    </Link>
  </nav>
  ```
  Đồng thời thêm `pb-16 lg:pb-0` vào container nội dung chính để tránh bị thanh điều hướng che khuất nội dung dưới đáy.
- **Việc cần kiểm tra lại:** Kiểm tra trên màn hình 390×844: các mục điều hướng luôn chạm tới được, chuyển màn mượt mà, không che khuất các nút thao tác cuối trang.

---

#### P0-3: Màn `/week` (Lịch tuần) bị mất cột mốc giờ khi cuộn ngang trên Mobile
- **Mô tả:** Màn hình `/week` hiển thị bảng 7 ngày × 17 khung giờ (7:00 – 23:00) được bọc trong container `overflow-x-auto` với chiều rộng bảng cố định `min-w-[900px]`. Trên viewport 390px, chỉ có khoảng 2.5 ngày hiển thị vừa vặn. Khi người dùng vuốt sang phải để xem các ngày còn lại (Thứ Năm, Thứ Sáu, Thứ Bảy, Chủ Nhật), cột mốc giờ bên trái (`th.w-14` chứa `7:00, 8:00...`) bị cuộn mất khỏi màn hình. Người dùng không còn biết ô mình đang xem thuộc khung giờ nào. Đồng thời, bảng không có hiệu ứng đổ bóng mờ (scroll affordance) báo hiệu còn nội dung bên phải.
- **Bằng chứng:**
  - Route: `/week`
  - Viewport: Mobile 390×844
  - Ảnh chụp: `screenshots/08-week-mobile.png`
  - Số đo qua `browser_evaluate`: `clientWidth = 342px`, `scrollWidth = 900px`.
- **Nguyên nhân:**
  Trong file `src/app/week/page.tsx` (dòng 84 và dòng 103):
  ```tsx
  <th className="w-14 border-r border-border px-2 py-2 text-xs font-medium text-muted-foreground">
  ...
  <td className="border-r border-border px-2 py-1 text-right text-[11px] tabular-nums text-muted-foreground">
  ```
  Cột mốc giờ không có class `sticky left-0 bg-card z-10`.
- **Đề xuất sửa:**
  Gắn thuộc tính sticky cho cột giờ đầu tiên kèm nền và đổ bóng viền:
  ```tsx
  {/* Header cột giờ */}
  <th className="sticky left-0 z-10 w-14 border-r border-border bg-card px-2 py-2 text-xs font-medium text-muted-foreground shadow-[1px_0_0_0_var(--color-border)]">
    {t("week.hour")}
  </th>

  {/* Body cột giờ */}
  <td className="sticky left-0 z-10 border-r border-border bg-card px-2 py-1 text-right text-[11px] tabular-nums text-muted-foreground shadow-[1px_0_0_0_var(--color-border)]">
    {h}:00
  </td>
  ```
- **Việc cần kiểm tra lại:** Cuộn ngang sang Thứ Bảy / Chủ Nhật trên mobile 390px: cột giờ luôn neo chặt bên mép trái, văn bản không bị đè trong suốt.

---

#### P0-4: Giao diện Cột Ma trận Eisenhower `/board` bị chói sáng gắt trong Dark Mode
- **Mô tả:** Trong Dark Mode (`--background: oklch(0.19 0.03 195)`), các cột của Ma trận Eisenhower hiển thị với các màu nền pastel sáng rực: đỏ nhạt (`bg-red-50/50`), xanh nhạt (`bg-blue-50/50`), vàng nhạt (`bg-amber-50/50`). Độ sáng đo được của lớp nền này là `L=0.97` (gần 98% trắng sáng), biến 4 cột thành 4 khối hộp phát sáng chói lọi tương phản tiêu cực với toàn bộ nền tối của ứng dụng, gây mỏi mắt nghiêm trọng và mất hoàn toàn tính thẩm mỹ Flat Design.
- **Bằng chứng:**
  - Route: `/board`
  - Viewport: Desktop 1440×900 & Dark Mode
  - Ảnh chụp: `screenshots/07-board-dark.png`
  - Đo thực tế `browser_evaluate`: `background-color = oklab(0.971 0.012 0.004 / 0.5)` trên nền tối `oklab(0.19 ...)`.
- **Nguyên nhân:**
  Trong file `src/lib/types.ts` (dòng 121, 128, 135, 142):
  ```ts
  columnClass: "border-red-200 bg-red-50/50",
  columnClass: "border-blue-200 bg-blue-50/50",
  columnClass: "border-amber-200 bg-amber-50/50",
  columnClass: "border-slate-200 bg-slate-50/60",
  ```
  Không có class biến thể `dark:` tương ứng (ví dụ `dark:bg-red-950/20 dark:border-red-900/50`).
- **Đề xuất sửa:**
  Bổ sung biến thể dark cho cả 4 góc ma trận trong `src/lib/types.ts`:
  ```ts
  {
    value: "important_urgent",
    columnClass: "border-red-200 bg-red-50/50 dark:border-red-900/40 dark:bg-red-950/20",
    accentClass: "bg-red-500",
  },
  {
    value: "important_not_urgent",
    columnClass: "border-blue-200 bg-blue-50/50 dark:border-blue-900/40 dark:bg-blue-950/20",
    accentClass: "bg-blue-500",
  },
  {
    value: "not_important_urgent",
    columnClass: "border-amber-200 bg-amber-50/50 dark:border-amber-900/40 dark:bg-amber-950/20",
    accentClass: "bg-amber-500",
  },
  {
    value: "not_important_not_urgent",
    columnClass: "border-slate-200 bg-slate-50/60 dark:border-slate-800/40 dark:bg-slate-900/20",
    accentClass: "bg-slate-400",
  },
  ```
- **Việc cần kiểm tra lại:** Bật dark mode và truy cập `/board`: nền 4 cột dịu nhẹ, hòa hợp với nền tối, viền màu tinh tế.

---

### 3.2 P1 — Ảnh hưởng khả năng dùng

#### P1-1: Kích thước vùng bấm (Touch Target) trên Mobile vi phạm WCAG 2.5.8
- **Mô tả:** Nhiều thành phần tương tác trên di động có kích thước nhỏ hơn tiêu chuẩn tối thiểu 24×24px (WCAG 2.5.8 Target Size) và mục tiêu 44×44px của Apple/Google:
  - Header: nút ngôn ngữ cao 32px, nút chuông thông báo 32×32px.
  - Dashboard: nút "Tuần trước", "Tuần sau" cao 28px (`h-7`).
  - Màn Onboarding: các nút dot chuyển bước chỉ có kích thước 6×6px (`h-1.5 w-1.5`) — ngón tay người dùng không thể chạm chính xác vào dot này trên điện thoại thật.
- **Bằng chứng:**
  - Route: `/onboarding`, `/`, Header chung
  - Đo thực tế `browser_evaluate`: `button.langBtn = 32px`, `a.notifLink = 32×32px`, `button.Tuần trước = 28px`, `onboarding dot = 6×6px`.
  - Guideline tham chiếu ui-ux-pro-max: `touch target mobile tap size --domain ux` → *Category: Touch | Issue: Touch Target Size | Do: Use 44pt on iOS, 48dp on Android; Web 24 CSS px | Bad: w-6 h-6 buttons*.
- **Nguyên nhân:**
  - `src/app/onboarding/page.tsx:118`: `className="h-1.5 rounded-full transition-all w-1.5 bg-border"`
  - `src/components/ui/button.tsx:25`: `size="sm"` có `h-7` (28px).
- **Đề xuất sửa:**
  - Tăng vùng bấm ảo cho dot chuyển bước bằng pseudo-element hoặc padding: `className="p-2 -m-2 inline-flex items-center justify-center"` để diện tích chạm đạt tối thiểu 36×36px.
  - Trên mobile, nâng kích thước nút Header lên `size-9` (36×36px) hoặc `size-10` (40×40px).

---

#### P1-2: Ma trận Eisenhower `/board` chưa có kéo-thả (Drag & Drop) và chỉ dựa vào màu sắc
- **Mô tả:** Bảng `/board` là ma trận 4 góc kinh điển nhưng người dùng không thể kéo thả task giữa các cột. Việc di chuyển task phải thông qua một menu dropdown nhỏ `<select>` ở chân trang ("Chuyển góc nhanh"). Đồng thời, các cột phân biệt góc quan trọng/khẩn cấp chỉ dựa vào viền màu (đỏ, xanh dương, hổ phách, xám) mà thiếu icon phụ trợ trực quan (như cờ đỏ, đồng hồ, chuông cảnh báo). Điều này vi phạm nguyên tắc WCAG *Use of Color* đối với người dùng mù màu (Color Blindness).
- **Bằng chứng:**
  - Route: `/board`
  - Đọc code: `src/app/board/page.tsx:27-59` hoàn toàn không có event handler kéo thả (`onDragStart`, `onDrop`).
  - Guideline tham chiếu ui-ux-pro-max: `color only accessibility visual indicators --domain ux` → *Issue: Color Only | Do: Use icons/text in addition to color | Bad: Red border only for error | Severity: High*.
- **Đề xuất sửa:**
  - Bổ sung icon biểu tượng cạnh tiêu đề mỗi cột:
    - Góc 1 (Quan trọng & Khẩn cấp): Icon `Flame` hoặc `AlertOctagon` màu đỏ.
    - Góc 2 (Quan trọng & Không khẩn): Icon `CalendarClock` màu xanh.
    - Góc 3 (Không quan trọng & Khẩn): Icon `PhoneCall` hoặc `Zap` màu hổ phách.
    - Góc 4 (Không quan trọng & Không khẩn): Icon `Archive` hoặc `Coffee` màu xám.
  - Cân nhắc tích hợp HTML5 Drag and Drop đơn giản (`draggable`, `onDragOver`, `onDrop`) để nâng cao trải nghiệm thao tác nhanh.

---

#### P1-3: Phân cấp tiêu đề (Heading Hierarchy): Thẻ `<CardTitle>` render thẻ `<div>` thay vì Heading Semantics
- **Mô tả:** Toàn bộ hệ thống UI dùng component `<CardTitle>` (tại `/settings`, `/tasks/new`, `/login`, `/calendar`, `/alerts`, v.v.). Khi kiểm tra DOM qua `browser_evaluate`, thẻ này chỉ là một `<div>` thông thường với class `font-heading text-base`. Kết quả là trên hầu hết các màn hình, toàn bộ trang chỉ có duy nhất một thẻ `<h1>` ở `PageHeader`, không có bất kỳ thẻ con `<h2>` hay `<h3>` nào để cấu trúc các phân đoạn nội dung. Screen reader navigating bằng heading keys (phím 'H' trên NVDA/VoiceOver) không thể định vị được các khối nội dung.
- **Bằng chứng:**
  - Route: `/settings`, `/login`, `/tasks/new`
  - Kết quả evaluate: `H1: Cài đặt`, các section "Ngôn ngữ", "Hồ sơ", "Thông báo", "Dữ liệu" đều là `DIV`.
  - Code: `src/components/ui/card.tsx:35-46`: `function CardTitle({ className, ...props }: React.ComponentProps<"div">)`
- **Đề xuất sửa:**
  Cập nhật `CardTitle` trong `src/components/ui/card.tsx` để render thẻ `<h3>` hoặc `<h2>` theo mặc định (hoặc nhận prop `as="h2" | "h3"`):
  ```tsx
  function CardTitle({
    className,
    as: Component = "h3",
    ...props
  }: React.ComponentProps<"h3"> & { as?: "h2" | "h3" | "h4" | "div" }) {
    return (
      <Component
        data-slot="card-title"
        className={cn("font-heading text-base leading-snug font-medium", className)}
        {...props}
      />
    );
  }
  ```

---

#### P1-4: Bảng dữ liệu tại `/workload` và `/week` thiếu thuộc tính ngữ nghĩa (`scope="col"`, `<caption>`)
- **Mô tả:** Cả hai bảng tại `/workload` (Bảng khối lượng công việc nhóm) và `/week` (Bảng lịch tuần) sử dụng thẻ `<table>` nhưng các thẻ tiêu đề `<th>` không có thuộc tính `scope="col"`. Bảng không có `<caption>` hoặc `aria-label` mô tả nội dung. Screen reader đọc bảng dữ liệu này sẽ không thể liên kết chính xác giữa ô dữ liệu (`<td>`) và tiêu đề cột tương ứng khi người dùng di chuyển con trỏ trong bảng.
- **Bằng chứng:**
  - Route: `/workload`, `/week`
  - Đọc code: `src/app/workload/page.tsx:81-87`, `src/app/week/page.tsx:84-98`.
  - Kết quả evaluate: `ths.every(th => th.scope === null)`.
- **Đề xuất sửa:**
  Thêm `scope="col"` cho mọi `<th>` tiêu đề cột và thêm `caption` tàng hình (`sr-only`) hoặc `aria-label` cho `<table>`:
  ```tsx
  <table className="w-full text-sm" aria-label={t("workload.title")}>
    <caption className="sr-only">{t("workload.subtitle")}</caption>
    <thead>
      <tr>
        <th scope="col" className="...">...</th>
  ```

---

#### P1-5: Màn `/calendar` sử dụng input thô và Checkbox thiếu liên kết nhãn `<Label htmlFor>`
- **Mô tả:** Trong khi các màn khác đều sử dụng component chuẩn `<Input>` và `<Label htmlFor="...">`, tại màn `/calendar` (Kết nối Google Calendar), ô nhập email lại dùng thẻ `<input>` thuần với một chuỗi class Tailwind thủ công dài dòng. Các ô chọn phân loại lịch (Học, Làm thêm, CLB) dùng thẻ checkbox native `accent-[var(--primary)]` thay vì `<Checkbox>`. Khối nhãn "App sẽ đọc các sự kiện sau:" dùng thẻ `<Label>` nhưng không có `htmlFor` và không được bọc trong `<fieldset>`/`<legend>`.
- **Bằng chứng:**
  - Route: `/calendar`
  - Code: `src/app/calendar/page.tsx:139-160`.
- **Đề xuất sửa:**
  Thay thế bằng component `<Input id="gmail" />` chuẩn và gom nhóm các quyền truy cập vào thẻ `<fieldset>` có `<legend>` để tuân thủ WCAG Forms:
  ```tsx
  <fieldset className="space-y-2">
    <legend className="text-sm font-medium text-foreground">{t("calendar.permissions")}</legend>
    <div className="space-y-1.5">
      {KINDS.map((k) => (
        <label key={k} className="flex cursor-pointer items-center gap-2 text-sm">
          <input type="checkbox" checked={selected.includes(k)} onChange={() => toggle(k)} className="h-4 w-4 rounded border-input text-primary focus:ring-primary" />
          <span>{t(KIND_LABEL_KEY[k])}</span>
        </label>
      ))}
    </div>
  </fieldset>
  ```

---

### 3.3 P2 — Polish

#### P2-1: Dark Mode đã sẵn sàng Token nhưng thiếu UI Toggle
- **Mô tả:** Trong `src/app/globals.css`, bộ token biến màu Dark Mode (`.dark { --background: oklch(0.19 0.03 195); ... }`) đã được định nghĩa đầy đủ và trau chuốt. Tuy nhiên, người dùng cuối không có bất kỳ nút bấm nào trên UI (ở Header hoặc trang Cài đặt) để bật chuyển đổi chế độ Sáng/Tối.
- **Bằng chứng:** `src/app/settings/page.tsx` có các thẻ Ngôn ngữ, Hồ sơ, Khung giờ im lặng, Cao điểm, Ngân sách, Dữ liệu nhưng không có phần Cài đặt Giao diện (Theme).
- **Đề xuất sửa:** Bổ sung Switch hoặc nhóm 3 nút [Sáng / Tối / Hệ thống] tại trang `/settings` và 1 icon nút nhỏ trên Header (cạnh chuông thông báo) lưu trạng thái vào `localStorage` và class `.dark` của thẻ `<html>`.

---

#### P2-2: Xung đột giữa 2 cơ chế Focus-Visible
- **Mô tả:** Trong `src/app/globals.css:161-163`, quy tắc toàn cục đặt:
  ```css
  :focus-visible { @apply outline-2 outline-offset-2 outline-ring; }
  ```
  Trong khi đó, component `Button` và `Input` của shadcn/Base UI (`src/components/ui/button.tsx:6`) lại sử dụng:
  ```css
  outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50
  ```
  Hệ quả: Các phần tử thẻ `<a>`, `<select>`, native `<button>` khi focus bàn phím sẽ hiển thị viền outline 2px đặc màu teal có khoảng hở cách mép 2px. Còn các nút `Button` và ô `Input` lại hiển thị bóng đổ ring 3px mờ đục 50% không có khoảng hở. Hai phong cách chỉ báo focus khác nhau hoàn toàn trên cùng một màn hình làm giảm tính nhất quán thị giác.
- **Đề xuất sửa:** Thống nhất một kiểu viền focus. Nếu theo phong cách Flat Design (đã chọn), outline nét mảnh rõ ràng (`outline-2 outline-offset-2 outline-primary`) là chuẩn xác nhất, nên loại bỏ `focus-visible:ring-3` và bỏ `outline-none` để toàn bộ app dùng chung 1 kiểu viền focus.

---

#### P2-3: Layout Shift (CLS) do Skeleton `FlowGate` có chiều cao cố định `h-96`
- **Mô tả:** Trong `src/components/flow-gate.tsx:63`, khi trạng thái chưa hydrated, component hiển thị `<Skeleton className="h-96 w-full rounded-2xl" />` (chiều cao 384px). Khi hydrate xong, nội dung thực tế của các trang như Dashboard hay Chi tiết task có chiều cao từ 900px đến 1500px, đẩy toàn bộ trang giật mạnh (Layout Shift), gây cảm giác chập chờn khi tải lại trang hoặc mở trang mới.
- **Đề xuất sửa:** Điều chỉnh Skeleton loader theo kích thước gần đúng với form (khoảng `min-h-[500px]`) hoặc sử dụng layout skeleton phân khoanh (header skeleton + body cards) thay vì 1 khối đặc 384px.

---

#### P2-4: Thiếu `aria-current="step"` trên Pagination Dots của Onboarding
- **Mô tả:** Các nút chuyển bước tại màn Onboarding (`src/app/onboarding/page.tsx:116`) có `aria-label="Bước 1 / 4"` cho dot 1, `"Bước 2 / 4"` cho dot 2. Người dùng sử dụng screen reader khi duyệt qua các dot không nhận được thông tin dot nào đang là bước hiện tại (Active).
- **Đề xuất sửa:** Thêm `aria-current={i === step ? "step" : undefined}` vào thẻ button pagination dot.

---

## 4. Đánh giá hệ thống thiết kế

```
Hệ thống thiết kế: Flat Design (Phẳng, 2D, không gradient, không shadow nặng, bo góc vừa)
Font: Plus Jakarta Sans (UI & Heading), Geist Mono (Code/Mono)
Primary: Teal #0D9488 (oklch(0.63 0.11 185)) | Accent: Orange #EA580C (oklch(0.7 0.17 48))
Nền: oklch(0.985 0.006 180) | Card: Trắng | Border: oklch(0.9 0.02 185)
```

### 4.1 Màu sắc và phân cấp thị giác
- **Đánh giá:** Bảng màu tuân thủ chặt chẽ phong cách Flat Design. Màu Teal `#0D9488` mang lại cảm giác tập trung, tin cậy của một công cụ học tập; màu Cam `#EA580C` dùng làm điểm nhấn CTA và trạng thái cảnh báo rất hiệu quả.
- **Đo lường độ tương phản thực tế:**
  - `text-muted-foreground` trên nền `bodyBg`: **5.64:1** (Vượt chuẩn WCAG AA 4.5:1).
  - `text-muted-foreground` trên nền `cardBg`: **5.90:1** (Vượt chuẩn WCAG AA 4.5:1).
  - `text-foreground` trên nền `cardBg`: **12.4:1** (Độ tương phản xuất sắc).
  - Dark Mode: `text-muted-foreground` trên nền tối đạt **7.46:1**.
- **Đối chiếu UI Pro Max:**
  - Query: `"color contrast ratio text muted foreground" --domain ux`
  - Kết quả: *Category: Accessibility | Issue: Color Contrast | Do: Minimum 4.5:1 ratio for normal text | Đạt chuẩn*.

### 4.2 Typography và độ dài đa ngôn ngữ
- **Đánh giá:** Font Plus Jakarta Sans cho khả năng đọc rất tốt ở các size nhỏ (`text-xs` 12px và `text-[11px]`). Khoảng cách dòng `leading-relaxed` trên các đoạn mô tả giúp người dùng quét nhanh nội dung.
- **Vấn đề độ dài tiếng Nhật (JA):**
  - Tiếng Nhật không sử dụng dấu cách giữa các từ, độ dài ký tự kanji/kana khi hiển thị các thuật ngữ chuyên môn thường kéo dài.
  - Tại Header (`src/components/app-shell.tsx`), tiêu đề màn hình dài như `タイムブロッキング (週間予定)` hoặc `個人デッドライン (Personal Deadline)` trên màn hình di động 390px chiếm gần hết chiều ngang của Header, làm co cụm icon chuông và dropdown ngôn ngữ.
  - Trên các thẻ task nhỏ, tiêu đề tiếng Nhật bị `truncate` mất đuôi khiến sinh viên phải click vào màn chi tiết mới đọc trọn vẹn được tên task.

### 4.3 Khoảng cách, bo góc, độ sâu
- **Đánh giá:** Bán kính bo góc `--radius: 0.625rem` (10px) mang lại vẻ ngoài thân thiện, hiện đại nhưng không bị bo tròn quá mức kiểu "cartoon".
- **Độ sâu:** Hoàn toàn không lạm dụng `box-shadow` đổ bóng nặng, chỉ sử dụng đường viền `border border-border` nét đơn tinh gọn. Điều này tối ưu hóa hiệu năng render DOM và phù hợp với tiêu chí của style Flat Design trong database:
  - Query: `"flat design minimal depth border" --domain style`
  - Kết quả: *Keywords: 2D, minimalist, bold colors, no shadows, clean lines | Implementation Checklist: No shadows/gradients, Clean lines consistent*.

### 4.4 Icon và trạng thái tương tác
- **Đánh giá:** Hệ thống icon `lucide-react` được sử dụng với kích thước chuẩn `size-4` (16px) đồng đều trên toàn bộ các thanh danh mục, nút bấm và badge.
- **Điểm cần cải thiện:** Các nút icon-only (như chuông thông báo, nút đóng modal, icon chuyển tuần) trên desktop thiếu `title` tooltip native để người dùng hover biết trước chức năng.

### 4.5 Dark mode
- **Đánh giá:** Bộ token CSS OKLCH cho Dark Mode được tính toán kỹ lưỡng, tông màu nền xanh đen thẫm (`oklch(0.19 0.03 195)`) tạo cảm giác êm dịu cho mắt khi học tập ban đêm.
- **Khiếm khuyết lớn:** Cần giải quyết triệt để vấn đề các class hardcode không hỗ trợ dark mode ở màn `/board` (đã nêu tại mục P0-4) và bổ sung nút chuyển theme trên giao diện.

---

## 5. Đánh giá đa ngôn ngữ (vi / ja / en)

Ứng dụng sở hữu cơ chế đa ngôn ngữ rất ấn tượng với từ điển phẳng 412 key × 3 locale (vi, ja, en), độ phủ đạt 100%. Dữ liệu mẫu (Sample Data) trong `src/lib/sample-data.ts` tự động thay đổi nội dung task, cơ hội, sự kiện lịch tương ứng khi chuyển đổi locale.

### So sánh trực quan trên cùng màn hình Dashboard (`/`)

| Tiêu chí | Tiếng Việt (`vi`) | Tiếng Nhật (`ja`) | Tiếng Anh (`en`) |
|---|---|---|---|
| **Ảnh chụp kiểm chứng** | `screenshots/06-dashboard-desktop.png` | `screenshots/06-dashboard-ja.png` | `screenshots/06-dashboard-en.png` |
| **Tiêu đề trang** | `Trang chủ — Dashboard tuần` | `ホーム — 週間ダッシュボード` | `Home — Weekly Dashboard` |
| **Độ dài chuỗi KPI** | `148% công suất · 3 thành viên` (28 ký tự) | `稼働率 148% · メンバー 3人` (21 ký tự) | `148% capacity · 3 members` (26 ký tự) |
| **Thẻ task 3 nhiệm vụ** | Ngắt dòng 1 hàng đẹp mắt | Ký tự tượng hình dày đặc, hơi sát mép thẻ | Cân đối, khoảng trắng thoáng đãng |
| **Định dạng ngày tháng** | `DD/MM/YYYY` (ví dụ: `23/11/2026`) | `YYYY/MM/DD` (ví dụ: `2026/11/23`) | `MM/DD/YYYY` (ví dụ: `11/23/2026`) |
| **Đánh giá bố cục** | Hoàn hảo, không tràn mép | Badge độ khó/ảnh hưởng hơi co cụm | Rất thoáng, chuẩn typography |

### Điểm quan sát chi tiết:
1. **Định dạng ngày:** Hàm `formatDate` trong `src/lib/i18n/index.tsx` sử dụng `Intl.DateTimeFormat` với `LOCALE_TAGS` (`vi-VN`, `ja-JP`, `en-US`), hiển thị ngày tháng hoàn toàn chuẩn xác theo tập quán văn hóa từng quốc gia.
2. **Tràn chữ tại Sidebar:** Ở locale tiếng Nhật (`ja`), mục màn hình con số 15 `個人デッドライン (Personal Deadline)` và số 24 `ミーティング日程投票` có độ dài lớn, chữ số định danh (`15`, `24`) ở mép phải bị ép sát vào chữ tiêu đề. Khắc phục bằng cách tăng khoảng cách `gap-2` và giới hạn `truncate` cho nhãn chữ.

---

## 6. Accessibility (A11y Checklist)

| Tiêu chí | Trạng thái | Đánh giá & Bằng chứng thực tế |
|---|:---:|---|
| **Độ tương phản văn bản (Color Contrast)** | **ĐẠT** | Đo lường thực tế: `text-muted-foreground` đạt 5.64:1 (body) và 5.90:1 (card); text chính đạt > 12:1. Vượt chuẩn WCAG AA 4.5:1. |
| **Chỉ báo Focus bàn phím (Focus Visible)** | **CHƯA** | Xung đột giữa 2 hệ thống: globals dùng `outline-2 outline-offset-2` trong khi Button/Input dùng `ring-3 outline-none`. Không nhất quán. |
| **Điều hướng bàn phím (Keyboard Nav)** | **ĐẠT** | Toàn bộ các nút, link, input đều nhận được phím `Tab`, kích hoạt được bằng `Enter` / `Space`. |
| **Nhãn nút icon-only (Accessible Name)** | **CHƯA** | Nút chuông thông báo, nút điều hướng onboarding chỉ có nhãn một phần; thiếu `aria-current="step"`. |
| **Cây tiêu đề ngữ nghĩa (Heading Hierarchy)** | **CHƯA** | `<CardTitle>` render thẻ `<div>`. Toàn trang chỉ có duy nhất thẻ `<h1>`, thiếu các tầng `<h2>`, `<h3>` làm mốc điều hướng. |
| **Ngữ nghĩa Bảng dữ liệu (Semantic Tables)** | **CHƯA** | Thẻ `<th>` tại `/workload` và `/week` thiếu thuộc tính `scope="col"`; thiếu `<caption>` hoặc `aria-label`. |
| **Liên kết Nhãn Form (Form Labels)** | **CHƯA** | Màn `/calendar` dùng `<Label>` không có `htmlFor` cho nhóm quyền hạn; dùng thẻ `<input>` thô thay cho Component. |
| **Tôn trọng Giảm chuyển động (Reduced Motion)** | **ĐẠT** | `src/app/globals.css:147-156` đã khai báo đầy đủ `@media (prefers-reduced-motion: reduce)` ép thời gian animation về 0.01ms. |
| **Không phụ thuộc màu sắc đơn thuần (Color-Only)**| **CHƯA** | 4 góc ma trận Eisenhower tại `/board` chỉ dùng viền màu để phân biệt mức độ khẩn cấp, thiếu icon bổ trợ cho người mù màu. |

---

## 7. Đề xuất ưu tiên hóa

Xếp hạng theo chỉ số hiệu quả đầu tư: **(Mức độ ảnh hưởng ÷ Khối lượng công việc)**:

| Độ ưu tiên | Vấn đề | Màn liên quan | Effort | Lợi ích đạt được |
|:---:|---|---|:---:|---|
| **P0** | Sửa lỗi Crash Base UI DropdownMenu ở Header | Toàn bộ 24 màn | **S** (10 phút) | Xóa bỏ hoàn toàn lỗi crash runtime khi người dùng bấm đổi ngôn ngữ trên Header. |
| **P0** | Xây dựng Bottom Navigation Bar cho Mobile | Toàn bộ 24 màn | **M** (2 giờ) | Giải phóng người dùng di động khỏi bẫy kẹt màn hình; cho phép truy cập toàn bộ 24 màn hình. |
| **P0** | Thêm class `sticky left-0` cho cột mốc giờ ở Lịch tuần | `/week` | **S** (15 phút) | Giữ vững ngữ cảnh thời gian khi cuộn ngang 900px trên điện thoại. |
| **P0** | Thêm biến thể `dark:` cho 4 góc Ma trận Eisenhower | `/board` | **S** (15 phút) | Chống chói lóa mắt trong Dark Mode, đảm bảo tính thẩm mỹ đồng bộ. |
| **P1** | Đổi thẻ `<CardTitle>` sang render thẻ `<h3>` ngữ nghĩa | Toàn bộ app | **S** (20 phút) | Chuẩn hóa cấu trúc Heading Hierarchy cho Screen Reader và SEO. |
| **P1** | Bổ sung `scope="col"` cho bảng dữ liệu | `/workload`, `/week` | **S** (15 phút) | Đạt chuẩn WCAG Data Tables cho người khiếm thị. |
| **P1** | Thêm Icon phân biệt cho 4 góc Ma trận Eisenhower | `/board` | **S** (30 phút) | Khắc phục rào cản mù màu (Accessibility Color-Blindness). |
| **P1** | Chuẩn hóa Form và Checkbox tại màn Calendar | `/calendar` | **S** (30 phút) | Nhất quán code, liên kết `<Label htmlFor>` đầy đủ. |
| **P1** | Tăng diện tích touch target cho pagination dots | `/onboarding` | **S** (15 phút) | Người dùng ngón tay to trên mobile bấm chuyển bước dễ dàng. |
| **P2** | Thêm nút Toggle Dark Mode trên UI Cài đặt & Header | `/settings`, Header | **M** (1 giờ) | Hiện thực hóa tính năng Dark Mode đã có sẵn token. |
| **P2** | Thống nhất cơ chế Focus-Visible viền phẳng | Toàn bộ app | **S** (20 phút) | Nâng cao độ tinh tế và tính nhất quán thị giác khi dùng bàn phím. |

---

## 8. Phụ lục

### 8.1 Danh sách ảnh chụp màn hình kiểm chứng (34 ảnh)
Tất cả ảnh được lưu trữ tại đường dẫn tương đối: `.review/screenshots/`

1. `01-splash-desktop.png` — Màn hình khởi động (Splash) với biểu tượng Calendar và thanh tải.
2. `02-onboarding-desktop.png` — Màn hình Onboarding 4 bước giới thiệu tính năng.
3. `03-login-desktop.png` — Màn hình Đăng nhập trên Desktop 1440×900.
4. `03-login-mobile.png` — Màn hình Đăng nhập co giãn trên Mobile 390×844.
5. `04-calendar-desktop.png` — Màn hình Kết nối Google Calendar (OAuth mock).
6. `05-profile-desktop.png` — Màn hình Thiết lập Hồ sơ sinh viên & giờ rảnh.
7. `06-dashboard-desktop.png` — Dashboard tuần tổng quan trên Desktop (Tiếng Việt).
8. `06-dashboard-mobile.png` — Dashboard tuần trên Mobile 390×844 (bị mất Sidebar).
9. `06-dashboard-ja.png` — Dashboard tuần so sánh giao diện Tiếng Nhật (`ja`).
10. `06-dashboard-en.png` — Dashboard tuần so sánh giao diện Tiếng Anh (`en`).
11. `07-board-desktop.png` — Ma trận Eisenhower 4 cột trên Desktop.
12. `07-board-mobile.png` — Ma trận Eisenhower xếp chồng 1 cột trên Mobile.
13. `07-board-dark.png` — Ma trận Eisenhower bị chói sáng nền trong Dark Mode.
14. `08-week-desktop.png` — Lịch tuần time-blocking 7 ngày trên Desktop.
15. `08-week-mobile.png` — Lịch tuần tràn ngang 900px trên Mobile 390×844.
16. `09-priority-desktop.png` — Màn hình Chấm điểm ưu tiên công việc.
17. `10-group-desktop.png` — Màn hình Nhóm học tập và phân công thành viên.
18. `11-opportunity-desktop.png` — Màn hình Cơ hội & Hỗ trợ sinh viên.
19. `12-settings-desktop.png` — Màn hình Cài đặt hệ thống trên Desktop.
20. `12-settings-mobile.png` — Màn hình Cài đặt trên Mobile 390×844.
21. `13-task-detail-desktop.png` — Màn hình Chi tiết một task cụ thể (`t1`).
22. `14-capacity-desktop.png` — Màn hình Ngân sách thời gian & dung lượng giờ.
23. `15-personal-deadline-desktop.png` — Màn hình Hạn nộp riêng (Personal Deadline) trên Desktop.
24. `15-personal-deadline-mobile.png` — Màn hình Hạn nộp riêng trên Mobile 390×844.
25. `16-workload-desktop.png` — Bảng Khối lượng công việc nhóm (稼働率).
26. `17-quiet-hours-desktop.png` — Màn hình Cấu hình Khung giờ im lặng.
27. `18-task-new-desktop.png` — Màn hình Thêm mới / Chỉnh sửa task.
28. `19-alerts-desktop.png` — Màn hình Cảnh báo trùng deadline.
29. `20-notifications-desktop.png` — Màn hình Trung tâm thông báo.
30. `21-my-tasks-desktop.png` — Màn hình Nhiệm vụ của tôi và lịch chung.
31. `22-peak-mode-desktop.png` — Màn hình Chế độ Cao điểm mùa thi.
32. `23-extend-desktop.png` — Màn hình Xin gia hạn deadline và mẫu email 3 thứ tiếng.
33. `24-meeting-vote-desktop.png` — Màn hình Bình chọn lịch họp nhóm.
34. `error-dropdown-menu.png` — Minh chứng lỗi crash runtime Base UI DropdownMenu khi bấm trên Header.

---

### 8.2 Danh sách truy vấn `ui-ux-pro-max` đã chạy (7 truy vấn)

1. **Query:** `python search.py "mobile navigation drawer bottom bar" --domain ux`
   - *Domain:* `ux` | *Found:* 3 results
   - *Kết quả tóm tắt:*
     - Guideline: Sticky Navigation (Web) — Điều hướng cố định không được che khuất nội dung, cần bù đắp padding tương ứng (`pt-20` / `pb-16`).
     - Guideline: Back Button (Mobile) — Người dùng mong đợi nút back hoạt động dự đoán được, dùng `history.pushState()`.
2. **Query:** `python search.py "touch target mobile tap size" --domain ux`
   - *Domain:* `ux` | *Found:* 3 results
   - *Kết quả tóm tắt:*
     - Guideline: Touch Target Size (Mobile) — iOS 44pt, Android 48dp, Web 24 CSS px. Mã lỗi điển hình: `w-6 h-6 buttons` (Mức độ nghiêm trọng: Cao).
     - Guideline: Touch Spacing — Khoảng cách tối thiểu giữa 2 nút bấm là 8px (`gap-2`).
3. **Query:** `python search.py "color contrast ratio text muted foreground" --domain ux`
   - *Domain:* `ux` | *Found:* 3 results
   - *Kết quả tóm tắt:*
     - Guideline: Color Contrast (A11y) — Tỷ lệ tối thiểu 4.5:1 cho văn bản thường. Tỷ lệ 2.8:1 là không đạt.
     - Guideline: Contrast Readability — Chữ đậm trên nền sáng, tránh xám trên nền xám.
4. **Query:** `python search.py "color only accessibility visual indicators" --domain ux`
   - *Domain:* `ux` | *Found:* 3 results
   - *Kết quả tóm tắt:*
     - Guideline: Color Only (A11y) — Không truyền đạt thông tin chỉ bằng màu sắc đơn thuần. Phải bổ sung icon/text kết hợp với màu sắc.
     - Guideline: Focus Appearance — Chỉ báo focus tối thiểu viền 2px tương phản 3:1 (`outline: 2px solid currentColor; outline-offset: 2px`).
5. **Query:** `python search.py "form label htmlFor input association" --domain ux`
   - *Domain:* `ux` | *Found:* 3 results
   - *Kết quả tóm tắt:*
     - Guideline: Input Labels (Forms) — Mọi ô nhập liệu bắt buộc phải có nhãn nhìn thấy được (`<label>Email</label><input>`), không được dùng placeholder thay thế nhãn.
     - Guideline: Submit Feedback — Cung cấp trạng thái loading và phản hồi hoàn tất sau khi submit.
6. **Query:** `python search.py "flat design minimal depth border" --domain style`
   - *Domain:* `style` | *Found:* 1 result (`flat-design`)
   - *Kết quả tóm tắt:*
     - Định nghĩa: 2D, minimalist, bold colors, no shadows, clean lines, simple shapes, icon-heavy, typography-focused.
     - Checklist: Không shadows/gradients, 4-6 solid colors max, đường viền nét đơn nhất quán, viền bo góc nhỏ (0-4px hoặc vừa phải), animation tối giản 150-200ms.
7. **Query:** `python search.py "data table horizontal scroll column sticky" --domain ux`
   - *Domain:* `ux` | *Found:* 3 results
   - *Kết quả tóm tắt:*
     - Guideline: Table Handling (Responsive) — Bảng biểu rộng cần bọc `overflow-x-auto` và cố định cột neo để tránh vỡ giao diện trên thiết bị di động.

---

### 8.3 Console errors / warnings phát hiện

Trong toàn bộ quá trình duyệt qua 24 màn hình, console của trình duyệt hầu hết rất sạch (không có React Hydration Warning nào). Tuy nhiên, đã bắt được một lỗi Runtime Exception nghiêm trọng khi tương tác với component DropdownMenu ở Header:

```
[ERROR] Error: Base UI: MenuGroupContext is missing. Menu group parts must be used within <Menu.Group> or <Menu.RadioGroup>.
    at useMenuGroupRootContext (http://localhost:3000/_next/static/chunks/node_modules_@base-ui_react_menu_0xddncbrb9ljj._.js:1962:15)
    at MenuGroupLabel (http://localhost:3000/_next/static/chunks/node_modules_@base-ui_react_menu_0xddncbrb9ljj._.js:1862:230)
    at renderWithHooks (http://localhost:3000/_next/static/chunks/1daa_next_dist_compiled_react-dom_cjs_react-dom-client_development_0mp0cp_t-ezj9.js:4451:24)
    at updateForwardRef (http://localhost:3000/_next/static/chunks/1daa_next_dist_compiled_react-dom_cjs_react-dom-client_development_0mp0cp_t-ezj9.js:5745:21)
    ...
```
Lỗi này xảy ra do component `DropdownMenuLabel` trong `src/components/app-shell.tsx` thiếu thẻ cha `DropdownMenuGroup`. Đã phân tích chi tiết và đưa ra giải pháp sửa tại mục P0-1.
