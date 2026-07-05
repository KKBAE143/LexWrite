import { useState } from "react";
import { useArticles, useDeleteArticle } from "@/hooks/useArticles";
import ReactMarkdown from "react-markdown";
import {
  Search,
  FileText,
  Trash2,
  Eye,
  Grid3X3,
  List,
  X,
  BookOpen,
  Calendar,
  Tag,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";

const categoryColors: Record<string, string> = {
  RERA: "bg-blue-100 text-blue-700",
  HYDRA: "bg-emerald-100 text-emerald-700",
  Waqf: "bg-amber-100 text-amber-700",
  "Land Disputes": "bg-rose-100 text-rose-700",
  "Supreme Court": "bg-purple-100 text-purple-700",
  Amendments: "bg-cyan-100 text-cyan-700",
  Other: "bg-gray-100 text-gray-700",
};

export default function ArticleLibrary() {
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [previewArticle, setPreviewArticle] = useState<number | null>(null);
  const [page, setPage] = useState(1);

  const { data, isLoading } = useArticles(page, 12, search || undefined);
  const deleteMutation = useDeleteArticle();

  const articles = data?.articles ?? [];
  const total = data?.total ?? 0;

  async function handleDelete(id: number) {
    if (!confirm("Are you sure you want to delete this article?")) return;
    try {
      await deleteMutation.mutateAsync({ id });
      toast.success("Article deleted");
    } catch {
      toast.error("Failed to delete article");
    }
  }

  const previewedArticle = articles.find((a) => a.id === previewArticle);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[#1A1A2E]">
            Article Library
          </h1>
          <p className="text-[#64748B] mt-1">
            Your personal collection of {total} legal articles
          </p>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="flex items-center gap-3">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#94A3B8]" />
          <input
            type="text"
            placeholder="Search articles..."
            className="w-full pl-10 pr-4 py-2.5 bg-white rounded-lg border border-[#E8E8ED] focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/30 focus:border-[#7C3AED] transition-all text-sm"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <div className="flex bg-white rounded-lg border border-[#E8E8ED] overflow-hidden">
          <button
            onClick={() => setViewMode("grid")}
            className={`p-2.5 transition-all ${
              viewMode === "grid"
                ? "bg-[#7C3AED] text-white"
                : "text-[#94A3B8] hover:text-[#64748B]"
            }`}
          >
            <Grid3X3 className="w-4 h-4" />
          </button>
          <button
            onClick={() => setViewMode("list")}
            className={`p-2.5 transition-all ${
              viewMode === "list"
                ? "bg-[#7C3AED] text-white"
                : "text-[#94A3B8] hover:text-[#64748B]"
            }`}
          >
            <List className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Articles */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 text-[#7C3AED] animate-spin" />
        </div>
      ) : articles.length === 0 ? (
        <div className="bg-white rounded-xl border border-[#E8E8ED] p-12 text-center">
          <img
            src="/images/empty-state.png"
            alt="No articles"
            className="w-40 h-auto mx-auto mb-4 opacity-60"
          />
          <h3 className="text-lg font-semibold text-[#1A1A2E] mb-2">
            No articles yet
          </h3>
          <p className="text-[#64748B] text-sm mb-4">
            Start writing your first legal article
          </p>
        </div>
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {articles.map((article) => (
            <div
              key={article.id}
              className="bg-white rounded-xl border border-[#E8E8ED] p-5 hover:shadow-lg hover:-translate-y-1 transition-all duration-200 group"
            >
              <div className="flex items-start justify-between mb-3">
                <span
                  className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    categoryColors[article.category] ||
                    categoryColors.Other
                  }`}
                >
                  {article.category}
                </span>
                <button
                  onClick={() => handleDelete(article.id)}
                  className="opacity-0 group-hover:opacity-100 p-1.5 text-[#94A3B8] hover:text-[#EF4444] hover:bg-red-50 rounded-lg transition-all"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              <h3 className="text-base font-semibold text-[#1A1A2E] mb-2 line-clamp-2 leading-snug min-h-[3rem]">
                {article.title}
              </h3>

              <p className="text-sm text-[#64748B] mb-4 line-clamp-2">
                {article.summary ||
                  article.content.slice(0, 120) + "..."}
              </p>

              <div className="flex items-center justify-between text-xs text-[#94A3B8]">
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {new Date(article.createdAt).toLocaleDateString()}
                  </span>
                  <span className="flex items-center gap-1">
                    <BookOpen className="w-3 h-3" />
                    {article.wordCount} words
                  </span>
                </div>
              </div>

              <button
                onClick={() => setPreviewArticle(article.id)}
                className="w-full mt-4 flex items-center justify-center gap-1.5 py-2 bg-[#F8F9FA] text-[#64748B] rounded-lg hover:bg-[#7C3AED] hover:text-white transition-all text-sm font-medium"
              >
                <Eye className="w-3.5 h-3.5" />
                Preview
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-[#E8E8ED] overflow-hidden">
          {articles.map((article, i) => (
            <div
              key={article.id}
              className={`flex items-center gap-4 p-4 hover:bg-[#F8F9FA] transition-colors group ${
                i < articles.length - 1 ? "border-b border-[#E8E8ED]" : ""
              }`}
            >
              <div className="w-10 h-10 rounded-lg bg-[#F8F9FA] flex items-center justify-center flex-shrink-0">
                <FileText className="w-5 h-5 text-[#94A3B8]" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-medium text-[#1A1A2E] truncate">
                  {article.title}
                </h4>
                <div className="flex items-center gap-3 mt-1">
                  <span
                    className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${
                      categoryColors[article.category] ||
                      categoryColors.Other
                    }`}
                  >
                    {article.category}
                  </span>
                  <span className="text-xs text-[#94A3B8]">
                    {new Date(article.createdAt).toLocaleDateString()}
                  </span>
                  <span className="text-xs text-[#94A3B8]">
                    {article.wordCount} words
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => setPreviewArticle(article.id)}
                  className="p-2 text-[#94A3B8] hover:text-[#7C3AED] hover:bg-[#7C3AED]/10 rounded-lg transition-all"
                >
                  <Eye className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(article.id)}
                  className="p-2 text-[#94A3B8] hover:text-[#EF4444] hover:bg-red-50 rounded-lg transition-all"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {total > 12 && (
        <div className="flex items-center justify-center gap-2">
          {Array.from({ length: Math.ceil(total / 12) }, (_, i) => (
            <button
              key={i}
              onClick={() => setPage(i + 1)}
              className={`w-8 h-8 rounded-lg text-sm font-medium transition-all ${
                page === i + 1
                  ? "bg-[#7C3AED] text-white"
                  : "bg-white text-[#64748B] border border-[#E8E8ED] hover:bg-[#F8F9FA]"
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      )}

      {/* Preview Modal */}
      {previewArticle && previewedArticle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between p-5 border-b border-[#E8E8ED]">
              <div className="flex items-center gap-3">
                <Tag className="w-5 h-5 text-[#7C3AED]" />
                <h3 className="font-semibold text-[#1A1A2E]">
                  {previewedArticle.title}
                </h3>
              </div>
              <button
                onClick={() => setPreviewArticle(null)}
                className="p-2 text-[#94A3B8] hover:text-[#1A1A2E] hover:bg-[#F8F9FA] rounded-lg transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-8 overflow-y-auto max-h-[calc(90vh-80px)]">
              <div className="flex items-center gap-3 mb-6 text-sm text-[#64748B]">
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    categoryColors[previewedArticle.category] ||
                    categoryColors.Other
                  }`}
                >
                  {previewedArticle.category}
                </span>
                <span>
                  {new Date(previewedArticle.createdAt).toLocaleDateString()}
                </span>
                <span>{previewedArticle.wordCount} words</span>
              </div>
              <div className="prose prose-lg max-w-none prose-headings:text-[#1A1A2E] prose-p:text-[#334155] prose-strong:text-[#1A1A2E]">
                <ReactMarkdown>{previewedArticle.content}</ReactMarkdown>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
