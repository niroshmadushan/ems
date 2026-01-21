"use client";

import { api } from "~/trpc/react";
import {
    X,
    Calendar,
    Mail,
    Briefcase,
    Building2,
    Shield,
    Activity,
    LogIn,
    Monitor,
    Clock,
    UserCircle,
    Loader2,
    Package,
    Target
} from "lucide-react";
import { useState } from "react";
import { createPortal } from "react-dom";

interface UserDetailsModalProps {
    userId: string;
    onClose: () => void;
}

export default function UserDetailsModal({ userId, onClose }: UserDetailsModalProps) {
    const { data: user, isLoading } = api.user.getUserLogs.useQuery({ id: userId });
    const [tab, setTab] = useState<'PROFILE' | 'LOGS'>('PROFILE');

    if (!userId) return null;

    return createPortal(
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-white/60 dark:bg-black/80 backdrop-blur-md" onClick={onClose} />
            <div className="relative w-full max-w-4xl bg-white dark:bg-[#0a0a0a] border border-slate-100 dark:border-[#1a1a1a] rounded-[32px] overflow-hidden animate-in zoom-in-95 duration-300 max-h-[90vh] flex flex-col">

                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-[#1a1a1a] shrink-0">
                    <div>
                        <h2 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tighter italic">Personnel Detail</h2>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Profile Hash: {userId}</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="w-8 h-8 rounded-full bg-slate-100 dark:bg-[#111] flex items-center justify-center text-slate-400 hover:bg-slate-200 dark:hover:bg-[#222] transition-colors"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                {isLoading ? (
                    <div className="flex-1 flex items-center justify-center min-h-[400px]">
                        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                    </div>
                ) : !user ? (
                    <div className="flex-1 flex flex-col items-center justify-center opacity-30 min-h-[400px]">
                        <Shield className="w-16 h-16 mb-4" />
                        <h3 className="text-sm font-black uppercase tracking-widest">Protocol Null: User Not Found</h3>
                    </div>
                ) : (
                    <div className="flex-1 overflow-y-auto p-6">
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                            {/* Left: Quick Profile Card */}
                            <div className="lg:col-span-4 space-y-4">
                                <div className="bg-slate-50/50 dark:bg-[#111] border border-slate-100 dark:border-[#1a1a1a] rounded-[32px] overflow-hidden p-6 flex flex-col items-center text-center">
                                    <div className="w-24 h-24 rounded-[32px] bg-white dark:bg-[#0a0a0a] p-1 border-2 border-slate-100 dark:border-[#1a1a1a] mb-4">
                                        <div className="w-full h-full rounded-[28px] bg-slate-50 dark:bg-[#111] flex items-center justify-center overflow-hidden">
                                            {user.image ? (
                                                <img src={user.image} alt="" className="w-full h-full object-cover" />
                                            ) : (
                                                <UserCircle className="w-12 h-12 text-slate-200" />
                                            )}
                                        </div>
                                    </div>
                                    <h3 className="text-lg font-black text-slate-900 dark:text-white italic">{user.name}</h3>
                                    <p className="text-[10px] font-black uppercase text-blue-600 tracking-widest mt-1">{user.role.replace("_", " ")}</p>

                                    <div className="mt-6 w-full pt-6 border-t border-slate-200 dark:border-[#222] space-y-4">
                                        <InfoBar icon={Mail} label="Gateway" value={user.email || 'N/A'} />
                                        <InfoBar icon={Briefcase} label="Function" value={user.designation || 'N/A'} />
                                        <InfoBar icon={Building2} label="Sector" value={user.department || 'N/A'} />
                                        <InfoBar icon={Clock} label="Last Active" value={user.lastActive?.toLocaleTimeString() || 'Unknown'} />
                                    </div>

                                    <div className="mt-8 flex gap-2 w-full">
                                        <button
                                            onClick={() => setTab('PROFILE')}
                                            className={`flex-1 h-9 rounded-xl font-black text-[9px] uppercase tracking-widest transition-all ${tab === 'PROFILE' ? 'bg-blue-600 text-white' : 'border border-slate-200 dark:border-[#222] text-slate-400'}`}
                                        >
                                            Core Profile
                                        </button>
                                        <button
                                            onClick={() => setTab('LOGS')}
                                            className={`flex-1 h-9 rounded-xl font-black text-[9px] uppercase tracking-widest transition-all ${tab === 'LOGS' ? 'bg-blue-600 text-white' : 'border border-slate-200 dark:border-[#222] text-slate-400'}`}
                                        >
                                            Login history
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Right: Dynamic View */}
                            <div className="lg:col-span-8">
                                {tab === 'PROFILE' ? (
                                    <div className="grid grid-cols-1 gap-4 h-full content-start">
                                        {/* Row 1: Config */}
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            <div className="bg-slate-50/50 dark:bg-[#111] border border-slate-100 dark:border-[#1a1a1a] rounded-[24px] overflow-hidden">
                                                <div className="px-5 py-3 border-b border-slate-100 dark:border-[#1a1a1a] flex items-center justify-between">
                                                    <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Node Configuration</h4>
                                                    <Shield className="w-3 h-3 text-slate-300" />
                                                </div>
                                                <div className="p-4 grid grid-cols-1 gap-3">
                                                    <DetailBox icon={Shield} label="Protocol Status" value={user.status} color={user.status === 'ACTIVE' ? 'emerald' : 'red'} />
                                                    <DetailBox icon={Activity} label="Session Life" value="24H PERSISTENT" color="blue" />
                                                </div>
                                            </div>
                                            <div className="bg-slate-50/50 dark:bg-[#111] border border-slate-100 dark:border-[#1a1a1a] rounded-[24px] overflow-hidden">
                                                <div className="px-5 py-3 border-b border-slate-100 dark:border-[#1a1a1a] flex items-center justify-between">
                                                    <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Security</h4>
                                                    <Shield className="w-3 h-3 text-slate-300" />
                                                </div>
                                                <div className="p-4 grid grid-cols-1 gap-3">
                                                    <DetailBox icon={LogIn} label="Auth Provider" value="OTP_SECURE_GATE" color="orange" />
                                                    <DetailBox icon={Calendar} label="Commencement" value={user.emailVerified?.toLocaleDateString() || 'N/A'} color="slate" />
                                                </div>
                                            </div>
                                        </div>

                                        {/* Row 2: Assignments */}
                                        <div className="space-y-4">
                                            {/* Managed Products Section */}
                                            {(user.managedProducts?.length ?? 0) > 0 && (
                                                <div className="bg-slate-50/50 dark:bg-[#111] border border-slate-100 dark:border-[#1a1a1a] rounded-[24px] overflow-hidden">
                                                    <div className="px-5 py-3 border-b border-slate-100 dark:border-[#1a1a1a] flex items-center justify-between">
                                                        <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Managed Products</h4>
                                                        <span className="px-2 py-0.5 bg-blue-500/10 text-blue-500 text-[7px] font-black rounded-full uppercase italic">Lead</span>
                                                    </div>
                                                    <div className="p-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
                                                        {user.managedProducts?.map((product: any) => (
                                                            <div key={product.id} className="flex items-center gap-3 p-2 bg-white dark:bg-[#080808] border border-slate-100 dark:border-[#1a1a1a] rounded-xl">
                                                                <div className="w-8 h-8 rounded-lg bg-slate-50 dark:bg-[#111] border border-slate-100 dark:border-[#222] flex items-center justify-center overflow-hidden shrink-0">
                                                                    {product.logo ? (
                                                                        <img src={product.logo} alt={product.name} className="w-full h-full object-cover" />
                                                                    ) : (
                                                                        <Package className="w-4 h-4 text-slate-200" />
                                                                    )}
                                                                </div>
                                                                <div className="min-w-0">
                                                                    <p className="text-[9px] font-black text-slate-900 dark:text-white uppercase tracking-tight truncate">{product.name}</p>
                                                                    <p className="text-[7px] font-bold text-slate-400 uppercase tracking-widest mt-0.5 whitespace-nowrap">Primary Oversight</p>
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}

                                            {/* Assigned Responsibilities Section */}
                                            {(user.productResponsibilities?.length ?? 0) > 0 && (
                                                <div className="bg-slate-50/50 dark:bg-[#111] border border-slate-100 dark:border-[#1a1a1a] rounded-[24px] overflow-hidden">
                                                    <div className="px-5 py-3 border-b border-slate-100 dark:border-[#1a1a1a] flex items-center justify-between">
                                                        <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Responsibilities</h4>
                                                        <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-500 text-[7px] font-black rounded-full uppercase italic">Matrix</span>
                                                    </div>
                                                    <div className="p-3 flex flex-col gap-2">
                                                        {user.productResponsibilities?.map((resp: any) => (
                                                            <div key={resp.id} className="flex items-center justify-between p-2 bg-white dark:bg-[#080808] border border-slate-100 dark:border-[#1a1a1a] rounded-xl group hover:border-blue-500/30 transition-all">
                                                                <div className="flex items-center gap-2.5 min-w-0">
                                                                    <div className="w-7 h-7 rounded-lg bg-slate-50 dark:bg-[#111] border border-slate-100 dark:border-[#222] flex items-center justify-center overflow-hidden shrink-0">
                                                                        {resp.product.logo ? (
                                                                            <img src={resp.product.logo} alt={resp.product.name} className="w-full h-full object-cover" />
                                                                        ) : (
                                                                            <Package className="w-3.5 h-3.5 text-slate-200" />
                                                                        )}
                                                                    </div>
                                                                    <div className="min-w-0">
                                                                        <p className="text-[9px] font-black text-slate-900 dark:text-white uppercase tracking-tight truncate">{resp.activity}</p>
                                                                        <p className="text-[7px] font-bold text-slate-400 uppercase tracking-widest mt-0.5 truncate">{resp.product.name}</p>
                                                                    </div>
                                                                </div>
                                                                <div className="flex items-center gap-1.5 px-2 py-1 bg-slate-50 dark:bg-black/40 rounded-lg border border-slate-100 dark:border-[#1a1a1a] shrink-0">
                                                                    <Target className="w-2 h-2 text-blue-500" />
                                                                    <span className="text-[8px] font-black uppercase text-blue-600 tracking-tighter">TASK</span>
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}

                                            {(!user.managedProducts?.length && !user.productResponsibilities?.length) && (
                                                <div className="bg-slate-50/50 dark:bg-[#111] border border-slate-100 dark:border-[#1a1a1a] rounded-[24px] p-8 flex flex-col items-center justify-center opacity-30">
                                                    <Package className="w-8 h-8 mb-3" />
                                                    <p className="text-[9px] font-black uppercase tracking-[0.2em]">No Matrix Assignments</p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ) : (
                                    <div className="bg-slate-50/50 dark:bg-[#111] border border-slate-100 dark:border-[#1a1a1a] rounded-[32px] overflow-hidden flex flex-col h-full min-h-[500px]">
                                        <div className="p-6 border-b border-slate-100 dark:border-[#1a1a1a] bg-white/50 dark:bg-slate-900/10">
                                            <h4 className="text-[11px] font-black uppercase tracking-widest text-slate-400">Login Authentication Nodes</h4>
                                        </div>
                                        <div className="flex-1 overflow-x-auto">
                                            <table className="w-full text-left">
                                                <thead>
                                                    <tr className="bg-white/50 dark:bg-white/[0.02] text-[8px] font-black uppercase tracking-[0.15em] text-slate-400 border-b border-slate-100 dark:border-[#1a1a1a]">
                                                        <th className="px-6 py-4">Timestamp Protocol</th>
                                                        <th className="px-6 py-4">External IP</th>
                                                        <th className="px-6 py-4">Terminal Client</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-slate-100 dark:divide-[#1a1a1a]">
                                                    {user.loginLogs?.map((log: any) => (
                                                        <tr key={log.id} className="group hover:bg-white dark:hover:bg-white/[0.01]">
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
                    </div>
                )}
            </div>
        </div>,
        document.body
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
        <div className="flex items-center gap-4 p-3.5 rounded-2xl bg-white dark:bg-white/[0.02] border border-slate-100 dark:border-white/[0.02] hover:border-blue-500/20 transition-all">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${colors[color]}`}>
                <Icon className="w-4 h-4" />
            </div>
            <div className="min-w-0">
                <p className="text-[7px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">{label}</p>
                <p className="text-[11px] font-black text-slate-900 dark:text-white uppercase tracking-tight truncate">{value}</p>
            </div>
        </div>
    );
}
