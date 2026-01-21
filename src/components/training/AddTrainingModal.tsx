"use client";

import { useState, useEffect, useRef } from "react";
import { X, Loader2, Check } from "lucide-react";
import { api } from "~/trpc/react";

interface AddTrainingModalProps {
    isOpen: boolean;
    onClose: () => void;
    training?: any; // For editing
}

// Reusable Smart Search Component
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
        if (!isOpen) {
            setSearch(value);
        } else {
            setSearch(value);
        }
    }, [isOpen, value]);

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
            <label className="text-[9px] font-black uppercase text-slate-400 ml-1">{label}</label>
            <div className="relative">
                <input
                    value={search}
                    onChange={(e) => {
                        setSearch(e.target.value);
                        onChange(e.target.value);
                        setIsOpen(true);
                    }}
                    onFocus={() => setIsOpen(true)}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-violet-500/50 rounded-xl text-xs font-bold outline-none transition-all"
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
                                className="w-full text-left px-4 py-2 hover:bg-slate-50 dark:hover:bg-[#111] text-xs font-medium text-slate-600 dark:text-gray-300 flex items-center justify-between group"
                            >
                                {opt}
                                {value === opt && <Check className="w-3 h-3 text-blue-500" />}
                            </button>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

export function AddTrainingModal({ isOpen, onClose, training }: AddTrainingModalProps) {
    const utils = api.useUtils();

    const createTraining = api.training.create.useMutation({
        onSuccess: () => {
            utils.training.getAll.invalidate();
            onClose();
            setFormData(initialState);
        },
    });

    const updateTraining = api.training.update.useMutation({
        onSuccess: () => {
            utils.training.getAll.invalidate();
            onClose();
        },
    });

    const { data: products } = api.product.getTrainingAssignable.useQuery();
    // Fetch CPM Data
    const { data: customers } = api.cpm.getAllCustomers.useQuery();
    const { data: partners } = api.cpm.getAllPartners.useQuery();

    // Combine for Smart Search
    const cpmOptions = Array.from(new Set([
        ...(customers?.map(c => c.name) || []),
        ...(partners?.map(p => p.name) || [])
    ])).sort();

    const initialState = {
        productId: "",
        technology: "",
        partnerCustomer: "",
        date: new Date().toISOString().split('T')[0],
        duration: "",
        trainingType: "Administration",
        nextStep: "",
        budget: "",
        contribution: "Distributor",
        remarks: "",
    };

    const [formData, setFormData] = useState(initialState);

    // Load data for editing
    useEffect(() => {
        if (training && isOpen) {
            setFormData({
                productId: training.productId || "",
                technology: training.technology,
                partnerCustomer: training.partnerCustomer,
                date: new Date(training.date).toISOString().split('T')[0],
                duration: training.duration,
                trainingType: training.trainingType,
                nextStep: training.nextStep,
                budget: String(training.budget || ""),
                contribution: training.contribution,
                remarks: training.remarks || "",
            });
        } else if (isOpen) {
            setFormData(initialState);
        }
    }, [training, isOpen]);

    if (!isOpen) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const payload = {
            ...formData,
            date: new Date(formData.date ?? new Date()),
        };

        if (training) {
            updateTraining.mutate({ id: training.id, ...payload });
        } else {
            createTraining.mutate(payload);
        }
    };

    const isPending = createTraining.isPending || updateTraining.isPending;

    return (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-white/60 dark:bg-black/80 backdrop-blur-md" onClick={onClose} />
            <div className="relative w-full max-w-5xl bg-white dark:bg-[#0a0a0a] border border-slate-100 dark:border-[#1a1a1a] rounded-[32px] overflow-hidden animate-in zoom-in-95 duration-300">
                <div className="p-8">
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight italic">{training ? 'Modify Training Activity' : 'New Training Activity'}</h3>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">{training ? 'Update Training Details' : 'Register New Training'}</p>
                        </div>
                        <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-[#111] rounded-full transition-colors">
                            <X className="w-5 h-5 text-slate-400" />
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            {/* Row 1 */}
                            <div className="space-y-1">
                                <label className="text-[9px] font-black uppercase text-slate-400 ml-1">Assigned Product</label>
                                <select
                                    required
                                    value={formData.productId}
                                    onChange={e => setFormData({ ...formData, productId: e.target.value })}
                                    className="w-full px-4 py-3 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-violet-500/50 rounded-xl text-xs font-bold outline-none transition-all appearance-none cursor-pointer"
                                >
                                    <option value="" disabled>Select Product</option>
                                    {products?.map(p => (
                                        <option key={p.id} value={p.id}>{p.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="space-y-1">
                                <label className="text-[9px] font-black uppercase text-slate-400 ml-1">Technology</label>
                                <input
                                    required
                                    value={formData.technology}
                                    onChange={e => setFormData({ ...formData, technology: e.target.value })}
                                    className="w-full px-4 py-3 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-violet-500/50 rounded-xl text-xs font-bold outline-none transition-all"
                                    placeholder="Technology"
                                />
                            </div>
                            <SmartSearch
                                className="space-y-1 col-span-1 md:col-span-2"
                                label="Partner / Customer"
                                value={formData.partnerCustomer}
                                onChange={(val) => setFormData({ ...formData, partnerCustomer: val })}
                                options={cpmOptions}
                                placeholder="Search Partner or Customer"
                            />

                            {/* Row 2 */}
                            <div className="space-y-1">
                                <label className="text-[9px] font-black uppercase text-slate-400 ml-1">Date</label>
                                <input
                                    type="date"
                                    required
                                    value={formData.date}
                                    onChange={e => setFormData({ ...formData, date: e.target.value })}
                                    className="w-full px-4 py-3 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-violet-500/50 rounded-xl text-xs font-bold outline-none transition-all"
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-[9px] font-black uppercase text-slate-400 ml-1">Duration</label>
                                <input
                                    required
                                    value={formData.duration}
                                    onChange={e => setFormData({ ...formData, duration: e.target.value })}
                                    className="w-full px-4 py-3 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-violet-500/50 rounded-xl text-xs font-bold outline-none transition-all"
                                    placeholder="e.g. 2 Days"
                                />
                            </div>
                            <div className="space-y-1 col-span-1 md:col-span-2">
                                <label className="text-[9px] font-black uppercase text-slate-400 ml-1">Training Type</label>
                                <select
                                    value={formData.trainingType}
                                    onChange={e => setFormData({ ...formData, trainingType: e.target.value })}
                                    className="w-full px-4 py-3 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-violet-500/50 rounded-xl text-xs font-bold outline-none transition-all appearance-none cursor-pointer"
                                >
                                    <option value="Administration">Administration</option>
                                    <option value="Operations">Operations</option>
                                    <option value="Certification">Certification</option>
                                </select>
                            </div>

                            {/* Row 3 - Budgets */}
                            <div className="space-y-1">
                                <label className="text-[9px] font-black uppercase text-slate-400 ml-1">Budget</label>
                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] font-black text-slate-400">LKR</span>
                                    <input
                                        type="number"
                                        required
                                        value={formData.budget}
                                        onChange={e => setFormData({ ...formData, budget: e.target.value })}
                                        className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-violet-500/50 rounded-xl text-xs font-bold outline-none transition-all text-right"
                                        placeholder="0.00"
                                    />
                                </div>
                            </div>
                            <div className="space-y-1">
                                <label className="text-[9px] font-black uppercase text-slate-400 ml-1">Contribution</label>
                                <select
                                    value={formData.contribution}
                                    onChange={e => setFormData({ ...formData, contribution: e.target.value })}
                                    className="w-full px-4 py-3 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-violet-500/50 rounded-xl text-xs font-bold outline-none transition-all appearance-none cursor-pointer"
                                >
                                    <option value="Distributor">Distributor</option>
                                    <option value="Vendor">Vendor</option>
                                </select>
                            </div>

                            {/* Row 4 - Next Steps & Remarks */}
                            <div className="space-y-1 col-span-1 md:col-span-2">
                                <label className="text-[9px] font-black uppercase text-slate-400 ml-1">Next Step</label>
                                <textarea
                                    required
                                    value={formData.nextStep}
                                    onChange={e => setFormData({ ...formData, nextStep: e.target.value })}
                                    className="w-full px-4 py-3 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-violet-500/50 rounded-xl text-xs font-bold outline-none transition-all min-h-[60px]"
                                    placeholder="Next steps..."
                                />
                            </div>
                            <div className="space-y-1 col-span-1 md:col-span-4">
                                <label className="text-[9px] font-black uppercase text-slate-400 ml-1">Remarks</label>
                                <textarea
                                    value={formData.remarks}
                                    onChange={e => setFormData({ ...formData, remarks: e.target.value })}
                                    className="w-full px-4 py-3 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-violet-500/50 rounded-xl text-xs font-bold outline-none transition-all min-h-[60px]"
                                    placeholder="Remarks..."
                                />
                            </div>
                        </div>

                        <div className="flex gap-3 justify-end pt-4">
                            <button
                                type="button"
                                onClick={onClose}
                                className="h-11 px-8 rounded-xl font-black text-[10px] uppercase tracking-widest text-slate-400 hover:text-slate-600 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={isPending}
                                className="h-11 px-8 bg-violet-600 hover:bg-violet-700 text-white rounded-xl font-black text-[10px] uppercase tracking-widest transition-all active:scale-95 flex items-center justify-center min-w-[160px]"
                            >
                                {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : (training ? "Update Record" : "Submit Record")}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
