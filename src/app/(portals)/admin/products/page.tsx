"use client";

import { PageWrapper } from "~/components/layout/PageWrapper";
import { api } from "~/trpc/react";
import {
    Plus,
    Search,
    Edit3,
    Trash2,
    Loader2,
    Briefcase,
    Package,
    AlertTriangle,
    X,
    RefreshCw
} from "lucide-react";
import { useState, useMemo } from "react";
import { createPortal } from "react-dom";

export default function AdminProductsPage() {
    const utils = api.useUtils();
    const { data: products, isLoading } = api.product.getAll.useQuery();

    // Mutations
    const createProduct = api.product.create.useMutation({
        onSuccess: () => {
            utils.product.getAll.invalidate();
            setModalState({ type: 'NONE' });
        }
    });

    const updateProduct = api.product.update.useMutation({
        onSuccess: () => {
            utils.product.getAll.invalidate();
            setModalState({ type: 'NONE' });
            setIsConfirmingUpdate(false);
        }
    });

    const deleteProduct = api.product.delete.useMutation({
        onSuccess: () => {
            utils.product.getAll.invalidate();
            setModalState({ type: 'NONE' });
        }
    });

    // State
    const [searchTerm, setSearchTerm] = useState("");
    const [modalState, setModalState] = useState<{
        type: 'NONE' | 'ADD' | 'EDIT' | 'CONFIRM_DELETE';
        product?: any;
    }>({ type: 'NONE' });

    const [formData, setFormData] = useState({
        name: "",
        description: "",
        logo: "" // For now just a string, maybe a URL later
    });
    const [isConfirmingUpdate, setIsConfirmingUpdate] = useState(false);
    const [isUploading, setIsUploading] = useState(false);

    // Filtered Data
    const filteredProducts = useMemo(() => {
        if (!products) return [];
        return products.filter(p =>
            p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            p.description.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [products, searchTerm]);

    // Handlers
    const openAdd = () => {
        setFormData({ name: "", description: "", logo: "" });
        setModalState({ type: 'ADD' });
    };

    const openEdit = (product: any) => {
        setFormData({
            name: product.name,
            description: product.description,
            logo: product.logo || ""
        });
        setModalState({ type: 'EDIT', product });
    };

    // Modal Logic
    const isFormType = modalState.type === 'ADD' || modalState.type === 'EDIT';
    const modalTitle = modalState.type === 'CONFIRM_DELETE' ? "Remove Product" :
        modalState.type === 'ADD' ? "Launch New Product" :
            (isConfirmingUpdate ? "Confirm Revision" : "Modify Product Data");

    const modalDescription = modalState.type === 'CONFIRM_DELETE' ? "This usage is irreversible. The product will be delisted immediately." :
        isConfirmingUpdate ? "Are you sure you want to commit these changes to the catalog?" : "";

    const handleModalAction = async () => {
        if (modalState.type === 'ADD') {
            await createProduct.mutateAsync(formData);
        } else if (modalState.type === 'EDIT' && modalState.product) {
            if (!isConfirmingUpdate) {
                setIsConfirmingUpdate(true);
                return;
            }
            await updateProduct.mutateAsync({
                id: modalState.product.id,
                ...formData
            });
        } else if (modalState.type === 'CONFIRM_DELETE' && modalState.product) {
            await deleteProduct.mutateAsync({ id: modalState.product.id });
        }
    };

    return (
        <PageWrapper role="ADMIN">
            {modalState.type !== 'NONE' && createPortal(
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-white/60 dark:bg-black/80 backdrop-blur-md" onClick={() => { setModalState({ type: 'NONE' }); setIsConfirmingUpdate(false); }} />
                    <div className={`relative w-full ${isFormType && !isConfirmingUpdate ? 'max-w-md' : 'max-w-sm'} bg-white dark:bg-[#0a0a0a] border border-slate-100 dark:border-[#1a1a1a] rounded-[32px] overflow-hidden animate-in zoom-in-95 duration-300 shadow-2xl shadow-blue-500/5`}>
                        <div className="p-8 space-y-6">
                            <div className="flex flex-col items-center text-center space-y-4">
                                <div className={`w-16 h-16 rounded-[24px] flex items-center justify-center ${modalState.type === 'CONFIRM_DELETE' ? 'bg-red-500/10 text-red-500' : 'bg-blue-500/10 text-blue-500'}`}>
                                    {modalState.type === 'CONFIRM_DELETE' ? <AlertTriangle className="w-8 h-8" /> : <Package className="w-8 h-8" />}
                                </div>
                                <div className="space-y-1">
                                    <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight italic">{modalTitle}</h3>
                                    <p className="text-xs text-slate-500 dark:text-gray-500 font-bold">{modalDescription}</p>
                                </div>
                            </div>

                            {isFormType && !isConfirmingUpdate && (
                                <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-500">
                                    <div className="space-y-1">
                                        <label className="text-[9px] font-black uppercase text-slate-400 ml-1">Product Name</label>
                                        <input
                                            autoFocus
                                            value={formData.name}
                                            onChange={e => setFormData({ ...formData, name: e.target.value })}
                                            className="w-full px-4 py-3 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-blue-500/50 rounded-xl text-xs font-bold outline-none transition-all"
                                            placeholder="e.g. Enterprise Suite"
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[9px] font-black uppercase text-slate-400 ml-1">Description</label>
                                        <textarea
                                            value={formData.description}
                                            onChange={e => setFormData({ ...formData, description: e.target.value })}
                                            className="w-full px-4 py-3 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-blue-500/50 rounded-xl text-xs font-bold outline-none transition-all resize-none h-24"
                                            placeholder="Detailed product overview..."
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[9px] font-black uppercase text-slate-400 ml-1">Product Logo</label>
                                        <div className="flex items-center gap-3">
                                            <label className="cursor-pointer group">
                                                <input
                                                    type="file"
                                                    accept="image/*"
                                                    className="hidden"
                                                    onChange={async (e) => {
                                                        const file = e.target.files?.[0];
                                                        if (!file) return;

                                                        setIsUploading(true);
                                                        const data = new FormData();
                                                        data.append("file", file);

                                                        try {
                                                            const res = await fetch("/api/upload", {
                                                                method: "POST",
                                                                body: data,
                                                            });
                                                            const json = await res.json();
                                                            if (json.success) {
                                                                setFormData({ ...formData, logo: json.url });
                                                            }
                                                        } catch (err) {
                                                            console.error("Upload failed", err);
                                                        } finally {
                                                            setIsUploading(false);
                                                        }
                                                    }}
                                                />
                                                <div className="h-24 w-24 rounded-2xl bg-slate-50 dark:bg-[#111] border border-dashed border-slate-200 dark:border-[#222] flex flex-col items-center justify-center gap-2 group-hover:bg-blue-50 dark:group-hover:bg-blue-900/10 group-hover:border-blue-200 transition-all">
                                                    {isUploading ? (
                                                        <Loader2 className="w-6 h-6 text-blue-500 animate-spin" />
                                                    ) : formData.logo ? (
                                                        <img src={formData.logo} alt="Preview" className="w-full h-full object-contain p-2" />
                                                    ) : (
                                                        <>
                                                            <div className="w-8 h-8 rounded-full bg-white dark:bg-black shadow-sm flex items-center justify-center">
                                                                <Plus className="w-4 h-4 text-blue-500" />
                                                            </div>
                                                            <span className="text-[8px] font-black uppercase tracking-widest text-slate-400">Upload</span>
                                                        </>
                                                    )}
                                                </div>
                                            </label>
                                            <div className="flex-1 space-y-1">
                                                <p className="text-[10px] font-bold text-slate-900 dark:text-white">
                                                    {formData.logo ? "Logo Uploaded" : "No logo selected"}
                                                </p>
                                                <p className="text-[9px] font-medium text-slate-400">
                                                    PNG, JPG or GIF. Max 2MB.
                                                    {formData.logo && <button onClick={() => setFormData({ ...formData, logo: "" })} className="ml-2 text-red-500 hover:underline">Remove</button>}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            <div className="grid grid-cols-2 gap-3">
                                <button
                                    onClick={() => { setModalState({ type: 'NONE' }); setIsConfirmingUpdate(false); }}
                                    className="h-9 rounded-xl font-black text-[9px] uppercase tracking-widest text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors"
                                >
                                    {isConfirmingUpdate ? "Back" : "Abort"}
                                </button>
                                <button
                                    onClick={handleModalAction}
                                    disabled={createProduct.isPending || updateProduct.isPending || deleteProduct.isPending}
                                    className={`h-9 text-white rounded-xl font-black text-[9px] uppercase tracking-widest transition-all active:scale-95 flex items-center justify-center ${modalState.type === 'CONFIRM_DELETE' ? 'bg-red-500 hover:bg-red-600' :
                                        isConfirmingUpdate ? 'bg-blue-600 hover:bg-blue-700' :
                                            'bg-blue-600 hover:bg-blue-700'}`}
                                >
                                    {createProduct.isPending || updateProduct.isPending || deleteProduct.isPending ?
                                        <Loader2 className="w-3.5 h-3.5 animate-spin" /> :
                                        (isConfirmingUpdate ? "Confirm Update" : modalState.type === 'ADD' ? "Create Product" : modalState.type === 'EDIT' ? "Proceed" : "Confirm")}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>,
                document.body
            )}

            <div className="flex items-center justify-between mb-4">
                <div>
                    <h2 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-tighter italic leading-none">Product Catalog</h2>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Manage solution portfolio</p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="relative group hidden sm:block">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                        <input
                            type="text"
                            placeholder="Search catalog..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-48 pl-8 pr-4 py-2 bg-white dark:bg-black border border-slate-100 dark:border-[#222] rounded-xl text-[10px] font-bold outline-none focus:border-blue-500/50 transition-all placeholder:text-slate-400"
                        />
                    </div>
                    <button
                        onClick={openAdd}
                        className="h-9 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl flex items-center gap-2 transition-all active:scale-95 shadow-lg shadow-blue-500/20"
                    >
                        <Plus className="w-4 h-4" />
                        <span className="text-[10px] font-black uppercase tracking-widest hidden sm:inline">New Product</span>
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {isLoading ? (
                    [...Array(4)].map((_, i) => (
                        <div key={i} className="h-[140px] rounded-[24px] bg-white dark:bg-[#0a0a0a] border border-slate-100 dark:border-[#1a1a1a] animate-pulse" />
                    ))
                ) : filteredProducts.map(product => (
                    <div key={product.id} className="bg-white dark:bg-[#0a0a0a] border border-slate-100 dark:border-[#1a1a1a] rounded-[24px] p-5 flex flex-col group hover:border-blue-500/30 transition-all relative">
                        <div className="flex items-start justify-between mb-3">
                            <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-[#111] flex items-center justify-center text-slate-400 overflow-hidden border border-slate-100 dark:border-[#222]">
                                {product.logo ? (
                                    <img src={product.logo} alt={product.name} className="w-full h-full object-cover" onError={(e) => { e.currentTarget.style.display = 'none'; e.currentTarget.parentElement?.classList.add('fallback-icon'); }} />
                                ) : (
                                    <Package className="w-5 h-5" />
                                )}
                                {product.logo && <Package className="w-5 h-5 hidden fallback-icon:block" />}
                            </div>
                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button
                                    onClick={() => openEdit(product)}
                                    className="w-7 h-7 rounded-lg hover:bg-orange-500/10 hover:text-orange-500 flex items-center justify-center transition-colors text-slate-400"
                                >
                                    <Edit3 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                    onClick={() => setModalState({ type: 'CONFIRM_DELETE', product })}
                                    className="w-7 h-7 rounded-lg hover:bg-red-500/10 hover:text-red-500 flex items-center justify-center transition-colors text-slate-400"
                                >
                                    <Trash2 className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        </div>
                        <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-tight line-clamp-1">{product.name}</h3>
                        <p className="text-[10px] font-bold text-slate-400 mt-1 line-clamp-2 leading-relaxed h-8">
                            {product.description}
                        </p>
                        <div className="mt-auto pt-3 flex items-center justify-between border-t border-slate-50 dark:border-[#1a1a1a]">
                            <span className="text-[8px] font-black text-slate-300 uppercase tracking-widest">Active SKU</span>
                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        </div>
                    </div>
                ))}
            </div>
        </PageWrapper>
    );
}
