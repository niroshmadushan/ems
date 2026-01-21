"use client";

import { useSession } from "next-auth/react";
import { useState } from "react";
import {
    Activity,
    Plus,
    Search,
    Filter,
    DollarSign
} from "lucide-react";
import { PageWrapper } from "~/components/layout/PageWrapper";
import { api } from "~/trpc/react";
import { AddSalesModal } from "~/components/sales/AddSalesModal";
import { SalesDetailsModal } from "~/components/sales/SalesDetailsModal";
import { cn } from "~/lib/utils";
import { ProductSalesTable } from "~/components/sales/ProductSalesTable";

export default function SalesPage() {
    const { data: session } = useSession();
    const { data: sales, isLoading } = api.sales.getAll.useQuery();
    const { data: products } = api.product.getVisible.useQuery();

    const [searchTerm, setSearchTerm] = useState("");
    const [selectedProductId, setSelectedProductId] = useState<string>("all");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [viewSale, setViewSale] = useState<any>(null);
    const [editSale, setEditSale] = useState<any>(null);
    const [showFilter, setShowFilter] = useState(false);

    const role = session?.user?.role || "USER";

    const filteredSales = sales?.filter(s => {
        const matchesSearch = s.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            s.opportunityName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            s.creator.name?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesProduct = selectedProductId === "all" || s.productId === selectedProductId || (selectedProductId === "unassigned" && !s.productId);

        let matchesDate = true;
        if (startDate && endDate) {
            const saleDate = new Date(s.closureDate).toISOString().split('T')[0];
            matchesDate = saleDate >= startDate && saleDate <= endDate;
        }

        return matchesSearch && matchesProduct && matchesDate;
    });

    // Grouping logic
    const groupedSales = filteredSales?.reduce((acc, sale) => {
        const productId = sale.productId || "unassigned";
        if (!acc[productId]) {
            acc[productId] = {
                productName: sale.product?.name || "General Funnel",
                sales: []
            };
        }
        acc[productId].sales.push(sale);
        return acc;
    }, {} as Record<string, { productName: string, sales: any[] }>);

    const isHead = role.endsWith("_HEAD");

    return (
        <PageWrapper role={role}>
            {/* Consolidated Header & Toolbar */}
            <div className="flex items-center gap-4 mb-6 bg-white dark:bg-[#0a0a0a] p-3 rounded-[24px] border border-slate-100 dark:border-[#1a1a1a]">
                <div className="flex-shrink-0">
                    <h2 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-tighter italic leading-none">Sales Funnel</h2>
                    <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Project Pipeline</p>
                </div>

                <div className="h-8 w-px bg-slate-100 dark:bg-[#1a1a1a]" />

                <div className="relative flex-1 group">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                    <input
                        type="text"
                        placeholder="Search funnel..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-blue-500/30 rounded-xl text-[10px] font-bold outline-none transition-all"
                    />
                </div>

                {/* Date Filter */}
                <div className="flex items-center gap-2">
                    <div className="relative">
                        <input
                            type="date"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                            className="bg-slate-50 dark:bg-[#111] text-[9px] font-bold p-2 px-3 rounded-xl border border-transparent focus:border-blue-500/30 outline-none"
                            placeholder="Start Date"
                        />
                    </div>
                    <span className="text-slate-300">-</span>
                    <div className="relative">
                        <input
                            type="date"
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                            className="bg-slate-50 dark:bg-[#111] text-[9px] font-bold p-2 px-3 rounded-xl border border-transparent focus:border-blue-500/30 outline-none"
                            placeholder="End Date"
                        />
                    </div>
                </div>

                {/* Product Filter */}
                <div className="relative">
                    <button
                        onClick={() => setShowFilter(!showFilter)}
                        className={cn(
                            "p-2 rounded-xl transition-all",
                            showFilter || selectedProductId !== "all" ? "text-blue-500 bg-blue-500/5" : "text-slate-400"
                        )}
                    >
                        <Filter className="w-4 h-4" />
                    </button>
                    {showFilter && (
                        <>
                            <div className="fixed inset-0 z-40" onClick={() => setShowFilter(false)} />
                            <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-[#0a0a0a] border border-slate-100 dark:border-[#1a1a1a] rounded-2xl shadow-xl z-50 p-2 animate-in fade-in zoom-in-95 duration-200">
                                <p className="text-[9px] font-black uppercase text-slate-400 px-3 py-2 tracking-widest">Filter by Product</p>
                                <div className="space-y-1">
                                    <button
                                        onClick={() => { setSelectedProductId("all"); setShowFilter(false); }}
                                        className={cn(
                                            "w-full text-left px-3 py-2 rounded-lg text-[10px] font-bold transition-all",
                                            selectedProductId === "all" ? "bg-blue-600 text-white" : "text-slate-600 dark:text-gray-400 hover:bg-slate-50 dark:hover:bg-[#111]"
                                        )}
                                    >
                                        All Products
                                    </button>
                                    <button
                                        onClick={() => { setSelectedProductId("unassigned"); setShowFilter(false); }}
                                        className={cn(
                                            "w-full text-left px-3 py-2 rounded-lg text-[10px] font-bold transition-all",
                                            selectedProductId === "unassigned" ? "bg-blue-600 text-white" : "text-slate-600 dark:text-gray-400 hover:bg-slate-50 dark:hover:bg-[#111]"
                                        )}
                                    >
                                        Unassigned (General)
                                    </button>
                                    {products?.map(p => (
                                        <button
                                            key={p.id}
                                            onClick={() => { setSelectedProductId(p.id); setShowFilter(false); }}
                                            className={cn(
                                                "w-full text-left px-3 py-2 rounded-lg text-[10px] font-bold transition-all",
                                                selectedProductId === p.id ? "bg-blue-600 text-white" : "text-slate-600 dark:text-gray-400 hover:bg-slate-50 dark:hover:bg-[#111]"
                                            )}
                                        >
                                            {p.name}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </>
                    )}
                </div>

                {!isHead && (
                    <button
                        onClick={() => {
                            setEditSale(null);
                            setIsAddModalOpen(true);
                        }}
                        className="h-9 w-9 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-black transition-all active:scale-95 flex items-center justify-center shadow-lg shadow-blue-500/10"
                        title="New Sales Entry"
                    >
                        <Plus className="w-4 h-4" />
                    </button>
                )}
            </div>

            {/* Main Content Areas */}
            <div className="space-y-8">
                {isLoading ? (
                    <div className="bg-white dark:bg-[#0a0a0a] border border-slate-100 dark:border-[#1a1a1a] rounded-[24px] overflow-hidden">
                        <table className="w-full">
                            <tbody>
                                {Array.from({ length: 5 }).map((_, i) => (
                                    <tr key={i} className="animate-pulse">
                                        <td colSpan={9} className="px-4 py-4">
                                            <div className="h-8 bg-slate-100 dark:bg-[#111] rounded-lg" />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : !groupedSales || Object.keys(groupedSales).length === 0 ? (
                    <div className="bg-white dark:bg-[#0a0a0a] border border-slate-100 dark:border-[#1a1a1a] rounded-[24px] py-24 text-center">
                        <div className="flex flex-col items-center justify-center opacity-30">
                            <div className="w-16 h-16 rounded-[24px] bg-slate-100 dark:bg-[#111] flex items-center justify-center mb-4">
                                <DollarSign className="w-8 h-8" />
                            </div>
                            <p className="text-[10px] font-black uppercase tracking-widest italic">No funnel data synchronized</p>
                        </div>
                    </div>
                ) : (
                    Object.entries(groupedSales).map(([productId, group]) => (
                        <ProductSalesTable
                            key={productId}
                            productName={group.productName}
                            sales={group.sales}
                            role={role}
                            userId={session?.user?.id}
                            onView={setViewSale}
                            onEdit={(sale) => {
                                setEditSale(sale);
                                setIsAddModalOpen(true);
                            }}
                        />
                    ))
                )}
            </div>

            {/* Modals */}
            <AddSalesModal
                isOpen={isAddModalOpen}
                onClose={() => {
                    setIsAddModalOpen(false);
                    setEditSale(null);
                }}
                sale={editSale}
            />

            {viewSale && (
                <SalesDetailsModal
                    isOpen={!!viewSale}
                    onClose={() => setViewSale(null)}
                    sale={viewSale}
                />
            )}
        </PageWrapper>
    );
}
