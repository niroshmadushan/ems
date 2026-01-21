"use client";

import { useState, useEffect, useRef } from "react";
import { X, Loader2, Check } from "lucide-react";
import { api } from "~/trpc/react";

interface AddSalesModalProps {
    isOpen: boolean;
    onClose: () => void;
    sale?: any; // For editing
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
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-blue-500/50 rounded-lg text-[11px] font-bold outline-none transition-all"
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
                                {value === opt && <Check className="w-3 h-3 text-blue-500" />}
                            </button>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

export function AddSalesModal({ isOpen, onClose, sale }: AddSalesModalProps) {
    const utils = api.useUtils();

    const createSales = api.sales.create.useMutation({
        onSuccess: () => {
            utils.sales.getAll.invalidate();
            onClose();
            setFormData(initialState);
        },
    });

    const updateSales = api.sales.update.useMutation({
        onSuccess: () => {
            utils.sales.getAll.invalidate();
            onClose();
        },
    });

    const { data: products } = api.product.getSalesAssignable.useQuery();
    const { data: customers } = api.cpm.getAllCustomers.useQuery();
    const { data: partners } = api.cpm.getAllPartners.useQuery();

    const customerOptions = customers?.map(c => c.name) || [];
    const partnerOptions = partners?.map(p => p.name) || [];

    const initialState = {
        productId: "",
        customerName: "",
        partnerName: "",
        opportunityName: "",
        requirement: "",
        boq: "",
        activityType: "Meeting",
        orderValue: "",
        closureDate: new Date().toISOString().split('T')[0],
        competition: "",
        customerBudget: "",
        committedUpside: "Upside",
        activities: "",
        winningStrategy: "",
        nextStep: "",
        remarks: "",
    };

    const [formData, setFormData] = useState(initialState);

    // Load data for editing
    useEffect(() => {
        if (sale && isOpen) {
            setFormData({
                productId: sale.productId || "",
                customerName: sale.customerName,
                partnerName: sale.partnerName,
                opportunityName: sale.opportunityName,
                requirement: sale.requirement,
                boq: sale.boq,
                activityType: sale.activityType,
                orderValue: sale.orderValue,
                closureDate: new Date(sale.closureDate).toISOString().split('T')[0],
                competition: sale.competition,
                customerBudget: sale.customerBudget,
                committedUpside: sale.committedUpside,
                activities: sale.activities,
                winningStrategy: sale.winningStrategy,
                nextStep: sale.nextStep,
                remarks: sale.remarks || "",
            });
        } else if (isOpen) {
            setFormData(initialState);
        }
    }, [sale, isOpen]);

    if (!isOpen) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const payload = {
            ...formData,
            closureDate: new Date(formData.closureDate ?? new Date()),
        };

        if (sale) {
            updateSales.mutate({ id: sale.id, ...payload });
        } else {
            createSales.mutate(payload);
        }
    };

    const isPending = createSales.isPending || updateSales.isPending;

    return (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-white/60 dark:bg-black/80 backdrop-blur-md" onClick={onClose} />
            <div className="relative w-full max-w-4xl bg-white dark:bg-[#0a0a0a] border border-slate-100 dark:border-[#1a1a1a] rounded-[24px] overflow-hidden animate-in zoom-in-95 duration-300">
                <div className="p-6">
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight italic">{sale ? 'Modify Sales Record' : 'New Sales Record'}</h3>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">{sale ? 'Update Funnel Entry' : 'Add to Sales Funnel'}</p>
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
                                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-blue-500/50 rounded-lg text-[11px] font-bold outline-none transition-all appearance-none cursor-pointer"
                                    disabled={!!sale}
                                >
                                    <option value="" disabled>Select Product</option>
                                    {products?.map(p => (
                                        <option key={p.id} value={p.id}>{p.name}</option>
                                    ))}
                                </select>
                            </div>

                            <SmartSearch
                                label="Customer Name"
                                value={formData.customerName}
                                onChange={(val) => setFormData({ ...formData, customerName: val })}
                                options={customerOptions}
                                placeholder="Search Customer..."
                                className="col-span-1 md:col-span-2"
                            />

                            <SmartSearch
                                label="Partner Name"
                                value={formData.partnerName}
                                onChange={(val) => setFormData({ ...formData, partnerName: val })}
                                options={partnerOptions}
                                placeholder="Search Partner..."
                                className="col-span-1 md:col-span-2"
                            />

                            {/* Row 2: Opportunity & Context */}
                            <div className="space-y-1 col-span-1 md:col-span-3">
                                <label className="text-[8px] font-black uppercase text-slate-400 ml-1">Opportunity Name</label>
                                <input
                                    required
                                    value={formData.opportunityName}
                                    onChange={e => setFormData({ ...formData, opportunityName: e.target.value })}
                                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-blue-500/50 rounded-lg text-[11px] font-bold outline-none transition-all"
                                    placeholder="Deal name..."
                                />
                            </div>

                            <div className="space-y-1 col-span-1 md:col-span-1">
                                <label className="text-[8px] font-black uppercase text-slate-400 ml-1">Activity</label>
                                <select
                                    value={formData.activityType}
                                    onChange={e => setFormData({ ...formData, activityType: e.target.value })}
                                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-blue-500/50 rounded-lg text-[11px] font-bold outline-none transition-all appearance-none cursor-pointer"
                                >
                                    <option value="Meeting">Meeting</option>
                                    <option value="Presentation">Presentation</option>
                                    <option value="Demonstration">Demonstration</option>
                                    <option value="Proposal">Proposal</option>
                                    <option value="Negotiation">Negotiation</option>
                                    <option value="Site Visit">Site Visit</option>
                                </select>
                            </div>

                            <div className="space-y-1 col-span-1 md:col-span-1">
                                <label className="text-[8px] font-black uppercase text-slate-400 ml-1">Order Value</label>
                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[9px] font-black text-slate-400">LKR</span>
                                    <input
                                        required
                                        value={formData.orderValue}
                                        onChange={e => setFormData({ ...formData, orderValue: e.target.value })}
                                        className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-blue-500/50 rounded-lg text-[11px] font-bold outline-none transition-all text-right"
                                        placeholder="0.00"
                                    />
                                </div>
                            </div>

                            <div className="space-y-1 col-span-1 md:col-span-1">
                                <label className="text-[8px] font-black uppercase text-slate-400 ml-1">Closure Date</label>
                                <input
                                    type="date"
                                    required
                                    value={formData.closureDate}
                                    onChange={e => setFormData({ ...formData, closureDate: e.target.value })}
                                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-blue-500/50 rounded-lg text-[11px] font-bold outline-none transition-all"
                                />
                            </div>

                            {/* Row 3: Requirement & BOQ */}
                            <div className="space-y-1 col-span-1 md:col-span-3">
                                <label className="text-[8px] font-black uppercase text-slate-400 ml-1">Requirement</label>
                                <textarea
                                    required
                                    value={formData.requirement}
                                    onChange={e => setFormData({ ...formData, requirement: e.target.value })}
                                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-blue-500/50 rounded-lg text-[11px] font-bold outline-none transition-all min-h-[50px] resize-none"
                                    placeholder="Describe needs..."
                                />
                            </div>
                            <div className="space-y-1 col-span-1 md:col-span-3">
                                <label className="text-[8px] font-black uppercase text-slate-400 ml-1">BOQ Details</label>
                                <textarea
                                    required
                                    value={formData.boq}
                                    onChange={e => setFormData({ ...formData, boq: e.target.value })}
                                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-blue-500/50 rounded-lg text-[11px] font-bold outline-none transition-all min-h-[50px] resize-none"
                                    placeholder="List components..."
                                />
                            </div>

                            {/* Row 4: Strategy & Competiton */}
                            <div className="space-y-1 col-span-1 md:col-span-1">
                                <label className="text-[8px] font-black uppercase text-slate-400 ml-1">Competiton</label>
                                <input
                                    required
                                    value={formData.competition}
                                    onChange={e => setFormData({ ...formData, competition: e.target.value })}
                                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-blue-500/50 rounded-lg text-[11px] font-bold outline-none transition-all"
                                    placeholder="Competitors"
                                />
                            </div>

                            <div className="space-y-1 col-span-1 md:col-span-1">
                                <label className="text-[8px] font-black uppercase text-slate-400 ml-1">Budget</label>
                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[9px] font-black text-slate-400">LKR</span>
                                    <input
                                        required
                                        value={formData.customerBudget}
                                        onChange={e => setFormData({ ...formData, customerBudget: e.target.value })}
                                        className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-blue-500/50 rounded-lg text-[11px] font-bold outline-none transition-all text-right"
                                        placeholder="0.00"
                                    />
                                </div>
                            </div>

                            <div className="space-y-1 col-span-1 md:col-span-1">
                                <label className="text-[8px] font-black uppercase text-slate-400 ml-1">Probability</label>
                                <select
                                    value={formData.committedUpside}
                                    onChange={e => setFormData({ ...formData, committedUpside: e.target.value })}
                                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-blue-500/50 rounded-lg text-[11px] font-bold outline-none transition-all appearance-none cursor-pointer"
                                >
                                    <option value="Committed">Committed</option>
                                    <option value="Upside">Upside</option>
                                </select>
                            </div>

                            <div className="space-y-1 col-span-1 md:col-span-3">
                                <label className="text-[8px] font-black uppercase text-slate-400 ml-1">Winning Strategy</label>
                                <input
                                    value={formData.winningStrategy}
                                    onChange={e => setFormData({ ...formData, winningStrategy: e.target.value })}
                                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-blue-500/50 rounded-lg text-[11px] font-bold outline-none transition-all"
                                    placeholder="Why we will win..."
                                />
                            </div>

                            {/* Row 5: Action & Remarks */}
                            <div className="space-y-1 col-span-1 md:col-span-2">
                                <label className="text-[8px] font-black uppercase text-slate-400 ml-1">Completed Activities</label>
                                <textarea
                                    required
                                    value={formData.activities}
                                    onChange={e => setFormData({ ...formData, activities: e.target.value })}
                                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-blue-500/50 rounded-lg text-[11px] font-bold outline-none transition-all min-h-[50px] resize-none"
                                    placeholder="Done so far..."
                                />
                            </div>

                            <div className="space-y-1 col-span-1 md:col-span-2">
                                <label className="text-[8px] font-black uppercase text-slate-400 ml-1">Immediate Next Step</label>
                                <textarea
                                    required
                                    value={formData.nextStep}
                                    onChange={e => setFormData({ ...formData, nextStep: e.target.value })}
                                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-blue-500/50 rounded-lg text-[11px] font-bold outline-none transition-all min-h-[50px] resize-none"
                                    placeholder="Current priority..."
                                />
                            </div>

                            <div className="space-y-1 col-span-1 md:col-span-2">
                                <label className="text-[8px] font-black uppercase text-slate-400 ml-1">Remarks</label>
                                <textarea
                                    value={formData.remarks}
                                    onChange={e => setFormData({ ...formData, remarks: e.target.value })}
                                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-blue-500/50 rounded-lg text-[11px] font-bold outline-none transition-all min-h-[50px] resize-none"
                                    placeholder="Additional notes..."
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
                                className="h-9 px-6 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-black text-[9px] uppercase tracking-widest transition-all active:scale-95 flex items-center justify-center min-w-[140px]"
                            >
                                {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : (sale ? "Update Record" : "Submit Record")}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
