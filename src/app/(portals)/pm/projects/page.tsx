"use client";

import { PageWrapper } from "~/components/layout/PageWrapper";
import { api } from "~/trpc/react";
import {
    Package,
    Loader2,
    Briefcase,
    X,
    Search
} from "lucide-react";
import { useState, useMemo } from "react";
import { createPortal } from "react-dom";

export default function PMProductsPage() {
    const { data: products, isLoading } = api.product.getMyProducts.useQuery();

    // State
    const [searchTerm, setSearchTerm] = useState("");
    const [viewProduct, setViewProduct] = useState<any>(null);

    // Filtered Data
    const filteredProducts = useMemo(() => {
        if (!products) return [];
        return products.filter(p =>
            p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            p.description.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [products, searchTerm]);

    // Reconstruct Matrix for view
    const getMatrix = (product: any) => {
        const matrix: Record<string, string[]> = {};
        if (product.responsibilities) {
            product.responsibilities.forEach((r: any) => {
                const act = r.activity;
                if (!matrix[act]) matrix[act] = [];
                matrix[act].push(r.user.id);
            });
        }
        return matrix;
    };

    const matrix = viewProduct ? getMatrix(viewProduct) : {};

    return (
        <PageWrapper role="PM">
            {/* View Modal */}
            {viewProduct && createPortal(
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-white/60 dark:bg-black/80 backdrop-blur-md" onClick={() => setViewProduct(null)} />
                    <div className="relative w-full max-w-5xl bg-white dark:bg-[#0a0a0a] border border-slate-100 dark:border-[#1a1a1a] rounded-[32px] overflow-hidden animate-in zoom-in-95 duration-300 shadow-2xl shadow-blue-500/5">
                        <button
                            onClick={() => setViewProduct(null)}
                            className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-slate-100 dark:bg-[#222] text-slate-400 hover:text-slate-900 dark:hover:text-white flex items-center justify-center transition-all hover:scale-105 active:scale-95 cursor-pointer"
                        >
                            <X className="w-4 h-4" />
                        </button>

                        <div className="p-8">
                            <div className="grid grid-cols-2 gap-8 animate-in fade-in zoom-in-95 duration-300">
                                {/* Left Column: Product Details */}
                                <div className="space-y-6">
                                    <div className="flex flex-col items-center text-center p-6 rounded-3xl bg-slate-50 dark:bg-[#111] border border-slate-100 dark:border-[#222]">
                                        <div className="w-32 h-32 rounded-2xl bg-white dark:bg-black p-4 mb-4 shadow-sm border border-slate-100 dark:border-[#222] flex items-center justify-center">
                                            {viewProduct.logo ? (
                                                <img src={viewProduct.logo} alt={viewProduct.name} className="w-full h-full object-contain" />
                                            ) : (
                                                <Package className="w-12 h-12 text-slate-300" />
                                            )}
                                        </div>
                                        <h2 className="text-2xl font-black uppercase tracking-tighter text-slate-900 dark:text-white leading-none mb-2">{viewProduct.name}</h2>
                                        <div className="flex items-center gap-2 mb-4">
                                            <span className="px-2 py-1 rounded-md bg-emerald-500/10 text-emerald-500 text-[9px] font-black uppercase tracking-widest">Active SKU</span>
                                            <span className="px-2 py-1 rounded-md bg-blue-500/10 text-blue-500 text-[9px] font-black uppercase tracking-widest">v1.0.0</span>
                                        </div>
                                        <p className="text-[11px] font-medium text-slate-500 leading-relaxed max-w-[90%]">{viewProduct.description}</p>

                                        {/* PM Display */}
                                        {viewProduct.manager && (
                                            <div className="mt-4 flex items-center gap-3 px-4 py-2 bg-slate-100 dark:bg-[#060606] rounded-2xl border border-slate-100 dark:border-[#222] w-fit">
                                                <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-[#333] flex items-center justify-center overflow-hidden border border-white dark:border-[#1a1a1a] shadow-sm">
                                                    {viewProduct.manager.image ? <img src={viewProduct.manager.image} className="w-full h-full object-cover" /> : <span className="text-xs font-black">{viewProduct.manager.name?.charAt(0)}</span>}
                                                </div>
                                                <div className="flex flex-col leading-none">
                                                    <span className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-tight">{viewProduct.manager.name}</span>
                                                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Assigned Product Manager</span>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    <div className="p-5 rounded-3xl bg-slate-50 dark:bg-[#111] border border-slate-100 dark:border-[#222] space-y-3">
                                        <h3 className="text-[10px] font-black uppercase text-slate-400">Quick Stats</h3>
                                        <div className="grid grid-cols-2 gap-3">
                                            <div className="p-3 bg-white dark:bg-black rounded-xl border border-slate-100 dark:border-[#222]">
                                                <span className="block text-2xl font-black text-slate-900 dark:text-white">{Object.keys(matrix).length}</span>
                                                <span className="text-[9px] font-bold text-slate-400 uppercase">Activities</span>
                                            </div>
                                            <div className="p-3 bg-white dark:bg-black rounded-xl border border-slate-100 dark:border-[#222]">
                                                <span className="block text-2xl font-black text-slate-900 dark:text-white">
                                                    {new Set(Object.values(matrix).flat()).size}
                                                </span>
                                                <span className="text-[9px] font-bold text-slate-400 uppercase">Team Members</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Right Column: Responsibility Matrix */}
                                <div className="flex flex-col h-full max-h-[600px]">
                                    <div className="flex items-center justify-between mb-4">
                                        <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight italic">Responsibility Matrix</h3>
                                        <span className="px-3 py-1 rounded-full bg-slate-100 dark:bg-[#222] text-[10px] font-bold text-slate-500">Read Only View</span>
                                    </div>

                                    <div className="flex-1 overflow-y-auto pr-2 space-y-3 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:bg-slate-200 [&::-webkit-scrollbar-thumb]:rounded-full">
                                        {Object.keys(matrix).length === 0 ? (
                                            <div className="h-48 flex flex-col items-center justify-center rounded-2xl bg-slate-50 dark:bg-[#111] border border-dashed border-slate-200 dark:border-[#333]">
                                                <Briefcase className="w-8 h-8 text-slate-300 mb-2" />
                                                <p className="text-[10px] text-slate-400 font-bold">No responsibilities assigned</p>
                                            </div>
                                        ) : Object.entries(matrix).map(([activity, assignedUserIds]) => (
                                            <div key={activity} className="p-4 bg-slate-50 dark:bg-[#111] rounded-2xl border border-slate-100 dark:border-[#222] transition-colors hover:border-blue-500/20 group">
                                                <div className="flex items-center gap-3 mb-3">
                                                    <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-500 flex items-center justify-center">
                                                        <Briefcase className="w-4 h-4" />
                                                    </div>
                                                    <span className="text-xs font-bold text-slate-700 dark:text-slate-200 group-hover:text-blue-500 transition-colors">{activity}</span>
                                                </div>

                                                <div className="flex flex-wrap gap-2">
                                                    {(assignedUserIds || []).map((uid: string) => {
                                                        const r = viewProduct.responsibilities.find((resp: any) => resp.user.id === uid);
                                                        const u = r?.user;
                                                        if (!u) return null;
                                                        return (
                                                            <div key={uid} className="flex items-center gap-2 pl-1 pr-3 py-1 bg-white dark:bg-black rounded-lg border border-slate-200 dark:border-[#333] shadow-sm">
                                                                <div className="w-5 h-5 rounded-full bg-slate-100 dark:bg-[#222] flex items-center justify-center text-[8px] font-black shrink-0 border border-slate-100 dark:border-[#333]">{u.name?.charAt(0)}</div>
                                                                <div className="flex flex-col leading-none">
                                                                    <span className="text-[10px] font-bold text-slate-700 dark:text-slate-300">{u.name}</span>
                                                                    <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider scale-90 origin-left">{u.role}</span>
                                                                </div>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>,
                document.body
            )}

            <div className="flex items-center justify-between mb-4">
                <div>
                    <h2 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-tighter italic leading-none">My Assigned Products</h2>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Portfolio Overview</p>
                </div>
                <div className="relative group hidden sm:block">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                    <input
                        type="text"
                        placeholder="Search products..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-48 pl-8 pr-4 py-2 bg-white dark:bg-black border border-slate-100 dark:border-[#222] rounded-xl text-[10px] font-bold outline-none focus:border-blue-500/50 transition-all placeholder:text-slate-400"
                    />
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {isLoading ? (
                    [...Array(4)].map((_, i) => (
                        <div key={i} className="h-[140px] rounded-[24px] bg-white dark:bg-[#0a0a0a] border border-slate-100 dark:border-[#1a1a1a] animate-pulse" />
                    ))
                ) : filteredProducts?.length === 0 ? (
                    <div className="col-span-full h-64 flex flex-col items-center justify-center text-center opacity-50">
                        <Package className="w-12 h-12 text-slate-300 mb-2" />
                        <p className="text-xs font-bold text-slate-400">No products assigned specifically to you yet.</p>
                    </div>
                ) : (
                    filteredProducts?.map(product => (
                        <div
                            key={product.id}
                            onClick={() => setViewProduct(product)}
                            className="bg-white dark:bg-[#0a0a0a] border border-slate-100 dark:border-[#1a1a1a] rounded-[24px] p-5 flex flex-col group hover:border-blue-500/30 transition-all relative cursor-pointer active:scale-[0.98]"
                        >
                            <div className="flex items-start justify-between mb-3">
                                <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-[#111] flex items-center justify-center text-slate-400 overflow-hidden border border-slate-100 dark:border-[#222]">
                                    {product.logo ? (
                                        <img src={product.logo} alt={product.name} className="w-full h-full object-cover" onError={(e) => { e.currentTarget.style.display = 'none'; e.currentTarget.parentElement?.classList.add('fallback-icon'); }} />
                                    ) : (
                                        <Package className="w-5 h-5" />
                                    )}
                                    {product.logo && <Package className="w-5 h-5 hidden fallback-icon:block" />}
                                </div>
                            </div>
                            <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-tight line-clamp-1">{product.name}</h3>
                            <p className="text-[10px] font-bold text-slate-400 mt-1 line-clamp-2 leading-relaxed h-8">
                                {product.description}
                            </p>

                            {/* Manager Display */}
                            {product.manager && (
                                <div className="mt-3 flex items-center gap-2 px-3 py-1.5 bg-slate-50 dark:bg-[#111] rounded-lg border border-slate-50 dark:border-[#222] w-fit">
                                    <div className="w-4 h-4 rounded-full bg-slate-200 dark:bg-[#333] flex items-center justify-center overflow-hidden">
                                        {product.manager.image ? <img src={product.manager.image} className="w-full h-full object-cover" /> : <span className="text-[8px] font-black">{product.manager.name?.charAt(0)}</span>}
                                    </div>
                                    <div className="flex flex-col leading-none">
                                        <span className="text-[9px] font-bold text-slate-700 dark:text-slate-300">{product.manager.name}</span>
                                        <span className="text-[7px] font-black uppercase text-slate-400 tracking-tighter">Product Manager</span>
                                    </div>
                                </div>
                            )}
                            <div className="mt-auto pt-3 flex items-center justify-between border-t border-slate-50 dark:border-[#1a1a1a]">
                                <span className="text-[8px] font-black text-slate-300 uppercase tracking-widest">Active</span>
                                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                            </div>
                        </div>
                    )))}
            </div>
        </PageWrapper>
    );
}
