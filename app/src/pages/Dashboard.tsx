import { Link } from "react-router";
import { useArticleStats } from "@/hooks/useArticles";
import { useArticles } from "@/hooks/useArticles";
import { useTrendingTopics } from "@/hooks/useTopics";
import {
  FileText,
  TrendingUp,
  Flame,
  ArrowRight,
  BookOpen,
  PenTool,
  Search,
} from "lucide-react";

const categoryColors: Record<string, string> = {
  RERA: "bg-blue-100 text-blue-700",
  HYDRA: "bg-emerald-100 text-emerald-700",
  Waqf: "bg-amber-100 text-amber-700",
  "Land Disputes": "bg-rose-100 text-rose-700",
  "Supreme Court": "bg-purple-100 text-purple-700",
  Amendments: "bg-cyan-100 text-cyan-700",
  Other: "bg-gray-100 text-gray-700",
};

export default function Dashboard() {
  const { data: stats } = useArticleStats();
  const { data: articlesData } = useArticles(1, 5);
  const { data: trending } = useTrendingTopics();

  const totalArticles = stats?.totalArticles ?? 0;
  const totalWords = stats?.totalWords ?? 0;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[#1A1A2E]">
            Good Morning, Counselor
          </h1>
          <p className="text-[#64748B] mt-1">
            Ready to write your next compelling legal article?
          </p>
        </div>
        <Link
          to="/write"
          className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-[#7C3AED] to-[#3B82F6] text-white rounded-xl font-medium hover:shadow-lg hover:shadow-[#7C3AED]/25 transition-all duration-200 hover:-translate-y-0.5"
        >
          <PenTool className="w-4 h-4" />
          Write Article
        </Link>
      </div>

      {/* Hero Section */}
      <div className="relative bg-gradient-to-br from-[#1A1A2E] to-[#2D2B55] rounded-2xl p-8 text-white overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 opacity-20">
          <img
            src="/images/hero-illustration.png"
            alt=""
            className="w-full h-full object-contain"
          />
        </div>
        <div className="relative z-10 max-w-lg">
          <h2 className="text-2xl font-bold mb-2">
            AI-Powered Legal Article Writing
          </h2>
          <p className="text-white/70 mb-6 leading-relaxed">
            Discover trending topics, research with AI, and generate
            story-driven legal articles that hook readers from the first
            sentence.
          </p>
          <div className="flex gap-3">
            <Link
              to="/discover"
              className="flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-sm rounded-lg hover:bg-white/20 transition-all duration-200"
            >
              <Search className="w-4 h-4" />
              Discover Topics
            </Link>
            <Link
              to="/write"
              className="flex items-center gap-2 px-4 py-2 bg-white text-[#1A1A2E] rounded-lg hover:bg-white/90 transition-all duration-200 font-medium"
            >
              <PenTool className="w-4 h-4" />
              Start Writing
            </Link>
          </div>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl p-6 border border-[#E8E8ED] hover:shadow-md transition-shadow">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-lg bg-[#7C3AED]/10 flex items-center justify-center">
              <FileText className="w-5 h-5 text-[#7C3AED]" />
            </div>
            <span className="text-sm text-[#64748B]">Total Articles</span>
          </div>
          <p className="text-3xl font-bold text-[#1A1A2E]">{totalArticles}</p>
        </div>
        <div className="bg-white rounded-xl p-6 border border-[#E8E8ED] hover:shadow-md transition-shadow">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-lg bg-[#3B82F6]/10 flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-[#3B82F6]" />
            </div>
            <span className="text-sm text-[#64748B]">Words Written</span>
          </div>
          <p className="text-3xl font-bold text-[#1A1A2E]">
            {totalWords.toLocaleString()}
          </p>
        </div>
        <div className="bg-white rounded-xl p-6 border border-[#E8E8ED] hover:shadow-md transition-shadow">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-lg bg-[#10B981]/10 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-[#10B981]" />
            </div>
            <span className="text-sm text-[#64748B]">Writing Streak</span>
          </div>
          <p className="text-3xl font-bold text-[#1A1A2E]">
            {totalArticles > 0 ? Math.min(totalArticles, 30) : 0} days
          </p>
        </div>
      </div>

      {/* Two Column: Trending Topics + Recent Articles */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Trending Topics */}
        <div className="bg-white rounded-xl border border-[#E8E8ED] overflow-hidden">
          <div className="flex items-center justify-between p-5 border-b border-[#E8E8ED]">
            <div className="flex items-center gap-2">
              <Flame className="w-5 h-5 text-orange-500" />
              <h3 className="font-semibold text-[#1A1A2E]">Trending Topics</h3>
            </div>
            <Link
              to="/discover"
              className="text-sm text-[#7C3AED] hover:text-[#6D28D9] flex items-center gap-1"
            >
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="p-4 space-y-3">
            {trending && trending.length > 0 ? (
              trending.slice(0, 4).map((topic, i) => (
                <div
                  key={i}
                  className="flex items-start gap-3 p-3 rounded-lg hover:bg-[#F8F9FA] transition-colors group"
                >
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#7C3AED] to-[#3B82F6] flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                    {i + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-medium text-[#1A1A2E] line-clamp-2 group-hover:text-[#7C3AED] transition-colors">
                      {topic.title}
                    </h4>
                    <span
                      className={`inline-block mt-1 px-2 py-0.5 rounded-full text-xs font-medium ${
                        categoryColors[topic.category] ||
                        categoryColors.Other
                      }`}
                    >
                      {topic.category}
                    </span>
                  </div>
                  {topic.isHot && (
                    <Flame className="w-4 h-4 text-orange-500 flex-shrink-0" />
                  )}
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-[#94A3B8]">
                <p>No trending topics yet.</p>
                <Link
                  to="/discover"
                  className="text-[#7C3AED] hover:underline text-sm"
                >
                  Discover topics now
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Recent Articles */}
        <div className="bg-white rounded-xl border border-[#E8E8ED] overflow-hidden">
          <div className="flex items-center justify-between p-5 border-b border-[#E8E8ED]">
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-[#7C3AED]" />
              <h3 className="font-semibold text-[#1A1A2E]">Recent Articles</h3>
            </div>
            <Link
              to="/library"
              className="text-sm text-[#7C3AED] hover:text-[#6D28D9] flex items-center gap-1"
            >
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="p-4 space-y-3">
            {articlesData?.articles && articlesData.articles.length > 0 ? (
              articlesData.articles.slice(0, 4).map((article) => (
                <div
                  key={article.id}
                  className="flex items-start gap-3 p-3 rounded-lg hover:bg-[#F8F9FA] transition-colors group cursor-pointer"
                >
                  <div className="w-8 h-8 rounded-lg bg-[#F8F9FA] flex items-center justify-center flex-shrink-0">
                    <FileText className="w-4 h-4 text-[#94A3B8]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-medium text-[#1A1A2E] line-clamp-1 group-hover:text-[#7C3AED] transition-colors">
                      {article.title}
                    </h4>
                    <div className="flex items-center gap-2 mt-1">
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                          categoryColors[article.category] ||
                          categoryColors.Other
                        }`}
                      >
                        {article.category}
                      </span>
                      <span className="text-xs text-[#94A3B8]">
                        {article.wordCount} words
                      </span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8">
                <img
                  src="/images/empty-state.png"
                  alt="No articles"
                  className="w-32 h-auto mx-auto mb-3 opacity-60"
                />
                <p className="text-[#94A3B8] text-sm">No articles yet.</p>
                <Link
                  to="/write"
                  className="text-[#7C3AED] hover:underline text-sm"
                >
                  Write your first article
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
