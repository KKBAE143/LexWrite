import { Routes, Route } from "react-router";
import Layout from "./components/Layout";
import Dashboard from "./pages/Dashboard";
import TopicDiscovery from "./pages/TopicDiscovery";
import ArticleWriter from "./pages/ArticleWriter";
import ArticleLibrary from "./pages/ArticleLibrary";
import Settings from "./pages/Settings";
import { Toaster } from "sonner";

export default function App() {
  return (
    <>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/discover" element={<TopicDiscovery />} />
          <Route path="/write" element={<ArticleWriter />} />
          <Route path="/library" element={<ArticleLibrary />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </Layout>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: "#1A1A2E",
            color: "#fff",
            border: "none",
          },
        }}
      />
    </>
  );
}
