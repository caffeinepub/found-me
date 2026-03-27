import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { ArrowRight, BarChart3, Globe, LogOut, Plus } from "lucide-react";
import { motion } from "motion/react";
import { useEffect } from "react";
import { useActor } from "../hooks/useActor";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export default function DashboardPage() {
  const { identity, clear } = useInternetIdentity();
  const { actor, isFetching } = useActor();
  const navigate = useNavigate();

  useEffect(() => {
    if (!identity) {
      navigate({ to: "/login" });
    }
  }, [identity, navigate]);

  const { data: domains, isLoading } = useQuery({
    queryKey: ["userDomains"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getUserDomains();
    },
    enabled: !!actor && !isFetching && !!identity,
  });

  const handleSignOut = () => {
    clear();
    navigate({ to: "/" });
  };

  if (!identity) return null;

  const principal = identity.getPrincipal().toString();
  const shortPrincipal =
    principal.length > 20
      ? `${principal.slice(0, 10)}...${principal.slice(-8)}`
      : principal;

  return (
    <div className="min-h-screen bg-background">
      {/* Dashboard header */}
      <div className="border-b border-border bg-secondary/40">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-muted-foreground mb-0.5">Signed in as</p>
            <p
              className="text-xs font-mono text-foreground"
              data-ocid="dashboard.principal.panel"
            >
              {shortPrincipal}
            </p>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
            data-ocid="dashboard.signout.button"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign out
          </button>
        </div>
      </div>

      <main className="max-w-4xl mx-auto px-6 py-10">
        {/* Page title */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mb-8"
        >
          <h1 className="font-display text-3xl text-foreground mb-1">
            Your Dashboard
          </h1>
          <p className="text-sm text-muted-foreground">
            Track AI visibility across your domains
          </p>
        </motion.div>

        {/* Analyze new domain CTA */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="mb-8"
        >
          <button
            type="button"
            onClick={() => navigate({ to: "/" })}
            className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-foreground text-background text-sm font-medium hover:bg-primary transition-colors"
            data-ocid="dashboard.analyze.button"
          >
            <Plus className="w-4 h-4" />
            Analyze New Domain
          </button>
        </motion.div>

        {/* Domain history */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 className="w-4 h-4 text-muted-foreground" />
            <h2 className="text-sm font-semibold text-foreground uppercase tracking-wide">
              Analyzed Domains
            </h2>
          </div>

          {isLoading ? (
            <div
              className="flex flex-col gap-3"
              data-ocid="dashboard.domains.loading_state"
            >
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-16 rounded-xl bg-secondary animate-pulse"
                />
              ))}
            </div>
          ) : domains && domains.length > 0 ? (
            <div
              className="flex flex-col gap-3"
              data-ocid="dashboard.domains.list"
            >
              {domains.map((d, idx) => {
                const score = Number(d.score);
                const date = new Date(Number(d.timestamp) / 1_000_000);
                const scoreColor =
                  score >= 66
                    ? "text-emerald-600"
                    : score >= 40
                      ? "text-amber-600"
                      : "text-destructive";
                return (
                  <motion.div
                    key={`${d.domain}-${idx}`}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: idx * 0.05 }}
                    className="flex items-center justify-between p-4 rounded-xl border border-border bg-background hover:bg-secondary/60 transition-colors"
                    data-ocid={`dashboard.domains.item.${idx + 1}`}
                  >
                    <div className="flex items-center gap-3">
                      <Globe className="w-4 h-4 text-muted-foreground shrink-0" />
                      <div>
                        <p className="text-sm font-medium text-foreground">
                          {d.domain}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {date.toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`text-xl font-bold ${scoreColor}`}>
                        {score}
                        <span className="text-xs text-muted-foreground font-normal">
                          /100
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() => navigate({ to: "/" })}
                        className="w-7 h-7 rounded-full border border-border flex items-center justify-center hover:bg-secondary transition-colors"
                        data-ocid="dashboard.domains.analyze.button"
                      >
                        <ArrowRight className="w-3.5 h-3.5 text-muted-foreground" />
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          ) : (
            <div
              className="flex flex-col items-center justify-center py-16 text-center border border-dashed border-border rounded-2xl"
              data-ocid="dashboard.domains.empty_state"
            >
              <Globe className="w-8 h-8 text-muted-foreground mb-3 opacity-40" />
              <p className="text-sm font-medium text-foreground mb-1">
                No domains analyzed yet
              </p>
              <p className="text-xs text-muted-foreground mb-4">
                Analyze your first domain to see your AI visibility score
              </p>
              <button
                type="button"
                onClick={() => navigate({ to: "/" })}
                className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-foreground text-background text-xs font-medium hover:bg-primary transition-colors"
                data-ocid="dashboard.empty.analyze.button"
              >
                <Plus className="w-3.5 h-3.5" /> Analyze a domain
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
