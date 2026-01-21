"use client";

import { X, Calendar, DollarSign, Target, MessageSquare, Briefcase, Activity, CheckSquare, Zap, FileText, ArrowUpRight } from "lucide-react";
import { cn } from "~/lib/utils";

interface KeyAccountDetailsModalProps {
    isOpen: boolean;
    onClose: () => void;
    keyAccount: any;
}

export function KeyAccountDetailsModal({ isOpen, onClose, keyAccount }: KeyAccountDetailsModalProps) {
    if (!isOpen || !keyAccount) return null;

    const DetailItem = ({ icon: Icon, label, value, className }: { icon: any, label: string, value: string | null | undefined, className?: string }) => (
        <div className={cn("p-4 bg-slate-50 dark:bg-[#080808] border border-slate-100 dark:border-[#1a1a1a] rounded-2xl", className)}>
            <div className="flex items-center gap-2 mb-1">
                <Icon className="w-3 h-3 text-slate-400" />
                <span className="text-[9px] font-black uppercase text-slate-400 tracking-widest">{label}</span>
            </div>
            <p className="text-xs font-bold text-slate-700 dark:text-gray-200">{value || "-"}</p>
        </div>
    );

    return (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-white/60 dark:bg-black/80 backdrop-blur-md" onClick={onClose} />
            <div className="relative w-full max-w-4xl bg-white dark:bg-[#0a0a0a] border border-slate-100 dark:border-[#1a1a1a] rounded-[40px] overflow-hidden animate-in zoom-in-95 duration-300">
                {/* Header Profile */}
                <div className="p-8 border-b border-slate-100 dark:border-[#1a1a1a]">
                    <div className="flex items-start justify-between">
                        <div className="flex items-center gap-4">
                            <div className="w-16 h-16 rounded-[24px] flex items-center justify-center border-4 border-white dark:border-[#0a0a0a] bg-violet-600 text-white">
                                <Briefcase className="w-8 h-8" />
                            </div>
                            <div>
                                <div className="flex items-center gap-2 mb-1">
                                    <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tight italic leading-none">{keyAccount.customerName}</h3>
                                </div>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{keyAccount.product?.name || "General"} • {keyAccount.strategy}</p>
                            </div>
                        </div>
                        <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-[#111] rounded-full transition-colors">
                            <X className="w-5 h-5 text-slate-400" />
                        </button>
                    </div>
                </div>

                <div className="p-8 max-h-[70vh] overflow-y-auto custom-scrollbar">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                        <DetailItem icon={Calendar} label="Date" value={new Date(keyAccount.date).toLocaleDateString()} />
                        <DetailItem icon={Zap} label="Technology" value={keyAccount.technology} />
                        <DetailItem icon={DollarSign} label="Project Budget" value={keyAccount.projectBudget} className="bg-emerald-500/5 border-emerald-500/10 text-emerald-600" />
                        <DetailItem icon={DollarSign} label="Activity Budget" value={keyAccount.activityBudget} />
                    </div>

                    <div className="space-y-6">
                        <div className="space-y-2">
                            <div className="flex items-center gap-2 px-1">
                                <Activity className="w-3.5 h-3.5 text-violet-500" />
                                <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Opportunity & Requirement</h4>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="p-5 bg-slate-50 dark:bg-[#080808] border border-slate-100 dark:border-[#1a1a1a] rounded-[24px]">
                                    <span className="text-[9px] font-black uppercase text-slate-400 tracking-widest block mb-2">Opportunity</span>
                                    <p className="text-xs font-bold text-slate-600 dark:text-gray-300 leading-relaxed italic">"{keyAccount.opportunity}"</p>
                                </div>
                                <div className="p-5 bg-slate-50 dark:bg-[#080808] border border-slate-100 dark:border-[#1a1a1a] rounded-[24px]">
                                    <span className="text-[9px] font-black uppercase text-slate-400 tracking-widest block mb-2">Requirement</span>
                                    <p className="text-xs font-bold text-slate-700 dark:text-gray-200">{keyAccount.requirement}</p>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <div className="flex items-center gap-2 px-1">
                                <Briefcase className="w-3.5 h-3.5 text-violet-500" />
                                <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Participants</h4>
                            </div>
                            <div className="p-5 bg-slate-50 dark:bg-[#080808] border border-slate-100 dark:border-[#1a1a1a] rounded-[24px]">
                                <p className="text-xs font-bold text-slate-700 dark:text-gray-200 whitespace-pre-line">{keyAccount.participants}</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <div className="flex items-center gap-2 px-1">
                                    <CheckSquare className="w-3.5 h-3.5 text-violet-500" />
                                    <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Follow Up Activities</h4>
                                </div>
                                <div className="p-5 bg-slate-50 dark:bg-[#080808] border border-slate-100 dark:border-[#1a1a1a] rounded-[24px]">
                                    <p className="text-xs font-bold text-slate-700 dark:text-gray-200">{keyAccount.followUpActivity}</p>
                                </div>
                            </div>
                            <div className="space-y-2">
                                <div className="flex items-center gap-2 px-1">
                                    <ArrowUpRight className="w-3.5 h-3.5 text-violet-500" />
                                    <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Next Step</h4>
                                </div>
                                <div className="p-5 bg-slate-50 dark:bg-[#080808] border border-slate-100 dark:border-[#1a1a1a] rounded-[24px]">
                                    <p className="text-xs font-bold text-slate-700 dark:text-gray-200">{keyAccount.nextStep}</p>
                                </div>
                            </div>
                        </div>

                        {keyAccount.remarks && (
                            <div className="space-y-2">
                                <div className="flex items-center gap-2 px-1">
                                    <MessageSquare className="w-3.5 h-3.5 text-slate-400" />
                                    <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Additional Remarks</h4>
                                </div>
                                <div className="p-5 bg-slate-50 dark:bg-[#080808] border border-slate-100 dark:border-[#1a1a1a] rounded-[24px]">
                                    <p className="text-xs font-medium text-slate-500 dark:text-gray-400 italic">"{keyAccount.remarks}"</p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                <div className="p-6 bg-slate-50 dark:bg-[#0a0a0a] border-t border-slate-100 dark:border-[#1a1a1a] flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-white dark:bg-[#111] border border-slate-100 dark:border-[#222] flex items-center justify-center text-[10px] font-black text-slate-400">
                            {keyAccount.creator.name?.charAt(0)}
                        </div>
                        <div>
                            <p className="text-[10px] font-black text-slate-800 dark:text-white leading-none uppercase tracking-tight">{keyAccount.creator.name}</p>
                            <p className="text-[8px] font-bold text-slate-400 uppercase mt-0.5">Created on {new Date(keyAccount.createdAt).toLocaleDateString()}</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="h-10 px-8 bg-slate-900 dark:bg-white text-white dark:text-black rounded-xl font-black text-[10px] uppercase tracking-widest transition-all hover:scale-105 active:scale-95">
                        Close View
                    </button>
                </div>
            </div>
        </div>
    );
}
