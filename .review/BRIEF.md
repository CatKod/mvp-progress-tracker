# BRIEF — Đánh giá giao diện (UI/UX Review) cho MVP Progress Tracker

Bạn là **Frontend/Design reviewer**. Cursor (backend) đã code xong toàn bộ app, giờ
nhiệm vụ của bạn là **đánh giá giao diện thực tế đang chạy** và viết báo cáo.

> **Boundary tuyệt đối:** KHÔNG sửa bất kỳ file nào trong repo `D:\GitHub\mvp-progress-tracker`.
> Chỉ đọc (để tham chiếu) và tạo file báo cáo + ảnh chụp màn hình ra ngoài repo.
> Không chạy `npm run dev`, `npm run build`, `git`, hay lệnh sửa code nào.

---

## 1. Deliverable (bắt buộc tạo đúng vị trí)

| # | Đường dẫn | Nội dung |
|---|---|---|
| 1 | `D:\GitHub\mvp-progress-tracker\.review\UI-REVIEW.md` | Báo cáo đánh giá (Markdown, tiếng Việt) |
| 2 | `D:\GitHub\mvp-progress-tracker\.review\screenshots\*.png` | Ảnh chụp từng màn đã đánh giá |

`.review\` là thư mục MỚI, tự tạo. Không ghi đè file đang tồn tại.

---

## 2. Ứng dụng cần đánh giá

- **URL**: `http://localhost:3000` — dev server **đang chạy sẵn**, KHÔNG tự khởi động.
- **Stack**: Next.js 16 App Router (static export), React 19, TypeScript, Tailwind CSS v4,
  shadcn/ui trên Base UI, lucide-react.
- **Nguồn code** (chỉ đọc để hiểu context, KHÔNG sửa):
  - Design tokens: `src/app/globals.css`
  - Shell / điều hướng: `src/components/app-shell.tsx`
  - Store: `src/lib/use-tracker.ts`, domain: `src/lib/domain.ts`
  - I18n: `src/lib/i18n/vi.ts` (nguồn), `ja.ts`, `en.ts`
  - Màn hình: `src/app/*/page.tsx`

### 2.1. Đặc điểm sản phẩm (context bắt buộc)

Đây **không** phải landing page marketing. Đây là **web app productivity cho sinh viên**
làm việc nhóm (mô hình 工数管理表 / 進捗管理表 của sinh viên Nhật). Người dùng là sinh viên,
dùng để quản lý task, deadline, lịch tuần, ngân sách giờ. Ưu tiên **mật độ thông tin,
khả năng quét nhanh, đọc số liệu** hơn là "wow".

### 2.2. Hệ thống thiết kế hiện tại (sự thật, không phải đề xuất)

Đây là design system đã được chốt — hãy **đánh giá nó**, đừng đề xuất đổi nó toàn bộ
(trừ khi bạn tìm ra lý do kỹ thuật cụ thể và nêu rõ).

- **Style**: Flat Design — 2D, phẳng, không gradient, không shadow nặng, đường viền rõ, bo góc vừa (`--radius: 0.625rem`).
- **Màu**:
  - Primary (hành động chính): teal `#0D9488` → `oklch(0.63 0.11 185)`
  - Accent / CTA nhấn: orange `#EA580C` → `oklch(0.7 0.17 48)`
  - Nền: `oklch(0.985 0.006 180)`, Card trắng, Border `oklch(0.9 0.02 185)`
  - Destructive: `oklch(0.58 0.22 27)`
  - Có dark mode (`--background: oklch(0.19 0.03 195)`) — nhưng **chưa có nút bật/tắt dark mode trong UI**.
- **Font**: Jakarta Sans (`--font-jakarta`) cho sans + heading, Geist Mono cho mono.
- **Dark mode đã có token nhưng chưa có UI toggle** — đánh giá điều này.
- **Không dùng gradient, không shadow đổ mạnh** — là quy tắc thiết kế có chủ đích.
- Icon: lucide-react, size chuẩn `size-4` (16px).

### 2.3. Hệ thống i18n (3 ngôn ngữ) — đánh giá riêng

- 3 locale: **vi / ja / en**, chuyển bằng dropdown ở header (nút uppercase `VI`/`JA`/`EN`) và ở trang Cài đặt.
- **Nội dung dữ liệu mẫu cũng đa ngôn ngữ**: tên task / thành viên / cơ hội / sự kiện lịch
  đều có bản vi/ja/en riêng, đổi locale sẽ dịch lại (deadline & chỉnh sửa người dùng giữ nguyên).
- Dictionary phẳng, **412 key × 3 locale, parity 100%**.
- Lưu ở `localStorage["mvp-progress-tracker:locale"]`, tự cập nhật `<html lang>`.

**Đánh giá riêng**: độ dài chữ ở tiếng Nhật so với tiếng Việt (tiếng Nhật thường dài hơn
theo chiều ngang), khả năng chứa nội dung tiếng Nhật, hành vi của dropdown khi đổi ngôn ngữ.

### 2.4. 24 màn hình (theo sơ đồ chuyển màn `screen-flow.drawio`)

| Nhóm | Màn | Route | Nội dung |
|---|---|---|---|
| Luồng đăng nhập | 1 | `/splash` | Splash, tự chuyển theo trạng thái |
| | 2 | `/onboarding` | 4 bước giới thiệu ngắn + Skip |
| | 3 | `/login` | Email · Google · MSSV (mô phỏng) |
| | 4 | `/calendar` | OAuth mock, chọn quyền đọc lịch, import event |
| | 5 | `/profile` | Ngành, năm học, giới tính, MSSV, giờ rản |
| Chính | 6 | `/` | Dashboard tuần |
| | 7 | `/board` | Ma trận Eisenhower 4 góc |
| | 8 | `/week` | Lịch tuần time-blocking (7 ngày × khung giờ) |
| | 9 | `/priority` | Chấm điểm ưu tiên |
| | 10 | `/group` | Nhóm học tập, thành viên, giờ rản |
| | 11 | `/opportunity` | Cơ hội & hỗ trợ (học bổng, trợ cấp, parttime) |
| | 12 | `/settings` | Ngôn ngữ, hồ sơ, thông báo, xuất/nhập JSON |
| Màn con | 13 | `/tasks/detail` | Chi tiết task |
| | 14 | `/capacity` | Ngân sách giờ /ngày, /tuần |
| | 15 | `/personal-deadline` | Hạn nộp riêng (deadline − 1~2 ngày) |
| | 16 | `/workload` | Bảng khối lượng nhóm (稼働率) |
| | 17 | `/quiet-hours` | Khung giờ im lặng |
| | 18 | `/tasks/new` | Thêm/Sửa/Xóa task |
| | 19 | `/alerts` | Cảnh báo trùng deadline |
| | 20 | `/notifications` | Trung tâm thông báo |
| | 21 | `/my-tasks` | Task của tôi / lịch nhóm |
| | 22 | `/peak-mode` | Chế độ Cao điểm (ẩn task Câu lạc bộ & Sổ thích) |
| | 23 | `/extend` | Gia hạn deadline (mẫu email vi/en/ja + lịch sử) |
| | 24 | `/meeting-vote` | Bình chọn lịch họp nhóm |

### 2.5. Điều hướng (AppShell)

- Sidebar trái cố định `w-64`, chỉ hiện ở `lg:` trở lên. Chia 3 nhóm:
  **Chính** (màn 6–12), **Màn con** (13–24), **Luồng** (1–5).
  Mỗi item hiện số màn nhỏ ở cuối bên phải (`text-[10px] tabular-nums`, opacity 60%).
- Header sticky: tiêu đề màn hiện tại · badge "quá hạn" (nếu có) · dropdown ngôn ngữ · chuông thông báo có badge đếm chưa đọc.
- **Trên mobile (`< lg`): sidebar ẩn hoàn toàn.** Đây là điểm cần kiểm tra kỹ — xem có
  cách nào điều hướng trên mobile không (mở app trên viewport 390×844 và kiểm tra).
- Đáy sidebar: tên người dùng, email, link `/profile`, nút đăng xuất.

### 2.6. Gate luồng (FlowGate)

`/onboarding` → `/login` → `/calendar` → `/profile` → app. Mỗi màn kiểm tra trạng thái
trước và `router.replace()` về đúng bước trước nếu chưa đủ điều kiện. State lưu ở
`localStorage["mvp-progress-tracker:v3"]`.

---

## 3. Cách đánh giá (dùng playwright MCP — ĐÃ bật)

Playwright MCP đã có sẵn trong Antigravity. Dùng nó để:

1. `browser_navigate` tới `http://localhost:3000`
2. `browser_snapshot` để đọc cấu trúc DOM / a11y
3. `browser_take_screenshot` để chụp ảnh (lưu vào thư mục screenshots ở mục 1)
4. `browser_resize` để test các viewport: **1440×900** (desktop), **768×1024** (tablet), **390×844** (mobile)
5. `browser_console_messages` để bắt lỗi console / warning hydration
6. `browser_evaluate` nếu cần đọc computed style, contrast, kích thước

### 3.1. Cách vượt qua gate để vào app

App chặn theo luồng. Bạn có 2 lựa chọn — dùng cách nào cũng được:

- **(a) Đi qua UI thật** (khuyến nghị, vì nó cũng là trải nghiệm người dùng cần đánh giá):
  `/splash` → tự chuyển → `/onboarding` (bấm **Bỏ qua / Skip**) → `/login` (bấm **Google**
  hoặc điền email + submit) → `/calendar` (bấm **Kết nối / Connect**, đợi ~1s) →
  `/profile` (bấm **Lưu / Save**) → vào `/`.
- **(b) Nạp state mẫu bằng `browser_evaluate`** — chạy JS trong console để set
  `localStorage["mvp-progress-tracker:v3"]` rồi reload. Nếu làm cách này, bạn cần tự
  dựng JSON state hợp lệ (profile, session, calendarConnection.connected=true,
  profileCompleted=true, onboardingSeen=true, contentLocale, tasks[], members[],
  opportunities[], calendarEvents[]…). Cấu trúc state xem `src/lib/types.ts`
  (`TrackerState`) và `src/lib/sample-data.ts` (`SAMPLE_STATE`).

**Sau khi vào app, hãy chụp và đánh giá TẤT CẢ 24 màn** (màn 1–5 đánh giá trong lúc đi qua luồng).

### 3.2. Chụp ảnh

- Chụp **màn hình desktop 1440×900** cho mọi màn bạn đánh giá.
- Chụp thêm **mobile 390×844** cho ít nhất: `/` (dashboard), `/board`, `/week`,
  `/settings`, `/personal-deadline`, `/login` — vì đây là các màn có rủi ro layout cao.
- Tên file: `<screen-number>-<route-slug>-<viewport>.png` (ví dụ `06-dashboard-desktop.png`).
- Đặt tên file tiếng Anh, không dấu, không space.

---

## 4. Công cụ `ui-ux-pro-max` (ĐÃ cài, hãy dùng)

Skill nằm ở `C:\Users\kimvi\.gemini\skills\ui-ux-pro-max\`. Chạy search (Python 3 stdlib, không cần network):

```powershell
python "C:\Users\kimvi\.gemini\skills\ui-ux-pro-max\scripts\search.py" "<query>" --design-system
python "C:\Users\kimvi\.gemini\skills\ui-ux-pro-max\scripts\search.py" "<query>" --domain ux
python "C:\Users\kimvi\.gemini\skills\ui-ux-pro-max\scripts\search.py" "<query>" --domain react
python "C:\Users\kimvi\.gemini\skills\ui-ux-pro-max\scripts\search.py" "<query>" --domain color
python "C:\Users\kimvi\.gemini\skills\ui-ux-pro-max\scripts\search.py" "<query>" --domain typography
python "C:\Users\kimvi\.gemini\skills\ui-ux-pro-max\scripts\search.py" "<query>" --domain icons
python "C:\Users\kimvi\.gemini\skills\ui-ux-pro-max\scripts\search.py" "<query>" --stack html-tailwind
python "C:\Users\kimvi\.gemini\skills\ui-ux-pro-max\scripts\search.py" "<query>" --stack nextjs
```

Các domain có sẵn: `product`, `style`, `color`, `typography`, `chart`, `ux`, `landing`,
`react`, `web`, `icons`, `google-fonts`, `gsap`.

**Cách dùng đúng** (theo SKILL.md): mỗi query **một ý định chính**, 2–5 từ khóa có nghĩa
+ 1 ràng buộc hữu ích. Ví dụ:
- `"dashboard data density information hierarchy" --domain ux`
- `"calendar time grid scheduling" --domain ux`
- `"kanban column drag drop" --domain ux`
- `"task list overdue badge urgency" --domain color`
- `"vietnamese japanese text length truncation" --domain typography`
- `"rerender memo list key" --domain react`
- `"focus visible keyboard navigation" --domain ux`
- `"touch target mobile tap size" --domain ux`
- `"color contrast ratio text muted foreground" --domain ux`
- `"dashboard KPI stat card" --domain chart`

**Quy tắc bắt buộc**: khi dùng kết quả search, phải **ghi rõ** trong báo cáo:
1. Query bạn chạy.
2. Kết quả trả về (tên guideline, không diễn giải quá đà).
3. Nếu kết quả **không khớp** hoặc rỗng → nói rõ "không tìm thấy match đã xác minh" và
   dùng kiến thức chung thay vì bịa nguồn. **Không được bịa citation.**

---

## 5. Trọng tâm đánh giá (những gì cần soi kỹ nhất)

Ưu tiên theo thứ tự này:

### 5.1. Vấn đề P0 — có thể làm hỏng trải nghiệm
1. **Mobile không có đường điều hướng.** Sidebar `hidden lg:flex` → trên mobile chỉ còn header
   + chuông + dropdown ngôn ngữ. Kiểm tra thực tế: người dùng mobile làm sao sang màn 13–24?
   Nếu thật sự không có → đây là P0.
2. **Độ tương phản chữ.** `--muted-foreground: oklch(0.5 0.03 200)` trên `--background: oklch(0.985 0.006 180)`.
   Và `--muted-foreground` ở dark mode `oklch(0.72 0.02 190)`. Kiểm tra bằng computed style thật,
   đối chiếu WCAG AA (4.5:1 body text, 3:1 large text / UI component). Chú ý các chữ
   `text-xs text-muted-foreground` rất nhiều trong app.
3. **Touch target trên mobile** — icon button trong header (`size-8` = 32px), các nút nhỏ
   `h-7` / `h-6`. WCAG 2.5.8 yêu cầu 24×24 tối thiểu; 44×44 là mục tiêu thực tế.
4. **Màn `/week`** — lưới 7 ngày × khung giờ. Lưới này chắc chắn sẽ vỡ ở 390px. Kiểm tra
   overflow ngang, có scroll được không, có gợi ý affordance không.

### 5.2. Vấn đề P1 — ảnh hưởng khả năng dùng
5. **Mật độ thông tin dashboard `/`** — có đọc nhanh không? Số liệu có phân cấp thị giác rõ không?
6. **Ma trận Eisenhower `/board`** — 4 cột, dùng màu gì để phân biệt? Có dựa vào màu đơn thuần
   không (accessibility: màu đơn thuần không đủ cho người mù màu)? Có icon/nhãn text kèm theo không?
   Có kéo-thả thật không, hay chỉ chuyển góc bằng menu?
7. **Phân cấp tiêu đề (heading hierarchy)** — mỗi trang có đúng một `h1`? Các `h2/h3` có đúng
   thứ bự không? Dùng `browser_snapshot` để kiểm tra.
8. **Trạng thái rỗng (empty state)** — nếu user xoá hết task / bỏ filter, màn có hiển thị
   thông báo "chưa có gì" hợp lý không, hay trắng trơn?
9. **Bảng `/workload`, `/group`** — có dùng đúng semantic `<table>` + `scope` không? Khả năng
   đọc bằng screen reader? Có overflow-x trên mobile không?
10. **Ô nhập liệu** — đã gắn `<Label htmlFor>` chưa ở mọi chỗ? Ở `/login` và `/calendar` tôi
    thấy ô email dùng `<input>` thô với class viết tay thay vì component `Input` → kiểm tra
    xem có chỗ nào quên gắn label không.

### 5.3. Vấn đề P2 — polish
11. **Dark mode chưa có toggle** — token đã đầy đủ nhưng người dùng không bật được.
12. **Trạng thái focus** — `globals.css` có `:focus-visible { outline-2 outline-offset-2 outline-ring }`
    nhưng component `Button` của shadcn dùng `focus-visible:ring-3 focus-visible:ring-ring/50`.
    Hai hệ thống focus đang cùng tồn tại → kiểm tra xem có bị nhân đôi / không nhất quán không.
13. **Trạng thái loading** — `FlowGate` render `<Skeleton className="h-96 w-full" />` khi chưa hydrated.
    Có "layout shift" nhảy layout khi hydrate không? Đo bằng `browser_evaluate` (so sánh
    `getBoundingClientRect` trước/sau).
14. **`aria-label` trên icon-only button** — chuông thông báo, nút đóng, nút step ở onboarding
    (dot điều hướng có `aria-label` — nhưng là "Bước 1 / 4" chứ không nói là "đang ở bước 1").
15. **Độ dài chữ Nhật** — đổi sang `JA`, xem có chữ bị tràn/truncate ở sidebar, header, card
    tiêu đề task không.
16. **Số liệu** — có dùng `formatNumber` / `formatDate` theo locale không? Có chỗ nào hardcode
    format ngày kiểu `dd/MM/yyyy` không?

---

## 6. Cấu trúc báo cáo `UI-REVIEW.md` (bắt buộc theo đúng khung này)

```markdown
# Báo cáo đánh giá UI/UX — MVP Progress Tracker

> Ngày đánh giá: <ngày> · Người đánh giá: Gemini (Antigravity) · App: Next.js 16 + Tailwind v4 + shadcn/ui
> Phạm vi: 24 màn hình · Desktop 1440×900, Tablet 768×1024, Mobile 390×844

## 1. Tóm tắt điều hành
- 5–8 bullet: trạng thái tổng thể, 3 vấn đề lớn nhất, 1 điểm mạnh nổi bật.

## 2. Bảng chấm điểm theo màn hình
| # | Màn | Route | Rõ ràng | Nhất quán | Responsive | A11y | Tổng /10 | Ghi chú 1 dòng |
|---|---|---|---|---|---|---|---|---|
| 6 | Dashboard | / | | | | | | |
| ... | (đủ 24 dòng) | | | | | | | |
```

Bảng điểm 24 dòng, mỗi tiêu chí /10.

```markdown
## 3. Vấn đề theo mức độ ưu tiên

### 3.1 P0 — Chặn sử dụng
Mỗi vấn đề có: **Mô tả** · **Bằng chứng** (route + viewport + ảnh chụp đường dẫn) ·
**Nguyên nhân** (đọc từ code, nêu file + dòng) · **Đề xuất sửa** (cụ thể, kèm code snippet
Tailwind/React ngắn) · **Việc cần kiểm tra lại**.

### 3.2 P1 — Ảnh hưởng khả năng dùng
### 3.3 P2 — Polish
```

Cùng cấu trúc, ít mục hơn.

```markdown
## 4. Đánh giá hệ thống thiết kế
### 4.1 Màu sắc và phân cấp thị giác
### 4.2 Typography và độ dài đa ngôn ngữ
### 4.3 Khoảng cách, bo góc, độ sâu
### 4.4 Icon và trạng thái tương tác
### 4.5 Dark mode
(Mỗi mục: nhận xét + so sánh với guideline từ ui-ux-pro-max + kèm query đã dùng)

## 5. Đánh giá đa ngôn ngữ (vi / ja / en)
Ảnh chụp so sánh cùng 1 màn ở 3 locale. Nêu rõ chỗ nào bị tràn, bị truncate, bị lệch layout.

## 6. Accessibility
Checklist: contrast đo được (bảng số đo thật), focus visible, keyboard nav, aria-label,
heading order, semantic table, form labels, motion-reduce. Nêu cái nào ĐẠT, cái nào CHƯA.

## 7. Đề xuất ưu tiên hóa
Bảng: | Độ ưu tiên | Vấn đề | Màn liên quan | Ước lượng effort (S/M/L) | Lợi ích |
Xếp theo (impact ÷ effort).

## 8. Phụ lục
- 8.1 Danh sách ảnh chụp (đường dẫn tương đối tới thư mục screenshots)
- 8.2 Danh sách truy vấn ui-ux-pro-max đã chạy (query + domain + kết quả tóm tắt)
- 8.3 Console errors / warnings phát hiện
```

---

## 7. Ràng buộc & tiêu chí nghiệm thu

**Ràng buộc:**
- Tiếng Việt.
- **Mọi nhận định phải có bằng chứng quan sát được**: route, viewport, ảnh chụp, hoặc
  computed style đo được. Không suy đoán.
- Khi nêu nguyên nhân trong code → phải đọc file thật và trích dẫn đường dẫn + số dòng.
- Khi dùng guideline từ ui-ux-pro-max → nêu query đã chạy. Không bịa.
- Đề xuất phải **cụ thể và implementable**: nêu class Tailwind hoặc đoạn code cụ thể,
  không ghi chung chung kiểu "cải thiện responsive".
- Không đề xuất thêm thư viện mới, không đề xuất đổi stack, không đề xuất gradient/shadow
  nặng (vi phạm style Flat đã chốt).
- Ưu tiên **P0/P1** — đừng dồn hết vào P2.
- Báo cáo phải **thẳng thắn**: nếu có màn nào chưa đạt, nói rõ là chưa đạt.

**Nghiệm thu (bạn tự kiểm tra trước khi báo cáo xong):**
1. File `D:\GitHub\mvp-progress-tracker\.review\UI-REVIEW.md` tồn tại và > 200 dòng.
2. Bảng chấm điểm có **đủ 24 dòng**.
3. Có **ít nhất 15 ảnh chụp** trong `.review\screenshots\`.
4. Mục 3.1 (P0) có ít nhất 1 vấn đề thật, có bằng chứng.
5. Mục 8.2 có **ít nhất 6 truy vấn ui-ux-pro-max** đã chạy.
6. Không sửa file nào trong `src/`.
7. Có ít nhất 1 **so sánh đa ngôn ngữ** (cùng 1 màn, 3 locale).

---

## 8. Báo cáo kết quả về cho Cursor

Trả về: đường dẫn file báo cáo · số dòng · số ảnh chụp · **danh sách P0/P1 dạng bullet ngắn**
(tối đa 8 bullet, mỗi bullet 1–2 dòng, có route + vấn đề + đề xuất) · xác nhận đã chạy
truy vấn ui-ux-pro-max nào và có lỗi console nào.
