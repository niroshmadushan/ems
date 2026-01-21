"use client";

import { useState } from "react";
import { X, Loader2, CheckCircle2, XCircle } from "lucide-react";
import { api } from "~/trpc/react";

interface ApprovalModalProps {
    isOpen: boolean;
    onClose: () => void;
    poc: any;
}

export function ApprovalModal({ isOpen, onClose, poc }: ApprovalModalProps) {
    const utils = api.useUtils();
    const updateStatus = api.poc.updateStatus.useMutation({
        onSuccess: () => {
            utils.poc.getAll.invalidate();
            onClose();
            setRemarks("");
        },
    });

    const [remarks, setRemarks] = useState("");

    if (!isOpen || !poc) return null;

    const handleAction = (status: "DONE" | "REJECTED") => {
        if (!remarks.trim()) {
            alert("Please provide remarks for this action.");
            return;
        }
        updateStatus.mutate({
            id: poc.id,
            status,
            remarks,
        });
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-white/60 dark:bg-black/80 backdrop-blur-md" onClick={onClose} />
            <div className="relative w-full max-w-md bg-white dark:bg-[#0a0a0a] border border-slate-100 dark:border-[#1a1a1a] rounded-[32px] overflow-hidden animate-in zoom-in-95 duration-300">
                <div className="p-8">
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight italic">Status Verification</h3>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Manager Authorization Gate</p>
                        </div>
                        <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-[#111] rounded-full transition-colors">
                            <X className="w-5 h-5 text-slate-400" />
                        </button>
                    </div>

                    <div className="bg-slate-50 dark:bg-[#080808] border border-slate-100 dark:border-[#1a1a1a] rounded-2xl p-4 mb-6">
                        <p className="text-[10px] font-black uppercase text-slate-400 mb-1">Activity Context</p>
                        <p className="text-sm font-bold text-slate-700 dark:text-gray-200">{poc.customerName} - {poc.activityType}</p>
                        <p className="text-[10px] font-bold text-slate-400 mt-1">Logged by: {poc.creator.name}</p>
                    </div>

                    <div className="space-y-4">
                        <div className="space-y-1">
                            <label className="text-[9px] font-black uppercase text-slate-400 ml-1">Manager Remarks</label>
                            <textarea
                                required
                                value={remarks}
                                onChange={e => setRemarks(e.target.value)}
                                className="w-full px-4 py-3 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-blue-500/50 rounded-xl text-xs font-bold outline-none transition-all min-h-[100px]"
                                placeholder="State reason for approval or rejection..."
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-3 pt-2">
                            <button
                                onClick={() => handleAction("REJECTED")}
                                disabled={updateStatus.isPending}
                                className="h-11 rounded-xl bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white font-black text-[10px] uppercase tracking-widest transition-all flex items-center justify-center gap-2 group"
                            >
                                <XCircle className="w-4 h-4" />
                                Reject
                            </button>
                            <button
                                onClick={() => handleAction("DONE")}
                                disabled={updateStatus.isPending}
                                className="h-11 rounded-xl bg-emerald-500/10 hover:bg-emerald-500 text-emerald-500 hover:text-white font-black text-[10px] uppercase tracking-widest transition-all flex items-center justify-center gap-2 group"
                            >
                                <CheckCircle2 className="w-4 h-4" />
                                Approve
                            </button>
                        </div>
                    </div>

                    {updateStatus.isPending && (
                        <div className="absolute inset-0 bg-white/50 dark:bg-black/50 backdrop-blur-sm flex items-center justify-center">
                            <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
