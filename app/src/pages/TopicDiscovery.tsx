import { useState } from "react";
import { Link } from "react-router";
import { useTopics, useDiscoverTopics } from "@/hooks/useTopics";
import {
  Search,
  Flame,
  Sparkles,
  ArrowRight,
  Loader2,
  Zap,
  BookOpen,
} from "lucide-react";

const categories = [
  "All",
  "RERA",
  "HYDRA",
  "Waqf",
  "Land Disputes",
  "Supreme Court",
  "Amendments",
];

const categoryColors: Record<string, string> = {
  RERA: "border-l-blue-500",
  HYDRA: "border-l-emerald-500",
  Waqf: "border-l-amber-500",
  "Land Disputes": "border-l-rose-500",
  "Supreme Court": "border-l-purple-500",
  Amendments: "border-l-cyan-500",
  Other: "border-l-gray-500",
};

const categoryBgColors: Record<string, string> = {
  RERA: "bg-blue-50 text-blue-700",
  HYDRA: "bg-emerald-50 text-emerald-700",
  Waqf: "bg-amber-50 text-amber-700",
  "Land Disputes": "bg-rose-50 text-rose-700",
  "Supreme Court": "bg-purple-50 text-purple-700",
  Amendments: "bg-cyan-50 text-cyan-700",
  Other: "bg-gray-50 text-gray-700",
};

export default function TopicDiscovery() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [isDiscovering, setIsDiscovering] = useState(false);
  const [discoveredTopics, setDiscoveredTopics] = useState<
    Array<{
      title: string;
      category: string;
      brief: string;
      sources: string[];
      isHot: boolean;
      isNew: boolean;
    }>
  >([]);

  const { data: storedTopics } = useTopics(
    activeCategory === "All" ? undefined : activeCategory
  );
  const discoverMutation = useDiscoverTopics();

  const displayTopics =
    discoveredTopics.length > 0 ? discoveredTopics : storedTopics ?? [];

  async function handleDiscover() {
    setIsDiscovering(true);
    try {
      const result = await discoverMutation.mutateAsync({
        query: searchQuery || undefined,
        category: activeCategory === "All" ? undefined : activeCategory,
      });
      setDiscoveredTopics(result);
    } catch {
      // Error handled by mutation
    } finally {
      setIsDiscovering(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-[#1A1A2E]">
          Discover Article Topics
        </h1>
        <p className="text-[#64748B] mt-1">
          AI finds the hottest legal stories and trending topics for you
        </p>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-xl border border-[#E8E8ED] p-4">
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#94A3B8]" />
            <input
              type="text"
              placeholder="Search topics or click Discover to find trending stories..."
              className="w-full pl-10 pr-4 py-3 bg-[#F8F9FA] rounded-lg border border-[#E8E8ED] focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/30 focus:border-[#7C3AED] transition-all text-[#1A1A2E] placeholder:text-[#94A3B8]"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleDiscover()}
            />
          </div>
          <button
            onClick={handleDiscover}
            disabled={isDiscovering}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-[#7C3AED] to-[#3B82F6] text-white rounded-lg font-medium hover:shadow-lg hover:shadow-[#7C3AED]/25 transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed whitespace-nowrap"
          >
            {isDiscovering ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Discovering...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Discover Topics
              </>
            )}
          </button>
        </div>

        {/* Category Filters */}
        <div className="flex flex-wrap gap-2 mt-4">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all duration-200 ${
                activeCategory === cat
                  ? "bg-[#7C3AED] text-white"
                  : "bg-[#F8F9FA] text-[#64748B] hover:bg-[#E8E8ED]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Discovery Animation Overlay */}
      {isDiscovering && (
        <div className="bg-white rounded-xl border border-[#E8E8ED] p-12 text-center">
          <div className="relative w-20 h-20 mx-auto mb-6">
            <div className="absolute inset-0 rounded-full border-4 border-[#E8E8ED]" />
            <div className="absolute inset-0 rounded-full border-4 border-t-[#7C3AED] border-r-[#3B82F6] animate-spin" />
            <Zap className="absolute inset-0 m-auto w-8 h-8 text-[#7C3AED]" />
          </div>
          <h3 className="text-lg font-semibold text-[#1A1A2E] mb-2">
            AI is scanning legal news...
          </h3>
          <p className="text-[#64748B] text-sm">
            Searching LiveLaw, Bar & Bench, Times of India, and more for the
            latest RERA updates and judgments
          </p>
          <div className="flex justify-center gap-2 mt-6">
            {["Scanning sources", "Analyzing trends", "Curating topics"].map(
              (step, i) => (
                <div
                  key={step}
                  className="flex items-center gap-1.5 text-xs text-[#64748B]"
                >
                  <div
                    className={`w-2 h-2 rounded-full ${
                      i === 0
                        ? "bg-[#7C3AED] animate-pulse"
                        : i === 1
                        ? "bg-[#3B82F6]"
                        : "bg-[#E8E8ED]"
                    }`}
                  />
                  {step}
                </div>
              )
            )}
          </div>
        </div>
      )}

      {/* Topic Cards Grid */}
      {!isDiscovering && displayTopics.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {displayTopics.map((topic, i) => (
            <div
              key={i}
              className={`bg-white rounded-xl border border-[#E8E8ED] p-5 hover:shadow-lg hover:-translate-y-1 transition-all duration-200 border-l-4 ${
                categoryColors[topic.category] || categoryColors.Other
              }`}
            >
              <div className="flex items-start justify-between mb-3">
                <span
                  className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    categoryBgColors[topic.category] || categoryBgColors.Other
                  }`}
                >
                  {topic.category}
                </span>
                {topic.isHot && (
                  <div className="flex items-center gap-1 text-orange-500">
                    <Flame className="w-4 h-4" />
                    <span className="text-xs font-medium">Hot</span>
                  </div>
                )}
              </div>

              <h3 className="text-lg font-semibold text-[#1A1A2E] mb-2 line-clamp-2 leading-snug">
                {topic.title}
              </h3>

              <p className="text-sm text-[#64748B] mb-4 line-clamp-2 leading-relaxed">
                {topic.brief}
              </p>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {topic.sources?.slice(0, 2).map((source, j) => (
                    <span
                      key={j}
                      className="text-xs text-[#94A3B8] bg-[#F8F9FA] px-2 py-0.5 rounded"
                    >
                      {source}
                    </span>
                  ))}
                </div>
                <Link
                  to="/write"
                  state={{ topic: topic.title, category: topic.category }}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-[#7C3AED]/10 text-[#7C3AED] rounded-lg text-sm font-medium hover:bg-[#7C3AED] hover:text-white transition-all duration-200"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  Write
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      ) : !isDiscovering ? (
        <div className="bg-white rounded-xl border border-[#E8E8ED] p-12 text-center">
          <img
            src="/images/empty-state.png"
            alt="Discover topics"
            className="w-40 h-auto mx-auto mb-4 opacity-60"
          />
          <h3 className="text-lg font-semibold text-[#1A1A2E] mb-2">
            No topics discovered yet
          </h3>
          <p className="text-[#64748B] text-sm mb-4">
            Click "Discover Topics" to let AI find the latest trending legal
            stories for you
          </p>
          <button
            onClick={handleDiscover}
            className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-[#7C3AED] to-[#3B82F6] text-white rounded-xl font-medium hover:shadow-lg mx-auto"
          >
            <Sparkles className="w-4 h-4" />
            Discover Now
          </button>
        </div>
      ) : null}
    </div>
  );
}
