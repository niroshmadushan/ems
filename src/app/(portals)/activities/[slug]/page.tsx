"use client";

import { useSession } from "next-auth/react";
import { useParams, useRouter } from "next/navigation";
import { PageWrapper } from "~/components/layout/PageWrapper";
import { Briefcase, Loader2 } from "lucide-react";

const ACTIVITY_NAMES: Record<string, string> = {
    "poc": "POC, Demonstrations & PPT",
    "sales-funnel": "Sales Funnel",
    "marketing": "Marketing",
    "channels": "Channels",
    "key-account": "Key Account Planning",
    "trainings": "Trainings",
    "challenges": "Challenges & Improvement"
};

export default function ActivityPage() {
    const { data: session, status } = useSession();
    const params = useParams();
    const router = useRouter();
    const slug = params.slug as string;

    if (status === "loading") {
        return (
            <div className="h-screen w-full flex items-center justify-center bg-[#fafafa] dark:bg-[#050505]">
                <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
            </div>
        );
    }

    if (!session?.user) {
        router.push("/auth/signin");
        return null;
    }

    const activityName = ACTIVITY_NAMES[slug] || "Unknown Activity";

    return (
        <PageWrapper role={session.user.role}>
            <div className="space-y-6">
                <div className="flex flex-col gap-1">
                    <h1 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tight">{activityName}</h1>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Activity Portal</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="md:col-span-2 h-96 rounded-[32px] bg-white dark:bg-[#0a0a0a] border border-slate-100 dark:border-[#1a1a1a] flex flex-col items-center justify-center p-8 text-center space-y-4 shadow-2xl shadow-blue-500/5">
                        <div className="w-20 h-20 rounded-3xl bg-slate-50 dark:bg-[#111] border border-slate-100 dark:border-[#222] flex items-center justify-center mb-2">
                            <Briefcase className="w-10 h-10 text-slate-300" />
                        </div>
                        <h2 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight">Work in Progress</h2>
                        <p className="text-xs font-medium text-slate-400 max-w-sm leading-relaxed">
                            The <strong>{activityName}</strong> module is currently under development.
                            This space will soon feature comprehensive tools for managing this activity.
                        </p>
                        <span className="px-4 py-2 rounded-xl bg-blue-50 dark:bg-blue-900/10 text-blue-600 dark:text-blue-400 text-[10px] font-black uppercase tracking-widest border border-blue-100 dark:border-blue-900/20">
                            Coming Soon
                        </span>
                    </div>

                    <div className="h-96 rounded-[32px] bg-slate-50 dark:bg-[#111] border border-slate-100 dark:border-[#222] p-8 flex flex-col items-center justify-center text-center">
                        <span className="text-[100px] leading-none mb-4 opacity-5">🚧</span>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Construction Zone</p>
                    </div>
                </div>
            </div>
        </PageWrapper>
    );
}
