
import { useState } from "react";
import {
    Edit3,
    Trash2,
    ChevronLeft,
    ChevronRight,
    Building2,
    Globe,
    Mail,
    Phone
} from "lucide-react";

interface CustomerTableProps {
    customers: any[];
    role: string;
    userId?: string;
    onEdit: (customer: any) => void;
    onDelete: (id: string) => void;
}

export function CustomerTable({ customers, role, userId, onEdit, onDelete }: CustomerTableProps) {
    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 8; // Bit more dense

    const totalPages = Math.ceil(customers.length / pageSize);
    const startIndex = (currentPage - 1) * pageSize;
    const currentCustomers = customers.slice(startIndex, startIndex + pageSize);

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between pl-2">
                <div className="flex items-center gap-2">
                    <span className="text-[9px] font-bold text-slate-400">
                        Showing {startIndex + 1}-{Math.min(startIndex + pageSize, customers.length)} of {customers.length}
                    </span>
                </div>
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
                    <table className="w-full text-left border-collapse min-w-[1000px]">
                        <thead>
                            <tr className="bg-slate-50/50 dark:bg-white/[0.02] text-[8px] font-black uppercase tracking-[0.15em] text-slate-400 border-b border-slate-100 dark:border-[#1a1a1a]">
                                <th className="px-6 py-4 w-12 text-center">#</th>
                                <th className="px-6 py-4 w-16">Logo</th>
                                <th className="px-6 py-4">Company</th>
                                <th className="px-6 py-4">Industry</th>
                                <th className="px-6 py-4">Contact Person</th>
                                <th className="px-6 py-4">Contact Info</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50 dark:divide-[#1a1a1a]">
                            {currentCustomers.map((item, index) => {
                                const isCreator = item.creatorId === userId;
                                const isAdmin = role === "ADMIN";
                                const canEdit = isAdmin || isCreator; // Or strictly admin/creator
                                const seqNo = startIndex + index + 1;

                                return (
                                    <tr key={item.id} className="group hover:bg-slate-50/50 dark:hover:bg-white/[0.01] transition-all">
                                        <td className="px-6 py-4 text-center">
                                            <span className="text-[9px] font-black text-slate-300 dark:text-[#333]">{String(seqNo).padStart(2, '0')}</span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="w-8 h-8 rounded-lg bg-white dark:bg-[#111] border border-slate-100 dark:border-[#222] flex items-center justify-center overflow-hidden">
                                                {item.logo ? (
                                                    <img src={item.logo} alt={item.name} className="w-full h-full object-cover" />
                                                ) : (
                                                    <Building2 className="w-4 h-4 text-slate-300" />
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-lg bg-violet-100 dark:bg-violet-900/20 text-violet-600 dark:text-violet-400 flex items-center justify-center">
                                                    <Building2 className="w-4 h-4" />
                                                </div>
                                                <div>
                                                    <p className="text-[10px] font-bold text-slate-700 dark:text-gray-300">{item.name}</p>
                                                    {item.website && (
                                                        <a href={item.website} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-[9px] font-medium text-slate-400 hover:text-violet-500 transition-colors">
                                                            <Globe className="w-2.5 h-2.5" />
                                                            {item.website.replace(/^https?:\/\//, '')}
                                                        </a>
                                                    )}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="inline-flex px-2 py-1 rounded-md bg-slate-100 dark:bg-[#1a1a1a] text-[9px] font-bold text-slate-500 dark:text-gray-400">
                                                {item.industry || "N/A"}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <p className="text-[10px] font-bold text-slate-600 dark:text-gray-400">{item.contactPerson || "-"}</p>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="space-y-1">
                                                {item.email && (
                                                    <div className="flex items-center gap-1.5">
                                                        <Mail className="w-3 h-3 text-slate-400" />
                                                        <span className="text-[9px] font-medium text-slate-500">{item.email}</span>
                                                    </div>
                                                )}
                                                {item.phone && (
                                                    <div className="flex items-center gap-1.5">
                                                        <Phone className="w-3 h-3 text-slate-400" />
                                                        <span className="text-[9px] font-medium text-slate-500">{item.phone}</span>
                                                    </div>
                                                )}
                                                {!item.email && !item.phone && <span className="text-[9px] text-slate-300">-</span>}
                                            </div>
                                        </td>

                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                                                {canEdit && (
                                                    <>
                                                        <button
                                                            onClick={() => onEdit(item)}
                                                            className="w-7 h-7 rounded-lg hover:bg-slate-100 dark:hover:bg-[#1a1a1a] flex items-center justify-center text-slate-400 hover:text-orange-500 transition-colors"
                                                            title="Edit"
                                                        >
                                                            <Edit3 className="w-3.5 h-3.5" />
                                                        </button>
                                                        <button
                                                            onClick={() => onDelete(item.id)}
                                                            className="w-7 h-7 rounded-lg hover:bg-slate-100 dark:hover:bg-[#1a1a1a] flex items-center justify-center text-slate-400 hover:text-red-500 transition-colors"
                                                            title="Delete"
                                                        >
                                                            <Trash2 className="w-3.5 h-3.5" />
                                                        </button>
                                                    </>
                                                )}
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
