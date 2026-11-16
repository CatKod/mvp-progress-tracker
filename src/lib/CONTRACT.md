# Contract API — MVP Progress Tracker

**Đây là hợp đồng dữ liệu. KHÔNG sửa các file trong `src/lib/` và `src/components/` (trừ khi brief nói rõ).**
Logic nghiệp vụ đã viết sẵn và đã được test — chỉ cần gọi lại.

> **Thay đổi lớn (đại trùng tu 2026-11):**
> - Đã thêm hệ thống đa ngôn ngữ `vi / ja / en` trong `src/lib/i18n/`.
> - Mọi hằng số domain giờ dùng **`labelKey` / `hintKey`** (trỏ tới key i18n) thay cho
>   chuỗi `label` / `jp` / `title` / `hint` cứng.
> - `domain.ts` **không** import i18n — nó trả về *token có cấu trúc*, tầng UI dịch qua
>   `useDomainMessages()`.
> - Đã tách `buildExtensionTemplate` sang `src/lib/extension-template.ts`.
> - Đã bổ sung **màn 15 — Personal Deadline** (`/personal-deadline`).
> - **Nội dung mẫu cũng đa ngôn ngữ**: `src/lib/sample-data.ts` giữ 3 bộ mẫu
>   (`SAMPLE_CONTENT[locale]`); khi đổi locale, `resampleLocale()` dịch lại tên
>   task / thành viên / cơ hội / sự kiện lịch, **giữ nguyên** deadline, tiến độ
>   và mọi chỉnh sửa của người dùng.
> - **Store ghi đồng bộ**: mọi action ghi xuống `localStorage` ngay trong event
>   handler (không chờ effect), nên `router.push` ở ngay sau đó luôn thấy
>   state mới — `FlowGate` không đẩy ngược màn.

## 0. Hệ thống đa ngôn ngữ (BẮT BUỘC dùng)

```tsx
"use client";
import { useI18n } from "@/lib/i18n";

const { t, locale, labels, locales, setLocale, formatDate, formatDateTime, formatNumber } =
  useI18n();

t("nav.board");                        // "Task Board"
t("priority.list", { n: 12 });        // nội suy {placeholder}
formatDate("2026-11-20");             // theo locale hiện tại
```

- 3 locale: `vi` (mặc định), `ja`, `en`. Lưu ở `localStorage["mvp-progress-tracker:locale"]`.
- Dictionary gốc: `src/lib/i18n/vi.ts` (export `vi`). `en.ts` / `ja.ts` khai báo
  `Record<DictionaryKey, string>` → TypeScript bắt thiếu key lúc build.
- Key mới: thêm vào **cả 3** file, cùng thứ tự.
- **Không hardcode chuỗi hiển thị trong JSX.** Mọi nhãn phải qua `t()`.
- Kiểm tra parity: `node scripts/check-i18n-parity.cjs` (phải in `PARITY: OK`).
- **Nội dung dữ liệu cũng phải đa ngôn ngữ.** Nếu thêm task/member/cơ hội mẫu
  mới, thêm vào **cả 3** bộ trong `SAMPLE_CONTENT` (`vi` / `ja` / `en`) của
  `src/lib/sample-data.ts` — nếu không, khi đổi ngôn ngữ sẽ còn sót tiếng Việt.
- Với chuỗi do domain sinh ra (reason ưu tiên, nội dung thông báo, thông điệp cảnh báo):

```tsx
import { useDomainMessages } from "@/lib/i18n/messages";

const { priorityReason, reminderTitle, reminderBody, conflictMessage } = useDomainMessages();
```

### Hằng số domain đã đổi sang key

| Hằng | Trước | Nay |
|---|---|---|
| `PROGRESS_STATUSES[]` | `label`, `jp` | `labelKey: "status.${value}"` |
| `DIFFICULTIES[]` | `label`, `jp` | `labelKey: "difficulty.${value}"` |
| `IMPACTS[]` | `label`, `jp` | `labelKey: "impact.${value}"` |
| `QUADRANTS[]` | `title`, `jp`, `hint` | `labelKey`, `hintKey` |
| `TASK_CATEGORIES[]` | `label`, `jp` | `labelKey: "category.${value}"` |

Tra cứu nhanh: `STATUS_BY_VALUE`, `DIFFICULTY_BY_VALUE`, `IMPACT_BY_VALUE`,
`QUADRANT_BY_VALUE`, `CATEGORY_BY_VALUE`.

## 1. Trạng thái toàn cục

```tsx
"use client";
import { useTrackerApi } from "@/components/tracker-provider";

const tracker = useTrackerApi();
```

`TrackerProvider` đã bọc sẵn trong `src/app/layout.tsx` → mọi page chỉ cần gọi hook.

### State (đọc)

| Field | Kiểu | Mô tả |
|---|---|---|
| `profile` | `StudentProfile` | Hồ sơ sinh viên (màn 5) |
| `session` | `AuthSession \| null` | Phiên đăng nhập mô phỏng (màn 3) — `null` = chưa đăng nhập |
| `calendarConnection` | `CalendarConnection` | Kết nối Google Calendar mô phỏng (màn 4) |
| `onboardingSeen` | `boolean` | Đã xem onboarding (màn 2) |
| `contentLocale` | `"vi" \| "ja" \| "en"` | Ngôn ngữ của nội dung mẫu hiện tại — dùng để biết bản ghi nào còn là mẫu |
| `tasks` | `Task[]` | Toàn bộ task (kể cả đang bị ẩn bởi Peak Mode) |
| `visibleTasks` | `Task[]` | Task sau khi áp Chế độ Cao điểm — **dùng cái này để render danh sách** |
| `hiddenTasks` | `Task[]` | Task bị ẩn bởi Peak Mode (để cho user bật lại) |
| `members` | `Member[]` | Thành viên nhóm |
| `timeBudget` | `{ maxHoursPerDay: number; maxHoursPerWeek: number }` | Ngân sách thời gian (màn 14) |
| `quietHours` | `{ enabled: boolean; startHour: number; endHour: number }` | Khung giờ im lặng (màn 17) |
| `peakMode` | `{ enabled: boolean; pushedToWeekOf: string }` | Chế độ Cao điểm (màn 22) |
| `calendarEvents` | `CalendarEvent[]` | Sự kiện lịch (mô phỏng) |
| `notifications` | `AppNotification[]` | Thông báo (màn 20) |
| `meetingSlots` | `MeetingSlot[]` | Slot họp nhóm (màn 24) |
| `extensionRequests` | `ExtensionRequest[]` | Lịch sử xin gia hạn (màn 23) |
| `opportunities` | `Opportunity[]` | Cơ hội & hỗ trợ (màn 11) |
| `weekStart` | `string` | Ngày bắt đầu tuần đang xem (ISO `yyyy-mm-dd`, luôn là thứ 2) |
| `hydrated` | `boolean` | `false` lúc SSR/first render → render skeleton nếu `!hydrated` |

### Derived (đọc)

| Field | Kiểu | Mô tả |
|---|---|---|
| `workload` | `WorkloadRow[]` | Bảng khối lượng từng thành viên: `{ member, tasks, estimateTotal, capacityHours, utilization, progress }` |
| `priority` | `PriorityScore[]` | Task đã chấm điểm ưu tiên, đã sort giảm dần: `{ task, score, reason }` — `reason` là **token**, dịch bằng `priorityReason()` |
| `conflicts` | `ConflictAlert[]` | Cảnh báo trùng deadline: `{ id, taskIds, date, totalHours, kind, gapDays? }`, `kind` ∈ `"same_day" \| "too_close"` |
| `overall` | object | `{ totalTasks, estimateTotal, capacityTotal, progress, done, inProgress, blocked, notStarted, overdue, utilization, unreadNotifications }` |
| `inQuietHours` | `boolean` | Đang nằm trong khung giờ im lặng hay không |

### Actions (gọi)

```ts
// --- luồng đăng nhập (màn 1–5) ---
completeOnboarding(): void
skipOnboarding(): void
signIn(input: { provider: "email" | "google"; email: string }): void
signOut(): void
connectCalendar(input: { accountEmail: string; calendars: CalendarKind[] }): void
disconnectCalendar(): void
importCalendarEvents(events: CalendarEvent[]): void
completeProfile(): void
setContentLocale(locale: Locale): void   // dịch lại nội dung mẫu sang ngôn ngữ mới

// --- task ---
upsertTask(draft: TaskDraft): void      // thêm mới nếu draft.id undefined, sửa nếu có draft.id
removeTask(id: string): void
setTaskStatus(id: string, status: ProgressStatus): void
setTaskQuadrant(id: string, quadrant: Quadrant): void
addTimeBlock(taskId: string, block: { date: string; startHour: number; durationHours: number }): void
removeTimeBlock(taskId: string, blockId: string): void

// --- nhóm ---
upsertMember(input: { id?: string; name: string; capacityHours: number }): void
removeMember(id: string): void

// --- cài đặt ---
setWeekStart(weekStart: string): void
shiftWeek(delta: number): void          // +1 = tuần sau, -1 = tuần trước
setTimeBudget(budget: { maxHoursPerDay?: number; maxHoursPerWeek?: number }): void
setQuietHours(quiet: { enabled?: boolean; startHour?: number; endHour?: number }): void
setPeakMode(peak: { enabled?: boolean; pushedToWeekOf?: string }): void
setProfile(profile: Partial<StudentProfile>): void

// --- thông báo & tiện ích ---
refreshNotifications(): void
markNotificationRead(id: string): void
markAllNotificationsRead(): void
addExtensionRequest(input: { taskId: string; requestedDays: number; newDeadline: string; message: string; template: "vi" | "en" | "ja" }): void

// --- nhóm họp (màn 24) ---
addMeetingSlot(input: { date: string; startHour: number; durationHours: number }): void
toggleMeetingVote(slotId: string, memberId: string): void
removeMeetingSlot(slotId: string): void

// --- cơ hội (màn 11) ---
toggleOpportunitySaved(id: string): void

// --- dữ liệu ---
resetToSample(locale?: Locale): void      // mặc định "vi"
clearAll(): void
exportJson(): void
importJson(raw: string): string | null   // trả về null nếu OK, chuỗi lỗi nếu hỏng
```

### Ghi đồng bộ (quan trọng)

Mọi action dùng `update()` → ghi `localStorage` **ngay trong event handler**, rồi mới
cập nhật React state. Nhờ vậy `router.push()` ở ngay sau đó luôn thấy state mới.
`FlowGate` đọc state bằng `getState()` (ref, đồng bộ) chứ không đọc React state —
tránh trường hợp màn kế tiếp mount trước khi state render lại.

**Đừng dùng `setState` trực tiếp trong `use-tracker.ts`** — hãy dùng `update()`.

## 2. Kiểu dữ liệu (import từ `@/lib/types`)

```ts
type ProgressStatus = "not_started" | "in_progress" | "blocked" | "done";
type Difficulty = "easy" | "medium" | "hard";
type Impact = "high" | "medium" | "low";
type Quadrant = "important_urgent" | "important_not_urgent" | "not_important_urgent" | "not_important_not_urgent";
type TaskCategory = "study" | "internship" | "work" | "club" | "personal";
type CalendarKind = "class" | "work" | "club" | "other";
type OpportunityKind = "scholarship" | "subsidy" | "parttime";

interface Task {
  id: string;
  feature: string;        // 功能 — nhóm tính năng
  title: string;          // タスク
  subject: string;        // môn học / nhóm
  detail: string;         // 詳細
  deadline: string;       // 開発期限 (ISO yyyy-mm-dd)
  personalDeadline: string; // hạn nộp riêng (màn 15), sớm hơn deadline 1–2 ngày
  assignee: string;       // 担当者 — tên thành viên
  difficulty: Difficulty;
  impact: Impact;
  quadrant: Quadrant;
  estimateHours: number;  // 見積もり(h)
  status: ProgressStatus; // 進捗状況
  issues: string;         // 問題点・原因・対策
  memo: string;           // メモ
  category: TaskCategory;
  blocks: TimeBlock[];    // khung giờ đã time-block
  createdAt: string; updatedAt: string;
}

interface TimeBlock { id: string; date: string; startHour: number; durationHours: number; }

interface Member {
  id: string; name: string;
  capacityHours: number;  // 工数上限(h)
  freeSlots: TimeBlock[];
}

interface WorkloadRow {
  member: Member; tasks: Task[];
  estimateTotal: number; capacityHours: number;
  utilization: number;   // 稼働率 = estimateTotal / capacityHours
  progress: number;      // 0–1
}

interface ConflictAlert {
  id: string; taskIds: string[]; date: string;
  totalHours: number;
  kind: "same_day" | "too_close";
  gapDays?: number;       // chỉ với kind = "too_close"
}

interface PriorityScore { task: Task; score: number; reason: string; }

interface AppNotification { id: string; title: string; body: string; at: string; read: boolean; taskId?: string; muted?: boolean; }
interface MeetingSlot { id: string; date: string; startHour: number; durationHours: number; availableMemberIds: string[]; votes: string[]; }
interface ExtensionRequest { id: string; taskId: string; requestedDays: number; newDeadline: string; message: string; template: "vi" | "en" | "ja"; createdAt: string; }
interface CalendarEvent { id: string; title: string; date: string; startHour: number; durationHours: number; kind: CalendarKind; }
interface Opportunity { id: string; title: string; organization: string; kind: OpportunityKind; deadline: string; amount: string; description: string; sourceUrl: string; saved: boolean; }

interface AuthSession { provider: "email" | "google"; email: string; createdAt: string; }
interface CalendarConnection { connected: boolean; accountEmail: string; connectedAt: string; calendars: CalendarKind[]; }

interface StudentProfile {
  fullName: string; faculty: string; year: number;
  gender: "male" | "female" | "other" | "unspecified";
  studentId: string;
  onboarded: boolean;      // đã bật/tắt onboarding
  profileCompleted: boolean; // đã hoàn tất màn 5 — mở khoá các màn phía sau
}
```

## 3. Hằng số & hàm tiện ích

Từ `@/lib/types`:

```ts
PROGRESS_STATUSES: { value: ProgressStatus; labelKey: `status.${ProgressStatus}`; badgeClass: string; weight: number }[]
DIFFICULTIES: { value: Difficulty; labelKey: `difficulty.${Difficulty}` }[]
IMPACTS: { value: Impact; labelKey: `impact.${Impact}` }[]
QUADRANTS: { value: Quadrant; labelKey; hintKey; columnClass; accentClass }[]
TASK_CATEGORIES: { value: TaskCategory; labelKey: `category.${TaskCategory}` }[]
STATUS_BY_VALUE / DIFFICULTY_BY_VALUE / IMPACT_BY_VALUE / QUADRANT_BY_VALUE / CATEGORY_BY_VALUE
PEAK_MODE_HIDDEN_CATEGORIES: TaskCategory[]   // ["club", "personal"]
```

Từ `@/lib/domain`:

```ts
startOfWeek(date?: Date): string       // ISO thứ 2 của tuần chứa date
toISODate(d: Date): string
fromISODate(iso: string): Date
addDays(iso: string, days: number): string
addWeeks(iso: string, weeks: number): string
weekDays(weekStart: string): string[]   // 7 ngày, index 0 = thứ 2
formatDateVi(iso: string): string       // dd/mm/yyyy
formatDateShort(iso: string): string    // dd/mm
weekdayLabel(iso: string, locale?: Locale): string   // "T2".."CN" / "月".."日" / "Mon".."Sun"
WEEKDAY_LABELS_VI: string[]
daysUntil(iso: string, from?: Date): number
isOverdue(task: Task): boolean
effectiveDeadline(task: Task): string   // personalDeadline || deadline
buildWorkload(tasks: Task[], members: Member[]): WorkloadRow[]
statusWeight(task: Task): number
deriveQuadrant(task: Pick<Task,"difficulty"|"impact"|"deadline">): Quadrant
computePriority(tasks: Task[]): PriorityScore[]           // reason = token
detectConflicts(tasks: Task[], closeDays?: number): ConflictAlert[]
applyPeakMode(state: TrackerState): Task[]
hiddenByPeakMode(state: TrackerState): Task[]
blocksForDate(blocks: TimeBlock[], date: string): TimeBlock[]
weeklyBlockedHours(blocks: TimeBlock[], weekStart: string): number
budgetStatus(state: TrackerState): { dayHours; weekHours; overDay; overWeek }
generateReminders(tasks: Task[], withinDays?: number): { taskId; title; body }[]  // title/body = token
isWithinQuietHours(quiet: QuietHours, hour: number): boolean
filterOpportunities(list: Opportunity[], kind: OpportunityKindFilter, savedOnly: boolean): Opportunity[]
```

Từ `@/lib/extension-template`:

```ts
buildExtensionTemplate(task: Task, requestedDays: number, template: "vi"|"en"|"ja"): { subject: string; body: string }
renderExtensionTemplate = buildExtensionTemplate
```

## 4. Component dùng chung (ĐÃ CÓ, không cần viết lại)

| Import | Từ | Dùng cho |
|---|---|---|
| `PageHeader` | `@/components/page-header` | `<PageHeader screenNo={7} title={t("nav.board")} description={t("board.subtitle")} actions={<>...</>} />` |
| `StatCard` | `@/components/stat-card` | `<StatCard label="..." value={...} hint="..." tone="good\|warn\|bad\|default" icon={<X className="h-4 w-4"/>} />` |
| `StatusBadge` | `@/components/status-badge` | `<StatusBadge status={task.status} />` |
| `TaskCard` | `@/components/task-card` | `<TaskCard task={task} href={`/tasks/detail?id=${task.id}`} showQuadrant />` hoặc `<TaskCard task={task} onOpen={(t)=>...} />` |
| `ComingSoon` | `@/components/coming-soon` | `<ComingSoon screenNo={11} title={t("nav.opportunity")} description={...} />` |
| `FlowGate` | `@/components/flow-gate` | Bọc màn theo luồng: `<FlowGate require="profileCompleted">...</FlowGate>` |

UI components (shadcn, đã cài): `button`, `card`, `badge`, `dialog`, `input`, `label`, `select`, `table`, `textarea`, `progress`, `tabs`, `separator`, `dropdown-menu`, `avatar`, `sheet`, `skeleton`, `tooltip`.
Dùng `cn` từ `@/lib/utils`.

## 5. Quy tắc giao diện

- Tailwind v4, màu chủ đạo **teal** (`--primary` = `oklch(0.63 0.11 185)` ≈ `#0D9488`), nhấn **cam** (`--accent`).
- Font: `Plus_Jakarta_Sans` (biến `--font-jakarta`). Nền `bg-background`, thẻ `bg-card`, bo góc `rounded-lg`.
- **Không hardcode chuỗi hiển thị** — dùng `t()` / `t(labelKey)`.
- Mọi thao tác ghi vào state đều tự lưu localStorage (không cần thêm code lưu). Khoá: `mvp-progress-tracker:v3`.
- Dùng `<Select>` của shadcn với `value`/`onValueChange` (Base UI, không dùng `defaultValue` cho form).
- Nếu `!hydrated` → render `<Skeleton className="h-40 w-full" />`.
- Không dùng emoji trong UI. Icon dùng `lucide-react`.
- Route có query param phải bọc trong `<Suspense>` (static export): `/tasks/detail?id=`, `/tasks/new?edit=`.

## 6. Luồng chuyển màn (theo `screen-flow.drawio`)

```
/splash → /onboarding → /login → /calendar → /profile → /            (màn 1 → 6)
                                                                     Trang chủ
  ├→ /week (8) → /capacity (14)
  ├→ /priority (9) → /personal-deadline (15) → /notifications (20)
  ├→ /group (10) → /workload (16) → /my-tasks (21) → /meeting-vote (24)
  ├→ /opportunity (11)
  ├→ /settings (12) → /quiet-hours (17), /peak-mode (22)
  └→ /alerts (19) → /extend (23)
                     /notifications (20)
```

`FlowGate` chặn theo trạng thái:

| `require` | Điều kiện | Màn |
|---|---|---|
| `onboardingSeen` | `onboardingSeen === true` | 3 |
| `session` | + `session !== null` | 4 |
| `calendarConnected` | + `calendarConnection.connected` | 5 |
| `profileCompleted` | + `profile.profileCompleted` | 6+ |
