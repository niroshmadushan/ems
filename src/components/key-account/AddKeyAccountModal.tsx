"use client";

import { useState, useEffect, useRef } from "react";
import { X, Loader2, Check } from "lucide-react";
import { api } from "~/trpc/react";

// Reusable Smart Search Component (High Density)
function SmartSearch({
    label,
    value,
    onChange,
    options,
    placeholder,
    className
}: {
    label: string,
    value: string,
    onChange: (val: string) => void,
    options: string[],
    placeholder: string,
    className?: string
}) {
    const [isOpen, setIsOpen] = useState(false);
    const [search, setSearch] = useState("");
    const wrapperRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        setSearch(value);
    }, [value]);

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const filteredOptions = options.filter(opt =>
        opt.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className={className} ref={wrapperRef}>
            <label className="text-[8px] font-black uppercase text-slate-400 ml-1">{label}</label>
            <div className="relative">
                <input
                    value={search}
                    onChange={(e) => {
                        setSearch(e.target.value);
                        onChange(e.target.value);
                        setIsOpen(true);
                    }}
                    onFocus={() => setIsOpen(true)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-violet-500/50 rounded-lg text-[11px] font-bold outline-none transition-all"
                    placeholder={placeholder}
                />
                {isOpen && filteredOptions.length > 0 && (
                    <div className="absolute top-full left-0 right-0 mt-1 max-h-48 overflow-y-auto bg-white dark:bg-[#0a0a0a] border border-slate-100 dark:border-[#1a1a1a] rounded-xl shadow-xl z-50 custom-scrollbar">
                        {filteredOptions.map((opt, i) => (
                            <button
                                key={i}
                                type="button"
                                onClick={() => {
                                    onChange(opt);
                                    setSearch(opt);
                                    setIsOpen(false);
                                }}
                                className="w-full text-left px-4 py-2 hover:bg-slate-50 dark:hover:bg-[#111] text-[11px] font-medium text-slate-600 dark:text-gray-300 flex items-center justify-between group"
                            >
                                {opt}
                                {value === opt && <Check className="w-3 h-3 text-violet-500" />}
                            </button>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

interface AddKeyAccountModalProps {
    isOpen: boolean;
    onClose: () => void;
    keyAccount?: any; // For editing
}

export function AddKeyAccountModal({ isOpen, onClose, keyAccount }: AddKeyAccountModalProps) {
    const utils = api.useUtils();

    const createKeyAccount = api.keyAccount.create.useMutation({
        onSuccess: () => {
            utils.keyAccount.getAll.invalidate();
            onClose();
            setFormData(initialState);
        },
    });

    const updateKeyAccount = api.keyAccount.update.useMutation({
        onSuccess: () => {
            utils.keyAccount.getAll.invalidate();
            onClose();
        },
    });

    const { data: products } = api.product.getKeyAccountAssignable.useQuery();

    // CPM Integration - Only Customers for Key Accounts
    const { data: customers } = api.cpm.getAllCustomers.useQuery();

    const cpmOptions = Array.from(new Set([
        ...(customers?.map(c => c.name) || []),
    ])).sort();

    const initialState = {
        productId: "",
        customerName: "",
        participants: "",
        strategy: "Strategy A", // Default to something or empty? User didn't specify options. Let's make it text input or select if implied. Image says "Accounts Strate.." suggesting dropdown? I'll use text for now or maybe common strategies? The image has "ticiapants name & Design", "Accounts Strate". It has a dropdown arrow in the header.
        // I will use text input for versatility unless I see enum.
        // Actually, let's keep it simple text for now.
        technology: "",
        opportunity: "",
        requirement: "",
        projectBudget: "",
        activityBudget: "",
        followUpActivity: "",
        nextStep: "",
        remarks: "",
        date: new Date().toISOString().split('T')[0],
    };

    const [formData, setFormData] = useState(initialState);

    // Load data for editing
    useEffect(() => {
        if (keyAccount && isOpen) {
            setFormData({
                productId: keyAccount.productId || "",
                customerName: keyAccount.customerName,
                participants: keyAccount.participants,
                strategy: keyAccount.strategy,
                technology: keyAccount.technology,
                opportunity: keyAccount.opportunity,
                requirement: keyAccount.requirement,
                projectBudget: keyAccount.projectBudget,
                activityBudget: keyAccount.activityBudget,
                followUpActivity: keyAccount.followUpActivity,
                nextStep: keyAccount.nextStep,
                remarks: keyAccount.remarks || "",
                date: new Date(keyAccount.date).toISOString().split('T')[0],
            });
        } else if (isOpen) {
            setFormData(initialState);
        }
    }, [keyAccount, isOpen]);

    if (!isOpen) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const payload = {
            ...formData,
            date: new Date(formData.date ?? new Date()),
        };

        if (keyAccount) {
            updateKeyAccount.mutate({ id: keyAccount.id, ...payload });
        } else {
            createKeyAccount.mutate(payload);
        }
    };

    const isPending = createKeyAccount.isPending || updateKeyAccount.isPending;

    return (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-white/60 dark:bg-black/80 backdrop-blur-md" onClick={onClose} />
            <div className="relative w-full max-w-4xl bg-white dark:bg-[#0a0a0a] border border-slate-100 dark:border-[#1a1a1a] rounded-[24px] overflow-hidden animate-in zoom-in-95 duration-300">
                <div className="p-6">
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight italic">{keyAccount ? 'Modify Key Account Plan' : 'New Key Account Plan'}</h3>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">{keyAccount ? 'Update Plan Details' : 'Create New Account Plan'}</p>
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
                                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-violet-500/50 rounded-lg text-[11px] font-bold outline-none transition-all appearance-none cursor-pointer"
                                >
                                    <option value="" disabled>Select Product</option>
                                    {products?.map(p => (
                                        <option key={p.id} value={p.id}>{p.name}</option>
                                    ))}
                                </select>
                            </div>
                            <SmartSearch
                                className="space-y-1 col-span-1 md:col-span-2"
                                label="Customer Name"
                                value={formData.customerName}
                                onChange={(val) => setFormData({ ...formData, customerName: val })}
                                options={cpmOptions}
                                placeholder="Search Customers..."
                            />
                            <div className="space-y-1 col-span-1 md:col-span-1">
                                <label className="text-[8px] font-black uppercase text-slate-400 ml-1">Technologies</label>
                                <input
                                    required
                                    value={formData.technology}
                                    onChange={e => setFormData({ ...formData, technology: e.target.value })}
                                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-violet-500/50 rounded-lg text-[11px] font-bold outline-none transition-all"
                                    placeholder="Stack"
                                />
                            </div>
                            <div className="space-y-1 col-span-1 md:col-span-1">
                                <label className="text-[8px] font-black uppercase text-slate-400 ml-1">Date</label>
                                <input
                                    type="date"
                                    required
                                    value={formData.date}
                                    onChange={e => setFormData({ ...formData, date: e.target.value })}
                                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-violet-500/50 rounded-lg text-[11px] font-bold outline-none transition-all"
                                />
                            </div>

                            {/* Row 2: Strategy & Context */}
                            <div className="space-y-1 col-span-1 md:col-span-3">
                                <label className="text-[8px] font-black uppercase text-slate-400 ml-1">Account Strategy</label>
                                <textarea
                                    required
                                    value={formData.strategy}
                                    onChange={e => setFormData({ ...formData, strategy: e.target.value })}
                                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-violet-500/50 rounded-lg text-[11px] font-bold outline-none transition-all min-h-[50px] resize-none"
                                    placeholder="Strategy details..."
                                />
                            </div>
                            <div className="space-y-1 col-span-1 md:col-span-3">
                                <label className="text-[8px] font-black uppercase text-slate-400 ml-1">Participants (Name & Designation)</label>
                                <textarea
                                    required
                                    value={formData.participants}
                                    onChange={e => setFormData({ ...formData, participants: e.target.value })}
                                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-violet-500/50 rounded-lg text-[11px] font-bold outline-none transition-all min-h-[50px] resize-none"
                                    placeholder="List participants..."
                                />
                            </div>

                            {/* Row 3: Opportunity & Requirements */}
                            <div className="space-y-1 col-span-1 md:col-span-2">
                                <label className="text-[8px] font-black uppercase text-slate-400 ml-1">Opportunity</label>
                                <input
                                    required
                                    value={formData.opportunity}
                                    onChange={e => setFormData({ ...formData, opportunity: e.target.value })}
                                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-violet-500/50 rounded-lg text-[11px] font-bold outline-none transition-all"
                                    placeholder="Opportunity"
                                />
                            </div>
                            <div className="space-y-1 col-span-1 md:col-span-2">
                                <label className="text-[8px] font-black uppercase text-slate-400 ml-1">Target Requirement</label>
                                <input
                                    required
                                    value={formData.requirement}
                                    onChange={e => setFormData({ ...formData, requirement: e.target.value })}
                                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-violet-500/50 rounded-lg text-[11px] font-bold outline-none transition-all"
                                    placeholder="Key requirements"
                                />
                            </div>
                            <div className="space-y-1 col-span-1 md:col-span-1">
                                <label className="text-[8px] font-black uppercase text-slate-400 ml-1">Project Budget</label>
                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[9px] font-black text-slate-400">LKR</span>
                                    <input
                                        required
                                        value={formData.projectBudget}
                                        onChange={e => setFormData({ ...formData, projectBudget: e.target.value })}
                                        className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-violet-500/50 rounded-lg text-[11px] font-bold outline-none transition-all text-right"
                                        placeholder="0.00"
                                    />
                                </div>
                            </div>
                            <div className="space-y-1 col-span-1 md:col-span-1">
                                <label className="text-[8px] font-black uppercase text-slate-400 ml-1">Activity Budget</label>
                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[9px] font-black text-slate-400">LKR</span>
                                    <input
                                        required
                                        value={formData.activityBudget}
                                        onChange={e => setFormData({ ...formData, activityBudget: e.target.value })}
                                        className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-violet-500/50 rounded-lg text-[11px] font-bold outline-none transition-all text-right"
                                        placeholder="0.00"
                                    />
                                </div>
                            </div>

                            {/* Row 4: Action Plan */}
                            <div className="space-y-1 col-span-1 md:col-span-2">
                                <label className="text-[8px] font-black uppercase text-slate-400 ml-1">Follow Up Activity</label>
                                <textarea
                                    required
                                    value={formData.followUpActivity}
                                    onChange={e => setFormData({ ...formData, followUpActivity: e.target.value })}
                                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-violet-500/50 rounded-lg text-[11px] font-bold outline-none transition-all min-h-[50px] resize-none"
                                    placeholder="Follow up..."
                                />
                            </div>
                            <div className="space-y-1 col-span-1 md:col-span-2">
                                <label className="text-[8px] font-black uppercase text-slate-400 ml-1">Next Step</label>
                                <textarea
                                    required
                                    value={formData.nextStep}
                                    onChange={e => setFormData({ ...formData, nextStep: e.target.value })}
                                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-violet-500/50 rounded-lg text-[11px] font-bold outline-none transition-all min-h-[50px] resize-none"
                                    placeholder="Next steps..."
                                />
                            </div>
                            <div className="space-y-1 col-span-1 md:col-span-2">
                                <label className="text-[8px] font-black uppercase text-slate-400 ml-1">Remarks</label>
                                <textarea
                                    value={formData.remarks}
                                    onChange={e => setFormData({ ...formData, remarks: e.target.value })}
                                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-violet-500/50 rounded-lg text-[11px] font-bold outline-none transition-all min-h-[50px] resize-none"
                                    placeholder="Remarks..."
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
                                {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : (keyAccount ? "Update Record" : "Submit Record")}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
