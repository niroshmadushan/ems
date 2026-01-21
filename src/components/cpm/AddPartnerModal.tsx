"use client";

import { useState, useEffect } from "react";
import { X, Loader2, Handshake } from "lucide-react";
import { api } from "~/trpc/react";

interface AddPartnerModalProps {
    isOpen: boolean;
    onClose: () => void;
    partner?: any; // For editing
}

export function AddPartnerModal({ isOpen, onClose, partner }: AddPartnerModalProps) {
    const utils = api.useUtils();

    const createPartner = api.cpm.createPartner.useMutation({
        onSuccess: () => {
            utils.cpm.getAllPartners.invalidate();
            onClose();
            setFormData(initialState);
        },
    });

    const updatePartner = api.cpm.updatePartner.useMutation({
        onSuccess: () => {
            utils.cpm.getAllPartners.invalidate();
            onClose();
        },
    });

    const initialState = {
        name: "",
        type: "Distributor",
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
        if (partner && isOpen) {
            setFormData({
                name: partner.name,
                type: partner.type || "Distributor",
                contactPerson: partner.contactPerson || "",
                email: partner.email || "",
                phone: partner.phone || "",
                address: partner.address || "",
                website: partner.website || "",
                remarks: partner.remarks || "",
                logo: partner.logo || "",
            });
            if (partner.logo) setLogoPreview(partner.logo);
        } else if (isOpen) {
            setFormData(initialState);
            setLogoPreview(null);
        }
    }, [partner, isOpen]);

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
        if (partner) {
            updatePartner.mutate({ id: partner.id, ...formData });
        } else {
            createPartner.mutate(formData);
        }
    };

    const isPending = createPartner.isPending || updatePartner.isPending;

    return (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-white/60 dark:bg-black/80 backdrop-blur-md" onClick={onClose} />
            <div className="relative w-full max-w-2xl bg-white dark:bg-[#0a0a0a] border border-slate-100 dark:border-[#1a1a1a] rounded-[24px] overflow-hidden animate-in zoom-in-95 duration-300 shadow-2xl">
                <div className="p-6">
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-900/20 text-emerald-600 flex items-center justify-center">
                                <Handshake className="w-4 h-4" />
                            </div>
                            <div>
                                <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-tight">{partner ? 'Modify Partner' : 'Register Partner'}</h3>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">CPM Module</p>
                            </div>
                        </div>
                        <button onClick={onClose} className="p-1.5 hover:bg-slate-100 dark:hover:bg-[#111] rounded-full transition-colors">
                            <X className="w-4 h-4 text-slate-400" />
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="flex gap-5">
                            {/* Logo Section - Compact Left */}
                            <div className="w-24 flex-shrink-0">
                                <div className="relative group">
                                    <div className="w-24 h-24 rounded-xl bg-slate-50 dark:bg-[#111] flex items-center justify-center overflow-hidden border border-dashed border-slate-300 dark:border-[#222] group-hover:border-emerald-500 transition-colors">
                                        {logoPreview ? (
                                            <img src={logoPreview} alt="Preview" className="w-full h-full object-cover" />
                                        ) : (
                                            <Handshake className="w-8 h-8 text-slate-300" />
                                        )}
                                    </div>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={handleLogoChange}
                                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                    />
                                    <div className="absolute -bottom-5 w-full text-center">
                                        <span className="text-[9px] font-bold text-emerald-500 uppercase tracking-wide">Logo</span>
                                    </div>
                                </div>
                            </div>

                            {/* Main Form Fields */}
                            <div className="flex-1 grid grid-cols-2 gap-x-3 gap-y-2.5">
                                <div className="space-y-0.5 col-span-2">
                                    <label className="text-[9px] font-black uppercase text-slate-400 ml-1">Partner Name</label>
                                    <input
                                        required
                                        value={formData.name}
                                        onChange={e => setFormData({ ...formData, name: e.target.value })}
                                        className="w-full px-3 py-2 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-emerald-500/50 rounded-lg text-[11px] font-bold outline-none transition-all h-9"
                                        placeholder="Company Name"
                                    />
                                </div>

                                <div className="space-y-0.5">
                                    <label className="text-[9px] font-black uppercase text-slate-400 ml-1">Type</label>
                                    <select
                                        value={formData.type}
                                        onChange={e => setFormData({ ...formData, type: e.target.value })}
                                        className="w-full px-3 py-2 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-emerald-500/50 rounded-lg text-[11px] font-bold outline-none transition-all h-9 appearance-none cursor-pointer"
                                    >
                                        <option value="Distributor">Distributor</option>
                                        <option value="Reseller">Reseller</option>
                                        <option value="SI">System Integrator</option>
                                        <option value="Vendor">Vendor</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>
                                <div className="space-y-0.5">
                                    <label className="text-[9px] font-black uppercase text-slate-400 ml-1">Website</label>
                                    <input
                                        value={formData.website}
                                        onChange={e => setFormData({ ...formData, website: e.target.value })}
                                        className="w-full px-3 py-2 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-emerald-500/50 rounded-lg text-[11px] font-bold outline-none transition-all h-9"
                                        placeholder="https://..."
                                    />
                                </div>

                                <div className="space-y-0.5">
                                    <label className="text-[9px] font-black uppercase text-slate-400 ml-1">Contact Person</label>
                                    <input
                                        value={formData.contactPerson}
                                        onChange={e => setFormData({ ...formData, contactPerson: e.target.value })}
                                        className="w-full px-3 py-2 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-emerald-500/50 rounded-lg text-[11px] font-bold outline-none transition-all h-9"
                                        placeholder="Key Contact"
                                    />
                                </div>
                                <div className="space-y-0.5">
                                    <label className="text-[9px] font-black uppercase text-slate-400 ml-1">Phone</label>
                                    <input
                                        value={formData.phone}
                                        onChange={e => setFormData({ ...formData, phone: e.target.value })}
                                        className="w-full px-3 py-2 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-emerald-500/50 rounded-lg text-[11px] font-bold outline-none transition-all h-9"
                                        placeholder="Phone Number"
                                    />
                                </div>

                                <div className="space-y-0.5 col-span-2">
                                    <label className="text-[9px] font-black uppercase text-slate-400 ml-1">Email</label>
                                    <input
                                        type="email"
                                        value={formData.email}
                                        onChange={e => setFormData({ ...formData, email: e.target.value })}
                                        className="w-full px-3 py-2 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-emerald-500/50 rounded-lg text-[11px] font-bold outline-none transition-all h-9"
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
                                    className="w-full px-3 py-2.5 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-emerald-500/50 rounded-lg text-[11px] font-bold outline-none transition-all min-h-[50px] resize-none"
                                    placeholder="Office Address"
                                    rows={2}
                                />
                            </div>
                            <div className="space-y-0.5">
                                <label className="text-[9px] font-black uppercase text-slate-400 ml-1">Remarks</label>
                                <textarea
                                    value={formData.remarks}
                                    onChange={e => setFormData({ ...formData, remarks: e.target.value })}
                                    className="w-full px-3 py-2.5 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-emerald-500/50 rounded-lg text-[11px] font-bold outline-none transition-all min-h-[50px] resize-none"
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
                                className="h-8 px-6 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-black text-[10px] uppercase tracking-widest transition-all active:scale-95 flex items-center justify-center min-w-[120px]"
                            >
                                {isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : (partner ? "Update" : "Register")}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
