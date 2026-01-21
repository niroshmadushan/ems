"use client";

import { useState, useEffect, useRef } from "react";
import { X, Loader2, Calendar, Search, Check } from "lucide-react";
import { api } from "~/trpc/react";
import { cn } from "~/lib/utils";

interface AddPOCModalProps {
    isOpen: boolean;
    onClose: () => void;
    poc?: any; // For editing
}

// Simple Combobox Component for "Smart Search"
function SmartSearch({
    label,
    value,
    onChange,
    options,
    placeholder
}: {
    label: string,
    value: string,
    onChange: (val: string) => void,
    options: string[],
    placeholder: string
}) {
    const [isOpen, setIsOpen] = useState(false);
    const [search, setSearch] = useState("");
    const wrapperRef = useRef<HTMLDivElement>(null);

    // Initial value
    useEffect(() => {
        if (!isOpen) {
            // When closing, ensuring consistency? 
            // Actually, we just want to let user type or select.
            // If strictly selecting, we might reset if not in list. 
            // But since schema is String, we allow free text.
            setSearch(value);
        } else {
            setSearch(value); // Pre-fill search with current value when opening
        }
    }, [isOpen, value]);

    // Handle outside click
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
        <div className="space-y-1 relative" ref={wrapperRef}>
            <label className="text-[9px] font-black uppercase text-slate-400 ml-1">{label}</label>
            <div className="relative">
                <input
                    value={search}
                    onChange={(e) => {
                        setSearch(e.target.value);
                        onChange(e.target.value); // Allow free typing
                        setIsOpen(true);
                    }}
                    onFocus={() => setIsOpen(true)}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-blue-500/50 rounded-xl text-xs font-bold outline-none transition-all"
                    placeholder={placeholder}
                />
                {/* Dropdown */}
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


export function AddPOCModal({ isOpen, onClose, poc }: AddPOCModalProps) {
    const utils = api.useUtils();

    const createPOC = api.poc.create.useMutation({
        onSuccess: () => {
            utils.poc.getAll.invalidate();
            onClose();
            setFormData(initialState);
        },
    });

    const updatePOC = api.poc.update.useMutation({
        onSuccess: () => {
            utils.poc.getAll.invalidate();
            onClose();
        },
    });

    const { data: products } = api.product.getAssignable.useQuery();
    // Fetch CPM Data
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
        activityType: "POC",
        date: new Date().toISOString().split('T')[0],
        location: "",
        participantName: "",
        designation: "",
        connexTeam: "",
        nextStep: "",
        remarks: "",
    };

    const [formData, setFormData] = useState(initialState);

    // Load data for editing
    useEffect(() => {
        if (poc && isOpen) {
            setFormData({
                productId: poc.productId,
                customerName: poc.customerName,
                partnerName: poc.partnerName,
                opportunityName: poc.opportunityName,
                requirement: poc.requirement,
                boq: poc.boq,
                activityType: poc.activityType,
                date: new Date(poc.date).toISOString().split('T')[0],
                location: poc.location,
                participantName: poc.participantName,
                designation: poc.designation,
                connexTeam: poc.connexTeam,
                nextStep: poc.nextStep,
                remarks: poc.remarks || "",
            });
        } else if (isOpen) {
            setFormData(initialState);
        }
    }, [poc, isOpen]);

    if (!isOpen) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const payload = {
            ...formData,
            date: new Date(formData.date ?? new Date()),
        };

        if (poc) {
            updatePOC.mutate({ id: poc.id, ...payload });
        } else {
            createPOC.mutate(payload);
        }
    };

    const isPending = createPOC.isPending || updatePOC.isPending;

    return (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-white/60 dark:bg-black/80 backdrop-blur-md" onClick={onClose} />
            <div className="relative w-full max-w-4xl bg-white dark:bg-[#0a0a0a] border border-slate-100 dark:border-[#1a1a1a] rounded-[32px] overflow-hidden animate-in zoom-in-95 duration-300">
                <div className="p-8">
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight italic">{poc ? 'Modify Activity Record' : 'New Activity Record'}</h3>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">{poc ? 'Update Existing Protocol' : 'POC & Demos Protocol'}</p>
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
                                    className="w-full px-4 py-3 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-blue-500/50 rounded-xl text-xs font-bold outline-none transition-all appearance-none cursor-pointer"
                                    disabled={!!poc}
                                >
                                    <option value="" disabled>Select Product</option>
                                    {products?.map(p => (
                                        <option key={p.id} value={p.id}>{p.name}</option>
                                    ))}
                                </select>
                            </div>

                            {/* Replaced with Smart Search */}
                            <SmartSearch
                                label="Customer Name"
                                value={formData.customerName}
                                onChange={(val) => setFormData({ ...formData, customerName: val })}
                                options={customerOptions}
                                placeholder="Search or Enter Customer"
                            />

                            <SmartSearch
                                label="Partner Name"
                                value={formData.partnerName}
                                onChange={(val) => setFormData({ ...formData, partnerName: val })}
                                options={partnerOptions}
                                placeholder="Search or Enter Partner"
                            />

                            <div className="space-y-1">
                                <label className="text-[9px] font-black uppercase text-slate-400 ml-1">Opportunity Name</label>
                                <input
                                    required
                                    value={formData.opportunityName}
                                    onChange={e => setFormData({ ...formData, opportunityName: e.target.value })}
                                    className="w-full px-4 py-3 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-blue-500/50 rounded-xl text-xs font-bold outline-none transition-all"
                                    placeholder="Enter Opportunity"
                                />
                            </div>

                            {/* Row 2 */}
                            <div className="space-y-1 col-span-1 md:col-span-2">
                                <label className="text-[9px] font-black uppercase text-slate-400 ml-1">Requirement</label>
                                <textarea
                                    required
                                    value={formData.requirement}
                                    onChange={e => setFormData({ ...formData, requirement: e.target.value })}
                                    className="w-full px-4 py-3 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-blue-500/50 rounded-xl text-xs font-bold outline-none transition-all min-h-[80px]"
                                    placeholder="Describe technical requirements"
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-[9px] font-black uppercase text-slate-400 ml-1">Bill of Quantity (BOQ)</label>
                                <textarea
                                    required
                                    value={formData.boq}
                                    onChange={e => setFormData({ ...formData, boq: e.target.value })}
                                    className="w-full px-4 py-3 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-blue-500/50 rounded-xl text-xs font-bold outline-none transition-all min-h-[80px]"
                                    placeholder="List components"
                                />
                            </div>

                            {/* Row 3 */}
                            <div className="space-y-1">
                                <label className="text-[9px] font-black uppercase text-slate-400 ml-1">Activity Type</label>
                                <select
                                    value={formData.activityType}
                                    onChange={e => setFormData({ ...formData, activityType: e.target.value })}
                                    className="w-full px-4 py-3 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-blue-500/50 rounded-xl text-xs font-bold outline-none transition-all appearance-none cursor-pointer"
                                >
                                    <option value="POC">POC</option>
                                    <option value="Demonstration">Demonstration</option>
                                    <option value="PPT Presentation">PPT Presentation</option>
                                </select>
                            </div>
                            <div className="space-y-1">
                                <label className="text-[9px] font-black uppercase text-slate-400 ml-1">Date</label>
                                <div className="relative">
                                    <input
                                        type="date"
                                        required
                                        value={formData.date}
                                        onChange={e => setFormData({ ...formData, date: e.target.value })}
                                        className="w-full px-4 py-3 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-blue-500/50 rounded-xl text-xs font-bold outline-none transition-all"
                                    />
                                </div>
                            </div>
                            <div className="space-y-1">
                                <label className="text-[9px] font-black uppercase text-slate-400 ml-1">Location</label>
                                <input
                                    required
                                    value={formData.location}
                                    onChange={e => setFormData({ ...formData, location: e.target.value })}
                                    className="w-full px-4 py-3 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-blue-500/50 rounded-xl text-xs font-bold outline-none transition-all"
                                    placeholder="Enter Location"
                                />
                            </div>

                            {/* Row 4 */}
                            <div className="space-y-1">
                                <label className="text-[9px] font-black uppercase text-slate-400 ml-1">Participant Name</label>
                                <input
                                    required
                                    value={formData.participantName}
                                    onChange={e => setFormData({ ...formData, participantName: e.target.value })}
                                    className="w-full px-4 py-3 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-blue-500/50 rounded-xl text-xs font-bold outline-none transition-all"
                                    placeholder="Main Participant"
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-[9px] font-black uppercase text-slate-400 ml-1">Designation</label>
                                <input
                                    required
                                    value={formData.designation}
                                    onChange={e => setFormData({ ...formData, designation: e.target.value })}
                                    className="w-full px-4 py-3 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-blue-500/50 rounded-xl text-xs font-bold outline-none transition-all"
                                    placeholder="Participant Role"
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-[9px] font-black uppercase text-slate-400 ml-1">Connex Team & Roles</label>
                                <input
                                    required
                                    value={formData.connexTeam}
                                    onChange={e => setFormData({ ...formData, connexTeam: e.target.value })}
                                    className="w-full px-4 py-3 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-blue-500/50 rounded-xl text-xs font-bold outline-none transition-all"
                                    placeholder="Team Members / Roles"
                                />
                            </div>

                            {/* Row 5 */}
                            <div className="space-y-1 col-span-1 md:col-span-1">
                                <label className="text-[9px] font-black uppercase text-slate-400 ml-1">Next Step</label>
                                <input
                                    required
                                    value={formData.nextStep}
                                    onChange={e => setFormData({ ...formData, nextStep: e.target.value })}
                                    className="w-full px-4 py-3 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-blue-500/50 rounded-xl text-xs font-bold outline-none transition-all"
                                    placeholder="Immediate Action"
                                />
                            </div>
                            <div className="space-y-1 col-span-1 md:col-span-2">
                                <label className="text-[9px] font-black uppercase text-slate-400 ml-1">Remarks</label>
                                <input
                                    value={formData.remarks}
                                    onChange={e => setFormData({ ...formData, remarks: e.target.value })}
                                    className="w-full px-4 py-3 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-blue-500/50 rounded-xl text-xs font-bold outline-none transition-all"
                                    placeholder="Additional context"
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
                                className="h-11 px-8 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-black text-[10px] uppercase tracking-widest transition-all active:scale-95 flex items-center justify-center min-w-[160px]"
                            >
                                {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : (poc ? "Update Record" : "Submit Record")}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
