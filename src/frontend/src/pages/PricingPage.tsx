import { Link } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { motion } from "motion/react";

const plans = [
  {
    name: "Free",
    price: "$0",
    period: "/mo",
    description: "Get started with AI visibility basics.",
    cta: "Get started",
    ctaHref: "/login" as const,
    highlight: false,
    features: [
      "5 visibility checks/day",
      "ChatGPT only",
      "Basic visibility score",
      "30-second reports",
      "No signup required for single check",
    ],
  },
  {
    name: "Pro",
    price: "$49",
    period: "/mo",
    description: "Full AI visibility across every major model.",
    cta: "Start free trial",
    ctaHref: "/login" as const,
    highlight: true,
    features: [
      "Unlimited checks",
      "ChatGPT, Gemini, Claude & Perplexity",
      "Weekly automated reports",
      "Email alerts on visibility changes",
      "Competitor comparison",
      "Historical trend tracking",
    ],
  },
  {
    name: "Enterprise",
    price: "Custom",
    period: "",
    description: "Built for teams and agencies at scale.",
    cta: "Talk to us",
    ctaHref: "/login" as const,
    highlight: false,
    features: [
      "Everything in Pro",
      "REST API access",
      "Custom integrations",
      "Dedicated account manager",
      "SLA & priority support",
      "White-label reports",
    ],
  },
];

export default function PricingPage() {
  return (
    <section className="max-w-5xl mx-auto px-6 py-20" data-ocid="pricing.page">
      <div className="text-center mb-14">
        <h1 className="font-display text-[2.6rem] sm:text-[3.2rem] text-foreground mb-3">
          Simple, transparent pricing
        </h1>
        <p className="text-muted-foreground text-base">
          Start for free. Upgrade when you need more.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((plan, i) => (
          <motion.div
            key={plan.name}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: i * 0.1 }}
            className={`relative rounded-2xl border p-7 flex flex-col ${
              plan.highlight
                ? "border-foreground shadow-card bg-foreground text-background"
                : "border-border bg-card"
            }`}
            data-ocid={`pricing.${plan.name.toLowerCase()}.card`}
          >
            {plan.highlight && (
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-[11px] font-semibold px-3 py-1 rounded-full">
                Most popular
              </span>
            )}

            <div className="mb-6">
              <p
                className={`text-sm font-medium mb-2 ${plan.highlight ? "text-background/70" : "text-muted-foreground"}`}
              >
                {plan.name}
              </p>
              <div className="flex items-end gap-1 mb-2">
                <span
                  className={`font-display text-4xl ${plan.highlight ? "text-background" : "text-foreground"}`}
                >
                  {plan.price}
                </span>
                {plan.period && (
                  <span
                    className={`text-sm mb-1 ${plan.highlight ? "text-background/60" : "text-muted-foreground"}`}
                  >
                    {plan.period}
                  </span>
                )}
              </div>
              <p
                className={`text-sm ${plan.highlight ? "text-background/70" : "text-muted-foreground"}`}
              >
                {plan.description}
              </p>
            </div>

            <ul className="flex flex-col gap-2.5 mb-8 flex-1">
              {plan.features.map((f) => (
                <li key={f} className="flex items-start gap-2 text-sm">
                  <Check
                    className={`w-4 h-4 mt-0.5 shrink-0 ${plan.highlight ? "text-background" : "text-primary"}`}
                  />
                  <span
                    className={
                      plan.highlight ? "text-background/90" : "text-foreground"
                    }
                  >
                    {f}
                  </span>
                </li>
              ))}
            </ul>

            <Link
              to={plan.ctaHref}
              className={`w-full text-center py-2.5 rounded-full text-sm font-medium transition-colors block ${
                plan.highlight
                  ? "bg-background text-foreground hover:bg-background/90"
                  : "bg-foreground text-background hover:bg-primary"
              }`}
              data-ocid={`pricing.${plan.name.toLowerCase()}.primary_button`}
            >
              {plan.cta}
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
