
import { useState } from "react";
import {
    Eye,
    Edit3,
    MoreVertical,
    ChevronLeft,
    ChevronRight,
} from "lucide-react";

interface ProductChallengeTableProps {
    productName: string;
    challenges: any[];
    role: string;
    userId?: string;
    onView: (challenge: any) => void;
    onEdit: (challenge: any) => void;
}

export function ProductChallengeTable({ productName, challenges, role, userId, onView, onEdit }: ProductChallengeTableProps) {
    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 5;

    const totalPages = Math.ceil(challenges.length / pageSize);
    const startIndex = (currentPage - 1) * pageSize;
    const currentChallenges = challenges.slice(startIndex, startIndex + pageSize);

    return (
        <div className="space-y-4">
            <div className="flex items-center gap-2 pl-2">
                <div className="w-1.5 h-1.5 rounded-full bg-red-500" />
                <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 dark:text-gray-400">
                    {productName}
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
                    <table className="w-full text-left border-collapse min-w-[1200px]">
                        <thead>
                            <tr className="bg-slate-50/50 dark:bg-white/[0.02] text-[8px] font-black uppercase tracking-[0.15em] text-slate-400 border-b border-slate-100 dark:border-[#1a1a1a]">
                                <th className="px-4 py-4 w-12 text-center">#</th>
                                <th className="px-4 py-4 w-[250px]">Challenge</th>
                                <th className="px-4 py-4 w-[250px]">Improvement Plan</th>
                                <th className="px-4 py-4 w-[250px]">Next Steps</th>
                                <th className="px-4 py-4">Date</th>
                                <th className="px-4 py-4">Remarks</th>
                                <th className="px-4 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50 dark:divide-[#1a1a1a]">
                            {currentChallenges.map((item, index) => {
                                const isCreator = item.creatorId === userId;
                                const isAdmin = role === "ADMIN";
                                const hasResponsibility = item.product?.responsibilities?.some((r: any) =>
                                    r.userId === userId && r.activity?.toLowerCase() === "challenges & improvement"
                                );
                                const canEdit = isAdmin || hasResponsibility;
                                const seqNo = startIndex + index + 1;

                                return (
                                    <tr key={item.id} className="group hover:bg-slate-50/50 dark:hover:bg-white/[0.01] transition-all">
                                        <td className="px-4 py-3 text-center">
                                            <span className="text-[9px] font-black text-slate-300 dark:text-[#333]">{String(seqNo).padStart(2, '0')}</span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <p className="text-[10px] font-bold text-slate-700 dark:text-gray-300 line-clamp-2">{item.challenge}</p>
                                        </td>
                                        <td className="px-4 py-3">
                                            <p className="text-[10px] font-medium text-slate-600 dark:text-gray-400 line-clamp-2">{item.improvement}</p>
                                        </td>
                                        <td className="px-4 py-3">
                                            <p className="text-[10px] font-medium text-slate-600 dark:text-gray-400 line-clamp-2">{item.nextSteps}</p>
                                        </td>
                                        <td className="px-4 py-3">
                                            <p className="text-[9px] font-mono font-bold text-slate-400">{new Date(item.date).toLocaleDateString()}</p>
                                        </td>
                                        <td className="px-4 py-3">
                                            <p className="text-[9px] font-medium text-slate-400 italic line-clamp-1">{item.remarks}</p>
                                        </td>

                                        <td className="px-4 py-3 text-right">
                                            <div className="flex items-center justify-end gap-1.5">
                                                <button
                                                    onClick={() => onView(item)}
                                                    className="w-8 h-8 rounded-xl border border-slate-100 dark:border-[#1a1a1a] flex items-center justify-center text-slate-400 hover:text-blue-500 hover:border-blue-500/30 transition-all hover:bg-blue-500/5"
                                                    title="View Full Details"
                                                >
                                                    <Eye className="w-3.5 h-3.5" />
                                                </button>

                                                {canEdit && (
                                                    <button
                                                        onClick={() => onEdit(item)}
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
