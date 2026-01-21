"use client";

import { api } from "~/trpc/react";
import Link from "next/link";
import {
    TrendingUp,
    Calendar,
    CheckCircle2,
    AlertCircle,
    Clock,
    ArrowUpRight,
    Target,
    Zap
} from "lucide-react";

export function SharedDashboard({ role }: { role: string }) {
    const { data: user } = api.user.getMe.useQuery();

    const stats = [
        { name: "Personal Score", value: "98%", icon: Target, color: "text-emerald-500", bg: "bg-emerald-500/10" },
        { name: "Tasks Complete", value: "24", icon: CheckCircle2, color: "text-blue-500", bg: "bg-blue-500/10" },
        { name: "Active Projects", value: "6", icon: Zap, color: "text-amber-500", bg: "bg-amber-500/10" },
        { name: "Pending Review", value: "3", icon: AlertCircle, color: "text-rose-500", bg: "bg-rose-500/10" },
    ];

    return (
        <div className="space-y-8 animate-in fade-in duration-700">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-black tracking-tight text-slate-800 dark:text-white">
                        Hello, {user?.name?.split(" ")[0] || "Employee"}!
                    </h1>
                    <p className="text-slate-500 dark:text-gray-500 font-bold uppercase tracking-wider text-[10px] mt-1">
                        Organizational Role: {role.replace("_", " ")}
                    </p>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-[#1e1e1e] rounded-xl border border-slate-200 dark:border-[#2c2c2c]">
                    <Calendar className="w-4 h-4 text-slate-400" />
                    <span className="text-sm font-black text-slate-600 dark:text-gray-400">
                        {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                    </span>
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat) => (
                    <div key={stat.name} className="futuristic-card group">
                        <div className="flex justify-between items-start">
                            <div className={cn("p-3 rounded-2xl transition-transform group-hover:scale-110 duration-300", stat.bg)}>
                                <stat.icon className={cn("w-6 h-6", stat.color)} />
                            </div>
                            <div className="flex items-center gap-1 text-emerald-500 font-bold text-xs">
                                <TrendingUp className="w-3 h-3" />
                                +12%
                            </div>
                        </div>
                        <div className="mt-4">
                            <p className="text-xs font-black text-slate-400 dark:text-gray-500 uppercase tracking-widest">{stat.name}</p>
                            <p className="text-2xl font-black text-slate-800 dark:text-white mt-1">{stat.value}</p>
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 futuristic-card !p-0">
                    <div className="p-6 border-b border-slate-100 dark:border-[#2c2c2c] flex justify-between items-center">
                        <h3 className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-widest">Recent Activity</h3>
                        <button className="text-[10px] font-black text-blue-600 uppercase tracking-widest hover:underline">View All</button>
                    </div>
                    <div className="divide-y divide-slate-50 dark:divide-[#2c2c2c]">
                        {[1, 2, 3, 4].map((i) => (
                            <div key={i} className="p-6 flex items-start gap-4 group hover:bg-slate-50/50 dark:hover:bg-[#1a1a1a]/50 transition-colors">
                                <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-[#2c2c2c] flex items-center justify-center shrink-0">
                                    <Clock className="w-5 h-5 text-slate-400" />
                                </div>
                                <div className="flex-1">
                                    <p className="text-sm font-bold text-slate-800 dark:text-white group-hover:text-blue-600 transition-colors">
                                        Security protocol updated for Q1
                                    </p>
                                    <p className="text-xs text-slate-500 dark:text-gray-500 mt-1">System automated message</p>
                                </div>
                                <span className="text-[10px] font-mono text-slate-400">12:45 PM</span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="futuristic-card bg-gradient-to-br from-blue-600 to-indigo-700 !border-none relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-3xl -mr-16 -mt-16" />
                    <div className="relative z-10 h-full flex flex-col justify-between">
                        <div className="space-y-4">
                            <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center">
                                <Target className="w-6 h-6 text-white" />
                            </div>
                            <h3 className="text-xl font-black text-white leading-tight">Quarterly Performance Targets</h3>
                            <p className="text-blue-100 text-sm font-medium">You are ahead of schedule by 4 days. Keep up the great work!</p>
                        </div>

                        <Link href="/reports" className="mt-8 w-full py-4 bg-white text-blue-600 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-blue-50 transition-all">
                            Generate Report
                            <ArrowUpRight className="w-4 h-4" />
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}

// Helper function needed because it's used in the component
function cn(...inputs: any[]) {
    return inputs.filter(Boolean).join(" ");
}
