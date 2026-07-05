import { useSettingsStore } from "@/stores/settingsStore";
import Sidebar from "./Sidebar";

export default function Layout({ children }: { children: React.ReactNode }) {
  const { sidebarCollapsed } = useSettingsStore();

  return (
    <div className="min-h-screen bg-[#F8F9FA]">
      <Sidebar />
      <main
        className={`transition-all duration-300 ${
          sidebarCollapsed ? "ml-16" : "ml-60"
        }`}
      >
        <div className="p-6 max-w-[1400px] mx-auto">{children}</div>
      </main>
    </div>
  );
}
