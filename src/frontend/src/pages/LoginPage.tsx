import { useNavigate } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { motion } from "motion/react";
import { useEffect } from "react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export default function LoginPage() {
  const { login, isLoggingIn, identity, isInitializing } =
    useInternetIdentity();
  const navigate = useNavigate();

  useEffect(() => {
    if (identity) {
      navigate({ to: "/dashboard" });
    }
  }, [identity, navigate]);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <main className="flex-1 flex items-center justify-center px-6 py-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-sm"
        >
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 mb-6">
              <span className="font-semibold text-foreground text-[15px] tracking-tight">
                Found Me
              </span>
              <span className="text-xs text-muted-foreground">powered by</span>
              <span className="text-[15px] font-medium italic text-foreground">
                allure commerce
              </span>
            </div>
            <h1 className="font-display text-[2rem] text-foreground mb-2">
              Welcome back
            </h1>
            <p className="text-sm text-muted-foreground">
              Sign in to access your AI visibility dashboard
            </p>
          </div>

          <div className="flex flex-col gap-4" data-ocid="login.form">
            <button
              type="button"
              onClick={() => login()}
              disabled={isLoggingIn || isInitializing}
              className="w-full flex items-center justify-center gap-2.5 py-3 px-4 rounded-full bg-foreground text-background text-sm font-medium hover:bg-primary transition-colors disabled:opacity-60"
              data-ocid="login.ii.button"
            >
              {isLoggingIn ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                <>Sign in with Internet Identity</>
              )}
            </button>

            {isLoggingIn && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center text-xs text-muted-foreground"
                data-ocid="login.loading_state"
              >
                A popup will open — complete sign-in there
              </motion.p>
            )}
          </div>

          <p className="text-center text-xs text-muted-foreground mt-6">
            Internet Identity is a secure, passwordless login system provided by
            the Internet Computer.
          </p>
        </motion.div>
      </main>

      <footer className="px-6 h-12 flex items-center justify-center border-t border-border">
        <span className="text-xs text-muted-foreground">
          &copy; {new Date().getFullYear()}. Built with love using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-foreground"
          >
            caffeine.ai
          </a>
        </span>
      </footer>
    </div>
  );
}
