"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  const navLink = (href: string, label: string) => {
    const isActive = pathname === href;
    return (
      <Link
        href={href}
        className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-150 relative ${
          isActive
            ? "text-white bg-white/[0.08] shadow-[inset_0_1px_1px_rgba(255,255,255,0.1)] border border-white/[0.06]"
            : "text-slate-400 hover:text-slate-200 hover:bg-white/[0.04]"
        }`}
      >
        {label}
      </Link>
    );
  };

  if (!user) return null;

  const roleBadgeStyle =
    user.role === "ADMIN"
      ? "bg-purple-500/15 text-purple-300 border-purple-500/30"
      : user.role === "TECHNICIAN"
      ? "bg-indigo-500/15 text-indigo-300 border-indigo-500/30"
      : "bg-emerald-500/15 text-emerald-300 border-emerald-500/30";

  const roleLabel =
    user.role === "USER" ? "Worker" : user.role === "ADMIN" ? "Admin" : "Technician";

  return (
    <nav className="sticky top-0 z-50 border-b border-white/[0.07] bg-[#0c0d14]/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Left section: Logo + Navigation */}
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-violet-500 flex items-center justify-center shadow-lg shadow-indigo-500/25 group-hover:scale-105 transition-transform duration-200">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="white"
                  strokeWidth="2.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2z" />
                  <path d="M13 5v2" />
                  <path d="M13 17v2" />
                  <path d="M13 11v2" />
                </svg>
              </div>
              <div className="flex flex-col">
                <span className="text-base font-bold tracking-tight text-white group-hover:text-indigo-200 transition-colors">
                  TicketFlow
                </span>
              </div>
            </Link>

            <div className="hidden md:flex items-center gap-1.5 pl-2 border-l border-white/[0.08]">
              {user.role === "USER" && (
                <>
                  {navLink("/dashboard", "My Tickets")}
                  {navLink("/tickets/new", "New Ticket")}
                </>
              )}
              {user.role === "ADMIN" && (
                <>
                  {navLink("/admin", "Overview")}
                  {navLink("/admin/tickets", "All Tickets")}
                </>
              )}
              {user.role === "TECHNICIAN" && (
                <>
                  {navLink("/tech", "My Assignments")}
                  {navLink("/tech/profile", "Specialties & Skills")}
                </>
              )}
            </div>
          </div>

          {/* Right section: Profile + Role + Logout */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2.5 pl-3 pr-2 py-1.5 rounded-full bg-white/[0.03] border border-white/[0.06]">
              <div className="w-6 h-6 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-xs font-semibold text-white shadow-sm">
                {user.fullName ? user.fullName.charAt(0).toUpperCase() : "U"}
              </div>
              <span className="text-sm font-medium text-slate-200 max-w-[140px] truncate hidden sm:inline">
                {user.fullName}
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-[11px] font-medium border ${roleBadgeStyle}`}
              >
                {roleLabel}
              </span>
            </div>

            <button
              onClick={handleLogout}
              title="Sign out"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm text-slate-400 hover:text-rose-300 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/20 transition-all duration-150"
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="opacity-70 group-hover:opacity-100"
              >
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
