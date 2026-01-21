
import { useState } from "react";
import {
    Eye,
    Edit3,
    MoreVertical,
    ArrowRight,
    ChevronLeft,
    ChevronRight,
    MapPin,
    Calendar,
    DollarSign,
    Target,
    Shield
} from "lucide-react";
import { cn } from "~/lib/utils";

interface ProductSalesTableProps {
    productName: string;
    sales: any[];
    role: string;
    userId?: string;
    onView: (sale: any) => void;
    onEdit: (sale: any) => void;
}

export function ProductSalesTable({ productName, sales, role, userId, onView, onEdit }: ProductSalesTableProps) {
    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 5;

    const totalPages = Math.ceil(sales.length / pageSize);
    const startIndex = (currentPage - 1) * pageSize;
    const currentSales = sales.slice(startIndex, startIndex + pageSize);

    return (
        <div className="space-y-4">
            <div className="flex items-center gap-2 pl-2">
                <div className="w-1.5 h-1.5 rounded-full bg-blue-600" />
                <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 dark:text-gray-400">
                    {productName} Pipeline
                </h3>
                <div className="flex-1 h-px bg-slate-100 dark:bg-[#1a1a1a]" />
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                        disabled={currentPage === 1}
                        className="p-1 hover:bg-slate-100 dark:hover:bg-[#1a1a1a] rounded-lg disabled:opacity-30 transition-colors"
                    >
                        <ChevronLeft className="w-3 h-3 text-slate-400" />
                    </button>
                    <span className="text-[9px] font-bold text-slate-400">
                        Page {currentPage} of {totalPages || 1}
                    </span>
                    <button
                        onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                        disabled={currentPage >= totalPages}
                        className="p-1 hover:bg-slate-100 dark:hover:bg-[#1a1a1a] rounded-lg disabled:opacity-30 transition-colors"
                    >
                        <ChevronRight className="w-3 h-3 text-slate-400" />
                    </button>
                </div>
            </div>

            <div className="bg-white dark:bg-[#0a0a0a] border border-slate-100 dark:border-[#1a1a1a] rounded-[24px] overflow-hidden">
                <div className="overflow-x-auto custom-scrollbar">
                    <table className="w-full text-left border-collapse min-w-[2400px]">
                        <thead>
                            <tr className="bg-slate-50/50 dark:bg-white/[0.02] text-[8px] font-black uppercase tracking-[0.15em] text-slate-400 border-b border-slate-100 dark:border-[#1a1a1a]">
                                <th className="px-4 py-4 w-12 text-center">#</th>
                                <th className="px-4 py-4">Product Context</th>
                                <th className="px-4 py-4">Customer Entity</th>
                                <th className="px-4 py-4">Partner</th>
                                <th className="px-4 py-4">Opportunity</th>
                                <th className="px-4 py-4">Requirement</th>
                                <th className="px-4 py-4">BOQ</th>
                                <th className="px-4 py-4">Activity Type</th>
                                <th className="px-4 py-4">Order Value</th>
                                <th className="px-4 py-4">Closure Date</th>
                                <th className="px-4 py-4">Competition</th>
                                <th className="px-4 py-4">Cust Budget</th>
                                <th className="px-4 py-4">Status</th>
                                <th className="px-4 py-4">Activities</th>
                                <th className="px-4 py-4">Win Strategy</th>
                                <th className="px-4 py-4">Next Step</th>
                                <th className="px-4 py-4">Remarks</th>
                                <th className="px-4 py-4 text-right">Utility</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50 dark:divide-[#1a1a1a]">
                            {currentSales.map((sale, index) => {
                                const isCreator = sale.creatorId === userId;
                                const isAdmin = role === "ADMIN";
                                // Debug Logs
                                // console.log(`Sale ID: ${sale.id}, Product: ${sale.product?.name}, User: ${userId}`);
                                // console.log("Responsibilities:", sale.product?.responsibilities);

                                const hasResponsibility = sale.product?.responsibilities?.some((r: any) =>
                                    r.userId === userId && r.activity?.toLowerCase() === "sales funnel"
                                );
                                const canEdit = isAdmin || hasResponsibility;
                                const seqNo = startIndex + index + 1;

                                return (
                                    <tr key={sale.id} className="group hover:bg-slate-50/50 dark:hover:bg-white/[0.01] transition-all">
                                        <td className="px-4 py-3 text-center">
                                            <span className="text-[9px] font-black text-slate-300 dark:text-[#333]">{String(seqNo).padStart(2, '0')}</span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-2">
                                                <div className="w-6 h-6 rounded-md bg-slate-100 dark:bg-[#111] border border-slate-200 dark:border-[#1a1a1a] flex items-center justify-center text-[8px] font-black text-slate-500">
                                                    {sale.product?.name?.substring(0, 2).toUpperCase() || "GN"}
                                                </div>
                                                <p className="text-[9px] font-bold text-slate-600 dark:text-slate-300 tracking-tight">{sale.product?.name || "General"}</p>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <p className="text-[10px] font-black text-slate-800 dark:text-white leading-tight uppercase tracking-tight">{sale.customerName}</p>
                                        </td>
                                        <td className="px-4 py-3">
                                            <p className="text-[9px] font-bold text-slate-500 uppercase">{sale.partnerName}</p>
                                        </td>
                                        <td className="px-4 py-3">
                                            <p className="text-[9px] font-bold text-slate-600 dark:text-gray-300 tracking-tight">{sale.opportunityName}</p>
                                        </td>
                                        <td className="px-4 py-3">
                                            <p className="text-[9px] font-medium text-slate-500 line-clamp-2 max-w-[200px]">{sale.requirement}</p>
                                        </td>
                                        <td className="px-4 py-3">
                                            <p className="text-[9px] font-medium text-slate-500 line-clamp-2 max-w-[200px]">{sale.boq}</p>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="px-2 py-1 bg-blue-500/5 w-fit rounded-lg border border-blue-500/10">
                                                <p className="text-[8px] font-black text-blue-600 dark:text-blue-400 uppercase leading-none">{sale.activityType}</p>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-1">
                                                <span className="text-[9px] font-mono font-bold text-slate-600 dark:text-slate-300">{sale.orderValue}</span>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <p className="text-[9px] font-mono font-bold text-slate-400">{new Date(sale.closureDate).toLocaleDateString()}</p>
                                        </td>
                                        <td className="px-4 py-3">
                                            <p className="text-[9px] font-medium text-slate-500">{sale.competition}</p>
                                        </td>
                                        <td className="px-4 py-3">
                                            <p className="text-[9px] font-mono font-bold text-slate-500">{sale.customerBudget}</p>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className={cn(
                                                "px-2 py-1 w-fit rounded-lg border",
                                                sale.committedUpside === "Committed"
                                                    ? "bg-emerald-500/5 border-emerald-500/10 text-emerald-600"
                                                    : "bg-amber-500/5 border-amber-500/10 text-amber-600"
                                            )}>
                                                <p className="text-[8px] font-black uppercase leading-none">{sale.committedUpside}</p>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <p className="text-[9px] font-medium text-slate-500 line-clamp-2 max-w-[200px]">{sale.activities}</p>
                                        </td>
                                        <td className="px-4 py-3">
                                            <p className="text-[9px] font-medium text-slate-500 line-clamp-2 max-w-[200px]">{sale.winningStrategy}</p>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-1.5">
                                                <ArrowRight className="w-2.5 h-2.5 text-blue-500" />
                                                <p className="text-[9px] font-black text-slate-700 dark:text-slate-200 uppercase tracking-tight">{sale.nextStep}</p>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <p className="text-[9px] font-medium text-slate-400 italic line-clamp-1 max-w-[150px]">{sale.remarks}</p>
                                        </td>

                                        <td className="px-4 py-3 text-right">
                                            <div className="flex items-center justify-end gap-1.5">
                                                <button
                                                    onClick={() => onView(sale)}
                                                    className="w-8 h-8 rounded-xl border border-slate-100 dark:border-[#1a1a1a] flex items-center justify-center text-slate-400 hover:text-blue-500 hover:border-blue-500/30 transition-all hover:bg-blue-500/5"
                                                    title="View Full Details"
                                                >
                                                    <Eye className="w-3.5 h-3.5" />
                                                </button>

                                                {canEdit && (
                                                    <button
                                                        onClick={() => onEdit(sale)}
                                                        className="w-8 h-8 rounded-xl border border-slate-100 dark:border-[#1a1a1a] flex items-center justify-center text-slate-400 hover:text-orange-500 hover:border-orange-500/30 transition-all hover:bg-orange-500/5"
                                                        title="Modify Record"
                                                    >
                                                        <Edit3 className="w-3.5 h-3.5" />
                                                    </button>
                                                )}

                                                <button className="w-8 h-8 rounded-xl border border-transparent flex items-center justify-center text-slate-300 hover:bg-slate-50 dark:hover:bg-[#111] transition-all">
                                                    <MoreVertical className="w-3.5 h-3.5" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
