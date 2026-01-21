"use client";

import { useSession } from "next-auth/react";
import { useState } from "react";
import {
    GraduationCap,
    Plus,
    Search,
    Filter,
} from "lucide-react";
import { PageWrapper } from "~/components/layout/PageWrapper";
import { api } from "~/trpc/react";
import { AddTrainingModal } from "~/components/training/AddTrainingModal";
import { TrainingDetailsModal } from "~/components/training/TrainingDetailsModal";
import { ProductTrainingTable } from "~/components/training/ProductTrainingTable";
import { cn } from "~/lib/utils";

export default function TrainingPage() {
    const { data: session } = useSession();
    const { data: products } = api.product.getTrainingAssignable.useQuery();

    const [searchTerm, setSearchTerm] = useState("");
    const [page, setPage] = useState(1);
    const [selectedProductId, setSelectedProductId] = useState<string>("all");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [viewTraining, setViewTraining] = useState<any>(null);
    const [editTraining, setEditTraining] = useState<any>(null);
    const [showFilter, setShowFilter] = useState(false);

    const { data, isLoading } = api.training.getAll.useQuery({
        page,
        pageSize: 10,
        searchTerm,
        productId: selectedProductId,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
    }, {
        keepPreviousData: true
    });

    const trainings = data?.items ?? [];
    const totalCount = data?.totalCount ?? 0;
    const totalPages = Math.ceil(totalCount / 10);

    const role = session?.user?.role || "USER";
    const isHead = role.endsWith("_HEAD");

    // Debounced search handler (optional but good, for now just direct state works if user hits enter or types)
    // Actually standard input onChange will cause re-fetches. 
    // Ideally we debounce, but for MVP direct state is okay or we can useEffect to debounce.

    // Reset page when filters change
    const handleFilterChange = (setter: any, value: any) => {
        setter(value);
        setPage(1);
    };

    return (
        <PageWrapper role={role}>
            {/* Consolidated Header & Toolbar */}
            <div className="flex items-center gap-4 mb-6 bg-white dark:bg-[#0a0a0a] p-3 rounded-[24px] border border-slate-100 dark:border-[#1a1a1a]">
                <div className="flex-shrink-0">
                    <h2 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-tighter italic leading-none">Trainings</h2>
                    <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Admin/Ops/Cert</p>
                </div>

                <div className="h-8 w-px bg-slate-100 dark:bg-[#1a1a1a]" />

                <div className="relative flex-1 group">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 group-focus-within:text-violet-500 transition-colors" />
                    <input
                        type="text"
                        placeholder="Search trainings..."
                        value={searchTerm}
                        onChange={(e) => handleFilterChange(setSearchTerm, e.target.value)}
                        className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-violet-500/30 rounded-xl text-[10px] font-bold outline-none transition-all"
                    />
                </div>

                {/* Date Filter */}
                <div className="flex items-center gap-2">
                    <div className="relative">
                        <input
                            type="date"
                            value={startDate}
                            onChange={(e) => handleFilterChange(setStartDate, e.target.value)}
                            className="bg-slate-50 dark:bg-[#111] text-[9px] font-bold p-2 px-3 rounded-xl border border-transparent focus:border-violet-500/30 outline-none"
                            placeholder="Start Date"
                        />
                    </div>
                    <span className="text-slate-300">-</span>
                    <div className="relative">
                        <input
                            type="date"
                            value={endDate}
                            onChange={(e) => handleFilterChange(setEndDate, e.target.value)}
                            className="bg-slate-50 dark:bg-[#111] text-[9px] font-bold p-2 px-3 rounded-xl border border-transparent focus:border-violet-500/30 outline-none"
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
                            showFilter || selectedProductId !== "all" ? "text-violet-500 bg-violet-500/5" : "text-slate-400"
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
                                        onClick={() => { handleFilterChange(setSelectedProductId, "all"); setShowFilter(false); }}
                                        className={cn(
                                            "w-full text-left px-3 py-2 rounded-lg text-[10px] font-bold transition-all",
                                            selectedProductId === "all" ? "bg-violet-600 text-white" : "text-slate-600 dark:text-gray-400 hover:bg-slate-50 dark:hover:bg-[#111]"
                                        )}
                                    >
                                        All Products
                                    </button>
                                    <button
                                        onClick={() => { handleFilterChange(setSelectedProductId, "unassigned"); setShowFilter(false); }}
                                        className={cn(
                                            "w-full text-left px-3 py-2 rounded-lg text-[10px] font-bold transition-all",
                                            selectedProductId === "unassigned" ? "bg-violet-600 text-white" : "text-slate-600 dark:text-gray-400 hover:bg-slate-50 dark:hover:bg-[#111]"
                                        )}
                                    >
                                        Unassigned (General)
                                    </button>
                                    {products?.map(p => (
                                        <button
                                            key={p.id}
                                            onClick={() => { handleFilterChange(setSelectedProductId, p.id); setShowFilter(false); }}
                                            className={cn(
                                                "w-full text-left px-3 py-2 rounded-lg text-[10px] font-bold transition-all",
                                                selectedProductId === p.id ? "bg-violet-600 text-white" : "text-slate-600 dark:text-gray-400 hover:bg-slate-50 dark:hover:bg-[#111]"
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
                            setEditTraining(null);
                            setIsAddModalOpen(true);
                        }}
                        className="h-9 w-9 bg-violet-600 hover:bg-violet-700 text-white rounded-xl font-black transition-all active:scale-95 flex items-center justify-center shadow-lg shadow-violet-500/10"
                        title="New Training"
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
                                        <td colSpan={12} className="px-4 py-4">
                                            <div className="h-8 bg-slate-100 dark:bg-[#111] rounded-lg" />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : trainings.length === 0 ? (
                    <div className="bg-white dark:bg-[#0a0a0a] border border-slate-100 dark:border-[#1a1a1a] rounded-[24px] py-24 text-center">
                        <div className="flex flex-col items-center justify-center opacity-30">
                            <div className="w-16 h-16 rounded-[24px] bg-slate-100 dark:bg-[#111] flex items-center justify-center mb-4">
                                <GraduationCap className="w-8 h-8" />
                            </div>
                            <p className="text-[10px] font-black uppercase tracking-widest italic">No trainings found</p>
                        </div>
                    </div>
                ) : (
                    <ProductTrainingTable
                        productName={selectedProductId === "all" ? "All Trainings" : products?.find(p => p.id === selectedProductId)?.name || "Trainings"}
                        trainings={trainings}
                        role={role}
                        userId={session?.user?.id}
                        onView={setViewTraining}
                        onEdit={(item) => {
                            setEditTraining(item);
                            setIsAddModalOpen(true);
                        }}
                        currentPage={page}
                        totalPages={totalPages}
                        onPageChange={setPage}
                    />
                )}
            </div>

            {/* Modals */}
            <AddTrainingModal
                isOpen={isAddModalOpen}
                onClose={() => {
                    setIsAddModalOpen(false);
                    setEditTraining(null);
                }}
                training={editTraining}
            />

            {viewTraining && (
                <TrainingDetailsModal
                    isOpen={!!viewTraining}
                    onClose={() => setViewTraining(null)}
                    training={viewTraining}
                />
            )}
        </PageWrapper>
    );
}
