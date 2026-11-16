# MVP Progress Tracker

Ứng dụng theo dõi MVP theo **工数管理表 (bảng quản lý công số)** và **進捗管理表 (bảng quản lý tiến độ)** —
mô hình quản lý dự án được sinh viên Nhật sử dụng, hỗ trợ **tiếng Việt / 日本語 / English**.

## Tính năng

Đầy đủ **24 màn hình** theo sơ đồ chuyển màn `screen-flow.drawio`, nhưng được
điều hướng theo **câu chuyện** chứ không phải theo số màn.

### Luồng câu chuyện (thay cho "24 mục menu")

Vấn đề mà bản 15-phút-prototype tạo ra: sidebar liệt kê phẳng 24 màn, người
dùng mới vào app không biết phải bấm đâu. Kiến trúc mới:

    10|### Màn 0 — Bắt đầu (dẫn dắt lần đầu)

Sau khi hoàn tất hồ sơ (màn 5), app **không** đẩy thẳng vào Dashboard. Màn
`/start` hỏi đúng một câu — *"Bạn muốn bắt đầu từ đâu?"* — với 3 kịch bản:

| Kịch bản | Dẫn tới |
|---|---|
| Xếp lịch tuần của tôi | `/week` |
| Phân loại việc của tôi | `/board` |
| Theo dõi nhóm của tôi | `/group` |

Có nút **Bỏ qua** → vào Dashboard. Màn này chỉ hiện **một lần** (cờ
`startCompleted` trong store).

### Điều hướng theo 5 nhóm (11 điểm vào)

Sidebar không liệt kê màn hình — nó liệt kê **nhóm** và **điểm vào**:

| Nhóm | Mục |
|---|---|
| **Hôm nay** | Trang chủ · Đánh giá & Ưu tiên · Lịch tuần |
| **Việc của tôi** | Task Board · Task của tôi · Hạn nộp riêng |
| **Nhóm** | Nhóm học tập · Cơ hội & Hỗ trợ |
| **Theo dõi** | Cảnh báo deadline · Trung tâm Thông báo |
| **Cài đặt** | Cài đặt |

Cấu hình nằm ở `src/lib/navigation.ts` (`STORY_NAV`, `MOBILE_NAV`,
`ALL_SCREENS`, `CONTEXT_LINKS`).

### Ba tầng điều hướng

1. **Điểm vào theo nhóm** — sidebar (desktop) / bottom nav + hamburger (mobile).
2. **"Bước tiếp theo"** — mỗi trạng thái của người dùng chỉ ra **một** hành
   động tiếp theo, hiển thị đầu Dashboard (`src/components/next-step-card.tsx`):
   task trễ hạn → soạn email gia hạn; trùng hạn → xem cảnh báo; quá tải →
   ngân sách thời gian; chưa xếp lịch → xếp lịch tuần; chưa phân loại → Task Board.
3. **Điểm vào theo ngữ cảnh** — 11 màn chuyên sâu (13–24) mở từ nội dung,
   không phải từ menu: click task → chi tiết, click nhóm → bảng khối lượng +
   bình chọn lịch họp, click task quá hạn → gia hạn deadline. Xem `CONTEXT_LINKS`.

Toàn bộ 24 màn vẫn tồn tại, truy cập được qua sheet **"Tất cả màn hình"**
(bottom nav, mobile) — nơi dành cho người đã biết app.

### Luồng đăng nhập (màn 1–5)

| # | Màn hình | Nội dung |
|---|---|---|
| 1 | Splash | Màn hình khởi động, tự chuyển theo trạng thái |
| 2 | Onboarding | 4 bước giới thiệu ngắn (không giải thích tính năng) |
| 3 | Đăng nhập / Đăng ký | Email · Google · MSSV — mô phỏng, lưu cục bộ |
| 4 | Kết nối Google Calendar | OAuth mô phỏng, chọn loại lịch cần quyền đọc |
| 5 | Hồ sơ sinh viên | Ngành, năm học, giới tính, MSSV, giờ rản |

Sau màn 5 → màn 0 (`/start`) → app. `FlowGate` chặn theo thứ tự này.

### Màn hình chính (màn 6–12)

| # | Màn hình | Nội dung |
|---|---|---|
| 6 | Trang chủ — Dashboard tuần | Tổng quan task, deadline sắp tới, top 3 nhiệm vụ ưu tiên, ngân sách thời gian |
| 7 | Task Board | Ma trận Eisenhower 4 góc, chuyển góc nhanh |
| 8 | Lịch tuần — Time-blocking | Bảng 7 ngày × khung giờ, time-blocking task, sự kiện lịch |
| 9 | Đánh giá & Ưu tiên | Chấm điểm ưu tiên theo deadline / độ khó / mức ảnh hưởng |
| 10 | Nhóm học tập | Thành viên, 工数上限 (giờ rản), bảng khối lượng |
| 11 | Cơ hội & Hỗ trợ | Học bổng, trợ cấp, việc làm thêm — lọc & lưu |
| 12 | Cài đặt | Ngôn ngữ, hồ sơ, thông báo, xuất / nhập JSON |

### Màn hình chuyên sâu (màn 13–24)

Các màn này **không** nằm trong sidebar — mở theo ngữ cảnh.

| # | Màn hình | Nội dung |
|---|---|---|
| 13 | Chi tiết Task | Đổi trạng thái, góc Eisenhower, vấn đề & ghi chú |
| 14 | Ngân sách thời gian | Giờ tối đa / ngày, / tuần |
| 15 | Personal Deadline | Hạn nộp riêng sớm hơn deadline chính thức 1–2 ngày — màn riêng `/personal-deadline` |
| 16 | Bảng khối lượng nhóm | 稼働率 (công suất) từng thành viên |
| 17 | Khung giờ im lặng | Quiet Hours — tạm tắt thông báo theo khung giờ |
| 18 | Thêm / Sửa / Xóa Task | Đặt hạn nộp riêng, tự suy ra góc Eisenhower |
| 19 | Cảnh báo trùng deadline | Phát hiện task trùng ngày nộp hoặc sát giờ |
| 20 | Trung tâm Thông báo | Nhắc việc theo Personal Deadline |
| 21 | Task của tôi / Lịch nhóm | Danh sách việc được giao, ngân sách cá nhân |
| 22 | Chế độ Cao điểm | Ẩn / đẩy lùi task Câu lạc bộ & Sở thích |
| 23 | Gia hạn deadline | Template email xin gia hạn (Việt / Anh / Nhật) + lịch sử |
| 24 | Bình chọn lịch họp nhóm | Đề xuất khung giờ, thành viên bỏ phiếu |

## Đa ngôn ngữ

- 3 locale: **Tiếng Việt / 日本語 / English**, chuyển bằng nút ở header hoặc trong Cài đặt.
- Dictionary phẳng (`vi.ts` là nguồn, `ja.ts` / `en.ts` khai báo `Record<DictionaryKey, string>` → build bắt thiếu key).
  Kiểm tra parity: `node scripts/check-i18n-parity.cjs`.
- Lưu ở `localStorage["mvp-progress-tracker:locale"]`, tự cập nhật `<html lang>`.
- Domain layer không chứa chuỗi hiển thị — nó sinh *token có cấu trúc* và tầng UI dịch qua `useDomainMessages()`.
- **Nội dung dữ liệu cũng đa ngôn ngữ**: khi đổi locale, tên task / thành viên / cơ hội /
  sự kiện lịch mẫu được dịch lại theo `SAMPLE_CONTENT` (`vi` / `ja` / `en`) trong
  `src/lib/sample-data.ts`. Deadline, tiến độ và mọi chỉnh sửa của người dùng được giữ nguyên.

## Công nghệ

- Next.js 16 (App Router, static export) · TypeScript · Tailwind CSS v4 · shadcn/ui (Base UI) · lucide-react
- Lưu trữ cục bộ bằng `localStorage` — không cần server, không cần backend
- Toàn bộ logic nghiệp vụ nằm ở `src/lib/` (types · domain · use-tracker · i18n)

## Chạy local

```bash
npm install
npm run dev
```

Mở http://localhost:3000 — lần chạy đầu sẽ đi qua luồng màn 1 → 5 → 0.
Bấm **Cài đặt → Khôi phục dữ liệu mẫu** để nạp lại đầy đủ task/thành viên mẫu.

## Cấu trúc

```
src/
├─ app/                    # 28 route (24 màn + /start + layout + not-found)
├─ components/
│  ├─ ui/                  # shadcn/ui
│  ├─ app-shell.tsx        # Sidebar 5 nhóm + bottom nav mobile + sheet "Tất cả màn hình"
│  ├─ flow-gate.tsx        # Chặn truy cập theo luồng nghiệp vụ (màn 1 → 5 → 0 → app)
│  ├─ next-step-card.tsx   # Gợi ý "Bước tiếp theo" — luôn đúng một hành động
│  ├─ context-links.tsx    # Điểm vào theo ngữ cảnh ("Xem thêm")
│  ├─ tracker-provider.tsx # React context cho state
│  └─ page-header · stat-card · task-card · status-badge · coming-soon
├─ lib/
│  ├─ types.ts             # Domain model
│  ├─ domain.ts            # Hàm nghiệp vụ thuần (ưu tiên, xung đột, workload…)
│  ├─ navigation.ts        # Cấu hình điều hướng theo câu chuyện
│  ├─ extension-template.ts# Mẫu email xin gia hạn 3 ngôn ngữ
│  ├─ use-tracker.ts       # Store hook + localStorage
│  ├─ sample-data.ts       # Dữ liệu mẫu
│  ├─ i18n/                # vi.ts · ja.ts · en.ts · index.tsx · messages.ts
│  └─ CONTRACT.md          # Hợp đồng API cho giao diện
```

## Nguồn

Bám theo sơ đồ chuyển màn hình `screen-flow.drawio` và sheet
「ソリューションインタビュー項目 / MVP(Phase2)開発進捗管理シート」.
