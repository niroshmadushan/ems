"use client";

import { useState, useEffect } from "react";
import { X, Loader2 } from "lucide-react";
import { api } from "~/trpc/react";

interface AddMarketingModalProps {
    isOpen: boolean;
    onClose: () => void;
    marketing?: any; // For editing
}

export function AddMarketingModal({ isOpen, onClose, marketing }: AddMarketingModalProps) {
    const utils = api.useUtils();

    const createMarketing = api.marketing.create.useMutation({
        onSuccess: () => {
            utils.marketing.getAll.invalidate();
            onClose();
            setFormData(initialState);
        },
    });

    const updateMarketing = api.marketing.update.useMutation({
        onSuccess: () => {
            utils.marketing.getAll.invalidate();
            onClose();
        },
    });

    const { data: products } = api.product.getMarketingAssignable.useQuery();

    const initialState = {
        productId: "",
        activityType: "Digital",
        activityName: "",
        description: "",
        date: new Date().toISOString().split('T')[0],
        budget: "",
        contribution: "Distributor",
        objectives: "",
        roi: "",
        followUpActions: "",
        nextStep: "",
        remarks: "",
    };

    const [formData, setFormData] = useState(initialState);

    // Load data for editing
    useEffect(() => {
        if (marketing && isOpen) {
            setFormData({
                productId: marketing.productId || "",
                activityType: marketing.activityType,
                activityName: marketing.activityName,
                description: marketing.description,
                date: new Date(marketing.date).toISOString().split('T')[0],
                budget: marketing.budget,
                contribution: marketing.contribution,
                objectives: marketing.objectives,
                roi: marketing.roi,
                followUpActions: marketing.followUpActions,
                nextStep: marketing.nextStep,
                remarks: marketing.remarks || "",
            });
        } else if (isOpen) {
            setFormData(initialState);
        }
    }, [marketing, isOpen]);

    if (!isOpen) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const payload = {
            ...formData,
            date: new Date(formData.date ?? new Date()),
        };

        if (marketing) {
            updateMarketing.mutate({ id: marketing.id, ...payload });
        } else {
            createMarketing.mutate(payload);
        }
    };

    const isPending = createMarketing.isPending || updateMarketing.isPending;

    return (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-white/60 dark:bg-black/80 backdrop-blur-md" onClick={onClose} />
            <div className="relative w-full max-w-4xl bg-white dark:bg-[#0a0a0a] border border-slate-100 dark:border-[#1a1a1a] rounded-[24px] overflow-hidden animate-in zoom-in-95 duration-300">
                <div className="p-6">
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight italic">{marketing ? 'Modify Marketing Activity' : 'New Marketing Activity'}</h3>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">{marketing ? 'Update Campaign Details' : 'Add to Marketing Calendar'}</p>
                        </div>
                        <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-[#111] rounded-full transition-colors">
                            <X className="w-5 h-5 text-slate-400" />
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-6 gap-3">
                            {/* Row 1: Core Details */}
                            <div className="space-y-1 col-span-1 md:col-span-2">
                                <label className="text-[8px] font-black uppercase text-slate-400 ml-1">Assigned Product</label>
                                <select
                                    required
                                    value={formData.productId}
                                    onChange={e => setFormData({ ...formData, productId: e.target.value })}
                                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-pink-500/50 rounded-lg text-[11px] font-bold outline-none transition-all appearance-none cursor-pointer"
                                >
                                    <option value="" disabled>Select Product</option>
                                    {products?.map(p => (
                                        <option key={p.id} value={p.id}>{p.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="space-y-1 col-span-1 md:col-span-1">
                                <label className="text-[8px] font-black uppercase text-slate-400 ml-1">Type</label>
                                <select
                                    value={formData.activityType}
                                    onChange={e => setFormData({ ...formData, activityType: e.target.value })}
                                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-pink-500/50 rounded-lg text-[11px] font-bold outline-none transition-all appearance-none cursor-pointer"
                                >
                                    <option value="Digital">Digital</option>
                                    <option value="Customer">Customer</option>
                                    <option value="Partner">Partner</option>
                                </select>
                            </div>
                            <div className="space-y-1 col-span-1 md:col-span-3">
                                <label className="text-[8px] font-black uppercase text-slate-400 ml-1">Activity Name</label>
                                <input
                                    required
                                    value={formData.activityName}
                                    onChange={e => setFormData({ ...formData, activityName: e.target.value })}
                                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-pink-500/50 rounded-lg text-[11px] font-bold outline-none transition-all"
                                    placeholder="Activity Title"
                                />
                            </div>

                            {/* Row 2: Description & Objectives */}
                            <div className="space-y-1 col-span-1 md:col-span-3">
                                <label className="text-[8px] font-black uppercase text-slate-400 ml-1">Description</label>
                                <textarea
                                    required
                                    value={formData.description}
                                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-pink-500/50 rounded-lg text-[11px] font-bold outline-none transition-all min-h-[50px] resize-none"
                                    placeholder="Activity details..."
                                />
                            </div>
                            <div className="space-y-1 col-span-1 md:col-span-3">
                                <label className="text-[8px] font-black uppercase text-slate-400 ml-1">Campaign Objectives</label>
                                <textarea
                                    required
                                    value={formData.objectives}
                                    onChange={e => setFormData({ ...formData, objectives: e.target.value })}
                                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-pink-500/50 rounded-lg text-[11px] font-bold outline-none transition-all min-h-[50px] resize-none"
                                    placeholder="Campaign Goals"
                                />
                            </div>

                            {/* Row 3: Financials & Date */}
                            <div className="space-y-1 col-span-1 md:col-span-1">
                                <label className="text-[8px] font-black uppercase text-slate-400 ml-1">Date</label>
                                <input
                                    type="date"
                                    required
                                    value={formData.date}
                                    onChange={e => setFormData({ ...formData, date: e.target.value })}
                                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-pink-500/50 rounded-lg text-[11px] font-bold outline-none transition-all"
                                />
                            </div>
                            <div className="space-y-1 col-span-1 md:col-span-1">
                                <label className="text-[8px] font-black uppercase text-slate-400 ml-1">Budget</label>
                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[9px] font-black text-slate-400">LKR</span>
                                    <input
                                        required
                                        value={formData.budget}
                                        onChange={e => setFormData({ ...formData, budget: e.target.value })}
                                        className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-pink-500/50 rounded-lg text-[11px] font-bold outline-none transition-all text-right"
                                        placeholder="0.00"
                                    />
                                </div>
                            </div>
                            <div className="space-y-1 col-span-1 md:col-span-1">
                                <label className="text-[8px] font-black uppercase text-slate-400 ml-1">Source</label>
                                <select
                                    value={formData.contribution}
                                    onChange={e => setFormData({ ...formData, contribution: e.target.value })}
                                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-pink-500/50 rounded-lg text-[11px] font-bold outline-none transition-all appearance-none cursor-pointer"
                                >
                                    <option value="Distributor">Distributor</option>
                                    <option value="Vendor">Vendor</option>
                                    <option value="Joint">Joint</option>
                                </select>
                            </div>
                            <div className="space-y-1 col-span-1 md:col-span-1">
                                <label className="text-[8px] font-black uppercase text-slate-400 ml-1">Target ROI</label>
                                <input
                                    required
                                    value={formData.roi}
                                    onChange={e => setFormData({ ...formData, roi: e.target.value })}
                                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-pink-500/50 rounded-lg text-[11px] font-bold outline-none transition-all"
                                    placeholder="Expectation"
                                />
                            </div>
                            <div className="space-y-1 col-span-1 md:col-span-2">
                                <label className="text-[8px] font-black uppercase text-slate-400 ml-1">Remarks</label>
                                <input
                                    value={formData.remarks}
                                    onChange={e => setFormData({ ...formData, remarks: e.target.value })}
                                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-pink-500/50 rounded-lg text-[11px] font-bold outline-none transition-all"
                                    placeholder="Notes"
                                />
                            </div>

                            {/* Row 4: Action Plan */}
                            <div className="space-y-1 col-span-1 md:col-span-3">
                                <label className="text-[8px] font-black uppercase text-slate-400 ml-1">Follow Up Actions</label>
                                <textarea
                                    required
                                    value={formData.followUpActions}
                                    onChange={e => setFormData({ ...formData, followUpActions: e.target.value })}
                                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-pink-500/50 rounded-lg text-[11px] font-bold outline-none transition-all min-h-[50px] resize-none"
                                    placeholder="Next steps..."
                                />
                            </div>
                            <div className="space-y-1 col-span-1 md:col-span-3">
                                <label className="text-[8px] font-black uppercase text-slate-400 ml-1">Immediate Next Step</label>
                                <textarea
                                    required
                                    value={formData.nextStep}
                                    onChange={e => setFormData({ ...formData, nextStep: e.target.value })}
                                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-pink-500/50 rounded-lg text-[11px] font-bold outline-none transition-all min-h-[50px] resize-none"
                                    placeholder="Current priority..."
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
                                className="h-9 px-6 bg-pink-600 hover:bg-pink-700 text-white rounded-lg font-black text-[9px] uppercase tracking-widest transition-all active:scale-95 flex items-center justify-center min-w-[140px]"
                            >
                                {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : (marketing ? "Update Record" : "Submit Record")}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
