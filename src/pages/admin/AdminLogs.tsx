import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { logger } from "@/lib/logger";

const AdminLogs = () => {
  const [logs, setLogs] = useState<string[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    if (!sessionStorage.getItem("admin_auth")) {
      navigate("/admin");
      return;
    }
    setLogs(logger.getLogs());
  }, []);

  const refresh = () => setLogs(logger.getLogs());

  const clearLogs = () => {
    logger.clear();
    setLogs([]);
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border px-8 py-5 flex items-center justify-between">
        <div>
          <div className="text-[10px] uppercase tracking-[0.3em] text-primary mb-1">Admin Logs</div>
          <h1 className="font-serif text-2xl">GoldenMaxMedia</h1>
        </div>
        <div className="flex gap-4">
          <button onClick={() => navigate("/admin/panel")} className="text-xs uppercase tracking-[0.2em] text-muted-foreground hover:text-primary transition-colors">
            ← Panel
          </button>
          <button onClick={refresh} className="text-xs uppercase tracking-[0.2em] text-primary hover:text-white transition-colors">
            Refresh
          </button>
          <button onClick={clearLogs} className="text-xs uppercase tracking-[0.2em] text-red-400 hover:text-red-300 transition-colors">
            Clear
          </button>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-8 py-10">
        {logs.length === 0 ? (
          <p className="text-muted-foreground text-sm">No logs yet.</p>
        ) : (
          <div className="bg-surface border border-border font-mono text-xs p-6 space-y-2 max-h-[75vh] overflow-y-auto">
            {[...logs].reverse().map((log, i) => (
              <div
                key={i}
                className={`py-1 border-b border-border/40 ${
                  log.includes("[ERROR]")
                    ? "text-red-400"
                    : log.includes("[WARN]")
                    ? "text-yellow-400"
                    : log.includes("[DEBUG]")
                    ? "text-blue-400"
                    : "text-foreground/80"
                }`}
              >
                {log}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminLogs;
