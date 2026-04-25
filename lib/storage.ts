/**
 * 本地存储工具：仅在浏览器环境下读写 localStorage，
 * 解析失败或服务端渲染时回退到默认值。
 */
export function loadLocal<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const value = window.localStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function saveLocal<T>(key: string, value: T) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // 配额满 / 隐私模式下静默失败
  }
}
