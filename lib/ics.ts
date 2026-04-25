/**
 * 生成 .ics 文件并触发下载
 *
 * iOS / macOS 双击 → 进系统日历
 * Windows 双击 → 进 Outlook
 * Android Gmail 附件点开 → 进 Google 日历
 */

type IcsEvent = {
  /** 唯一 ID（不传则自动生成） */
  uid?: string;
  /** 事件标题 */
  title: string;
  /** 描述（可包含详情） */
  description?: string;
  /** 地点 */
  location?: string;
  /** 开始时间（Date） */
  start: Date;
  /** 结束时间（Date）；不传则默认 30 分钟 */
  end?: Date;
  /** 提前多少分钟提醒（不传则不提醒） */
  alarmMinutes?: number;
};

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function toIcsDate(d: Date) {
  // YYYYMMDDTHHMMSS（本地时间，不带 Z；客户端日历会按用户时区解析）
  return (
    `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}` +
    `T${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`
  );
}

function escape(s: string) {
  return s
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\n/g, "\\n");
}

function buildIcs(event: IcsEvent): string {
  const uid = event.uid ?? `medguard-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@medguard.app`;
  const dtstamp = toIcsDate(new Date());
  const dtstart = toIcsDate(event.start);
  const dtend = toIcsDate(event.end ?? new Date(event.start.getTime() + 30 * 60 * 1000));

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//MedGuard//MedGuard 1.0//ZH",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${dtstamp}`,
    `DTSTART:${dtstart}`,
    `DTEND:${dtend}`,
    `SUMMARY:${escape(event.title)}`
  ];

  if (event.description) lines.push(`DESCRIPTION:${escape(event.description)}`);
  if (event.location) lines.push(`LOCATION:${escape(event.location)}`);

  if (event.alarmMinutes && event.alarmMinutes > 0) {
    lines.push(
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      `DESCRIPTION:${escape(event.title)}`,
      `TRIGGER:-PT${event.alarmMinutes}M`,
      "END:VALARM"
    );
  }

  lines.push("END:VEVENT", "END:VCALENDAR");
  return lines.join("\r\n");
}

/**
 * 下载 .ics 文件
 *
 * @param filename 文件名（不需要带 .ics 后缀）
 * @param event   事件信息
 */
export function downloadIcs(filename: string, event: IcsEvent) {
  const ics = buildIcs(event);
  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = `${filename}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);

  // 延迟释放 URL，给浏览器时间触发下载
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
