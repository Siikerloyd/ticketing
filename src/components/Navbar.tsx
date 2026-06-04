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

  const navLink = (href: string, label: string) => (
    <Link
      href={href}
      className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
        pathname === href
          ? "bg-amber-600 text-white"
          : "text-slate-300 hover:bg-slate-800 hover:text-white"
      }`}
    >
      {label}
    </Link>
  );

  if (!user) return null;

  return (
    <nav className="bg-slate-900 border-b border-slate-700 px-6 py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Link href="/" className="text-xl font-bold text-amber-400">
            TicketFlow
          </Link>
          {user.role === "USER" && (
            <>
              {navLink("/dashboard", "My Tickets")}
              {navLink("/tickets/new", "New Ticket")}
            </>
          )}
          {user.role === "ADMIN" && (
            <>
              {navLink("/admin", "Dashboard")}
              {navLink("/admin/tickets", "All Tickets")}
            </>
          )}
          {user.role === "TECHNICIAN" && (
            <>
              {navLink("/tech", "My Assignments")}
              {navLink("/tech/profile", "My Profile")}
            </>
          )}
        </div>
        <div className="flex items-center gap-4">
          <span className="text-slate-400 text-sm">
            {user.fullName}
            <span className="ml-2 px-2 py-0.5 rounded bg-slate-700 text-amber-400 text-xs">
              {user.role === "USER" ? "Worker" : user.role}
            </span>
          </span>
          <button
            onClick={handleLogout}
            className="px-4 py-2 text-sm text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}
