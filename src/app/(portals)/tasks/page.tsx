"use client";

import { PageWrapper } from "~/components/layout/PageWrapper";
import { api } from "~/trpc/react";
import { useSession } from "next-auth/react";
import {
    Package,
    Loader2,
    Briefcase,
    ChevronRight,
    Trophy,
    GraduationCap,
    Briefcase as BriefcaseIcon,
    Network,
    Megaphone,
    Target,
    Activity
} from "lucide-react";
import Link from "next/link";

const ACTIVITY_ICONS: Record<string, any> = {
    "POC, Demonstrations & PPT": Activity,
    "Sales Funnel": Target,
    "Marketing": Megaphone,
    "Channels": Network,
    "Key Account planning": BriefcaseIcon,
    "Product Trainings": GraduationCap,
    "Challenges / Roadblocks": Trophy,
};

const ACTIVITY_LINKS: Record<string, string> = {
    "POC, Demonstrations & PPT": "/activities/poc",
    "Sales Funnel": "/activities/sales-funnel",
    "Marketing": "/activities/marketing",
    "Channels": "/activities/channels",
    "Key Account planning": "/activities/key-account",
    "Product Trainings": "/activities/trainings",
    "Challenges / Roadblocks": "/activities/challenges",
};

export default function TasksPage() {
    const { data: session } = useSession();
    const { data: tasks, isLoading } = api.product.getMyResponsibilities.useQuery();

    const role = session?.user?.role || "USER";

    const isHead = role.endsWith("_HEAD");

    return (
        <PageWrapper role={role}>
            <div className="flex items-center justify-between mb-4">
                <div>
                    <h2 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-tighter italic leading-none">{isHead ? "Team Task Queue" : "Personalized Task Queue"}</h2>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">{isHead ? "Oversight & Team Assignments" : "Assigned Responsibilities & Milestones"}</p>
                </div>
            </div>

            {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[...Array(6)].map((_, i) => (
                        <div key={i} className="h-32 rounded-[24px] bg-white dark:bg-[#0a0a0a] border border-slate-100 dark:border-[#1a1a1a] animate-pulse" />
                    ))}
                </div>
            ) : !tasks || tasks.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-center opacity-50 bg-white dark:bg-[#0a0a0a] border border-slate-100 dark:border-[#1a1a1a] rounded-[32px]">
                    <Package className="w-12 h-12 text-slate-300 mb-4" />
                    <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-tight">No Active Assignments</h3>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">No tasks found for you {isHead && "or your team"}.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {tasks.map((task: any) => {
                        const Icon = ACTIVITY_ICONS[task.activity] || Briefcase;
                        const activityHref = ACTIVITY_LINKS[task.activity] || "#";

                        return (
                            <div
                                key={task.id}
                                className="group relative bg-white dark:bg-[#0a0a0a] border border-slate-100 dark:border-[#1a1a1a] rounded-[24px] p-5 hover:border-blue-500/30 transition-all overflow-hidden flex flex-col justify-between"
                            >
                                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                                    <Icon className="w-16 h-16 text-blue-500" />
                                </div>

                                <div>
                                    <div className="flex items-center gap-4 mb-4">
                                        <div className="w-12 h-12 rounded-xl bg-slate-50 dark:bg-[#111] border border-slate-100 dark:border-[#222] flex items-center justify-center overflow-hidden shrink-0">
                                            {task.product.logo ? (
                                                <img src={task.product.logo} alt={task.product.name} className="w-full h-full object-cover" />
                                            ) : (
                                                <Package className="w-6 h-6 text-slate-300" />
                                            )}
                                        </div>
                                        <div className="min-w-0">
                                            <h3 className="text-[10px] font-black text-blue-600 uppercase tracking-widest leading-none mb-1">Assigned Task</h3>
                                            <p className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-tight truncate">{task.activity}</p>
                                        </div>
                                    </div>

                                    <div className="space-y-3 mb-6">
                                        <div className="p-3 bg-slate-50 dark:bg-[#080808] rounded-xl border border-slate-50 dark:border-[#1a1a1a]">
                                            <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest block mb-1">Product Context</span>
                                            <p className="text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-tight truncate">{task.product.name}</p>
                                        </div>

                                        {/* Assignee Badge */}
                                        <div className="flex items-center gap-2 px-2">
                                            <div className="w-5 h-5 rounded-full bg-slate-100 dark:bg-[#222] border border-slate-100 dark:border-[#333] overflow-hidden shrink-0">
                                                {task.user.image ? <img src={task.user.image} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-[8px] font-black text-slate-400">{task.user.name?.charAt(0)}</div>}
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest leading-none">Assignee</p>
                                                <p className="text-[10px] font-bold text-slate-700 dark:text-slate-300 truncate">{task.user.id === session?.user?.id ? "You" : task.user.name}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex justify-end mt-auto">
                                    <Link
                                        href={activityHref}
                                        className="flex items-center gap-2 h-8 px-4 bg-slate-900 dark:bg-white hover:bg-blue-600 dark:hover:bg-blue-600 hover:text-white dark:hover:text-white text-white dark:text-black rounded-lg text-[9px] font-black uppercase tracking-widest transition-all hover:scale-[1.02] active:scale-95 group/btn shadow-lg w-fit"
                                    >
                                        Open Activity Portal
                                        <ChevronRight className="w-3.5 h-3.5 group-hover/btn:translate-x-0.5 transition-transform" />
                                    </Link>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </PageWrapper>
    );
}
