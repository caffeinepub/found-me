import {
  Link,
  Outlet,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
  useRouterState,
} from "@tanstack/react-router";
import { ArrowRight, Menu, X } from "lucide-react";
import { useState } from "react";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import DashboardPage from "./pages/DashboardPage";
import HomePage from "./pages/HomePage";
import IndexPage from "./pages/IndexPage";
import LoginPage from "./pages/LoginPage";
import PricingPage from "./pages/PricingPage";

function NavLayout() {
  const routerState = useRouterState();
  const pathname = routerState.location.pathname;
  const [mobileOpen, setMobileOpen] = useState(false);
  const { identity } = useInternetIdentity();

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="fixed top-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border">
        <nav className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2" data-ocid="nav.link">
            <span className="font-semibold text-foreground text-[15px] tracking-tight">
              Found Me
            </span>
            <span className="text-xs text-muted-foreground">powered by</span>
            <span className="text-[15px] font-medium italic text-foreground">
              allure commerce
            </span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden sm:flex items-center gap-6">
            <Link
              to="/index"
              className={`text-sm font-medium transition-colors ${
                pathname === "/index"
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              data-ocid="nav.index.link"
            >
              Index
            </Link>
            <Link
              to="/pricing"
              className={`text-sm font-medium transition-colors ${
                pathname === "/pricing"
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              data-ocid="nav.pricing.link"
            >
              Pricing
            </Link>
            {identity ? (
              <Link
                to="/dashboard"
                className="flex items-center gap-1 text-sm font-medium text-foreground hover:text-primary transition-colors"
                data-ocid="nav.dashboard.link"
              >
                Dashboard
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            ) : (
              <Link
                to="/login"
                className="flex items-center gap-1 text-sm font-medium text-foreground hover:text-primary transition-colors"
                data-ocid="nav.login.link"
              >
                Login
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>

          {/* Mobile hamburger */}
          <button
            type="button"
            className="sm:hidden p-2 -mr-2 text-foreground"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
            data-ocid="nav.toggle"
          >
            {mobileOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </nav>

        {/* Mobile dropdown */}
        {mobileOpen && (
          <div className="sm:hidden bg-background border-t border-border px-6 py-4 flex flex-col gap-4">
            <Link
              to="/index"
              onClick={() => setMobileOpen(false)}
              className={`text-sm font-medium transition-colors ${
                pathname === "/index"
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              data-ocid="nav.mobile.index.link"
            >
              Index
            </Link>
            <Link
              to="/pricing"
              onClick={() => setMobileOpen(false)}
              className={`text-sm font-medium transition-colors ${
                pathname === "/pricing"
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              data-ocid="nav.mobile.pricing.link"
            >
              Pricing
            </Link>
            {identity ? (
              <Link
                to="/dashboard"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-1 text-sm font-medium text-foreground hover:text-primary transition-colors"
                data-ocid="nav.mobile.dashboard.link"
              >
                Dashboard
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            ) : (
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-1 text-sm font-medium text-foreground hover:text-primary transition-colors"
                data-ocid="nav.mobile.login.link"
              >
                Login
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>
        )}
      </header>

      <main className="flex-1 pt-14">
        <Outlet />
      </main>

      <footer className="border-t border-border">
        <div className="max-w-5xl mx-auto px-6 h-12 flex items-center justify-between">
          <span className="text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} Found Me powered by allure
            commerce
          </span>
          <Link
            to="/pricing"
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            data-ocid="footer.pricing.link"
          >
            Pricing
          </Link>
        </div>
      </footer>
    </div>
  );
}

const rootRoute = createRootRoute({ component: NavLayout });
const homeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: HomePage,
});
const pricingRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/pricing",
  component: PricingPage,
});
const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/index",
  component: IndexPage,
});
const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/login",
  component: LoginPage,
});
const dashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/dashboard",
  component: DashboardPage,
});

const routeTree = rootRoute.addChildren([
  homeRoute,
  pricingRoute,
  indexRoute,
  loginRoute,
  dashboardRoute,
]);
const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return <RouterProvider router={router} />;
}
