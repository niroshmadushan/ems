"use client";

import { useState, useEffect, useRef } from "react";
import { X, Loader2, Check } from "lucide-react";
import { api } from "~/trpc/react";

interface AddChannelModalProps {
    isOpen: boolean;
    onClose: () => void;
    channel?: any; // For editing
}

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

export function AddChannelModal({ isOpen, onClose, channel }: AddChannelModalProps) {
    const utils = api.useUtils();

    const createChannel = api.channel.create.useMutation({
        onSuccess: () => {
            utils.channel.getAll.invalidate();
            onClose();
            setFormData(initialState);
        },
    });

    const updateChannel = api.channel.update.useMutation({
        onSuccess: () => {
            utils.channel.getAll.invalidate();
            onClose();
        },
    });

    const { data: products } = api.product.getChannelAssignable.useQuery();
    // Fetch Partners from CPM
    const { data: partners } = api.cpm.getAllPartners.useQuery();
    const partnerOptions = (partners?.map(p => p.name) || []).sort();

    const initialState = {
        productId: "",
        partnerName: "",
        activityType: "Business Planning",
        description: "",
        objectives: "",
        cost: "",
        budget: "",
        date: new Date().toISOString().split('T')[0],
        followUpActions: "",
        remarks: "",
    };

    const [formData, setFormData] = useState(initialState);

    // Load data for editing
    useEffect(() => {
        if (channel && isOpen) {
            setFormData({
                productId: channel.productId || "",
                partnerName: channel.partnerName,
                activityType: channel.activityType,
                description: channel.description,
                objectives: channel.objectives,
                cost: channel.cost,
                budget: channel.budget,
                date: new Date(channel.date).toISOString().split('T')[0],
                followUpActions: channel.followUpActions,
                remarks: channel.remarks || "",
            });
        } else if (isOpen) {
            setFormData(initialState);
        }
    }, [channel, isOpen]);

    if (!isOpen) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const payload = {
            ...formData,
            date: new Date(formData.date ?? new Date()),
        };

        if (channel) {
            updateChannel.mutate({ id: channel.id, ...payload });
        } else {
            createChannel.mutate(payload);
        }
    };

    const isPending = createChannel.isPending || updateChannel.isPending;

    return (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-white/60 dark:bg-black/80 backdrop-blur-md" onClick={onClose} />
            <div className="relative w-full max-w-4xl bg-white dark:bg-[#0a0a0a] border border-slate-100 dark:border-[#1a1a1a] rounded-[24px] overflow-hidden animate-in zoom-in-95 duration-300">
                <div className="p-6">
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight italic">{channel ? 'Modify Channel Activity' : 'New Channel Activity'}</h3>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">{channel ? 'Update Activity Details' : 'Add to Partner Calendar'}</p>
                        </div>
                        <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-[#111] rounded-full transition-colors">
                            <X className="w-5 h-5 text-slate-400" />
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-6 gap-3">
                            {/* Row 1: Core Identification */}
                            <div className="space-y-1 col-span-1 md:col-span-2">
                                <label className="text-[8px] font-black uppercase text-slate-400 ml-1">Assigned Product</label>
                                <select
                                    required
                                    value={formData.productId}
                                    onChange={e => setFormData({ ...formData, productId: e.target.value })}
                                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-violet-500/50 rounded-lg text-[11px] font-bold outline-none transition-all appearance-none cursor-pointer"
                                    disabled={!!channel}
                                >
                                    <option value="" disabled>Select Product</option>
                                    {products?.map(p => (
                                        <option key={p.id} value={p.id}>{p.name}</option>
                                    ))}
                                </select>
                            </div>

                            <SmartSearch
                                className="space-y-1 col-span-1 md:col-span-2"
                                label="Partner Name"
                                value={formData.partnerName}
                                onChange={(val) => setFormData({ ...formData, partnerName: val })}
                                options={partnerOptions}
                                placeholder="Search Partners..."
                            />

                            <div className="space-y-1 col-span-1 md:col-span-2">
                                <label className="text-[8px] font-black uppercase text-slate-400 ml-1">Activity Type</label>
                                <select
                                    value={formData.activityType}
                                    onChange={e => setFormData({ ...formData, activityType: e.target.value })}
                                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-violet-500/50 rounded-lg text-[11px] font-bold outline-none transition-all appearance-none cursor-pointer"
                                >
                                    <option value="Business Planning">Business Planning</option>
                                    <option value="Account Planning">Account Planning</option>
                                    <option value="Enablement">Enablement</option>
                                    <option value="Strategies">Strategies</option>
                                </select>
                            </div>

                            {/* Row 2: Content */}
                            <div className="space-y-1 col-span-1 md:col-span-3">
                                <label className="text-[8px] font-black uppercase text-slate-400 ml-1">Activity Description</label>
                                <textarea
                                    required
                                    value={formData.description}
                                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-violet-500/50 rounded-lg text-[11px] font-bold outline-none transition-all min-h-[50px] resize-none"
                                    placeholder="Describe activity..."
                                />
                            </div>

                            <div className="space-y-1 col-span-1 md:col-span-3">
                                <label className="text-[8px] font-black uppercase text-slate-400 ml-1">Key Objectives</label>
                                <textarea
                                    required
                                    value={formData.objectives}
                                    onChange={e => setFormData({ ...formData, objectives: e.target.value })}
                                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-violet-500/50 rounded-lg text-[11px] font-bold outline-none transition-all min-h-[50px] resize-none"
                                    placeholder="Objectives..."
                                />
                            </div>

                            {/* Row 3: Metrics & Financials */}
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
                            <div className="space-y-1 col-span-1 md:col-span-1">
                                <label className="text-[8px] font-black uppercase text-slate-400 ml-1">Activity Cost</label>
                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[9px] font-black text-slate-400">LKR</span>
                                    <input
                                        required
                                        value={formData.cost}
                                        onChange={e => setFormData({ ...formData, cost: e.target.value })}
                                        className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-violet-500/50 rounded-lg text-[11px] font-bold outline-none transition-all text-right"
                                        placeholder="0.00"
                                    />
                                </div>
                            </div>
                            <div className="space-y-1 col-span-1 md:col-span-1">
                                <label className="text-[8px] font-black uppercase text-slate-400 ml-1">Assigned Budget</label>
                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[9px] font-black text-slate-400">LKR</span>
                                    <input
                                        required
                                        value={formData.budget}
                                        onChange={e => setFormData({ ...formData, budget: e.target.value })}
                                        className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-violet-500/50 rounded-lg text-[11px] font-bold outline-none transition-all text-right"
                                        placeholder="0.00"
                                    />
                                </div>
                            </div>
                            <div className="space-y-1 col-span-1 md:col-span-3">
                                <label className="text-[8px] font-black uppercase text-slate-400 ml-1">Remarks</label>
                                <input
                                    value={formData.remarks}
                                    onChange={e => setFormData({ ...formData, remarks: e.target.value })}
                                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-violet-500/50 rounded-lg text-[11px] font-bold outline-none transition-all"
                                    placeholder="Notes"
                                />
                            </div>

                            {/* Row 4: Action Plan */}
                            <div className="space-y-1 col-span-1 md:col-span-6">
                                <label className="text-[8px] font-black uppercase text-slate-400 ml-1">Follow Up Activities</label>
                                <textarea
                                    required
                                    value={formData.followUpActions}
                                    onChange={e => setFormData({ ...formData, followUpActions: e.target.value })}
                                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-violet-500/50 rounded-lg text-[11px] font-bold outline-none transition-all min-h-[50px] resize-none"
                                    placeholder="Future actions..."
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
                                {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : (channel ? "Update Record" : "Submit Record")}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
