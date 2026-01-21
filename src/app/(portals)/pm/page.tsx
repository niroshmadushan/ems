"use client";

import { PageWrapper } from "~/components/layout/PageWrapper";
import { api } from "~/trpc/react";
import {
    Briefcase,
    Users,
    Activity,
    Target,
    ArrowUpRight,
    Search,
    Filter,
    MoreVertical,
    Plus,
    Package,
    Clock,
    TrendingUp,
    AlertCircle
} from "lucide-react";
import { useState } from "react";
import { cn } from "~/lib/utils";
import Link from "next/link";

export default function PMDashboard() {
    const { data: user } = api.user.getMe.useQuery();
    const { data: products, isLoading } = api.product.getMyProducts.useQuery();

    const [searchTerm, setSearchTerm] = useState("");

    // Calculate Real Stats
    const totalProducts = products?.length || 0;
    const totalTeamMembers = new Set(
        products?.flatMap(p => p.responsibilities?.map((r: any) => r.user.id) || [])
    ).size;
    const activeWorkstreams = products?.reduce((acc, p) => acc + (p.responsibilities?.length || 0), 0) || 0;

    // Simulate 'Critical' items (e.g. products with low activity or pending stuff)
    const attentionItems = products?.filter(p => (p.responsibilities?.length || 0) < 3).length || 0;

    const filteredProducts = products?.filter(p =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.description.toLowerCase().includes(searchTerm.toLowerCase())
    ) || [];

    const stats = [
        {
            name: "Portfolio Size",
            value: totalProducts.toString(),
            label: "Active Products",
            icon: Package,
            color: "text-blue-500",
            bg: "bg-blue-500/10",
            trend: "+1 New"
        },
        {
            name: "Team Strength",
            value: totalTeamMembers.toString(),
            label: "Assigned Personnel",
            icon: Users,
            color: "text-emerald-500",
            bg: "bg-emerald-500/10",
            trend: "Stable"
        },
        {
            name: "Workstreams",
            value: activeWorkstreams.toString(),
            label: "Active Responsibilities",
            icon: Activity,
            color: "text-violet-500",
            bg: "bg-violet-500/10",
            trend: "+12%"
        },
        {
            name: "Needs Review",
            value: attentionItems.toString(),
            label: "Low Allocation",
            icon: AlertCircle,
            color: "text-amber-500",
            bg: "bg-amber-500/10",
            trend: "Action Req"
        },
    ];

    return (
        <PageWrapper role="PM">
            <div className="space-y-8 animate-in fade-in zoom-in-95 duration-500">

                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <span className="px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-600 text-[9px] font-black uppercase tracking-widest border border-blue-500/20">
                                Project Manager Portal
                            </span>
                        </div>
                        <h1 className="text-3xl font-black tracking-tighter text-slate-900 dark:text-white">
                            Welcome back, {user?.name?.split(" ")[0]}
                        </h1>
                        <p className="text-slate-500 dark:text-gray-400 font-medium text-xs mt-1 max-w-md">
                            Manage your product lifecycle, track team allocations, and monitor performance metrics across your portfolio.
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="h-10 px-4 bg-white dark:bg-[#0a0a0a] rounded-xl border border-slate-200 dark:border-[#1a1a1a] flex items-center gap-3">
                            <Clock className="w-4 h-4 text-slate-400" />
                            <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-widest">
                                {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                            </span>
                        </div>
                        <Link href="/tasks" className="h-10 w-10 bg-blue-600 hover:bg-blue-700 text-white rounded-xl flex items-center justify-center transition-all active:scale-95 shadow-lg shadow-blue-600/20">
                            <Plus className="w-5 h-5" />
                        </Link>
                    </div>
                </div>

                {/* KPI Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {stats.map((stat, i) => (
                        <div key={i} className="p-5 bg-white dark:bg-[#0a0a0a] border border-slate-100 dark:border-[#1a1a1a] rounded-[24px] hover:border-blue-500/20 transition-all group">
                            <div className="flex justify-between items-start mb-4">
                                <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110 duration-300", stat.bg)}>
                                    <stat.icon className={cn("w-5 h-5", stat.color)} />
                                </div>
                                <div className="px-2 py-1 rounded-lg bg-slate-50 dark:bg-[#111] border border-slate-100 dark:border-[#222]">
                                    <span className="text-[9px] font-bold text-slate-500">{stat.trend}</span>
                                </div>
                            </div>
                            <div>
                                <h3 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">{stat.value}</h3>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{stat.name}</p>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Main Content Area */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                    {/* Products Grid (Left 2 Columns) */}
                    <div className="lg:col-span-2 space-y-6">
                        <div className="flex items-center justify-between">
                            <h2 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight italic">My Portfolio</h2>
                            <div className="relative group">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                                <input
                                    type="text"
                                    placeholder="Search products..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-48 pl-9 pr-4 py-2 bg-white dark:bg-[#0a0a0a] border border-slate-100 dark:border-[#1a1a1a] rounded-xl text-[10px] font-bold outline-none focus:border-blue-500/30 transition-all placeholder:text-slate-400"
                                />
                            </div>
                        </div>

                        {isLoading ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {[1, 2, 3, 4].map((i) => (
                                    <div key={i} className="h-48 rounded-[24px] bg-white dark:bg-[#0a0a0a] border border-slate-100 dark:border-[#1a1a1a] animate-pulse" />
                                ))}
                            </div>
                        ) : filteredProducts.length === 0 ? (
                            <div className="p-12 text-center bg-white dark:bg-[#0a0a0a] border border-dashed border-slate-200 dark:border-[#222] rounded-[32px]">
                                <div className="w-16 h-16 bg-slate-50 dark:bg-[#111] rounded-full flex items-center justify-center mx-auto mb-4">
                                    <Package className="w-8 h-8 text-slate-300" />
                                </div>
                                <h3 className="text-sm font-black text-slate-900 dark:text-white">No Products Found</h3>
                                <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">You don't manage any products matching your search criteria yet.</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {filteredProducts.map((product) => (
                                    <div
                                        key={product.id}
                                        className="bg-white dark:bg-[#0a0a0a] border border-slate-100 dark:border-[#1a1a1a] rounded-[24px] p-5 flex flex-col group hover:border-blue-500/30 transition-all relative"
                                    >
                                        <div className="flex justify-between items-start mb-4">
                                            <div className="w-12 h-12 rounded-2xl bg-slate-50 dark:bg-[#111] border border-slate-100 dark:border-[#222] flex items-center justify-center p-2">
                                                {product.logo ? (
                                                    <img src={product.logo} alt={product.name} className="w-full h-full object-contain" />
                                                ) : (
                                                    <Package className="w-6 h-6 text-slate-300" />
                                                )}
                                            </div>
                                            <div className="px-2 py-1 rounded-lg bg-emerald-500/5 border border-emerald-500/10">
                                                <span className="text-[9px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest">Active</span>
                                            </div>
                                        </div>

                                        <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-tight line-clamp-1">{product.name}</h3>
                                        <p className="text-[10px] font-medium text-slate-500 mt-1 line-clamp-2 h-8 leading-relaxed mb-4">
                                            {product.description}
                                        </p>

                                        <div className="mt-auto pt-4 border-t border-slate-50 dark:border-[#1a1a1a] flex items-center justify-between">
                                            <div className="flex -space-x-2">
                                                {product.responsibilities?.slice(0, 3).map((r: any, i: number) => (
                                                    <div key={i} className="w-6 h-6 rounded-full border-2 border-white dark:border-[#0a0a0a] bg-slate-100 dark:bg-[#222] flex items-center justify-center overflow-hidden" title={r.user.name}>
                                                        {r.user.image ? (
                                                            <img src={r.user.image} className="w-full h-full object-cover" />
                                                        ) : (
                                                            <span className="text-[8px] font-black text-slate-500">{r.user.name?.charAt(0)}</span>
                                                        )}
                                                    </div>
                                                ))}
                                                {(product.responsibilities?.length || 0) > 3 && (
                                                    <div className="w-6 h-6 rounded-full border-2 border-white dark:border-[#0a0a0a] bg-slate-100 dark:bg-[#222] flex items-center justify-center">
                                                        <span className="text-[8px] font-black text-slate-500">+{product.responsibilities.length - 3}</span>
                                                    </div>
                                                )}
                                            </div>
                                            <button className="text-[9px] font-black text-blue-600 uppercase tracking-widest hover:underline flex items-center gap-1">
                                                Details <ArrowUpRight className="w-3 h-3" />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Right Rail (Activity/Insights) */}
                    <div className="space-y-6">
                        <div className="p-6 rounded-[32px] bg-gradient-to-br from-blue-600 to-indigo-700 text-white relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full blur-3xl -mr-12 -mt-12" />
                            <div className="relative z-10">
                                <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center mb-4">
                                    <TrendingUp className="w-5 h-5 text-white" />
                                </div>
                                <h3 className="text-lg font-black leading-tight mb-2">Detailed Reports</h3>
                                <p className="text-xs text-blue-100 font-medium mb-6 leading-relaxed">
                                    Generate comprehensive activity reports for your assigned portfolio tailored for C-Level reviews.
                                </p>
                                <Link href="/reports">
                                    <button className="w-full py-3 bg-white text-blue-600 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-blue-50 transition-colors">
                                        Generate Report
                                    </button>
                                </Link>
                            </div>
                        </div>

                        <div className="bg-white dark:bg-[#0a0a0a] border border-slate-100 dark:border-[#1a1a1a] rounded-[32px] p-6">
                            <h3 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-widest mb-4">Recent Updates</h3>
                            <div className="space-y-6">
                                {[1, 2, 3].map((i) => (
                                    <div key={i} className="flex gap-3">
                                        <div className="w-2 h-2 rounded-full bg-blue-500 mt-1.5 shrink-0" />
                                        <div>
                                            <p className="text-xs font-bold text-slate-700 dark:text-slate-300">New responsibility assigned</p>
                                            <p className="text-[10px] text-slate-400 mt-0.5">2 hours ago • Automated</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </PageWrapper>
    );
}
