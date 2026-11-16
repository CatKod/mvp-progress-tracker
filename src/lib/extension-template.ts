/**
 * Màn 23 — sinh mẫu email / tin nhắn xin gia hạn deadline.
 *
 * Tách riêng khỏi `domain.ts` vì nội dung đa ngôn ngữ thuộc về tầng giao diện;
 * ở đây chỉ giữ bản mẫu cho 3 ngôn ngữ và hàm nội suy tham số.
 */
import type { Task } from "./types";
import { addDays } from "./domain";

export type ExtensionTemplateLang = "vi" | "en" | "ja";

interface Template {
  subject: string;
  body: string;
}

const TEMPLATES: Record<ExtensionTemplateLang, Template> = {
  vi: {
    subject: "Đề nghị gia hạn: {title}",
    body: `Kính gửi [Giảng viên],

Em xin phép được gia hạn {days} ngày cho nhiệm vụ "{title}".
Hạn nộp hiện tại là {deadline}, em xin được nộp trước ngày {newDeadline}.

Em xin lỗi về sự bất tiện này và xin cảm ơn thầy/cô đã thấu hiểu.

Trân trọng,
[Tên của em]`,
  },
  en: {
    subject: "Extension request: {title}",
    body: `Dear [Teacher],

I would like to request an extension of {days} day(s) for the assignment "{title}".
The current deadline is {deadline}, and I would like to submit it by {newDeadline}.

I apologize for the inconvenience and thank you for your understanding.

Best regards,
[Your name]`,
  },
  ja: {
    subject: "延長のお願い：{title}",
    body: `[先生]

課題「{title}」について、{days}日間の延長をお願いしたく存じます。
現在の締切日は {deadline} ですが、{newDeadline} まで提出させていただきたい存じます。
ご迷惑をおかけし申し訳ございませんが、何卒よろしくお願い申し上げます。

敬具
[お名前]`,
  },
};

/** Sinh mẫu email xin gia hạn cho một task. */
export function buildExtensionTemplate(
  task: Task,
  requestedDays: number,
  template: ExtensionTemplateLang,
): { subject: string; body: string } {
  const newDeadline = addDays(task.deadline, requestedDays);
  const vars: Record<string, string | number> = {
    title: task.title,
    days: requestedDays,
    deadline: task.deadline,
    newDeadline,
  };
  const tpl = TEMPLATES[template] ?? TEMPLATES.vi;
  const fill = (text: string) =>
    text.replace(/\{(\w+)\}/g, (m, key: string) => (key in vars ? String(vars[key]) : m));

  return { subject: fill(tpl.subject), body: fill(tpl.body) };
}

/** Bản mẫu đã nội suy — dùng trực tiếp từ tầng UI. */
export const renderExtensionTemplate = buildExtensionTemplate;
