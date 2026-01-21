"use client";

import { X, Calendar, MapPin, Users, Briefcase, Target, Info, MessageSquare, Clock, CheckCircle2, XCircle } from "lucide-react";
import { cn } from "~/lib/utils";

interface POCDetailsModalProps {
    isOpen: boolean;
    onClose: () => void;
    poc: any;
}

export function POCDetailsModal({ isOpen, onClose, poc }: POCDetailsModalProps) {
    if (!isOpen || !poc) return null;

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
                            <div className="w-16 h-16 rounded-[24px] flex items-center justify-center border-4 border-white dark:border-[#0a0a0a] bg-blue-600 text-white">
                                <Activity className="w-8 h-8" />
                            </div>
                            <div>
                                <div className="flex items-center gap-2 mb-1">
                                    <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tight italic leading-none">{poc.customerName}</h3>
                                </div>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Partner: {poc.partnerName} • {poc.opportunityName}</p>
                            </div>
                        </div>
                        <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-[#111] rounded-full transition-colors">
                            <X className="w-5 h-5 text-slate-400" />
                        </button>
                    </div>
                </div>

                <div className="p-8 max-h-[70vh] overflow-y-auto custom-scrollbar">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                        <DetailItem icon={Target} label="Activity Type" value={poc.activityType} />
                        <DetailItem icon={Calendar} label="Date" value={new Date(poc.date).toLocaleDateString()} />
                        <DetailItem icon={MapPin} label="Location" value={poc.location} />
                        <DetailItem icon={Users} label="Participants" value={poc.participantName} />
                        <DetailItem icon={Briefcase} label="Designation" value={poc.designation} />
                        <DetailItem icon={Target} label="Next Step" value={poc.nextStep} className="bg-blue-500/5 border-blue-500/10" />
                    </div>

                    <div className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <div className="flex items-center gap-2 px-1">
                                    <Info className="w-3.5 h-3.5 text-blue-500" />
                                    <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Requirements Specification</h4>
                                </div>
                                <div className="p-5 bg-slate-50 dark:bg-[#080808] border border-slate-100 dark:border-[#1a1a1a] rounded-[24px]">
                                    <p className="text-xs font-bold text-slate-600 dark:text-gray-300 leading-relaxed italic">"{poc.requirement}"</p>
                                </div>
                            </div>
                            <div className="space-y-2">
                                <div className="flex items-center gap-2 px-1">
                                    <Briefcase className="w-3.5 h-3.5 text-blue-500" />
                                    <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Bill of Quantity (BOQ)</h4>
                                </div>
                                <div className="p-5 bg-slate-50 dark:bg-[#080808] border border-slate-100 dark:border-[#1a1a1a] rounded-[24px]">
                                    <p className="text-xs font-bold text-slate-600 dark:text-gray-300 leading-relaxed italic">"{poc.boq}"</p>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <div className="flex items-center gap-2 px-1">
                                <Users className="w-3.5 h-3.5 text-blue-500" />
                                <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Connex Internal Team</h4>
                            </div>
                            <div className="p-5 bg-slate-50 dark:bg-[#080808] border border-slate-100 dark:border-[#1a1a1a] rounded-[24px]">
                                <p className="text-xs font-bold text-slate-700 dark:text-gray-200">{poc.connexTeam}</p>
                            </div>
                        </div>

                        {poc.remarks && (
                            <div className="space-y-2">
                                <div className="flex items-center gap-2 px-1">
                                    <MessageSquare className="w-3.5 h-3.5 text-slate-400" />
                                    <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Additional Remarks</h4>
                                </div>
                                <div className="p-5 bg-slate-50 dark:bg-[#080808] border border-slate-100 dark:border-[#1a1a1a] rounded-[24px]">
                                    <p className="text-xs font-medium text-slate-500 dark:text-gray-400 italic">"{poc.remarks}"</p>
                                </div>
                            </div>
                        )}

                        {poc.approvalRemarks && (
                            <div className="p-6 bg-emerald-500/5 dark:bg-emerald-500/5 border border-emerald-500/10 rounded-[24px]">
                                <div className="flex items-center gap-3 mb-3">
                                    <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center">
                                        <ShieldCheck className="w-5 h-5 text-emerald-500" />
                                    </div>
                                    <div>
                                        <h4 className="text-[10px] font-black uppercase text-emerald-600 dark:text-emerald-400 tracking-widest">Verification Details</h4>
                                        <p className="text-[8px] font-bold text-emerald-500/60 uppercase">System Authorized Protocol</p>
                                    </div>
                                </div>
                                <p className="text-xs font-bold text-emerald-700 dark:text-emerald-300 leading-relaxed italic">"{poc.approvalRemarks}"</p>
                            </div>
                        )}
                    </div>
                </div>

                <div className="p-6 bg-slate-50 dark:bg-[#0a0a0a] border-t border-slate-100 dark:border-[#1a1a1a] flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-white dark:bg-[#111] border border-slate-100 dark:border-[#222] flex items-center justify-center text-[10px] font-black text-slate-400">
                            {poc.creator.name?.charAt(0)}
                        </div>
                        <div>
                            <p className="text-[10px] font-black text-slate-800 dark:text-white leading-none uppercase tracking-tight">{poc.creator.name}</p>
                            <p className="text-[8px] font-bold text-slate-400 uppercase mt-0.5">Created on {new Date(poc.createdAt).toLocaleDateString()}</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="h-10 px-8 bg-slate-900 dark:bg-white text-white dark:text-black rounded-xl font-black text-[10px] uppercase tracking-widest transition-all hover:scale-105 active:scale-95">
                        Close Gate
                    </button>
                </div>
            </div>
        </div>
    );
}

import { Activity, ShieldCheck } from "lucide-react";
