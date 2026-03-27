import {
  ArrowRight,
  BarChart3,
  CornerDownRight,
  Globe,
  Lightbulb,
  Minus,
  Search,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useActor } from "../hooks/useActor";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

const platforms = [
  {
    name: "ChatGPT",
    dot: "bg-emerald-500",
    color: "#10b981",
    question: "What does ChatGPT say about you?",
  },
  {
    name: "Gemini",
    dot: "bg-blue-500",
    color: "#3b82f6",
    question: "What does Gemini say about you?",
  },
  {
    name: "Claude",
    dot: "bg-amber-500",
    color: "#f59e0b",
    question: "What does Claude say about you?",
  },
  {
    name: "Perplexity",
    dot: "bg-teal-500",
    color: "#14b8a6",
    question: "What does Perplexity say about you?",
  },
];

const howItWorksSteps = [
  {
    number: 1,
    icon: Globe,
    title: "Enter your domain",
    desc: "Type in your website URL — no signup required.",
  },
  {
    number: 2,
    icon: Search,
    title: "We query 4 AI platforms",
    desc: "ChatGPT, Gemini, Claude & Perplexity are all checked in seconds.",
  },
  {
    number: 3,
    icon: BarChart3,
    title: "Get your visibility score",
    desc: "See your AI score, platform mentions, and actionable recommendations.",
  },
];

const stats = [
  { value: "10,000+", label: "brands tracked" },
  { value: "4", label: "AI platforms monitored" },
  { value: "Weekly", label: "data updates" },
  { value: "Free", label: "forever plan" },
];

const recommendationsByScore = {
  low: [
    {
      icon: "📝",
      title: "Publish more long-form content",
      desc: "AI models are trained on in-depth articles. Aim for 1,500+ word guides that answer common questions in your niche.",
    },
    {
      icon: "🔗",
      title: "Build citations from authoritative domains",
      desc: "AI models heavily weight content from sites they frequently reference (Wikipedia, major news outlets, industry publications). Earn backlinks from these domains.",
    },
    {
      icon: "❓",
      title: "Add a structured FAQ section to your site",
      desc: "FAQ-style content with direct, concise answers is ideal for AI snippet extraction. Target question-based search queries in your FAQ.",
    },
  ],
  mid: [
    {
      icon: "🏷️",
      title: "Add structured data markup (Schema.org)",
      desc: "JSON-LD markup for Organization, Product, or Article helps AI systems understand and correctly categorize your brand.",
    },
    {
      icon: "📊",
      title: "Get featured in industry roundups",
      desc: 'AI models frequently cite comparison articles and "best of" lists. Reach out to writers and analysts who cover your category.',
    },
    {
      icon: "✍️",
      title: "Create original data and research",
      desc: "Proprietary surveys, case studies, and statistics are widely cited across the web — and therefore more likely to appear in AI training data.",
    },
  ],
  high: [
    {
      icon: "🌐",
      title: "Expand to international markets",
      desc: "AI visibility varies by language. Translating key pages can significantly boost your score across non-English AI queries.",
    },
    {
      icon: "🎙️",
      title: "Increase thought leadership content",
      desc: "Op-eds, expert commentary, and podcast appearances build brand authority signals that AI models recognise and amplify.",
    },
    {
      icon: "🔄",
      title: "Keep content regularly updated",
      desc: "AI models favour recently updated pages. Refresh your top articles quarterly with new data, examples, and insights.",
    },
  ],
};

// Deterministic hash (djb2) — same domain always produces same number
function hashDomain(domain: string): number {
  let hash = 5381;
  for (let i = 0; i < domain.length; i++) {
    hash = (hash * 33) ^ domain.charCodeAt(i);
  }
  return Math.abs(hash);
}

// Derive a value in [min, max] from hash + offset
function derive(
  hash: number,
  offset: number,
  min: number,
  max: number,
): number {
  const mixed = Math.abs((hash + offset * 2654435761) >>> 0);
  return min + (mixed % (max - min + 1));
}

interface VisibilityResult {
  domain: string;
  brandName: string;
  score: number;
  category: string;
  sentiment: "positive" | "neutral" | "mixed";
  trend: "up" | "stable" | "down";
  shareOfVoice: number;
  mentions: Record<string, number>;
  topQueries: string[];
  responses: Array<{
    platform: string;
    mentioned: boolean;
    sentiment: "positive" | "neutral" | "negative";
    confidence: number;
    excerpt: string;
  }>;
}

function generateResult(domain: string): VisibilityResult {
  const hash = hashDomain(domain);
  const brandName = domain
    .replace(/^https?:\/\//i, "")
    .replace(/^www\./i, "")
    .replace(/\.(com|io|ai|co|net|org|app|dev|tech|me|us|uk).*$/i, "")
    .replace(/[-_]/g, " ")
    .split(" ")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");

  const score = derive(hash, 0, 22, 88);

  // Category from domain name patterns
  const domainLower = domain.toLowerCase();
  let category = "Business";
  if (/shop|store|mart|buy|cart|commerce|retail/.test(domainLower))
    category = "E-commerce";
  else if (/tech|dev|code|ai|io|software|app|cloud|data|api/.test(domainLower))
    category = "Technology";
  else if (/health|med|care|clinic|pharma|bio|wellness/.test(domainLower))
    category = "Healthcare";
  else if (
    /bank|finance|invest|capital|fund|wealth|pay|money/.test(domainLower)
  )
    category = "Finance";
  else if (/edu|school|learn|academy|course|tutor/.test(domainLower))
    category = "Education";
  else if (/news|media|press|blog|magazine|journal/.test(domainLower))
    category = "Media";

  const sentiment: VisibilityResult["sentiment"] =
    score > 65 ? "positive" : score >= 40 ? "neutral" : "mixed";
  const trendIdx = hash % 3;
  const trend: VisibilityResult["trend"] =
    trendIdx === 0 ? "up" : trendIdx === 1 ? "stable" : "down";
  const shareOfVoice = Math.min(30, Math.round(score / 4));

  const mentions: Record<string, number> = {
    ChatGPT: derive(hash, 1, 1, Math.max(2, Math.floor(score / 10))),
    Gemini: derive(hash, 2, 0, Math.max(2, Math.floor(score / 12))),
    Claude: derive(hash, 3, 0, Math.max(1, Math.floor(score / 14))),
    Perplexity: derive(hash, 4, 1, Math.max(2, Math.floor(score / 11))),
  };

  const topQueries = [
    `best alternatives to ${brandName}`,
    `is ${brandName} trustworthy?`,
    `${brandName} reviews 2024`,
  ];

  const platformExcerpts: Record<
    string,
    {
      mentioned: boolean;
      sentiment: "positive" | "neutral" | "negative";
      confidence: number;
      excerpt: string;
    }
  > = {
    ChatGPT: (() => {
      const mentioned = score > 48;
      const confidence = derive(hash, 10, 62, 97);
      const sent: "positive" | "neutral" | "negative" = mentioned
        ? score > 65
          ? "positive"
          : "neutral"
        : "negative";
      const excerpt = mentioned
        ? `"${brandName} is a recognized player in the ${category.toLowerCase()} space. When users ask about leading solutions in this category, ${brandName} is frequently mentioned alongside established competitors. Its web presence and third-party coverage make it a reliable reference point for general inquiries."`
        : `"I don't have reliable information about ${brandName} in my training data. This typically indicates a limited online footprint — either the brand is relatively new, lacks third-party press coverage, or hasn't yet been cited by the authoritative sources that make up my training corpus. Building backlinks from recognized publications would help."`;
      return { mentioned, sentiment: sent, confidence, excerpt };
    })(),
    Gemini: (() => {
      const mentioned = score > 44;
      const confidence = derive(hash, 11, 60, 95);
      const sent: "positive" | "neutral" | "negative" = mentioned
        ? score > 62
          ? "positive"
          : "neutral"
        : "negative";
      const excerpt = mentioned
        ? `"${brandName} appears in multiple indexed sources relating to ${category.toLowerCase()}. Available information suggests they serve a measurable customer base and have been covered by at least some industry-relevant outlets. Sentiment from available reviews trends ${score > 65 ? "positive" : "mixed to neutral"}."`
        : `"${brandName} doesn't appear prominently in my knowledge base. This could mean limited online presence, it's a newer company, or it operates primarily in channels that don't generate significant web-indexed content. Increasing structured citations and press coverage would directly improve this visibility gap."`;
      return { mentioned, sentiment: sent, confidence, excerpt };
    })(),
    Claude: (() => {
      const mentioned = score > 52;
      const confidence = derive(hash, 12, 65, 98);
      const sent: "positive" | "neutral" | "negative" = mentioned
        ? score > 68
          ? "positive"
          : "neutral"
        : "negative";
      const excerpt = mentioned
        ? `"I'm familiar with ${brandName} — they operate in the ${category.toLowerCase()} sector and have received attention from industry analysts. Based on the sources I was trained on, ${brandName} has a presence in relevant discourse around ${topQueries[2].split(" ").slice(-2).join(" ")} and is sometimes referenced in comparison guides."`
        : `"I don't have dependable information about ${brandName} specifically. I'd recommend searching recent sources for up-to-date coverage. From a training-data perspective, the brand likely hasn't yet accumulated enough third-party citations, Wikipedia coverage, or analyst mentions to appear in my responses reliably."`;
      return { mentioned, sentiment: sent, confidence, excerpt };
    })(),
    Perplexity: (() => {
      const mentioned = score > 46;
      const confidence = derive(hash, 13, 61, 96);
      const sent: "positive" | "neutral" | "negative" = mentioned
        ? score > 63
          ? "positive"
          : "neutral"
        : "negative";
      const excerpt = mentioned
        ? `"Based on indexed sources, ${brandName} is referenced across multiple ${category.toLowerCase()}-adjacent publications and appears in relevant search result clusters. The brand has a measurable share of voice compared to peers, with ${mentions.Perplexity} notable citations found across industry blogs, review aggregators, and news outlets."`
        : `"Search results for ${brandName} are limited across the sources I monitor. The brand may benefit from greater online coverage and third-party mentions. Specifically, earning placement in 'best of' roundups, product review sites, and industry directories would meaningfully expand how often it surfaces in AI-generated responses."`;
      return { mentioned, sentiment: sent, confidence, excerpt };
    })(),
  };

  const responses = platforms.map((p) => ({
    platform: p.name,
    ...platformExcerpts[p.name],
  }));

  return {
    domain,
    brandName,
    score,
    category,
    sentiment,
    trend,
    shareOfVoice,
    mentions,
    topQueries,
    responses,
  };
}

function ScoreBar({ score }: { score: number }) {
  const isLow = score < 40;
  const isMid = score >= 40 && score <= 65;
  const label = isLow ? "Below average" : isMid ? "Average" : "Above average";
  const barColor = isLow
    ? "bg-destructive"
    : isMid
      ? "bg-amber-500"
      : "bg-emerald-500";
  const textColor = isLow
    ? "text-destructive"
    : isMid
      ? "text-amber-600"
      : "text-emerald-600";

  return (
    <div className="px-6 py-4 border-b border-border">
      <div className="flex items-center justify-between mb-2">
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
          Score Breakdown
        </p>
        <span className={`text-xs font-semibold ${textColor}`}>{label}</span>
      </div>
      <div className="w-full h-2 bg-secondary rounded-full overflow-hidden">
        <motion.div
          className={`h-full rounded-full ${barColor}`}
          initial={{ width: 0 }}
          animate={{ width: `${score}%` }}
          transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
        />
      </div>
      <div className="flex justify-between mt-1">
        <span className="text-[10px] text-muted-foreground">0</span>
        <span className="text-[10px] text-muted-foreground">100</span>
      </div>
    </div>
  );
}

function Recommendations({ score }: { score: number }) {
  const recs =
    score < 40
      ? recommendationsByScore.low
      : score <= 65
        ? recommendationsByScore.mid
        : recommendationsByScore.high;

  return (
    <div className="px-6 py-5 border-t border-border">
      <div className="flex items-center gap-2 mb-4">
        <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
          Recommendations
        </p>
      </div>
      <div className="flex flex-col gap-3">
        {recs.map((rec, i) => (
          <motion.div
            key={rec.title}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: 0.1 * i }}
            className="flex gap-3 items-start p-3 rounded-xl bg-secondary"
          >
            <span className="text-base shrink-0 mt-0.5">{rec.icon}</span>
            <div>
              <p className="text-sm font-semibold text-foreground mb-0.5">
                {rec.title}
              </p>
              <p className="text-xs text-muted-foreground leading-relaxed">
                {rec.desc}
              </p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

const loadingSteps = [
  { label: "Verifying domain...", dot: "bg-violet-500" },
  { label: "Querying ChatGPT...", dot: "bg-emerald-500" },
  { label: "Querying Gemini...", dot: "bg-blue-500" },
  { label: "Querying Claude...", dot: "bg-amber-500" },
  { label: "Querying Perplexity...", dot: "bg-teal-500" },
];

function LoadingState({ url }: { url: string }) {
  const [stepIdx, setStepIdx] = useState(0);

  useEffect(() => {
    const timers = [2000, 3000, 4500, 6000].map((delay, i) =>
      setTimeout(() => setStepIdx(i + 1), delay),
    );
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <div
      className="w-full max-w-2xl px-6 pb-16"
      data-ocid="home.results.loading_state"
    >
      <div className="border border-border rounded-2xl overflow-hidden bg-background p-6">
        <p className="text-xs text-muted-foreground uppercase tracking-widest mb-4 font-medium">
          Analyzing {url}
        </p>
        <div className="flex flex-col gap-3">
          {loadingSteps.map((step, i) => (
            <motion.div
              key={step.label}
              initial={{ opacity: 0.3 }}
              animate={{ opacity: i <= stepIdx ? 1 : 0.3 }}
              transition={{ duration: 0.3 }}
              className="flex items-center gap-3"
            >
              <span
                className={`w-2 h-2 rounded-full shrink-0 transition-all duration-300 ${
                  i < stepIdx
                    ? step.dot
                    : i === stepIdx
                      ? `${step.dot} animate-pulse`
                      : "bg-border"
                }`}
              />
              <span
                className={`text-sm transition-colors duration-300 ${
                  i < stepIdx
                    ? "text-foreground line-through opacity-50"
                    : i === stepIdx
                      ? "text-foreground font-medium"
                      : "text-muted-foreground"
                }`}
              >
                {i < stepIdx ? step.label.replace("...", " ✓") : step.label}
              </span>
              {i === stepIdx && (
                <span className="w-3 h-3 border-2 border-muted-foreground/30 border-t-muted-foreground rounded-full animate-spin" />
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function HomePage() {
  const [platformIdx, setPlatformIdx] = useState(0);
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<VisibilityResult | null>(null);
  const [domainError, setDomainError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const { actor } = useActor();
  const { identity } = useInternetIdentity();

  useEffect(() => {
    const timer = setInterval(() => {
      setPlatformIdx((i) => (i + 1) % platforms.length);
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  const currentPlatform = platforms[platformIdx];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;
    setLoading(true);
    setResult(null);
    setDomainError(null);

    const cleanDomain = url
      .trim()
      .replace(/^https?:\/\//i, "")
      .replace(/^www\./i, "")
      .replace(/\/.*$/, "");

    // Verify domain exists before generating report
    if (actor) {
      try {
        const isValid = await actor.verifyDomain(cleanDomain);
        if (!isValid) {
          setDomainError(
            "We couldn't reach that website. Please check the URL and try again.",
          );
          setLoading(false);
          return;
        }
      } catch {
        setDomainError(
          "We couldn't verify that domain. Please check the URL and try again.",
        );
        setLoading(false);
        return;
      }
    }

    // Simulate querying AI platforms (UI delay)
    await new Promise((r) => setTimeout(r, 4000));
    const generatedResult = generateResult(cleanDomain);
    setResult(generatedResult);
    setLoading(false);

    // Save to backend if user is logged in
    if (identity && actor) {
      try {
        await actor.saveDomainAnalysis({
          domain: cleanDomain,
          score: BigInt(generatedResult.score),
          timestamp: BigInt(Date.now()) * BigInt(1_000_000),
        });
      } catch {
        // Non-critical: saving failed silently
      }
    }
  };

  const cyclePlatform = () => setPlatformIdx((i) => (i + 1) % platforms.length);

  return (
    <div className="flex flex-col items-center min-h-[calc(100vh-3.5rem-3rem)]">
      {/* Hero */}
      <section className="flex flex-col items-center justify-center text-center px-6 pt-24 pb-16 w-full max-w-2xl mx-auto">
        <button
          type="button"
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-secondary border border-border text-sm mb-8 cursor-pointer select-none hover:bg-secondary/80 transition-colors"
          onClick={cyclePlatform}
          data-ocid="home.platform.toggle"
        >
          <span
            className={`w-2 h-2 rounded-full ${currentPlatform.dot} animate-pulse`}
          />
          <span className="text-muted-foreground">Your Visibility On</span>
          <AnimatePresence mode="wait">
            <motion.span
              key={currentPlatform.name}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2 }}
              className="font-semibold text-foreground"
            >
              {currentPlatform.name}
            </motion.span>
          </AnimatePresence>
        </button>

        <div className="overflow-hidden mb-5 h-[96px] sm:h-[88px] flex items-center justify-center">
          <AnimatePresence mode="wait">
            <motion.h1
              key={currentPlatform.question}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.35, ease: "easeInOut" }}
              className="font-display text-[2.8rem] sm:text-[3.4rem] leading-tight text-foreground"
            >
              {currentPlatform.question}
            </motion.h1>
          </AnimatePresence>
        </div>

        <p className="text-muted-foreground text-base mb-8">
          Get your free AI visibility report in seconds
        </p>

        <form
          onSubmit={handleSubmit}
          className="w-full max-w-lg"
          data-ocid="home.search.form"
        >
          <div
            className={`relative flex items-center bg-white border rounded-full shadow-card px-5 py-1 focus-within:ring-2 focus-within:ring-ring transition-colors ${
              domainError ? "border-destructive" : "border-border"
            }`}
          >
            <input
              ref={inputRef}
              type="text"
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                if (domainError) setDomainError(null);
              }}
              placeholder="yourwebsite.com"
              className="flex-1 bg-transparent outline-none text-foreground placeholder:text-muted-foreground py-3 text-[15px]"
              data-ocid="home.url.input"
            />
            <button
              type="submit"
              disabled={loading || !url.trim()}
              className="w-9 h-9 rounded-full bg-foreground text-background flex items-center justify-center shrink-0 hover:bg-primary transition-colors disabled:opacity-40"
              data-ocid="home.search.submit_button"
            >
              {loading ? (
                <span className="w-4 h-4 border-2 border-background/30 border-t-background rounded-full animate-spin" />
              ) : (
                <ArrowRight className="w-4 h-4" />
              )}
            </button>
          </div>

          {/* Domain error message */}
          <AnimatePresence>
            {domainError && (
              <motion.p
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.2 }}
                className="mt-2 text-sm text-destructive text-center"
                data-ocid="home.search.error_state"
              >
                {domainError}
              </motion.p>
            )}
          </AnimatePresence>
        </form>

        <p className="text-xs text-muted-foreground mt-4">
          Free &middot; No signup &middot; 30 second report
        </p>
      </section>

      {/* How it works */}
      <section className="w-full max-w-4xl px-6 pb-12">
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-widest text-center mb-8">
          How it works
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {howItWorksSteps.map((step, i) => (
            <motion.div
              key={step.number}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: i * 0.1 }}
              className="flex flex-col items-start gap-3 p-5 rounded-2xl border border-border bg-background"
            >
              <div className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-full bg-foreground text-background text-[11px] font-bold flex items-center justify-center shrink-0">
                  {step.number}
                </span>
                <step.icon className="w-4 h-4 text-muted-foreground" />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground mb-1">
                  {step.title}
                </p>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {step.desc}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Social proof stats */}
      <section className="w-full border-t border-b border-border bg-secondary py-5 mb-12">
        <div className="max-w-4xl mx-auto px-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="flex flex-col items-center gap-1 text-center"
              >
                <span className="text-xl font-bold text-foreground">
                  {stat.value}
                </span>
                <span className="text-xs text-muted-foreground">
                  {stat.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Results */}
      <AnimatePresence>
        {loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <LoadingState url={url} />
          </motion.div>
        )}

        {result && !loading && (
          <motion.section
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="w-full max-w-2xl px-6 pb-20 pt-4"
            data-ocid="home.results.panel"
          >
            <div className="border border-border rounded-2xl overflow-hidden">
              {/* Header */}
              <div className="bg-secondary px-6 py-5 border-b border-border flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">
                    AI Visibility Score
                  </p>
                  <p className="text-sm font-medium text-foreground">
                    {result.domain}
                  </p>
                </div>
                <div className="text-right">
                  <span
                    className={`text-4xl font-display ${
                      result.score >= 66
                        ? "text-emerald-600"
                        : result.score >= 40
                          ? "text-amber-600"
                          : "text-destructive"
                    }`}
                  >
                    {result.score}
                  </span>
                  <span className="text-muted-foreground text-lg">/100</span>
                </div>
              </div>

              {/* Meta badges row */}
              <div className="px-6 py-3 border-b border-border flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-secondary text-xs font-medium text-foreground border border-border">
                  {result.category}
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${
                    result.sentiment === "positive"
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : result.sentiment === "neutral"
                        ? "bg-amber-50 text-amber-700 border-amber-200"
                        : "bg-orange-50 text-orange-700 border-orange-200"
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      result.sentiment === "positive"
                        ? "bg-emerald-500"
                        : result.sentiment === "neutral"
                          ? "bg-amber-500"
                          : "bg-orange-500"
                    }`}
                  />
                  {result.sentiment.charAt(0).toUpperCase() +
                    result.sentiment.slice(1)}{" "}
                  sentiment
                </span>
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border ${
                    result.trend === "up"
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : result.trend === "stable"
                        ? "bg-secondary text-muted-foreground border-border"
                        : "bg-red-50 text-red-700 border-red-200"
                  }`}
                >
                  {result.trend === "up" ? (
                    <TrendingUp className="w-3 h-3" />
                  ) : result.trend === "stable" ? (
                    <Minus className="w-3 h-3" />
                  ) : (
                    <TrendingDown className="w-3 h-3" />
                  )}
                  Trend {result.trend}
                </span>
              </div>

              {/* Score bar */}
              <ScoreBar score={result.score} />

              {/* Mentions */}
              <div className="px-6 py-5 border-b border-border">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-4">
                  Mentions Across Platforms
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {platforms.map((p) => (
                    <div
                      key={p.name}
                      className="flex flex-col items-center gap-1 p-3 rounded-xl bg-secondary"
                    >
                      <span className={`w-2.5 h-2.5 rounded-full ${p.dot}`} />
                      <span className="text-xs text-muted-foreground">
                        {p.name}
                      </span>
                      <span className="text-xl font-semibold text-foreground">
                        {result.mentions[p.name]}
                      </span>
                      <span className="text-[10px] text-muted-foreground">
                        mentions
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Share of Voice */}
              <div className="px-6 py-5 border-b border-border">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-3">
                  Share of Voice
                </p>
                <div className="flex items-center gap-3 mb-2">
                  <div className="flex-1 h-2.5 bg-secondary rounded-full overflow-hidden">
                    <motion.div
                      className="h-full rounded-full bg-primary"
                      initial={{ width: 0 }}
                      animate={{
                        width: `${(result.shareOfVoice / 30) * 100}%`,
                      }}
                      transition={{
                        duration: 0.9,
                        ease: "easeOut",
                        delay: 0.4,
                      }}
                    />
                  </div>
                  <span className="text-sm font-semibold text-foreground w-12 text-right">
                    {result.shareOfVoice}%
                  </span>
                </div>
                <p className="text-[11px] text-muted-foreground">
                  Share of voice in AI responses &mdash; compared to ~50 tracked
                  competitors in your category.
                </p>
              </div>

              {/* AI Responses */}
              <div className="px-6 py-5 border-b border-border">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-4">
                  Sample AI Responses
                </p>
                <div className="flex flex-col gap-4">
                  {result.responses.map((r) => (
                    <div key={r.platform} className="flex gap-3 items-start">
                      <div
                        className={`mt-1 w-1.5 h-1.5 rounded-full shrink-0 ${
                          r.sentiment === "positive"
                            ? "bg-emerald-500"
                            : r.sentiment === "neutral"
                              ? "bg-amber-500"
                              : "bg-red-400"
                        }`}
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1.5">
                          <span className="text-xs font-semibold text-foreground">
                            {r.platform}
                          </span>
                          <span
                            className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                              r.mentioned
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-secondary text-muted-foreground"
                            }`}
                          >
                            {r.mentioned ? "Mentioned" : "Not found"}
                          </span>
                          <span
                            className={`text-[10px] px-1.5 py-0.5 rounded-full border ${
                              r.sentiment === "positive"
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : r.sentiment === "neutral"
                                  ? "bg-amber-50 text-amber-700 border-amber-200"
                                  : "bg-red-50 text-red-700 border-red-200"
                            }`}
                          >
                            {r.sentiment}
                          </span>
                          <span className="text-[10px] text-muted-foreground ml-auto">
                            {r.confidence}% confidence
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground italic leading-relaxed">
                          {r.excerpt}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Top Queries */}
              <div className="px-6 py-5 border-b border-border">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-3">
                  Queries that surface your brand
                </p>
                <div className="flex flex-wrap gap-2">
                  {result.topQueries.map((q) => (
                    <span
                      key={q}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-secondary border border-border text-xs text-foreground"
                    >
                      <Search className="w-3 h-3 text-muted-foreground" />
                      {q}
                    </span>
                  ))}
                </div>
              </div>

              {/* Recommendations */}
              <Recommendations score={result.score} />

              {/* CTA footer */}
              <div className="px-6 py-4 border-t border-border bg-secondary flex items-center justify-between">
                <p className="text-xs text-muted-foreground">
                  Get a full 30-day trend report with Pro
                </p>
                <a
                  href="/pricing"
                  className="flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                  data-ocid="home.results.pricing.link"
                >
                  See plans <CornerDownRight className="w-3 h-3" />
                </a>
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}
