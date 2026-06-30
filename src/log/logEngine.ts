type LogLevel = "info" | "warn" | "error" | "debug";

const COLORS: Record<string, string> = {
  AUTH:         "#7c3aed",
  SUBSCRIPTION: "#059669",
  TALENT:       "#2563eb",
  PAYMENT:      "#d97706",
};

const storageKey = (name: string) => `gmm_log_${name}`;

const readEntries = (name: string): string[] => {
  try {
    return JSON.parse(localStorage.getItem(storageKey(name)) ?? "[]");
  } catch {
    return [];
  }
};

const writeEntry = (name: string, level: LogLevel, message: string, data?: unknown) => {
  const timestamp = new Date().toISOString();
  const entry = `[${timestamp}] [${level.toUpperCase()}] [${name}] ${message}${
    data !== undefined ? " | " + JSON.stringify(data) : ""
  }`;

  const entries = readEntries(name);
  entries.push(entry);
  if (entries.length > 500) entries.splice(0, entries.length - 500);
  localStorage.setItem(storageKey(name), JSON.stringify(entries));

  const color = COLORS[name] ?? "#888";
  const prefix = `%c[${name}]%c`;
  const styleOn = `color:${color};font-weight:bold`;
  const styleOff = "color:inherit;font-weight:normal";

  if (level === "error") console.error(prefix, styleOn, styleOff, message, data ?? "");
  else if (level === "warn") console.warn(prefix, styleOn, styleOff, message, data ?? "");
  else if (level === "debug") console.debug(prefix, styleOn, styleOff, message, data ?? "");
  else console.log(prefix, styleOn, styleOff, message, data ?? "");
};

export interface Log {
  info:    (msg: string, data?: unknown) => void;
  warn:    (msg: string, data?: unknown) => void;
  error:   (msg: string, data?: unknown) => void;
  debug:   (msg: string, data?: unknown) => void;
  clear:   () => void;
  getLogs: () => string[];
  dump:    () => void;
}

export const createLog = (name: string): Log => ({
  info:    (msg, data) => writeEntry(name, "info",  msg, data),
  warn:    (msg, data) => writeEntry(name, "warn",  msg, data),
  error:   (msg, data) => writeEntry(name, "error", msg, data),
  debug:   (msg, data) => writeEntry(name, "debug", msg, data),
  clear:   ()          => localStorage.removeItem(storageKey(name)),
  getLogs: ()          => readEntries(name),
  dump:    ()          => {
    console.group(`📋 ${name} LOG DUMP`);
    readEntries(name).forEach((e) => console.log(e));
    console.groupEnd();
  },
});

if (typeof window !== "undefined") {
  (window as any).__dumpAllLogs = () => {
    ["AUTH", "SUBSCRIPTION", "TALENT", "PAYMENT"].forEach((name) => {
      console.group(`📋 ${name} LOG DUMP`);
      readEntries(name).forEach((e) => console.log(e));
      console.groupEnd();
    });
  };
  (window as any).__clearAllLogs = () => {
    ["AUTH", "SUBSCRIPTION", "TALENT", "PAYMENT"].forEach((name) => {
      localStorage.removeItem(storageKey(name));
    });
    console.log("[LOG ENGINE] All logs cleared.");
  };
}
