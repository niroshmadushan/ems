"use client";

import { useState, useEffect } from "react";
import { X, Loader2, Building2 } from "lucide-react";
import { api } from "~/trpc/react";

interface AddCustomerModalProps {
    isOpen: boolean;
    onClose: () => void;
    customer?: any; // For editing
}

export function AddCustomerModal({ isOpen, onClose, customer }: AddCustomerModalProps) {
    const utils = api.useUtils();

    const createCustomer = api.cpm.createCustomer.useMutation({
        onSuccess: () => {
            utils.cpm.getAllCustomers.invalidate();
            onClose();
            setFormData(initialState);
        },
    });

    const updateCustomer = api.cpm.updateCustomer.useMutation({
        onSuccess: () => {
            utils.cpm.getAllCustomers.invalidate();
            onClose();
        },
    });

    const initialState = {
        name: "",
        industry: "",
        contactPerson: "",
        email: "",
        phone: "",
        address: "",
        website: "",
        remarks: "",
        logo: "",
    };

    const [formData, setFormData] = useState(initialState);
    const [logoPreview, setLogoPreview] = useState<string | null>(null);

    useEffect(() => {
        if (customer && isOpen) {
            setFormData({
                name: customer.name,
                industry: customer.industry || "",
                contactPerson: customer.contactPerson || "",
                email: customer.email || "",
                phone: customer.phone || "",
                address: customer.address || "",
                website: customer.website || "",
                remarks: customer.remarks || "",
                logo: customer.logo || "",
            });
            if (customer.logo) setLogoPreview(customer.logo);
        } else if (isOpen) {
            setFormData(initialState);
            setLogoPreview(null);
        }
    }, [customer, isOpen]);

    if (!isOpen) return null;

    const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                const base64String = reader.result as string;
                setFormData({ ...formData, logo: base64String });
                setLogoPreview(base64String);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (customer) {
            updateCustomer.mutate({ id: customer.id, ...formData });
        } else {
            createCustomer.mutate(formData);
        }
    };

    const isPending = createCustomer.isPending || updateCustomer.isPending;

    return (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-white/60 dark:bg-black/80 backdrop-blur-md" onClick={onClose} />
            <div className="relative w-full max-w-2xl bg-white dark:bg-[#0a0a0a] border border-slate-100 dark:border-[#1a1a1a] rounded-[24px] overflow-hidden animate-in zoom-in-95 duration-300 shadow-2xl">
                <div className="p-6">
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-violet-100 dark:bg-violet-900/20 text-violet-600 flex items-center justify-center">
                                <Building2 className="w-4 h-4" />
                            </div>
                            <div>
                                <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-tight">{customer ? 'Modify Customer' : 'Register Customer'}</h3>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">CPM Module</p>
                            </div>
                        </div>
                        <button onClick={onClose} className="p-1.5 hover:bg-slate-100 dark:hover:bg-[#111] rounded-full transition-colors">
                            <X className="w-4 h-4 text-slate-400" />
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="flex gap-5">
                            {/* Logo Section - Compact Left Side */}
                            <div className="w-24 flex-shrink-0">
                                <div className="relative group">
                                    <div className="w-24 h-24 rounded-xl bg-slate-50 dark:bg-[#111] flex items-center justify-center overflow-hidden border border-dashed border-slate-300 dark:border-[#222] group-hover:border-violet-500 transition-colors">
                                        {logoPreview ? (
                                            <img src={logoPreview} alt="Preview" className="w-full h-full object-cover" />
                                        ) : (
                                            <Building2 className="w-8 h-8 text-slate-300" />
                                        )}
                                    </div>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={handleLogoChange}
                                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                    />
                                    <div className="absolute -bottom-5 w-full text-center">
                                        <span className="text-[9px] font-bold text-violet-500 uppercase tracking-wide">Logo</span>
                                    </div>
                                </div>
                            </div>

                            {/* Main Form Fields */}
                            <div className="flex-1 grid grid-cols-2 gap-x-3 gap-y-2.5">
                                <div className="space-y-0.5 col-span-2">
                                    <label className="text-[9px] font-black uppercase text-slate-400 ml-1">Customer Name</label>
                                    <input
                                        required
                                        value={formData.name}
                                        onChange={e => setFormData({ ...formData, name: e.target.value })}
                                        className="w-full px-3 py-2 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-violet-500/50 rounded-lg text-[11px] font-bold outline-none transition-all h-9"
                                        placeholder="Company Name"
                                    />
                                </div>

                                <div className="space-y-0.5">
                                    <label className="text-[9px] font-black uppercase text-slate-400 ml-1">Industry</label>
                                    <input
                                        value={formData.industry}
                                        onChange={e => setFormData({ ...formData, industry: e.target.value })}
                                        className="w-full px-3 py-2 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-violet-500/50 rounded-lg text-[11px] font-bold outline-none transition-all h-9"
                                        placeholder="e.g. Banking"
                                    />
                                </div>
                                <div className="space-y-0.5">
                                    <label className="text-[9px] font-black uppercase text-slate-400 ml-1">Website</label>
                                    <input
                                        value={formData.website}
                                        onChange={e => setFormData({ ...formData, website: e.target.value })}
                                        className="w-full px-3 py-2 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-violet-500/50 rounded-lg text-[11px] font-bold outline-none transition-all h-9"
                                        placeholder="https://..."
                                    />
                                </div>

                                <div className="space-y-0.5">
                                    <label className="text-[9px] font-black uppercase text-slate-400 ml-1">Contact Person</label>
                                    <input
                                        value={formData.contactPerson}
                                        onChange={e => setFormData({ ...formData, contactPerson: e.target.value })}
                                        className="w-full px-3 py-2 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-violet-500/50 rounded-lg text-[11px] font-bold outline-none transition-all h-9"
                                        placeholder="Key Contact"
                                    />
                                </div>
                                <div className="space-y-0.5">
                                    <label className="text-[9px] font-black uppercase text-slate-400 ml-1">Phone</label>
                                    <input
                                        value={formData.phone}
                                        onChange={e => setFormData({ ...formData, phone: e.target.value })}
                                        className="w-full px-3 py-2 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-violet-500/50 rounded-lg text-[11px] font-bold outline-none transition-all h-9"
                                        placeholder="Phone Number"
                                    />
                                </div>

                                <div className="space-y-0.5 col-span-2">
                                    <label className="text-[9px] font-black uppercase text-slate-400 ml-1">Email</label>
                                    <input
                                        type="email"
                                        value={formData.email}
                                        onChange={e => setFormData({ ...formData, email: e.target.value })}
                                        className="w-full px-3 py-2 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-violet-500/50 rounded-lg text-[11px] font-bold outline-none transition-all h-9"
                                        placeholder="Email Address"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Full Width Sections */}
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-0.5">
                                <label className="text-[9px] font-black uppercase text-slate-400 ml-1">Address</label>
                                <textarea
                                    value={formData.address}
                                    onChange={e => setFormData({ ...formData, address: e.target.value })}
                                    className="w-full px-3 py-2.5 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-violet-500/50 rounded-lg text-[11px] font-bold outline-none transition-all min-h-[50px] resize-none"
                                    placeholder="Office Address"
                                    rows={2}
                                />
                            </div>
                            <div className="space-y-0.5">
                                <label className="text-[9px] font-black uppercase text-slate-400 ml-1">Remarks</label>
                                <textarea
                                    value={formData.remarks}
                                    onChange={e => setFormData({ ...formData, remarks: e.target.value })}
                                    className="w-full px-3 py-2.5 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-violet-500/50 rounded-lg text-[11px] font-bold outline-none transition-all min-h-[50px] resize-none"
                                    placeholder="Notes..."
                                    rows={2}
                                />
                            </div>
                        </div>

                        <div className="flex gap-2 justify-end pt-2 border-t border-slate-100 dark:border-[#1a1a1a]">
                            <button
                                type="button"
                                onClick={onClose}
                                className="h-8 px-5 rounded-lg font-black text-[10px] uppercase tracking-widest text-slate-400 hover:text-slate-600 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={isPending}
                                className="h-8 px-6 bg-violet-600 hover:bg-violet-700 text-white rounded-lg font-black text-[10px] uppercase tracking-widest transition-all active:scale-95 flex items-center justify-center min-w-[120px]"
                            >
                                {isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : (customer ? "Update" : "Register")}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
