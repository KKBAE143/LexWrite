import { Link, useLocation } from "react-router";
import {
  Home,
  Search,
  PenTool,
  Library,
  Settings,
  ChevronLeft,
  ChevronRight,
  Zap,
} from "lucide-react";
import { useSettingsStore } from "@/stores/settingsStore";

const navItems = [
  { path: "/", label: "Home", icon: Home },
  { path: "/discover", label: "Discover", icon: Search },
  { path: "/write", label: "Write", icon: PenTool },
  { path: "/library", label: "Library", icon: Library },
];

export default function Sidebar() {
  const location = useLocation();
  const { sidebarCollapsed, toggleSidebar } = useSettingsStore();

  return (
    <aside
      className={`fixed left-0 top-0 h-screen bg-white border-r border-[#E8E8ED] flex flex-col transition-all duration-300 z-50 ${
        sidebarCollapsed ? "w-16" : "w-60"
      }`}
    >
      {/* Logo */}
      <div
        className={`flex items-center gap-3 px-4 h-16 border-b border-[#E8E8ED] ${
          sidebarCollapsed ? "justify-center" : ""
        }`}
      >
        <img
          src="/images/logo.png"
          alt="LexWrite AI"
          className="w-8 h-8 flex-shrink-0"
        />
        {!sidebarCollapsed && (
          <div className="flex items-center gap-1.5">
            <Zap className="w-4 h-4 text-[#7C3AED]" />
            <span className="font-bold text-[#1A1A2E] text-lg tracking-tight">
              LexWrite
            </span>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 px-2 space-y-1">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          const Icon = item.icon;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group ${
                isActive
                  ? "bg-[#7C3AED]/10 text-[#7C3AED] border-l-[3px] border-[#7C3AED]"
                  : "text-[#64748B] hover:bg-[#F8F9FA] hover:text-[#1A1A2E]"
              } ${sidebarCollapsed ? "justify-center" : ""}`}
              title={sidebarCollapsed ? item.label : undefined}
            >
              <Icon
                className={`w-5 h-5 flex-shrink-0 ${
                  isActive ? "text-[#7C3AED]" : "text-[#94A3B8] group-hover:text-[#1A1A2E]"
                }`}
              />
              {!sidebarCollapsed && <span>{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Bottom section */}
      <div className="p-2 border-t border-[#E8E8ED] space-y-1">
        <Link
          to="/settings"
          className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group ${
            location.pathname === "/settings"
              ? "bg-[#7C3AED]/10 text-[#7C3AED] border-l-[3px] border-[#7C3AED]"
              : "text-[#64748B] hover:bg-[#F8F9FA] hover:text-[#1A1A2E]"
          } ${sidebarCollapsed ? "justify-center" : ""}`}
          title={sidebarCollapsed ? "Settings" : undefined}
        >
          <Settings
            className={`w-5 h-5 flex-shrink-0 ${
              location.pathname === "/settings"
                ? "text-[#7C3AED]"
                : "text-[#94A3B8] group-hover:text-[#1A1A2E]"
            }`}
          />
          {!sidebarCollapsed && <span>Settings</span>}
        </Link>

        <button
          onClick={toggleSidebar}
          className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-[#64748B] hover:bg-[#F8F9FA] transition-all duration-200 w-full ${
            sidebarCollapsed ? "justify-center" : ""
          }`}
        >
          {sidebarCollapsed ? (
            <ChevronRight className="w-5 h-5 text-[#94A3B8]" />
          ) : (
            <>
              <ChevronLeft className="w-5 h-5 text-[#94A3B8]" />
              <span>Collapse</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
}
