"use client";

import { PageWrapper } from "~/components/layout/PageWrapper";
import { api } from "~/trpc/react";
import { useParams, useRouter } from "next/navigation";
import {
    ArrowLeft,
    Calendar,
    Mail,
    Phone,
    Briefcase,
    Building2,
    Shield,
    Activity,
    LogIn,
    Monitor,
    Globe,
    Clock,
    UserCircle,
    Loader2
} from "lucide-react";
import { useState } from "react";

export default function UserDetailPage() {
    const params = useParams();
    const router = useRouter();
    const id = params.id as string;

    const { data: user, isLoading } = api.user.getUserLogs.useQuery({ id });
    const [tab, setTab] = useState<'PROFILE' | 'LOGS'>('PROFILE');

    if (isLoading) {
        return (
            <PageWrapper role="ADMIN">
                <div className="flex h-[600px] items-center justify-center">
                    <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                </div>
            </PageWrapper>
        );
    }

    if (!user) {
        return (
            <PageWrapper role="ADMIN">
                <div className="flex flex-col items-center justify-center h-[600px] opacity-20">
                    <Shield className="w-16 h-16 mb-4" />
                    <h3 className="text-sm font-black uppercase tracking-widest">Protocol Null: User Not Found</h3>
                </div>
            </PageWrapper>
        );
    }

    return (
        <PageWrapper role="ADMIN">
            {/* Header / Nav */}
            <div className="flex items-center gap-3 mb-6">
                <button
                    onClick={() => router.back()}
                    className="p-2.5 rounded-xl border border-slate-100 dark:border-[#1a1a1a] hover:bg-slate-50 dark:hover:bg-[#111] transition-all"
                >
                    <ArrowLeft className="w-4 h-4 text-slate-400" />
                </button>
                <div>
                    <h2 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-tighter italic">Personnel Detail</h2>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Profile Hash: {user.id}</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left: Quick Profile Card */}
                <div className="lg:col-span-4 space-y-4">
                    <div className="bg-white dark:bg-[#0a0a0a] border border-slate-100 dark:border-[#1a1a1a] rounded-[32px] overflow-hidden p-6 flex flex-col items-center text-center">
                        <div className="w-24 h-24 rounded-[32px] bg-slate-100 dark:bg-[#111] p-1 border-2 border-slate-100 dark:border-[#1a1a1a] mb-4">
                            <div className="w-full h-full rounded-[28px] bg-white dark:bg-[#050505] flex items-center justify-center overflow-hidden">
                                {user.image ? (
                                    <img src={user.image} alt="" className="w-full h-full object-cover" />
                                ) : (
                                    <UserCircle className="w-12 h-12 text-slate-200" />
                                )}
                            </div>
                        </div>
                        <h3 className="text-lg font-black text-slate-900 dark:text-white italic">{user.name}</h3>
                        <p className="text-[10px] font-black uppercase text-blue-600 tracking-widest mt-1">{user.role.replace("_", " ")}</p>

                        <div className="mt-6 w-full pt-6 border-t border-slate-100 dark:border-[#1a1a1a] space-y-4">
                            <InfoBar icon={Mail} label="Gateway" value={user.email || 'N/A'} />
                            <InfoBar icon={Briefcase} label="Function" value={user.designation || 'N/A'} />
                            <InfoBar icon={Building2} label="Sector" value={user.department || 'N/A'} />
                            <InfoBar icon={Clock} label="Last Active" value={user.lastActive?.toLocaleTimeString() || 'Unknown'} />
                        </div>

                        <div className="mt-8 flex gap-2 w-full">
                            <button
                                onClick={() => setTab('PROFILE')}
                                className={`flex-1 h-9 rounded-xl font-black text-[9px] uppercase tracking-widest transition-all ${tab === 'PROFILE' ? 'bg-blue-600 text-white' : 'border border-slate-100 dark:border-[#1a1a1a] text-slate-400'}`}
                            >
                                Core Profile
                            </button>
                            <button
                                onClick={() => setTab('LOGS')}
                                className={`flex-1 h-9 rounded-xl font-black text-[9px] uppercase tracking-widest transition-all ${tab === 'LOGS' ? 'bg-blue-600 text-white' : 'border border-slate-100 dark:border-[#1a1a1a] text-slate-400'}`}
                            >
                                Login history
                            </button>
                        </div>
                    </div>
                </div>

                {/* Right: Dynamic View */}
                <div className="lg:col-span-8">
                    {tab === 'PROFILE' ? (
                        <div className="bg-white dark:bg-[#0a0a0a] border border-slate-100 dark:border-[#1a1a1a] rounded-[32px] overflow-hidden">
                            <div className="p-6 border-b border-slate-100 dark:border-[#1a1a1a]">
                                <h4 className="text-[11px] font-black uppercase tracking-widest text-slate-400">Node Configuration</h4>
                            </div>
                            <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
                                <DetailBox icon={Shield} label="Protocol Status" value={user.status} color={user.status === 'ACTIVE' ? 'emerald' : 'red'} />
                                <DetailBox icon={Activity} label="Session Life" value="24H PERSISTENT" color="blue" />
                                <DetailBox icon={LogIn} label="Auth Provider" value="OTP_SECURE_GATE" color="orange" />
                                <DetailBox icon={Calendar} label="Commencement" value={user.emailVerified?.toLocaleDateString() || 'N/A'} color="slate" />
                            </div>
                        </div>
                    ) : (
                        <div className="bg-white dark:bg-[#0a0a0a] border border-slate-100 dark:border-[#1a1a1a] rounded-[32px] overflow-hidden flex flex-col h-full min-h-[500px]">
                            <div className="p-6 border-b border-slate-100 dark:border-[#1a1a1a] bg-slate-50/50 dark:bg-slate-900/10">
                                <h4 className="text-[11px] font-black uppercase tracking-widest text-slate-400">Login Authentication Nodes</h4>
                            </div>
                            <div className="flex-1 overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="bg-slate-50/50 dark:bg-white/[0.02] text-[8px] font-black uppercase tracking-[0.15em] text-slate-400 border-b border-slate-100 dark:border-[#1a1a1a]">
                                            <th className="px-6 py-4">Timestamp Protocol</th>
                                            <th className="px-6 py-4">External IP</th>
                                            <th className="px-6 py-4">Terminal Client</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-50 dark:divide-[#1a1a1a]">
                                        {user.loginLogs?.map((log: any) => (
                                            <tr key={log.id} className="group hover:bg-slate-50/50 dark:hover:bg-white/[0.01]">
                                                <td className="px-6 py-3">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-2 h-2 rounded-full bg-blue-500" />
                                                        <span className="text-[10px] font-mono text-slate-700 dark:text-gray-300">
                                                            {log.timestamp.toLocaleString()}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-3">
                                                    <span className="text-[10px] font-mono font-bold text-slate-500">
                                                        {log.ipAddress || "127.0.0.1 (LOCAL)"}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-3">
                                                    <div className="flex items-center gap-2">
                                                        <Monitor className="w-3 h-3 text-slate-400" />
                                                        <span className="text-[9px] font-black uppercase tracking-tighter text-slate-400 max-w-[200px] truncate">
                                                            {log.userAgent || "EMS_WORKSTATION_CLIENT"}
                                                        </span>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                        {(!user.loginLogs || user.loginLogs.length === 0) && (
                                            <tr>
                                                <td colSpan={3} className="py-20 text-center opacity-30 italic text-[10px] uppercase font-black tracking-widest">
                                                    No authentication nodes recorded
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </PageWrapper>
    );
}

function InfoBar({ icon: Icon, label, value }: any) {
    return (
        <div className="flex items-center justify-between group/info">
            <div className="flex items-center gap-2.5">
                <Icon className="w-3 h-3 text-slate-400 group-hover/info:text-blue-500 transition-colors" />
                <span className="text-[9px] font-black uppercase text-slate-400 tracking-tighter">{label}</span>
            </div>
            <span className="text-[10px] font-bold text-slate-700 dark:text-gray-300">{value}</span>
        </div>
    );
}

function DetailBox({ icon: Icon, label, value, color }: any) {
    const colors: any = {
        emerald: "bg-emerald-500/10 text-emerald-500",
        blue: "bg-blue-500/10 text-blue-500",
        orange: "bg-orange-500/10 text-orange-500",
        red: "bg-red-500/10 text-red-500",
        slate: "bg-slate-500/10 text-slate-500"
    }

    return (
        <div className="space-y-3 p-6 rounded-[24px] bg-slate-50/50 dark:bg-slate-900/5 border border-slate-50 dark:border-[#1a1a1a] hover:border-slate-200 dark:hover:border-[#222] transition-all">
            <div className="flex items-center gap-2">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${colors[color]}`}>
                    <Icon className="w-5 h-5" />
                </div>
                <div>
                    <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">{label}</p>
                    <p className="text-sm font-black text-slate-900 dark:text-white mt-0.5">{value}</p>
                </div>
            </div>
        </div>
    );
}
