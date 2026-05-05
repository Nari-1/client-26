type LogLevel = "info" | "warn" | "error" | "debug";

const STORAGE_KEY = "gmm_admin_logs";

const getlogs = (): string[] => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
  } catch {
    return [];
  }
};

const write = (level: LogLevel, message: string, data?: unknown) => {
  const timestamp = new Date().toISOString();
  const entry = `[${timestamp}] [${level.toUpperCase()}] ${message}${data !== undefined ? " | " + JSON.stringify(data) : ""}`;
  const logs = getlogs();
  logs.push(entry);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(logs));
  console[level](entry);
};

export const logger = {
  info: (msg: string, data?: unknown) => write("info", msg, data),
  warn: (msg: string, data?: unknown) => write("warn", msg, data),
  error: (msg: string, data?: unknown) => write("error", msg, data),
  debug: (msg: string, data?: unknown) => write("debug", msg, data),
  clear: () => localStorage.removeItem(STORAGE_KEY),
  getLogs: () => getlogs(),
};
