import { useSession, signOut } from "next-auth/react";
import { usePathname } from "next/navigation";
import { Sun, Moon, User, Bell, Search, LogOut, AlertTriangle, X } from "lucide-react";
import { useTheme } from "next-themes";
import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { api } from "~/trpc/react";

export function Header() {
    const { data: session } = useSession();
    const { data: user } = api.user.getMe.useQuery(undefined, {
        enabled: !!session,
    });
    const pathname = usePathname();
    const { setTheme, resolvedTheme } = useTheme();
    const [mounted, setMounted] = useState(false);
    const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

    useEffect(() => setMounted(true), []);

    const getPageTitle = () => {
        const parts = pathname.split("/").filter(Boolean);
        if (parts.length === 0) return "Overview";
        const lastPart = parts[parts.length - 1];
        return lastPart ? lastPart.charAt(0).toUpperCase() + lastPart.slice(1).replace("-", " ") : "Dashboard";
    };

    const logoutModal = showLogoutConfirm && mounted && createPortal(
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 animate-in fade-in duration-300">
            <div
                className="absolute inset-0 bg-white/60 dark:bg-black/80 backdrop-blur-md transition-colors"
                onClick={() => setShowLogoutConfirm(false)}
            />
            <div className="relative w-full max-w-sm bg-white dark:bg-[#0a0a0a] border border-slate-100 dark:border-[#1a1a1a] rounded-[32px] overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300 transition-all">
                <div className="p-8 space-y-6">
                    <div className="flex flex-col items-center text-center space-y-4">
                        <div className="w-16 h-16 rounded-[24px] bg-red-500/10 flex items-center justify-center text-red-500">
                            <AlertTriangle className="w-8 h-8" />
                        </div>
                        <div className="space-y-1">
                            <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight italic">Security Exit</h3>
                            <p className="text-xs text-slate-500 dark:text-gray-500 font-bold">Are you sure you want to terminate the current session?</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <button
                            onClick={() => setShowLogoutConfirm(false)}
                            className="h-12 rounded-2xl font-black text-[10px] uppercase tracking-widest text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={() => signOut({ callbackUrl: "/auth/signin" })}
                            className="h-12 bg-red-500 hover:bg-red-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-lg shadow-red-500/20 transition-all active:scale-95"
                        >
                            Terminate
                        </button>
                    </div>
                </div>
            </div>
        </div>,
        document.body
    );

    return (
        <header className="h-14 bg-white/40 dark:bg-[#050505]/40 backdrop-blur-md border-b border-slate-100 dark:border-[#1a1a1a] sticky top-0 z-40 px-6 flex items-center justify-between transition-all">
            <div className="flex items-center gap-4">
                <h2 className="text-[11px] font-black text-slate-900 dark:text-white tracking-[0.2em] uppercase italic">
                    {getPageTitle()}
                </h2>
                <div className="h-3 w-[1px] bg-slate-200 dark:bg-[#1a1a1a]" />
                <p className="text-[7px] font-black text-slate-400 uppercase tracking-widest hidden sm:block">
                    EMS / {new Date().getFullYear()} TERMINAL
                </p>
            </div>

            <div className="flex items-center gap-4">
                {/* Icons Area */}
                <div className="flex items-center gap-2">
                    <button className="relative p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-[#111] transition-all group">
                        <Bell className="w-3.5 h-3.5 text-slate-500 group-hover:text-blue-600 transition-colors" />
                        <span className="absolute top-1.5 right-1.5 w-1 h-1 bg-blue-600 rounded-full border border-white dark:border-[#050505]" />
                    </button>

                    <button
                        onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
                        className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-[#111] transition-all group"
                    >
                        {mounted && (resolvedTheme === "dark" ? (
                            <Sun className="w-3.5 h-3.5 text-yellow-500 group-hover:rotate-45 transition-transform" />
                        ) : (
                            <Moon className="w-3.5 h-3.5 text-slate-500 group-hover:-rotate-12 transition-transform" />
                        ))}
                    </button>

                    <button
                        onClick={() => setShowLogoutConfirm(true)}
                        className="p-1.5 rounded-lg hover:bg-red-500/10 dark:hover:bg-red-500/10 transition-all group"
                    >
                        <LogOut className="w-3.5 h-3.5 text-slate-400 group-hover:text-red-500 transition-colors" />
                    </button>
                </div>

                <div className="h-5 w-[1px] bg-slate-100 dark:bg-[#1a1a1a]" />

                <Link
                    href={`/${session?.user?.role?.toLowerCase().replace("_", "-")}/settings`}
                    className="flex items-center gap-2.5 group cursor-pointer active:scale-95 transition-all"
                >
                    <div className="text-right hidden sm:block">
                        <p className="text-[10px] font-black text-slate-800 dark:text-white leading-none">
                            {session?.user?.name || "User"}
                        </p>
                        <p className="text-[7px] font-bold text-blue-600 uppercase tracking-[0.2em] mt-0.5">
                            {session?.user?.role?.replace("_", " ") || "Member"}
                        </p>
                    </div>
                    <div className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-[#111] p-0.5 border border-slate-200 dark:border-[#1a1a1a] transition-all group-hover:border-blue-500/50">
                        <div className="w-full h-full rounded-[6px] bg-white dark:bg-[#050505] flex items-center justify-center overflow-hidden">
                            {user?.image ? (
                                <img src={user.image} alt="Profile" className="w-full h-full object-cover" />
                            ) : (
                                <User className="w-3.5 h-3.5 text-slate-300" />
                            )}
                        </div>
                    </div>
                </Link>
            </div>

            {logoutModal}
        </header>
    );
}
