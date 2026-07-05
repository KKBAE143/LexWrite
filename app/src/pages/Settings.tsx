import { useState, useEffect } from "react";
import { useSettings, useUpdateSettings, useRawApiKey } from "@/hooks/useSettings";
import { useTestConnection } from "@/hooks/useAI";
import { queryClient } from "@/providers/trpc";
import {
  Key,
  Check,
  Loader2,
  Zap,
  AlertTriangle,
  ExternalLink,
  PenTool,
  BookOpen,
  Save,
} from "lucide-react";
import { toast } from "sonner";

export default function Settings() {
  const { data: settings } = useSettings();
  const { data: rawKey } = useRawApiKey();
  const updateSettings = useUpdateSettings();
  const [apiKey, setApiKey] = useState("");
  const [selectedModel, setSelectedModel] = useState("gemini-2.5-flash");
  const [defaultStyle, setDefaultStyle] = useState<"story-driven" | "formal">(
    "story-driven"
  );
  const [defaultLength, setDefaultLength] = useState<
    "short" | "medium" | "detailed"
  >("medium");
  const [defaultHook, setDefaultHook] = useState<
    "shocking-fact" | "question" | "story" | "quote"
  >("shocking-fact");
  const [testingConnection, setTestingConnection] = useState(false);

  const testConnectionQuery = useTestConnection();

  useEffect(() => {
    if (settings) {
      setSelectedModel(settings.selectedModel || "gemini-2.5-flash");
      setDefaultStyle(
        (settings.defaultStyle as "story-driven" | "formal") || "story-driven"
      );
      setDefaultLength(
        (settings.defaultLength as "short" | "medium" | "detailed") || "medium"
      );
      setDefaultHook(
        (settings.defaultHook as
          | "shocking-fact"
          | "question"
          | "story"
          | "quote") || "shocking-fact"
      );
    }
  }, [settings]);

  async function handleSave() {
    try {
      await updateSettings.mutateAsync({
        geminiApiKey: apiKey || undefined,
        selectedModel,
        defaultStyle,
        defaultLength,
        defaultHook,
      });
      setApiKey("");
      toast.success("Settings saved successfully!");
      queryClient.invalidateQueries({ queryKey: [["settings", "get"]] });
      queryClient.invalidateQueries({ queryKey: [["settings", "getRawKey"]] });
    } catch {
      toast.error("Failed to save settings.");
    }
  }

  async function handleTestConnection() {
    setTestingConnection(true);
    try {
      await queryClient.invalidateQueries({
        queryKey: [["ai", "testConnection"]],
      });
      const result = testConnectionQuery.data;
      if (result?.success) {
        toast.success(result.message);
      } else {
        toast.error(result?.message || "Connection failed");
      }
    } catch {
      toast.error("Could not test connection. Check your API key.");
    } finally {
      setTestingConnection(false);
    }
  }

  const hasKey = !!rawKey?.apiKey;

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-[#1A1A2E]">Settings</h1>
        <p className="text-[#64748B] mt-1">
          Configure your AI engine and writing preferences
        </p>
      </div>

      {/* AI Configuration */}
      <div className="bg-white rounded-xl border border-[#E8E8ED] p-6 space-y-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-lg bg-[#7C3AED]/10 flex items-center justify-center">
            <Key className="w-5 h-5 text-[#7C3AED]" />
          </div>
          <div>
            <h3 className="font-semibold text-[#1A1A2E]">
              AI Configuration
            </h3>
            <p className="text-sm text-[#64748B]">
              Connect your Gemini API key for AI-powered features
            </p>
          </div>
        </div>

        {hasKey ? (
          <div className="flex items-center gap-2 px-4 py-3 bg-emerald-50 border border-emerald-200 rounded-lg">
            <Check className="w-5 h-5 text-emerald-600" />
            <span className="text-sm text-emerald-700">
              API key configured: {settings?.geminiApiKey}
            </span>
          </div>
        ) : (
          <div className="flex items-start gap-3 px-4 py-3 bg-amber-50 border border-amber-200 rounded-lg">
            <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-amber-800">
                No API key configured
              </p>
              <p className="text-sm text-amber-700 mt-1">
                Add your free Gemini API key to enable AI research and article
                generation.
              </p>
            </div>
          </div>
        )}

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[#1A1A2E] mb-2">
              Gemini API Key
            </label>
            <input
              type="password"
              placeholder="Enter your Gemini API key..."
              className="w-full px-4 py-2.5 bg-[#F8F9FA] rounded-lg border border-[#E8E8ED] focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/30 focus:border-[#7C3AED] transition-all text-sm"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
            />
            <p className="text-xs text-[#94A3B8] mt-1.5">
              Get your free API key from{" "}
              <a
                href="https://aistudio.google.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#7C3AED] hover:underline inline-flex items-center gap-0.5"
              >
                Google AI Studio
                <ExternalLink className="w-3 h-3" />
              </a>
              . Free tier includes 250 requests/day.
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#1A1A2E] mb-2">
              Model
            </label>
            <select
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              className="w-full px-4 py-2.5 bg-[#F8F9FA] rounded-lg border border-[#E8E8ED] focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/30 text-sm"
            >
              <option value="gemini-2.5-flash">Gemini 2.5 Flash (Recommended)</option>
              <option value="gemini-2.5-flash-lite">Gemini 2.5 Flash Lite (Faster)</option>
              <option value="gemini-2.5-pro">Gemini 2.5 Pro (Advanced)</option>
            </select>
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleSave}
              disabled={updateSettings.isPending}
              className="flex items-center gap-2 px-5 py-2.5 bg-[#7C3AED] text-white rounded-lg hover:bg-[#6D28D9] transition-all disabled:opacity-60 text-sm font-medium"
            >
              {updateSettings.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              Save
            </button>
            {hasKey && (
              <button
                onClick={handleTestConnection}
                disabled={testingConnection}
                className="flex items-center gap-2 px-5 py-2.5 border border-[#E8E8ED] text-[#64748B] rounded-lg hover:bg-[#F8F9FA] transition-all disabled:opacity-60 text-sm"
              >
                {testingConnection ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Zap className="w-4 h-4" />
                )}
                Test Connection
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Writing Preferences */}
      <div className="bg-white rounded-xl border border-[#E8E8ED] p-6 space-y-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-lg bg-[#3B82F6]/10 flex items-center justify-center">
            <PenTool className="w-5 h-5 text-[#3B82F6]" />
          </div>
          <div>
            <h3 className="font-semibold text-[#1A1A2E]">
              Writing Preferences
            </h3>
            <p className="text-sm text-[#64748B]">
              Default settings for article generation
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[#1A1A2E] mb-2">
              Default Style
            </label>
            <select
              value={defaultStyle}
              onChange={(e) =>
                setDefaultStyle(e.target.value as "story-driven" | "formal")
              }
              className="w-full px-4 py-2.5 bg-[#F8F9FA] rounded-lg border border-[#E8E8ED] focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/30 text-sm"
            >
              <option value="story-driven">
                Story-Driven (Movie-style narrative + legal analysis)
              </option>
              <option value="formal">
                Formal Legal (Professional legal analysis)
              </option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#1A1A2E] mb-2">
              Default Length
            </label>
            <select
              value={defaultLength}
              onChange={(e) =>
                setDefaultLength(
                  e.target.value as "short" | "medium" | "detailed"
                )
              }
              className="w-full px-4 py-2.5 bg-[#F8F9FA] rounded-lg border border-[#E8E8ED] focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/30 text-sm"
            >
              <option value="short">Short (500 words)</option>
              <option value="medium">Medium (1000 words)</option>
              <option value="detailed">Detailed (1500+ words)</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#1A1A2E] mb-2">
              Default Hook Type
            </label>
            <select
              value={defaultHook}
              onChange={(e) =>
                setDefaultHook(
                  e.target.value as
                    | "shocking-fact"
                    | "question"
                    | "story"
                    | "quote"
                )
              }
              className="w-full px-4 py-2.5 bg-[#F8F9FA] rounded-lg border border-[#E8E8ED] focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/30 text-sm"
            >
              <option value="shocking-fact">Shocking Fact</option>
              <option value="question">Rhetorical Question</option>
              <option value="story">Personal Story</option>
              <option value="quote">Powerful Quote</option>
            </select>
          </div>

          <button
            onClick={handleSave}
            disabled={updateSettings.isPending}
            className="flex items-center gap-2 px-5 py-2.5 bg-[#7C3AED] text-white rounded-lg hover:bg-[#6D28D9] transition-all disabled:opacity-60 text-sm font-medium"
          >
            {updateSettings.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            Save Preferences
          </button>
        </div>
      </div>

      {/* About */}
      <div className="bg-white rounded-xl border border-[#E8E8ED] p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[#7C3AED] to-[#3B82F6] flex items-center justify-center">
            <Zap className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-[#1A1A2E]">About LexWrite AI</h3>
            <p className="text-sm text-[#94A3B8]">Version 1.0</p>
          </div>
        </div>
        <p className="text-sm text-[#64748B] leading-relaxed">
          LexWrite AI is an intelligent legal article writing platform designed
          for lawyers in India. It combines AI-powered topic discovery, web
          research, and story-driven legal article generation to help you write
          compelling content that hooks readers from the first sentence.
        </p>
        <div className="mt-4 flex items-center gap-4 text-sm text-[#94A3B8]">
          <span className="flex items-center gap-1">
            <BookOpen className="w-3.5 h-3.5" />
            Built for Indian Legal Content
          </span>
          <span className="flex items-center gap-1">
            <Zap className="w-3.5 h-3.5" />
            Powered by Google Gemini
          </span>
        </div>
      </div>
    </div>
  );
}
