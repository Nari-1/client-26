import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { createClient } from "@supabase/supabase-js";
import { logger } from "@/lib/logger";

const adminSupabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_SERVICE_ROLE_KEY
);

interface Profile {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
}

const AdminPanel = () => {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "influencer" | "client">("all");
  const navigate = useNavigate();

  useEffect(() => {
    if (!sessionStorage.getItem("admin_auth")) {
      navigate("/admin");
      return;
    }
    fetchProfiles();
  }, []);

  const fetchProfiles = async () => {
    logger.info("Fetching profiles from Supabase");
    logger.debug("Supabase URL", import.meta.env.VITE_SUPABASE_URL);
    logger.debug("Service key present", !!import.meta.env.VITE_SUPABASE_SERVICE_ROLE_KEY);
    const { data, error, status, statusText } = await adminSupabase.from("profiles").select("*").order("created_at", { ascending: false });
    logger.debug("Response status", { status, statusText });
    if (error) {
      logger.error("Failed to fetch profiles", error);
    } else {
      logger.info("Profiles fetched", { count: data?.length ?? 0 });
      logger.debug("Profiles data", data);
    }
    setProfiles(data ?? []);
    setLoading(false);
  };

  const updateStatus = async (id: string, status: "approved" | "rejected") => {
    logger.info("Updating profile status", { id, status });
    const { error } = await adminSupabase.from("profiles").update({ status }).eq("id", id);
    if (error) {
      logger.error("Failed to update status", error);
    } else {
      logger.info("Status updated successfully", { id, status });
    }
    setProfiles((prev) => prev.map((p) => (p.id === id ? { ...p, status } : p)));
  };

  const logout = () => {
    sessionStorage.removeItem("admin_auth");
    navigate("/admin");
  };

  const filtered = filter === "all" ? profiles : profiles.filter((p) => p.role === filter);

  const counts = {
    all: profiles.length,
    influencer: profiles.filter((p) => p.role === "influencer").length,
    client: profiles.filter((p) => p.role === "client").length,
    pending: profiles.filter((p) => p.status === "pending").length,
    approved: profiles.filter((p) => p.status === "approved").length,
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border px-8 py-5 flex items-center justify-between">
        <div>
          <div className="text-[10px] uppercase tracking-[0.3em] text-primary mb-1">Admin Panel</div>
          <h1 className="font-serif text-2xl">GoldenMaxMedia</h1>
        </div>
        <div className="flex gap-4">
          <button onClick={() => navigate("/admin/logs")} className="text-xs uppercase tracking-[0.2em] text-muted-foreground hover:text-primary transition-colors">
            Logs
          </button>
          <button onClick={logout} className="text-xs uppercase tracking-[0.2em] text-muted-foreground hover:text-primary transition-colors">
            Logout
          </button>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-8 py-10">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          {[
            { label: "Total Users", value: counts.all },
            { label: "Influencers", value: counts.influencer },
            { label: "Clients", value: counts.client },
            { label: "Pending Approval", value: counts.pending },
          ].map((s) => (
            <div key={s.label} className="border border-border bg-surface p-6">
              <div className="text-3xl font-serif text-primary mb-1">{s.value}</div>
              <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Filter tabs */}
        <div className="flex gap-6 border-b border-border mb-8">
          {(["all", "influencer", "client"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`pb-4 text-xs uppercase tracking-[0.25em] border-b-2 -mb-px transition-colors ${
                filter === f ? "text-primary border-primary" : "text-muted-foreground border-transparent"
              }`}
            >
              {f} ({f === "all" ? counts.all : f === "influencer" ? counts.influencer : counts.client})
            </button>
          ))}
        </div>

        {/* Table */}
        {loading ? (
          <p className="text-muted-foreground text-sm">Loading...</p>
        ) : filtered.length === 0 ? (
          <p className="text-muted-foreground text-sm">No users found.</p>
        ) : (
          <div className="border border-border overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-surface border-b border-border">
                <tr>
                  {["Name", "Email", "Role", "Status", "Actions"].map((h) => (
                    <th key={h} className="text-left px-6 py-4 text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-normal">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((p, i) => (
                  <tr key={p.id} className={`border-b border-border ${i % 2 === 0 ? "bg-background" : "bg-surface"}`}>
                    <td className="px-6 py-4 font-medium">{p.name}</td>
                    <td className="px-6 py-4 text-muted-foreground">{p.email}</td>
                    <td className="px-6 py-4">
                      <span className="text-[10px] uppercase tracking-[0.2em] text-primary">{p.role}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`text-[10px] uppercase tracking-[0.2em] px-2 py-1 ${
                        p.status === "approved"
                          ? "bg-green-500/10 text-green-400"
                          : p.status === "rejected"
                          ? "bg-red-500/10 text-red-400"
                          : "bg-yellow-500/10 text-yellow-400"
                      }`}>
                        {p.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {p.status !== "approved" && (
                        <button
                          onClick={() => updateStatus(p.id, "approved")}
                          className="text-[10px] uppercase tracking-[0.2em] text-green-400 hover:text-green-300 mr-4 transition-colors"
                        >
                          Approve
                        </button>
                      )}
                      {p.status !== "rejected" && (
                        <button
                          onClick={() => updateStatus(p.id, "rejected")}
                          className="text-[10px] uppercase tracking-[0.2em] text-red-400 hover:text-red-300 transition-colors"
                        >
                          Reject
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPanel;
