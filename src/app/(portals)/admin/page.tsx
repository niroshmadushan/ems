"use client";

import { PageWrapper } from "~/components/layout/PageWrapper";
import { api } from "~/trpc/react";
import {
    Users,
    UserPlus,
    Search,
    MoreHorizontal,
    Edit2,
    ShieldAlert,
    Loader2,
    Filter
} from "lucide-react";
import { useState } from "react";

export default function AdminDashboard() {
    const { data: users, isLoading } = api.user.getAllUsers.useQuery();
    const [searchTerm, setSearchTerm] = useState("");

    const filteredUsers = users?.filter(u =>
        u.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.email?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <PageWrapper role="ADMIN">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="futuristic-card flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                        <Users className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div>
                        <p className="text-xs font-bold text-slate-400 dark:text-gray-500 uppercase tracking-widest">Total Users</p>
                        <p className="text-2xl font-black text-slate-800 dark:text-white">{users?.length || 0}</p>
                    </div>
                </div>

                <div className="futuristic-card flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center">
                        <ShieldAlert className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                    </div>
                    <div>
                        <p className="text-xs font-bold text-slate-400 dark:text-gray-500 uppercase tracking-widest">Admins</p>
                        <p className="text-2xl font-black text-slate-800 dark:text-white">
                            {users?.filter(u => u.role === "ADMIN").length || 0}
                        </p>
                    </div>
                </div>

                <div className="futuristic-card flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                        <UserPlus className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <div>
                        <p className="text-xs font-bold text-slate-400 dark:text-gray-500 uppercase tracking-widest">New Today</p>
                        <p className="text-2xl font-black text-slate-800 dark:text-white">0</p>
                    </div>
                </div>
            </div>

            <div className="futuristic-card !p-0 overflow-hidden">
                <div className="p-6 border-b border-slate-100 dark:border-[#2c2c2c] flex flex-col sm:flex-row justify-between items-center gap-4">
                    <div className="relative w-full sm:w-96">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search by name or email..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-[#121212] border-none rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
                        />
                    </div>
                    <div className="flex gap-2 w-full sm:w-auto">
                        <button className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-[#2c2c2c] text-sm font-bold text-slate-600 dark:text-gray-400 hover:bg-slate-50 dark:hover:bg-[#121212] transition-all">
                            <Filter className="w-4 h-4" />
                            Filter
                        </button>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-slate-50 dark:bg-[#1a1a1a] text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 dark:text-gray-500 border-b border-slate-100 dark:border-[#2c2c2c]">
                                <th className="px-8 py-4">Employee</th>
                                <th className="px-8 py-4">Role</th>
                                <th className="px-8 py-4">Status</th>
                                <th className="px-8 py-4">Activity</th>
                                <th className="px-8 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50 dark:divide-[#2c2c2c]">
                            {isLoading ? (
                                <tr>
                                    <td colSpan={5} className="py-20 text-center">
                                        <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto" />
                                    </td>
                                </tr>
                            ) : filteredUsers?.map((user) => (
                                <tr key={user.id} className="group hover:bg-slate-50/50 dark:hover:bg-[#1a1a1a]/50 transition-colors">
                                    <td className="px-8 py-5">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-[#2c2c2c] flex items-center justify-center font-bold text-slate-500">
                                                {user.name?.charAt(0)}
                                            </div>
                                            <div>
                                                <p className="text-sm font-bold text-slate-800 dark:text-white">{user.name}</p>
                                                <p className="text-xs text-slate-500 dark:text-gray-500">{user.email}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-8 py-5">
                                        <span className="inline-flex px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 text-[10px] font-black uppercase tracking-wider">
                                            {user.role}
                                        </span>
                                    </td>
                                    <td className="px-8 py-5">
                                        <div className="flex items-center gap-1.5">
                                            <div className="w-2 h-2 rounded-full bg-emerald-500" />
                                            <span className="text-xs font-semibold text-slate-600 dark:text-gray-400">Active</span>
                                        </div>
                                    </td>
                                    <td className="px-8 py-5 text-xs text-slate-400 dark:text-gray-500 font-medium font-mono">
                                        2 hours ago
                                    </td>
                                    <td className="px-8 py-5 text-right">
                                        <button className="p-2 rounded-lg hover:bg-slate-200 dark:hover:bg-[#2c2c2c] transition-all">
                                            <Edit2 className="w-4 h-4 text-slate-400" />
                                        </button>
                                        <button className="p-2 rounded-lg hover:bg-slate-200 dark:hover:bg-[#2c2c2c] transition-all">
                                            <MoreHorizontal className="w-4 h-4 text-slate-400" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </PageWrapper>
    );
}
