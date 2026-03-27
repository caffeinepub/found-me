import { Minus, TrendingDown, TrendingUp } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";

const companies = [
  {
    rank: 1,
    name: "Notion",
    domain: "notion.so",
    score: 91,
    trend: "up",
    chatgpt: 94,
    gemini: 89,
    claude: 92,
    perplexity: 88,
    category: "Productivity",
  },
  {
    rank: 2,
    name: "Linear",
    domain: "linear.app",
    score: 84,
    trend: "up",
    chatgpt: 87,
    gemini: 82,
    claude: 85,
    perplexity: 83,
    category: "Engineering",
  },
  {
    rank: 3,
    name: "Figma",
    domain: "figma.com",
    score: 96,
    trend: "stable",
    chatgpt: 97,
    gemini: 96,
    claude: 95,
    perplexity: 96,
    category: "Design",
  },
  {
    rank: 4,
    name: "Vercel",
    domain: "vercel.com",
    score: 88,
    trend: "up",
    chatgpt: 91,
    gemini: 85,
    claude: 89,
    perplexity: 87,
    category: "Infrastructure",
  },
  {
    rank: 5,
    name: "Stripe",
    domain: "stripe.com",
    score: 95,
    trend: "stable",
    chatgpt: 97,
    gemini: 93,
    claude: 95,
    perplexity: 94,
    category: "Payments",
  },
  {
    rank: 6,
    name: "Loom",
    domain: "loom.com",
    score: 73,
    trend: "down",
    chatgpt: 76,
    gemini: 71,
    claude: 74,
    perplexity: 70,
    category: "Video",
  },
  {
    rank: 7,
    name: "Retool",
    domain: "retool.com",
    score: 68,
    trend: "stable",
    chatgpt: 70,
    gemini: 67,
    claude: 68,
    perplexity: 65,
    category: "Developer Tools",
  },
  {
    rank: 8,
    name: "Intercom",
    domain: "intercom.com",
    score: 79,
    trend: "up",
    chatgpt: 81,
    gemini: 78,
    claude: 80,
    perplexity: 77,
    category: "Customer Support",
  },
  {
    rank: 9,
    name: "Webflow",
    domain: "webflow.com",
    score: 82,
    trend: "up",
    chatgpt: 84,
    gemini: 81,
    claude: 83,
    perplexity: 80,
    category: "No-code",
  },
  {
    rank: 10,
    name: "Framer",
    domain: "framer.com",
    score: 71,
    trend: "stable",
    chatgpt: 73,
    gemini: 70,
    claude: 71,
    perplexity: 69,
    category: "Design",
  },
];

type SortKey = "score" | "chatgpt" | "gemini" | "claude" | "perplexity";

function ScoreBar({ value }: { value: number }) {
  const color =
    value >= 85
      ? "bg-emerald-500"
      : value >= 70
        ? "bg-amber-500"
        : "bg-red-400";
  return (
    <div className="flex items-center gap-2">
      <div className="w-16 h-1.5 bg-secondary rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full ${color}`}
          style={{ width: `${value}%` }}
        />
      </div>
      <span className="text-sm tabular-nums">{value}</span>
    </div>
  );
}

function TrendIcon({ trend }: { trend: string }) {
  if (trend === "up")
    return <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />;
  if (trend === "down")
    return <TrendingDown className="w-3.5 h-3.5 text-red-400" />;
  return <Minus className="w-3.5 h-3.5 text-muted-foreground" />;
}

export default function IndexPage() {
  const [sortBy, setSortBy] = useState<SortKey>("score");
  const sorted = [...companies].sort((a, b) => b[sortBy] - a[sortBy]);

  const columns: Array<{ key: SortKey; label: string }> = [
    { key: "score", label: "Overall" },
    { key: "chatgpt", label: "ChatGPT" },
    { key: "gemini", label: "Gemini" },
    { key: "claude", label: "Claude" },
    { key: "perplexity", label: "Perplexity" },
  ];

  return (
    <section className="max-w-5xl mx-auto px-6 py-16" data-ocid="index.page">
      <div className="mb-10">
        <h1 className="font-display text-[2.4rem] sm:text-[3rem] text-foreground mb-2">
          AI Visibility Index
        </h1>
        <p className="text-muted-foreground">
          Top brands ranked by how often AI models reference them. Updated
          weekly.
        </p>
      </div>

      <div
        className="flex items-center gap-1 mb-6 flex-wrap"
        data-ocid="index.filter.tab"
      >
        {columns.map((col) => (
          <button
            key={col.key}
            type="button"
            onClick={() => setSortBy(col.key)}
            className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
              sortBy === col.key
                ? "bg-foreground text-background"
                : "text-muted-foreground hover:text-foreground hover:bg-secondary"
            }`}
          >
            {col.label}
          </button>
        ))}
      </div>

      <div
        className="border border-border rounded-2xl overflow-hidden"
        data-ocid="index.table"
      >
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-secondary">
                <th className="text-left text-xs font-medium text-muted-foreground px-5 py-3 w-10">
                  #
                </th>
                <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3">
                  Company
                </th>
                <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3 hidden sm:table-cell">
                  Category
                </th>
                <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3">
                  Overall
                </th>
                <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3 hidden md:table-cell">
                  ChatGPT
                </th>
                <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3 hidden md:table-cell">
                  Gemini
                </th>
                <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3 hidden lg:table-cell">
                  Claude
                </th>
                <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3 hidden lg:table-cell">
                  Perplexity
                </th>
                <th className="text-xs font-medium text-muted-foreground px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {sorted.map((company, i) => (
                <motion.tr
                  key={company.name}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.04 }}
                  className="border-b border-border last:border-0 hover:bg-secondary/50 transition-colors"
                  data-ocid={`index.item.${i + 1}`}
                >
                  <td className="px-5 py-3.5 text-sm text-muted-foreground tabular-nums">
                    {i + 1}
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="text-sm font-medium text-foreground">
                      {company.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {company.domain}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 hidden sm:table-cell">
                    <span className="text-xs bg-secondary border border-border text-muted-foreground px-2 py-0.5 rounded-full">
                      {company.category}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <ScoreBar value={company.score} />
                  </td>
                  <td className="px-4 py-3.5 hidden md:table-cell">
                    <span className="text-sm tabular-nums">
                      {company.chatgpt}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 hidden md:table-cell">
                    <span className="text-sm tabular-nums">
                      {company.gemini}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 hidden lg:table-cell">
                    <span className="text-sm tabular-nums">
                      {company.claude}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 hidden lg:table-cell">
                    <span className="text-sm tabular-nums">
                      {company.perplexity}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <TrendIcon trend={company.trend} />
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <p className="text-xs text-muted-foreground mt-4 text-center">
        Scores represent frequency of unprompted brand mentions across 1,000
        daily queries per platform.
      </p>
    </section>
  );
}
