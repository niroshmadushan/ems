"use client";

import { useState, useEffect } from "react";
import { X, Loader2 } from "lucide-react";
import { api } from "~/trpc/react";

interface AddChallengeModalProps {
    isOpen: boolean;
    onClose: () => void;
    challenge?: any; // For editing
}

export function AddChallengeModal({ isOpen, onClose, challenge }: AddChallengeModalProps) {
    const utils = api.useUtils();

    const createChallenge = api.challenge.create.useMutation({
        onSuccess: () => {
            utils.challenge.getAll.invalidate();
            onClose();
            setFormData(initialState);
        },
    });

    const updateChallenge = api.challenge.update.useMutation({
        onSuccess: () => {
            utils.challenge.getAll.invalidate();
            onClose();
        },
    });

    const { data: products } = api.product.getChallengeAssignable.useQuery();

    const initialState = {
        productId: "",
        challenge: "",
        improvement: "",
        nextSteps: "",
        remarks: "",
        date: new Date().toISOString().split('T')[0],
    };

    const [formData, setFormData] = useState(initialState);

    // Load data for editing
    useEffect(() => {
        if (challenge && isOpen) {
            setFormData({
                productId: challenge.productId || "",
                challenge: challenge.challenge,
                improvement: challenge.improvement,
                nextSteps: challenge.nextSteps,
                remarks: challenge.remarks || "",
                date: new Date(challenge.date).toISOString().split('T')[0],
            });
        } else if (isOpen) {
            setFormData(initialState);
        }
    }, [challenge, isOpen]);

    if (!isOpen) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const payload = {
            ...formData,
            date: new Date(formData.date ?? new Date()),
        };

        if (challenge) {
            updateChallenge.mutate({ id: challenge.id, ...payload });
        } else {
            createChallenge.mutate(payload);
        }
    };

    const isPending = createChallenge.isPending || updateChallenge.isPending;

    return (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-white/60 dark:bg-black/80 backdrop-blur-md" onClick={onClose} />
            <div className="relative w-full max-w-4xl bg-white dark:bg-[#0a0a0a] border border-slate-100 dark:border-[#1a1a1a] rounded-[24px] overflow-hidden animate-in zoom-in-95 duration-300">
                <div className="p-6">
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight italic">{challenge ? 'Modify Challenge' : 'Log New Challenge'}</h3>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">{challenge ? 'Update Challenge Details' : 'Record Challenge & Solution'}</p>
                        </div>
                        <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-[#111] rounded-full transition-colors">
                            <X className="w-5 h-5 text-slate-400" />
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-6 gap-3">
                            {/* Row 1: Core Details */}
                            <div className="space-y-1 col-span-1 md:col-span-4">
                                <label className="text-[8px] font-black uppercase text-slate-400 ml-1">Assigned Product</label>
                                <select
                                    required
                                    value={formData.productId}
                                    onChange={e => setFormData({ ...formData, productId: e.target.value })}
                                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-violet-500/50 rounded-lg text-[11px] font-bold outline-none transition-all appearance-none cursor-pointer"
                                    disabled={!!challenge}
                                >
                                    <option value="" disabled>Select Product</option>
                                    {products?.map(p => (
                                        <option key={p.id} value={p.id}>{p.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="space-y-1 col-span-1 md:col-span-2">
                                <label className="text-[8px] font-black uppercase text-slate-400 ml-1">Date</label>
                                <input
                                    type="date"
                                    required
                                    value={formData.date}
                                    onChange={e => setFormData({ ...formData, date: e.target.value })}
                                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-violet-500/50 rounded-lg text-[11px] font-bold outline-none transition-all"
                                />
                            </div>

                            {/* Row 2: Challenge & Solution */}
                            <div className="space-y-1 col-span-1 md:col-span-3">
                                <label className="text-[8px] font-black uppercase text-slate-400 ml-1">Challenge Description</label>
                                <textarea
                                    required
                                    value={formData.challenge}
                                    onChange={e => setFormData({ ...formData, challenge: e.target.value })}
                                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-violet-500/50 rounded-lg text-[11px] font-bold outline-none transition-all min-h-[50px] resize-none"
                                    placeholder="Describe the challenge..."
                                />
                            </div>

                            <div className="space-y-1 col-span-1 md:col-span-3">
                                <label className="text-[8px] font-black uppercase text-slate-400 ml-1">Improvement Plan</label>
                                <textarea
                                    required
                                    value={formData.improvement}
                                    onChange={e => setFormData({ ...formData, improvement: e.target.value })}
                                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-violet-500/50 rounded-lg text-[11px] font-bold outline-none transition-all min-h-[50px] resize-none"
                                    placeholder="Proposed improvement..."
                                />
                            </div>

                            {/* Row 3: Next Steps & Remarks */}
                            <div className="space-y-1 col-span-1 md:col-span-3">
                                <label className="text-[8px] font-black uppercase text-slate-400 ml-1">Next Steps</label>
                                <textarea
                                    required
                                    value={formData.nextSteps}
                                    onChange={e => setFormData({ ...formData, nextSteps: e.target.value })}
                                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-violet-500/50 rounded-lg text-[11px] font-bold outline-none transition-all min-h-[50px] resize-none"
                                    placeholder="Action items..."
                                />
                            </div>

                            <div className="space-y-1 col-span-1 md:col-span-3">
                                <label className="text-[8px] font-black uppercase text-slate-400 ml-1">Remarks</label>
                                <textarea
                                    value={formData.remarks}
                                    onChange={e => setFormData({ ...formData, remarks: e.target.value })}
                                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-violet-500/50 rounded-lg text-[11px] font-bold outline-none transition-all min-h-[50px] resize-none"
                                    placeholder="Any additional notes..."
                                />
                            </div>
                        </div>

                        <div className="flex gap-3 justify-end pt-2">
                            <button
                                type="button"
                                onClick={onClose}
                                className="h-9 px-6 rounded-lg font-black text-[9px] uppercase tracking-widest text-slate-400 hover:text-slate-600 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={isPending}
                                className="h-9 px-6 bg-violet-600 hover:bg-violet-700 text-white rounded-lg font-black text-[9px] uppercase tracking-widest transition-all active:scale-95 flex items-center justify-center min-w-[140px]"
                            >
                                {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : (challenge ? "Update Record" : "Submit Record")}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
