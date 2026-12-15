/**
 * Hệ thống đa ngôn ngữ — Việt (vi) ・ Nhật (ja) ・ Anh (en).
 *
 * Kiến trúc: dictionary phẳng dạng key `a.b.c`. Mỗi ngôn ngữ là một object
 * có đúng cùng bộ key với `vi` (ngôn ngữ gốc). `en.ts` và `ja.ts` được khai
 * báo `Record<DictionaryKey, string>` để TypeScript bắt thiếu key lúc build.
 */

/** Các ngôn ngữ được hỗ trợ. */
export const LOCALES = ["vi", "ja", "en"] as const;

export type Locale = (typeof LOCALES)[number];

/** Mã ISO-4217 để format ngày/giờ theo ngôn ngữ. */
export const LOCALE_TAGS: Record<Locale, string> = {
  vi: "vi-VN",
  ja: "ja-JP",
  en: "en-US",
};

export const LOCALE_LABELS: Record<Locale, string> = {
  vi: "Tiếng Việt",
  ja: "日本語",
  en: "English",
};

/** Tên ngôn ngữ bản địa, dùng cho thuộc tính `lang` của `<html>`. */
export const LOCALE_HTML_LANG: Record<Locale, string> = {
  vi: "vi",
  ja: "ja",
  en: "en",
};

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}

/** Dictionary gốc — khai báo toàn bộ key của app. */
export const vi = {
  // ------------------------------------------------------------ app ----
  "app.name": "Quản lý Thời gian",
  "app.tagline": "Theo dõi MVP theo 工数管理表 / 進捗管理表",
  "app.loading": "Đang tải dữ liệu…",

  // --------------------------------------------------------- common ----
  "common.save": "Lưu",
  "common.cancel": "Huỷ",
  "common.delete": "Xóa",
  "common.edit": "Sửa",
  "common.add": "Thêm",
  "common.close": "Đóng",
  "common.back": "Quay lại",
  "common.next": "Tiếp",
  "common.prev": "Trước",
  "common.confirm": "Xác nhận",
  "common.hours": "giờ",
  "common.tasks": "task",
  "common.days": "ngày",
  "common.none": "Không có",
  "common.all": "Tất cả",
  "common.today": "Hôm nay",
  "common.week": "Tuần",
  "common.weekPrev": "Tuần trước",
  "common.weekNext": "Tuần sau",
  "common.hoursShort": "h",
  "common.overdue": "Trễ hạn",
  "common.empty": "Chưa có dữ liệu",
  "common.language": "Ngôn ngữ",
  "common.screen": "Màn hình #{no}",
  "common.yes": "Có",
  "common.no": "Không",
  "common.optional": "tuỳ chọn",
  "common.required": "bắt buộc",
  "common.copy": "Sao chép",
  "common.copied": "Đã sao chép",
  "common.filter": "Lọc",
  "common.search": "Tìm kiếm",

  // ----------------------------------------------------------- nav ----
  /** Nhóm điều hướng theo câu chuyện (thay cho "màn chính / màn con / luồng"). */
  "nav.group.today": "Hôm nay",
  "nav.group.mine": "Việc của tôi",
  "nav.group.group": "Hệ thống",
  "nav.group.track": "Theo dõi",
  "nav.group.system": "Cài đặt",
  "nav.menu": "Mở menu",
  "nav.allScreens": "Tất cả màn hình",
  "nav.allScreensHint":
    "Toàn bộ màn hình của app. Dành cho khi bạn đã biết app và muốn tới thẳng một màn.",
  "nav.related": "Xem thêm",
  "nav.dashboard": "Trang chủ",
  "nav.board": "Task Board",
  "nav.week": "Lịch tuần",
  "nav.priority": "Đánh giá & Ưu tiên",
  "nav.group": "Nhóm học tập",
  "nav.opportunity": "Cơ hội & Hỗ trợ",
  "nav.settings": "Cài đặt",
  "nav.taskDetail": "Chi tiết Task",
  "nav.taskEdit": "Thêm / Sửa Task",
  "nav.alerts": "Cảnh báo deadline",
  "nav.notifications": "Trung tâm Thông báo",
  "nav.myTasks": "Task của tôi",
  "nav.capacity": "Ngân sách thời gian",
  "nav.personalDeadline": "Hạn nộp riêng",
  "nav.workload": "Bảng khối lượng",
  "nav.extend": "Gia hạn deadline",
  "nav.quietHours": "Khung giờ im lặng",
  "nav.peakMode": "Chế độ Cao điểm",
  "nav.meetingVote": "Bình chọn lịch họp",
  "nav.profile": "Hồ sơ sinh viên",
  "nav.logout": "Đăng xuất",

  // -------------------------------------------------------- screens ----
  "screen.splash.title": "Quản lý Thời gian",
  "screen.splash.subtitle": "Ứng dụng theo dõi MVP cho sinh viên",
  "screen.onboarding.title": "Chào mừng bạn",
  "screen.onboarding.subtitle": "Bốn bước để bắt đầu",
  "screen.login.title": "Đăng nhập",
  "screen.login.subtitle": "Dùng tài khoản để theo dõi MVP của nhóm.",
  "screen.calendar.title": "Kết nối Google Calendar",
  "screen.calendar.subtitle": "Lấy lịch học, lịch làm thêm và lịch CLB.",
  "screen.profile.title": "Hồ sơ sinh viên",
  "screen.profile.subtitle": "Thông tin cơ bản để tính ngân sách thời gian.",

  // ----------------------------------------------------------- start ----
  /** Màn 0 — dẫn dắt lần đầu, hỏi người dùng muốn làm gì trước. */
  "start.title": "Bạn muốn bắt đầu từ đâu?",
  "start.subtitle":
    "Chọn việc bạn cần làm trước. Bạn có thể đổi ý bất cứ lúc nào — sau khi vào ứng dụng, thanh bên sẽ cung cấp đầy đủ các màn hình chính.",
  "start.scenario.plan.title": "Xếp lịch tuần của tôi",
  "start.scenario.plan.body":
    "Gán từng task vào khung giờ cụ thể trong tuần để biết bạn đã cam kết bao nhiêu giờ.",
  "start.scenario.plan.cta": "Mở Lịch tuần",
  "start.scenario.triage.title": "Phân loại việc của tôi",
  "start.scenario.triage.body":
    "Xếp task vào ma trận Eisenhower để biết việc nào quan trọng, việc nào có thể để sau.",
  "start.scenario.triage.cta": "Mở Task Board",
  "start.scenario.team.title": "Theo dõi nhóm của tôi",
  "start.scenario.team.body":
    "Xem giờ rảnh của từng thành viên, khối lượng công việc và bầu lịch họp chung.",
  "start.scenario.team.cta": "Mở Nhóm học tập",
  "start.skip": "Bỏ qua, vào Trang chủ",
  "start.hint": "Sau khi vào app, bạn luôn có thể mở các màn khác từ thanh bên.",

  // ------------------------------------------------------ next step ----
  /** Gợi ý "bước tiếp theo" — luôn chỉ đúng một hành động, không nhiều lựa chọn. */
  "next.label": "Bước tiếp theo",
  "next.overdue.title": "Bạn có task đã trễ hạn",
  "next.overdue.body":
    "Soạn sẵn email xin gia hạn trước khi gửi cho giảng viên — chỉ mất một phút.",
  "next.overdue.cta": "Soạn email gia hạn",
  "next.conflict.title": "Có nhiều task cùng hạn",
  "next.conflict.body":
    "App phát hiện các task sát hạn nhau. Xem lại để phân bổ lại trước khi quá tải.",
  "next.conflict.cta": "Xem cảnh báo trùng hạn",
  "next.overload.title": "Khối lượng công việc vượt ngân sách thời gian",
  "next.overload.body":
    "Tổng ước tính đang nhiều hơn giờ rảnh của nhóm. Điều chỉnh ngân sách hoặc chia việc.",
  "next.overload.cta": "Mở ngân sách thời gian",
  "next.empty.title": "Chưa có task nào",
  "next.empty.body":
    "Thêm task đầu tiên để bắt đầu theo dõi. Chỉ cần tên và deadline — phần còn lại app tính giúp.",
  "next.empty.cta": "Thêm task đầu tiên",
  "next.schedule.title": "Còn task chưa xếp lịch",
  "next.schedule.body":
    "Gán khung giờ cụ thể cho các task chưa có lịch để biết tuần này bạn cam kết bao nhiêu giờ.",
  "next.schedule.cta": "Xếp lịch tuần",
  "next.sort.title": "Có task chưa được phân loại",
  "next.sort.body":
    "Đưa task vào ma trận Eisenhower để biết việc nào quan trọng, việc nào có thể để sau.",
  "next.sort.cta": "Phân loại task",
  "next.priority.title": "Xem thứ tự ưu tiên hôm nay",
  "next.priority.body":
    "App đã xếp hạng các task theo deadline, độ khó và mức ảnh hưởng. Bắt đầu từ task đầu tiên.",
  "next.priority.cta": "Xem ưu tiên",
  "next.done.title": "Tuần này bạn đã xong hết",
  "next.done.body":
    "Không còn task đang hoạt động. Xem lại nhóm hoặc tận hưởng lịch trống.",
  "next.done.cta": "Xem nhóm học tập",

  // ------------------------------------------------------ onboarding ----
  "onboarding.step": "Bước {n} / {total}",
  "onboarding.1.title": "Theo dõi task theo Ma trận Eisenhower",
  "onboarding.1.body":
    "Mọi task được xếp vào một trong bốn góc: quan trọng / khẩn cấp, để bạn biết việc nào cần làm ngay.",
  "onboarding.2.title": "Xếp lịch theo tuần",
  "onboarding.2.body":
    "Time-blocking: gán task vào khung giờ cụ thể trong tuần để biết mình đã cam kết bao nhiêu giờ.",
  "onboarding.3.title": "Cảnh báo trùng deadline",
  "onboarding.3.body":
    "Khi nhiều task cùng hạn hoặc quá sát nhau, app cảnh báo trước để bạn giảm tải kịp.",
  "onboarding.4.title": "Chế độ Cao điểm và Quiet Hours",
  "onboarding.4.body":
    "Khi quá tải, ẩn task Câu lạc bộ và Sở thích; tạm tắt thông báo trong khung giờ im lặng.",
  "onboarding.skip": "Bỏ qua",
  "onboarding.next": "Tiếp tục",
  "onboarding.finish": "Bắt đầu sử dụng",

  // ---------------------------------------------------------- login ----
  "login.email": "Email",
  "login.password": "Mật khẩu",
  "login.studentId": "Mã số sinh viên",
  "login.emailPlaceholder": "ban@example.com",
  "login.passwordPlaceholder": "Tối thiểu 6 ký tự",
  "login.submit": "Đăng nhập",
  "login.register": "Đăng ký",
  "login.orContinue": "hoặc tiếp tục bằng",
  "login.google": "Google",
  "login.mockNotice":
    "Đây là bản demo chạy hoàn toàn trên trình duyệt — thông tin đăng nhập chỉ được lưu cục bộ.",
  "login.errorEmail": "Vui lòng nhập email hợp lệ.",
  "login.errorPassword": "Mật khẩu cần ít nhất 6 ký tự.",
  "login.errorStudentId": "Mã số sinh viên cần ít nhất 6 ký tự.",
  "login.hasAccount": "Đã có tài khoản? Đăng nhập",
  "login.noAccount": "Chưa có tài khoản? Đăng ký",

  // ------------------------------------------------------- calendar ----
  "calendar.connect": "Kết nối",
  "calendar.connecting": "Đang kết nối…",
  "calendar.connected": "Đã kết nối",
  "calendar.disconnect": "Ngắt kết nối",
  "calendar.permissions": "App sẽ đọc các sự kiện sau:",
  "calendar.p1": "Lịch học (giảng viên, phòng học)",
  "calendar.p2": "Lịch làm thêm",
  "calendar.p3": "Lịch Câu lạc bộ",
  "calendar.imported": "Đã nhập {n} sự kiện vào lịch tuần.",
  "calendar.empty": "Chưa có sự kiện nào được đồng bộ.",
  "calendar.mockNotice":
    "Bản demo không gọi tới Google. Dữ liệu lịch được mô phỏng để bạn thử giao diện.",

  // -------------------------------------------------------- profile ----
  "profile.fullName": "Họ tên",
  "profile.faculty": "Ngành học",
  "profile.year": "Năm học",
  "profile.gender": "Giới tính",
  "profile.studentId": "Mã số sinh viên",
  "profile.gender.male": "Nam",
  "profile.gender.female": "Nữ",
  "profile.gender.other": "Khác",
  "profile.gender.unspecified": "Không muốn nêu",
  "profile.freeSlots": "Khung giờ rảnh",
  "profile.freeSlotsHint": "Khai báo số giờ bạn có thể dành cho nhóm mỗi tuần.",
  "profile.capacityHours": "Giờ rảnh mỗi tuần",
  "profile.save": "Lưu hồ sơ",
  "profile.saved": "Đã lưu hồ sơ.",
  "profile.complete": "Hoàn tất hồ sơ",

  // ------------------------------------------------------ dashboard ----
  "dash.greeting": "Xin chào {name}",
  "dash.greetingDefault": "Xin chào bạn",
  "dash.subtitle":
    "Tổng quan công việc trong tuần, deadline sắp tới và 3 nhiệm vụ quan trọng nhất.",
  "dash.weekStrip": "Tuần đang xem",
  "dash.progress": "Tiến độ MVP",
  "dash.progressHint": "{done}/{total} task hoàn thành",
  "dash.estimate": "Tổng ước tính",
  "dash.estimateHint": "{pct}% công suất · {members} thành viên",
  "dash.overdue": "Task trễ hạn",
  "dash.overdueNone": "Không có task trễ hạn",
  "dash.overdueSome": "Cần xử lý ngay",
  "dash.conflicts": "Cảnh báo trùng deadline",
  "dash.conflictsHint": "{blocked} task đang bị chặn",
  "dash.top3": "3 nhiệm vụ quan trọng nhất",
  "dash.top3Empty": "Chưa có task nào đang hoạt động.",
  "dash.dueSoon": "Deadline sắp tới",
  "dash.dueSoonEmpty": "Không có deadline trong 7 ngày tới.",
  "dash.budget": "Ngân sách thời gian",
  "dash.budgetWeek": "Ước tính trong tuần",
  "dash.budgetProgress": "Tiến độ tổng thể",
  "dash.allTasks": "Tất cả task",
  "dash.viewBoard": "Xem Task Board",
  "dash.addTask": "Thêm task",
  "dash.priorityScore": "Điểm ưu tiên {score}",

  // ---------------------------------------------------------- board ----
  "board.subtitle":
    "Phân loại công việc theo ma trận Eisenhower. Chọn một ô để xem chi tiết task bên trong.",
  "board.quickMove": "Chuyển nhanh góc Eisenhower",
  "board.emptyColumn": "Chưa có task",
  "board.addHere": "Thêm task",

  // ----------------------------------------------------------- week ----
  "week.subtitle":
    "Bảng 7 ngày. Gán task vào khung giờ để ấn định thời gian làm việc.",
  "week.blocked": "Đã time-block",
  "week.blockedHint": "{n} task đã xếp lịch",
  "week.events": "Sự kiện lịch",
  "week.eventsHint": "Từ Google Calendar",
  "week.unscheduled": "Task chưa xếp lịch",
  "week.unscheduledHint": "Cần gán khung giờ",
  "week.quickAssign": "Gán khung giờ nhanh",
  "week.hour": "Giờ",
  "week.removeBlock": "Xoá khung giờ",

  // ------------------------------------------------------- priority ----
  "priority.subtitle":
    "Thuật toán gợi ý thứ tự ưu tiên dựa trên deadline, độ khó và mức ảnh hưởng.",
  "priority.list": "Thứ tự ưu tiên đề xuất ({n} task)",
  "priority.empty": "Không có task đang hoạt động.",
  "priority.difficulty": "Độ khó: {value}",
  "priority.impact": "Ảnh hưởng: {value}",

  // ------------------------------------------------ personal deadline ----
  "pd.subtitle":
    "Hạn nộp riêng luôn sớm hơn deadline chính thức 1–2 ngày — dành riêng cho bạn để hoàn thành và rà soát trước khi nộp.",
  "pd.list": "Task có hạn nộp riêng ({n})",
  "pd.empty": "Chưa task nào có hạn nộp riêng.",
  "pd.emptyHint":
    "Mở màn Thêm / Sửa Task và bấm “Đặt = deadline − 2 ngày” để tạo hạn nộp riêng.",
  "pd.official": "Hạn chính thức",
  "pd.personal": "Hạn nộp riêng",
  "pd.gap": "Sớm hơn {n} ngày",
  "pd.gapInvalid": "Hạn nộp riêng phải sớm hơn hạn chính thức.",
  "pd.setAll": "Đặt cho task chưa có hạn riêng",
  "pd.setAllDone": "Đã đặt hạn nộp riêng (trước 2 ngày) cho {n} task.",
  "pd.daysLeft": "Còn {n} ngày",
  "pd.overdue": "Trễ {n} ngày",
  "pd.today": "Hạn nộp riêng hôm nay",
  "pd.priority": "Ưu tiên nhắc",
  "pd.upcoming": "Sắp tới",
  "pd.past": "Đã qua",
  "pd.remindBasis": "Thông báo nhắc việc sẽ dựa trên hạn nộp riêng này.",

  // ---------------------------------------------------------- group ----
  "group.subtitle":
    "Thành viên nhóm, khối lượng công việc và giờ rảnh của từng người.",
  "group.members": "Thành viên",
  "group.totalEstimate": "Tổng ước tính",
  "group.totalCapacity": "Tổng giờ rảnh",
  "group.allocated": "{pct}% đã phân bổ",
  "group.memberName": "Tên thành viên",
  "group.capacity": "Giờ rảnh (h)",
  "group.addMember": "Thêm thành viên",
  "group.newMember": "Tên thành viên mới",
  "group.tableTitle": "Bảng khối lượng nhóm",
  "group.colMember": "Người phụ trách",
  "group.colCapacity": "Giờ rảnh",
  "group.colEstimate": "Ước tính",
  "group.colUtilization": "Công suất",
  "group.colProgress": "Tiến độ",
  "group.colTasks": "Task",

  // ----------------------------------------------------- task detail ----
  "detail.subtitle": "Mô tả, deadline, môn học, nhóm và trạng thái của task.",
  "detail.backHome": "Về Trang chủ",
  "detail.selectTask": "Chọn task",
  "detail.info": "Thông tin",
  "detail.feature": "Tính năng",
  "detail.subject": "Môn học / Nhóm",
  "detail.deadline": "Hạn chính thức",
  "detail.personalDeadline": "Hạn nộp riêng",
  "detail.personalDeadlineUnset": "Chưa đặt",
  "detail.assignee": "Người phụ trách",
  "detail.estimate": "Ước tính (h)",
  "detail.difficulty": "Độ khó",
  "detail.impact": "Mức ảnh hưởng",
  "detail.quadrant": "Góc Eisenhower",
  "detail.notes": "Vấn đề / Nguyên nhân / Đối phó",
  "detail.notesPlaceholder": "Vấn đề, nguyên nhân và cách đối phó…",
  "detail.memo": "Ghi chú",
  "detail.memoPlaceholder": "Ghi chú…",
  "detail.status": "Tình trạng",
  "detail.blocks": "Khung giờ đã xếp",
  "detail.blocksEmpty": "Chưa xếp khung giờ nào.",
  "detail.schedule": "Xếp lịch trong Lịch tuần",
  "detail.issueAlert": "Đang có vấn đề",
  "detail.empty": "Chưa có task nào.",
  "detail.daysLeft": "Còn {n} ngày",
  "detail.daysOverdue": "Trễ {n} ngày",

  // ----------------------------------------------------------- edit ----
  "edit.titleNew": "Thêm Task",
  "edit.titleEdit": "Sửa Task",
  "edit.subtitle":
    "Chọn mức ưu tiên và đặt hạn nộp riêng — hạn nộp riêng luôn sớm hơn deadline chính thức 1–2 ngày.",
  "edit.basic": "Thông tin cơ bản",
  "edit.feature": "Tính năng",
  "edit.title": "Tên nhiệm vụ",
  "edit.subject": "Môn học / Nhóm",
  "edit.detail": "Mô tả",
  "edit.assignee": "Người phụ trách",
  "edit.assigneeNone": "Chưa gán",
  "edit.deadlinePriority": "Hạn & Ưu tiên",
  "edit.deadline": "Deadline chính thức",
  "edit.personalDeadline": "Hạn nộp riêng",
  "edit.pdAuto": "Đặt = deadline − 2 ngày",
  "edit.difficulty": "Độ khó",
  "edit.impact": "Mức ảnh hưởng",
  "edit.quadrant": "Góc Eisenhower",
  "edit.estimate": "Ước tính (h)",
  "edit.status": "Tiến độ",
  "edit.category": "Phân loại",
  "edit.notesMemo": "Ghi chú & Vấn đề",
  "edit.issues": "Vấn đề / Nguyên nhân / Đối phó",
  "edit.memo": "Ghi chú",
  "edit.create": "Thêm task",
  "edit.save": "Lưu thay đổi",
  "edit.saved": "Đã lưu vào bộ nhớ cục bộ.",
  "edit.titleRequired": "Cần nhập tên nhiệm vụ.",

  // --------------------------------------------------------- alerts ----
  "alerts.subtitle":
    "Tự động phát hiện task trùng ngày nộp hoặc sát giờ nộp — những trường hợp gây quá tải.",
  "alerts.empty": "Không có xung đột deadline nào.",
  "alerts.sameDay": "Trùng ngày",
  "alerts.tooClose": "Sát giờ",
  "alerts.totalLoad": "Tổng khối lượng: {hours}h · Ngày nộp: {date}",

  // -------------------------------------------------- notifications ----
  "notifications.subtitle": "Nhắc việc theo hạn nộp riêng (Personal Deadline).",
  "notifications.refresh": "Làm mới",
  "notifications.markAll": "Đánh dấu đã đọc tất cả",
  "notifications.empty": "Chưa có thông báo nào.",
  "notifications.new": "Mới",
  "notifications.read": "Đã đọc",
  "notifications.viewTask": "Xem task",
  "notifications.quietNotice": "Đang trong Quiet Hours — thông báo sẽ không làm phiền bạn.",

  // ------------------------------------------------------- my tasks ----
  "myTasks.subtitle": "Danh sách việc được giao và lịch họp nhóm.",
  "myTasks.mine": "Task của tôi",
  "myTasks.meeting": "Lịch họp nhóm",
  "myTasks.count": "Task của tôi",
  "myTasks.done": "Đã hoàn thành",
  "myTasks.hours": "Tổng giờ",
  "myTasks.weekBudget": "Ngân sách tuần {hours}h",
  "myTasks.empty": "Chưa có task nào được giao.",
  "myTasks.weekSchedule": "Lịch họp nhóm trong tuần",
  "myTasks.goGroup": "Đi tới Nhóm học tập",
  "myTasks.myBudget": "Ngân sách thời gian của tôi",
  "myTasks.perDay": "Giờ tối đa / ngày",
  "myTasks.perWeek": "Giờ tối đa / tuần",
  "myTasks.voteLink": "Bình chọn lịch họp",

  // --------------------------------------------------------- votes -----
  "vote.subtitle": "Biểu quyết thời gian rảnh chung để chọn lịch họp nhóm.",
  "vote.week": "Tuần",
  "vote.propose": "Đề xuất lịch họp",
  "vote.proposeHint": "Chọn ngày và khung giờ, rồi gửi để nhóm bình chọn.",
  "vote.date": "Ngày",
  "vote.startHour": "Bắt đầu",
  "vote.duration": "Thời lượng (h)",
  "vote.create": "Tạo lịch họp",
  "vote.slots": "Các lịch đang mở",
  "vote.slotsEmpty": "Chưa có lịch họp nào được đề xuất.",
  "vote.vote": "Bỏ phiếu",
  "vote.voted": "Đã bỏ phiếu",
  "vote.unvote": "Bỏ phiếu",
  "vote.votes": "{n}/{total} thành viên đồng ý",
  "vote.agreed": "Đã thống nhất",
  "vote.agreeCount": "{n} phiếu",
  "vote.created": "Đã tạo lịch họp để nhóm bình chọn.",
  "vote.you": "Bạn",
  "vote.overlap": "Trùng với lịch đã chọn",
  "vote.conflict": "Trùng lịch",

  // ------------------------------------------------------ capacity -----
  "capacity.subtitle": "Giờ tối đa học/làm mỗi ngày và mỗi tuần — giới hạn để tránh quá tải.",
  "capacity.limits": "Giới hạn",
  "capacity.perDay": "Giờ tối đa mỗi ngày (h)",
  "capacity.perWeek": "Giờ tối đa mỗi tuần (h)",
  "capacity.current": "Hiện trạng",
  "capacity.totalWeek": "Tổng ước tính trong tuần",
  "capacity.totalCapacity": "Tổng giờ rảnh của nhóm",
  "capacity.overBudget": "Vượt ngân sách tuần?",
  "capacity.overYes": "Có — cần giảm tải",
  "capacity.overNo": "Không",
  "capacity.avgDay": "Trung bình mỗi ngày",
  "capacity.avgTask": "Trung bình mỗi task",

  // ------------------------------------------------------ workload -----
  "workload.subtitle": "Bảng khối lượng từng thành viên — công suất = tổng ước tính / giờ rảnh.",
  "workload.members": "Thành viên",
  "workload.totalCapacity": "Tổng giờ rảnh",
  "workload.utilization": "Công suất chung",
  "workload.detail": "Chi tiết",
  "workload.colMember": "Thành viên",
  "workload.colTasks": "Task",
  "workload.colRatio": "Ước tính / Giờ rảnh",
  "workload.colUtilization": "Công suất",
  "workload.colProgress": "Tiến độ",

  // ------------------------------------------------------- extend ------
  "extend.subtitle": "Tạo mẫu email / tin nhắn xin gia hạn gửi giảng viên.",
  "extend.forTask": "Xin gia hạn: {title}",
  "extend.days": "Số ngày xin gia hạn",
  "extend.currentDeadline": "Deadline hiện tại",
  "extend.subject": "Tiêu đề",
  "extend.body": "Nội dung",
  "extend.copyRecord": "Sao chép & ghi nhận",
  "extend.history": "Lịch sử xin gia hạn",
  "extend.historyEmpty": "Chưa có yêu cầu gia hạn nào.",
  "extend.requested": "Xin gia hạn {days} ngày · hạn mới {date}",
  "extend.newDeadline": "Hạn mới: {date}",

  // ---------------------------------------------------- quiet hours ----
  "quiet.subtitle": "Quiet Hours — không nhận thông báo trong khung giờ này để đảm bảo nghỉ ngơi.",
  "quiet.enable": "Tạm tắt thông báo",
  "quiet.from": "Từ giờ",
  "quiet.to": "Đến giờ",
  "quiet.summary":
    "Thông báo sẽ tạm tắt từ {from}:00 đến {to}:00. Trong thời gian này, thông báo vẫn được tạo nhưng không làm phiền.",
  "quiet.activeNow": "Hiện đang trong khung giờ im lặng.",

  // ------------------------------------------------------ peak mode ----
  "peak.subtitle":
    "Khi đang quá tải, tự động ẩn hoặc đẩy lùi task Câu lạc bộ và Sở thích sang tuần sau.",
  "peak.enable": "Ẩn task Câu lạc bộ / Sở thích",
  "peak.willHide": "Khi bật, các nhóm sau sẽ bị ẩn:",
  "peak.pushedTo": "Task bị đẩy lùi tới tuần: {date}",
  "peak.visible": "Đang hiển thị ({n})",
  "peak.hidden": "Đang bị ẩn ({n})",
  "peak.hiddenEmpty": "Chế độ đang tắt — không có task nào bị ẩn.",

  // ----------------------------------------------------- settings -----
  "settings.subtitle": "Giao diện, ngôn ngữ, hồ sơ, quỹ giờ, lịch cố định và sao lưu dữ liệu.",
  "settings.language": "Ngôn ngữ hiển thị",
  "settings.languageHint": "Đổi ngôn ngữ sẽ áp dụng cho toàn bộ giao diện, kể cả nhãn Nhật.",
  "settings.profile": "Hồ sơ sinh viên",
  "settings.notifications": "Thông báo",
  "settings.data": "Dữ liệu",
  "settings.dataHint":
    "Toàn bộ dữ liệu lưu trong localStorage của trình duyệt. Xuất / nhập file JSON để chuyển máy hoặc chia sẻ với nhóm.",
  "settings.export": "Xuất JSON",
  "settings.import": "Nhập JSON",
  "settings.reset": "Khôi phục dữ liệu mẫu",
  "settings.clear": "Xóa tất cả",
  "settings.clearConfirm": "Xóa toàn bộ dữ liệu?",
  "settings.storageKey": "Khoá lưu trữ: {key}",
  "settings.firstRun": "Nếu bạn vừa mở app lần đầu, hãy vào Trang chủ để xem dữ liệu mẫu.",

  // -------------------------------------------------- opportunities ----
  "opp.subtitle": "Học bổng, trợ cấp và việc làm thêm — lưu lại để xem sau.",
  "opp.all": "Tất cả",
  "opp.scholarship": "Học bổng",
  "opp.subsidy": "Trợ cấp",
  "opp.parttime": "Việc làm thêm",
  "opp.saved": "Đã lưu",
  "opp.save": "Lưu",
  "opp.unsave": "Bỏ lưu",
  "opp.empty": "Chưa có cơ hội nào.",
  "opp.savedOnly": "Đã lưu",
  "opp.deadline": "Hạn ứng tuyển",
  "opp.source": "Nguồn",
  "opp.amount": "Mức hỗ trợ",
  "opp.load": "Không tải được dữ liệu mô phỏng.",

  // ------------------------------------------------------ dashboard ----
  "dashboard.title": "Trang chủ — Dashboard tuần",

  // -------------------------------------------------------- domain -----
  "status.not_started": "Chưa bắt đầu",
  "status.in_progress": "Đang thực hiện",
  "status.blocked": "Bị chặn",
  "status.done": "Hoàn thành",
  "difficulty.easy": "Dễ",
  "difficulty.medium": "Vừa",
  "difficulty.hard": "Khó",
  "impact.high": "Cao",
  "impact.medium": "Trung bình",
  "impact.low": "Thấp",
  "quadrant.important_urgent": "Quan trọng & Khẩn cấp",
  "quadrant.important_not_urgent": "Quan trọng & Không khẩn cấp",
  "quadrant.not_important_urgent": "Không quan trọng & Khẩn cấp",
  "quadrant.not_important_not_urgent": "Không quan trọng & Không khẩn cấp",
  "quadrant.hint.important_urgent": "Làm ngay",
  "quadrant.hint.important_not_urgent": "Lên lịch để làm",
  "quadrant.hint.not_important_urgent": "Ẩn / đẩy lùi",
  "quadrant.hint.not_important_not_urgent": "Bỏ qua",
  "category.study": "Học tập",
  "category.internship": "Thực tập",
  "category.work": "Làm thêm",
  "category.club": "Câu lạc bộ",
  "category.personal": "Sở thích",

  // ------------------------------------------------------ extension ----
  "ext.subject.vi": "Đề nghị gia hạn: {title}",
  "ext.body.vi":
    "Kính gửi [Giảng viên],\n\nEm xin phép được gia hạn {days} ngày cho nhiệm vụ \"{title}\".\nHạn nộp hiện tại là {deadline}, em xin được nộp trước ngày {newDeadline}.\n\nEm xin lỗi về sự bất tiện này và xin cảm ơn thầy/cô đã thấu hiểu.\n\nTrân trọng,\n[Tên của em]",
  "ext.subject.en": "Extension request: {title}",
  "ext.body.en":
    "Dear [Teacher],\n\nI would like to request an extension of {days} day(s) for the assignment \"{title}\".\nThe current deadline is {deadline}, and I would like to submit it by {newDeadline}.\n\nI apologize for the inconvenience and thank you for your understanding.\n\nBest regards,\n[Your name]",
  "ext.subject.ja": "延長のお願い：{title}",
  "ext.body.ja":
    "[先生]\n\n課題「{title}」について、{days}日間の延長をお願いしたく存じます。\n現在の締切日は {deadline} ですが、{newDeadline} まで提出させていただきたい存じます。\nご迷惑をおかけし申し訳ございませんが、何卒よろしくお願い申し上げます。\n\n敬具\n[お名前]",

  "priority.reason.overdue": "Trễ hạn — cần xử lý ngay",
  "priority.reason.dueToday": "Hết hạn hôm nay",
  "priority.reason.soon": "Còn {days} ngày, ảnh hưởng {impact}, độ khó {difficulty}",
  "alerts.msg.sameDay": "{count} task cùng nộp ngày {date} — tổng {hours}h.",
  "alerts.msg.tooClose": "Hai deadline cách nhau {gap} ngày — tổng {hours}h.",

  // --------------------------------------------------------- notify ----
  "notify.overdue": "Task trễ hạn",
  "notify.dueToday": "Task hết hạn hôm nay",
  "notify.inDays": "Còn {n} ngày",
  "notify.bodyOverdue": "\"{title}\" đã trễ hạn {n} ngày.",
  "notify.bodyDue": "\"{title}\" — hạn nộp {date}.",

  // --------------------------------------------------- MVP Phase 2 ----
  "alerts.msg.dailyOverload": "Ngày {date} quá tải công suất: {hours}h / quỹ {cap}h.",
  "alerts.msg.fixedOverlap": "Task xếp đè lên lịch cố định \"{fixed}\" ({range}, {date}).",

  "tpl.homework": "Bài tập môn học",
  "tpl.homeworkHint": "2h · hạn riêng -1 ngày",
  "tpl.lab": "Báo cáo thí nghiệm",
  "tpl.labHint": "4h · hạn riêng -2 ngày",
  "tpl.group": "Đồ án nhóm",
  "tpl.groupHint": "6h · nhóm · -2 ngày",

  "fixed.kind.class": "Lịch học",
  "fixed.kind.internship": "Thực tập",
  "fixed.kind.parttime": "Làm thêm",
  "fixed.modalTitle": "Lịch học & Ca làm cố định hàng tuần",
  "fixed.modalSubtitle": "Nhập lịch học, thực tập hoặc làm thêm lặp lại hàng tuần để tự động trừ vào quỹ giờ rảnhh và cảnh báo trùng giờ.",
  "fixed.name": "Tên lịch cố định",
  "fixed.namePlaceholder": "VD: Thực hành Lập trình Web, Ca thực tập...",
  "fixed.kind": "Phân loại",
  "fixed.day": "Thứ",
  "fixed.start": "Bắt đầu",
  "fixed.end": "Kết thúc",
  "fixed.location": "Địa điểm",
  "fixed.add": "Thêm ca cố định",
  "fixed.empty": "Chưa có lịch cố định nào. Hãy thêm ca học/làm thêm để hệ thống tính chính xác giờ rảnhh.",
  "fixed.manageBtn": "Lịch cố định",
  "fixed.slotsLabel": "khung giờ cố định/tuần",
  "fixed.shortHours": "Cố định {hours}h",
  "fixed.totalWeekly": "Tổng cộng {hours}h cố định/tuần ({count} khung giờ)",
  "fixed.titleRequired": "Vui lòng nhập tên ca học hoặc ca làm.",
  "fixed.rangeError": "Giờ kết thúc phải lớn hơn giờ bắt đầu.",
  "fixed.overlapTitle": "Phát hiện trùng lịch cố định",
  "fixed.overlapError": "Trùng giờ với \"{title}\" ({range} {day}). Vui lòng chọn khung giờ khác.",
  "fixed.addedToast": "Đã thêm lịch cố định",
  "fixed.deletedToast": "Đã xóa lịch cố định",

  "p2.brandTagline": "Quản lý deadline · K68–K70",
  "p2.modePersonal": "Cá nhân",
  "p2.modeGroup": "Nhóm",
  "p2.workspaceScope": "Chế độ không gian",
  "p2.darkMode": "Chế độ tối",
  "p2.lightMode": "Chế độ sáng",
  "p2.appearanceTitle": "Giao diện hiển thị",
  "p2.appearanceSubtitle": "Chế độ tối giúp dịu mắt khi xem lịch và làm bài lúc 23:00–03:00 sáng.",

  "p2.testAccountBadge": "Tài khoản Test",
  "p2.testAccountTitle": "Tài khoản Test đầy đủ dữ liệu",
  "p2.testAccountSubtitle": "Đã cài sẵn hồ sơ K68 IT-E6, lịch cố định, cảnh báo đỏ & block giờ đêm để kiểm thử ngay.",
  "p2.testQuickLoginBtn": "Vào ngay bằng Tài khoản Test (1-Click)",
  "p2.testLoginSuccess": "Đã đăng nhập Tài khoản Test",
  "p2.testWrongPassword": "Mật khẩu tài khoản Test mặc định là 123456.",
  "p2.testBullet1": "9 task thực tế (Cá nhân & Nhóm) kèm cặp trùng deadline Thứ 6 (9h)",
  "p2.testBullet2": "6 ca học / thực tập / làm thêm cố định + Daily Capacity Bar quá tải",
  "p2.testBullet3": "Block giờ đêm 23:00–01:00, Personal Deadline & lịch sử thông báo",
  "p2.resetTestBtn": "Khôi phục dữ liệu Tài khoản Test",
  "p2.switchTestBtn": "Chuyển sang Tài khoản Test",
  "p2.testResetToast": "Đã nạp lại đầy đủ dữ liệu Tài khoản Test",

  "p2.loginHeroTitle": "Nhìn rõ toàn bộ deadline. Không còn thức trắng đêm.",
  "p2.loginHeroSubtitle": "Tách bạch không gian Cá nhân & Nhóm, tự động phát hiện deadline trùng ngày, đặt Hạn nộp riêng sớm 1–2 ngày và xếp giờ làm bài tới 03:00 sáng.",
  "p2.newAccountCleanHint": "Tài khoản mới mặc định trống sạch (ẩn dữ liệu mẫu).",
  "p2.onboarding4Title": "Hạn nộp riêng & Nhắc việc tự động",
  "p2.onboarding4Body": "Đặt mốc Personal Deadline sớm hơn hạn chính thức 1–2 ngày và nhận nhắc việc qua Email / Bot / PWA an toàn trên cả iOS.",

  "p2.quickAddTitle": "Tạo Task nhanh",
  "p2.quickAddSubtitle": "Chọn mẫu có sẵn hoặc nhập 3 thông tin chính để ghi nhanh ngay tại lớp.",
  "p2.templatesLabel": "Chọn nhanh mẫu (Template)",
  "p2.taskTitlePlaceholder": "VD: Báo cáo thí nghiệm Học máy...",
  "p2.advancedOptions": "Tùy chọn nâng cao (Môn học, Mô tả, Độ khó...)",
  "p2.taskCreated": "Đã tạo task mới",
  "p2.deadlineRequired": "Vui lòng chọn Deadline chính thức.",
  "p2.hoursRequired": "Số giờ dự kiến phải lớn hơn 0.",

  "p2.pdTooltip": "Hạn nộp riêng (Personal Deadline) bắt buộc phải sớm hơn Deadline chính thức ít nhất 1 ngày để tạo khoảng đệm sửa bài.",
  "p2.pdBeforeOfficialError": "Personal Deadline phải trước Official Deadline ít nhất 1 ngày.",
  "p2.pdRuleShort": "Quy tắc hạn riêng",
  "p2.pdBatchConfirm": "Tự động đặt Personal Deadline sớm hơn hạn chính thức 2 ngày cho {n} task chưa có hạn riêng?",
  "p2.pdBatchDone": "Đã cập nhật Personal Deadline cho {n} task",

  "p2.emptyDashboardTitle": "Không gian làm việc của bạn đang sạch sẽ",
  "p2.emptyDashboardSubtitle": "Dữ liệu mẫu được ẩn mặc định để tránh nhầm lẫn. Bạn có thể tạo task đầu tiên ngay hoặc nạp thử bộ dữ liệu mẫu K68.",
  "p2.createFirstTask": "Tạo task đầu tiên",
  "p2.loadSampleBtn": "Nạp dữ liệu mẫu",
  "p2.sampleLoadedToast": "Đã nạp bộ dữ liệu mẫu Phase 2",

  "p2.capacityWeekHint": "Quỹ {cap}h/tuần · Cố định {fixed}h",
  "p2.conflictsNeedAction": "Cần xử lý trùng hạn / quá tải ngay",
  "p2.personalSoonHint": "Task chạm hạn nộp riêng trong 48h tới",
  "p2.weekStripTitle": "Công suất 7 ngày trong tuần",
  "p2.top3TodayTitle": "3 việc cần ưu tiên ngay",

  "p2.nextPersonalTitle": "Có task sắp chạm Hạn nộp riêng",
  "p2.nextPersonalBody": "Kiểm tra mốc Personal Deadline để hoàn thành sớm 1–2 ngày, tránh dồn việc sát hạn chính thức.",
  "p2.nextPersonalCta": "Xem Hạn nộp riêng",

  "p2.dailyCapacity": "Công suất ngày",
  "p2.overlapShort": "Đè lịch cố định",
  "p2.overlapBanner": "Phát hiện {count} khung giờ xếp đè lên \"{title}\". Hãy dời sang khung giờ trống bên dưới!",
  "p2.overloadBanner": "Vượt 100% công suất ngày ({used}h / {cap}h). Hãy chia bớt task sang ngày khác.",
  "p2.overlapToastTitle": "Cảnh báo: Đè lên lịch cố định!",
  "p2.overlapToastBody": "Khung giờ này trùng với \"{title}\" ({range}). Thanh công suất đã chuyển đỏ.",
  "p2.overloadToastTitle": "Cảnh báo: Vượt 100% công suất ngày",
  "p2.blockAssignedToast": "Đã xếp khung giờ thành công",
  "p2.blockRemovedToast": "Đã gỡ khung giờ khỏi lịch",

  "p2.weekSubtitle": "Kéo-thả hoặc bấm ô trống để xếp giờ làm bài. Hỗ trợ khung giờ đêm tới 03:00 sáng và cảnh báo đè lịch cố định.",
  "p2.viewWeek": "Xem tuần",
  "p2.viewDay": "Xem ngày",
  "p2.freeSlotsLabel": "Khung trống gợi ý",
  "p2.dragTrayTitle": "Kéo task vào lịch",
  "p2.dragTrayHint": "Kéo thả lên lưới (PC) hoặc bấm dấu + để gán nhanh vào ngày đang chọn.",
  "p2.lateNightBadge": "Mở rộng giờ đêm tới 03:00",
  "p2.selectTaskPlaceholder": "Chọn task cần xếp giờ...",
  "p2.durationHours": "Thời lượng (giờ)",
  "p2.confirmAssign": "Xác nhận",

  "p2.boardSubtitle": "Phân loại công việc theo 4 góc Eisenhower và sắp xếp nhanh theo Deadline / Ưu tiên (đã gộp gọn chức năng ưu tiên).",
  "p2.searchPlaceholder": "Tìm theo tên task, môn học...",
  "p2.sortDeadline": "Deadline gần nhất",
  "p2.sortPersonal": "Personal Deadline",
  "p2.sortPriority": "Ưu tiên (Eisenhower)",
  "p2.sortHours": "Số giờ nhiều nhất",
  "p2.viewMatrix": "Ma trận",
  "p2.viewList": "Danh sách",
  "p2.dragHint": "Kéo thả để đổi góc",
  "p2.movedQuadrantToast": "Đã chuyển góc Eisenhower",

  "p2.alertsSubtitle": "Tự động phát hiện bài trùng ngày nộp, sát hạn, vượt quỹ giờ rảnhh ngày và xung đột đè lên lịch cố định.",
  "p2.alertFixedOverlap": "Đè lịch cố định",
  "p2.alertDailyOverload": "Quá tải công suất ngày",
  "p2.alertSetPersonalBtn": "Đặt hạn riêng -2 ngày",
  "p2.alertOpenWeekBtn": "Mở Lịch tuần",

  "p2.notificationsSubtitle": "Nhắc việc tự động theo mốc Personal Deadline qua Email / Bot / PWA — khắc phục giới hạn Push Notification trên iOS.",
  "p2.reminderConfigTitle": "Nhắc việc tự động",
  "p2.iosNote": "Khuyên dùng Email, Bot hoặc cài PWA lên màn hình chính trên iOS 16.4+.",
  "p2.channelLabel": "Kênh nhận thông báo",
  "p2.channelEmail": "Email nhắc việc",
  "p2.channelEmailDesc": "Ổn định 100% trên mọi điện thoại iOS/Android, không phụ thuộc trình duyệt.",
  "p2.channelBot": "Telegram / Zalo Bot",
  "p2.channelBotDesc": "Nhận tin nhắn nhắc việc tức thì buổi tối hoặc giữa ca làm thêm.",
  "p2.channelPwa": "PWA / Web Notification",
  "p2.channelPwaDesc": "Bắn thông báo ngay trên trình duyệt & khi thêm app ra màn hình chính.",
  "p2.remindBeforeLabel": "Nhắc trước hạn riêng",
  "p2.dailyRemindHour": "Giờ nhắc hằng ngày (24h)",
  "p2.sendTestBtn": "Gửi thử thông báo mẫu",
  "p2.testSentToast": "Đã gửi thông báo thử thành công",
  "p2.deliveryLogTitle": "Lịch sử gửi thông báo",
  "p2.deliveryLogEmpty": "Chưa có bản ghi gửi nào. Bấm \"Gửi thử thông báo mẫu\" để kiểm tra.",

  "p2.capacityBudgetTitle": "Quỹ giờ làm việc & Lịch cố định",
} as const;

export type DictionaryKey = keyof typeof vi;
export type Dictionary = Record<DictionaryKey, string>;
