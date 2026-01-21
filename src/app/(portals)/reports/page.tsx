"use client";

import { PageWrapper } from "~/components/layout/PageWrapper";
import { api } from "~/trpc/react";
import {
    LineChart,
    Line,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell
} from "recharts";
import {
    Calendar,
    Download,
    TrendingUp,
    PieChart as PieChartIcon,
    BarChart3,
    Activity,
    Layers,
    Target,
    ChevronDown,
    Users
} from "lucide-react";
import { useState } from "react";
import { cn } from "~/lib/utils";

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

export default function ReportsPage() {
    const [timeRange, setTimeRange] = useState("6M");
    const [selectedMember, setSelectedMember] = useState<string>("ALL");

    const { data: user, isLoading: isUserLoading } = api.user.getMe.useQuery();

    const isHead = user?.role?.endsWith("_HEAD") || user?.role === "SALES_HEAD" || user?.role === "ADMIN";
    const { data: teamMembers } = api.reports.getTeamMembers.useQuery(undefined, {
        enabled: !!isHead
    });

    const queryInput = {
        timeRange,
        filterUserId: selectedMember !== "ALL" ? selectedMember : undefined
    };
    const { data: stats } = api.reports.getStats.useQuery(queryInput);
    const { data: activityTrends } = api.reports.getActivityTrends.useQuery(queryInput);
    const { data: categoryDist } = api.reports.getCategoryDistribution.useQuery(queryInput);
    const { data: productPerformance } = api.reports.getProductPerformance.useQuery(queryInput);
    const { data: logs } = api.reports.getRecentActivityLogs.useQuery(queryInput);
    const { data: financials } = api.reports.getFinancials.useQuery(queryInput);

    // Add null checks and default values
    const safeStats = stats || { totalProducts: 0, totalActivities: 0, completionRate: 0, pendingReview: 0 };
    const safeTrends = activityTrends || [];
    const safeDist = categoryDist || [];
    const safePerf = productPerformance || [];
    const safeLogs = logs || [];
    const safeFinancials = financials || [];

    const CustomTooltip = ({ active, payload, label }: any) => {
        if (active && payload && payload.length) {
            return (
                <div className="bg-white dark:bg-[#1a1a1a] p-3 border border-slate-100 dark:border-[#2c2c2c] rounded-xl shadow-xl">
                    <p className="text-[10px] font-bold text-slate-500 mb-1">{label}</p>
                    {payload.map((entry: any, index: number) => (
                        <p key={index} className="text-xs font-black" style={{ color: entry.color }}>
                            {entry.name}: {entry.value}
                        </p>
                    ))}
                </div>
            );
        }
        return null;
    };

    if (isUserLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-slate-50 dark:bg-[#050505]">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    const roleTitle = user?.role === "ADMIN" ? "Organizational Overview" :
        user?.role === "PM" ? "Portfolio Performance" :
            isHead ? "Team Performance & Oversight" :
                "My Activity & Performance";

    return (
        <PageWrapper role={user?.role || "PM"}>
            <div className="space-y-8 animate-in fade-in zoom-in-95 duration-500">
                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <span className="px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-600 text-[9px] font-black uppercase tracking-widest border border-indigo-500/20">
                                Analytics Module
                            </span>
                        </div>
                        <h1 className="text-3xl font-black tracking-tighter text-slate-900 dark:text-white">
                            {roleTitle}
                        </h1>
                        <p className="text-slate-500 dark:text-gray-400 font-medium text-xs mt-1">
                            Real-time insights across your {user?.role === "PM" ? "Product Portfolio" : user?.role === "ADMIN" ? "Entire Organization" : isHead ? "Team & Department" : "Assigned Responsibilities"}.
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        {/* Team Member Filter */}
                        {isHead && (
                            <div className="h-10 px-4 bg-white dark:bg-[#0a0a0a] rounded-xl border border-slate-200 dark:border-[#1a1a1a] flex items-center gap-3 relative group min-w-[160px]">
                                <Users className="w-4 h-4 text-slate-400" />
                                <select
                                    value={selectedMember}
                                    onChange={(e) => setSelectedMember(e.target.value)}
                                    className="appearance-none bg-transparent hover:cursor-pointer text-[10px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-widest border-none focus:ring-0 pr-6 outline-none w-full"
                                >
                                    <option value="ALL">All Team Members</option>
                                    {teamMembers?.map(member => (
                                        <option key={member.id} value={member.id}>
                                            {member.name}
                                        </option>
                                    ))}
                                </select>
                                <ChevronDown className="w-3 h-3 text-slate-400 absolute right-3 pointer-events-none group-hover:text-slate-600 transition-colors" />
                            </div>
                        )}
                        <div className="h-10 px-4 bg-white dark:bg-[#0a0a0a] rounded-xl border border-slate-200 dark:border-[#1a1a1a] flex items-center gap-3 relative group">
                            <Calendar className="w-4 h-4 text-slate-400" />
                            <select
                                value={timeRange}
                                onChange={(e) => setTimeRange(e.target.value)}
                                className="appearance-none bg-transparent hover:cursor-pointer text-[10px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-widest border-none focus:ring-0 pr-6 outline-none"
                            >
                                <option value="1M">Last Month</option>
                                <option value="3M">Last 3 Months</option>
                                <option value="6M">Last 6 Months</option>
                                <option value="1Y">Last Year</option>
                                <option value="ALL">All Time</option>
                            </select>
                            <ChevronDown className="w-3 h-3 text-slate-400 absolute right-3 pointer-events-none group-hover:text-slate-600 transition-colors" />
                        </div>
                        <button className="h-10 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl flex items-center gap-2 transition-all active:scale-95 shadow-lg shadow-indigo-600/20 font-bold text-xs">
                            <Download className="w-4 h-4" />
                            <span>Export PDF</span>
                        </button>
                    </div>
                </div>

                {/* KPI Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="p-5 bg-white dark:bg-[#0a0a0a] border border-slate-100 dark:border-[#1a1a1a] rounded-[24px]">
                        <div className="flex justify-between items-start mb-4">
                            <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
                                <Layers className="w-5 h-5 text-blue-500" />
                            </div>
                            <span className="text-emerald-500 text-[10px] font-black">+12%</span>
                        </div>
                        <h3 className="text-2xl font-black text-slate-900 dark:text-white">{safeStats.totalProducts}</h3>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Active Products</p>
                    </div>
                    <div className="p-5 bg-white dark:bg-[#0a0a0a] border border-slate-100 dark:border-[#1a1a1a] rounded-[24px]">
                        <div className="flex justify-between items-start mb-4">
                            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                                <Activity className="w-5 h-5 text-emerald-500" />
                            </div>
                            <span className="text-emerald-500 text-[10px] font-black">+8%</span>
                        </div>
                        <h3 className="text-2xl font-black text-slate-900 dark:text-white">{safeStats.totalActivities}</h3>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Interactions</p>
                    </div>
                    <div className="p-5 bg-white dark:bg-[#0a0a0a] border border-slate-100 dark:border-[#1a1a1a] rounded-[24px]">
                        <div className="flex justify-between items-start mb-4">
                            <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center">
                                <Target className="w-5 h-5 text-amber-500" />
                            </div>
                            <span className="text-emerald-500 text-[10px] font-black">+2%</span>
                        </div>
                        <h3 className="text-2xl font-black text-slate-900 dark:text-white">{safeStats.completionRate}%</h3>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Completion Rate</p>
                    </div>
                </div>

                {/* Charts Area */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Line Chart */}
                    <div className="p-6 bg-white dark:bg-[#0a0a0a] border border-slate-100 dark:border-[#1a1a1a] rounded-[32px] lg:col-span-2">
                        <div className="flex items-center justify-between mb-6">
                            <div>
                                <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-widest flex items-center gap-2">
                                    <TrendingUp className="w-4 h-4 text-slate-400" />
                                    Activity Momentum
                                </h3>
                                <p className="text-[10px] text-slate-400 font-bold mt-1">Interactions over the last 6 months</p>
                            </div>
                        </div>
                        <div className="h-[300px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={safeTrends}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" opacity={0.5} />
                                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 700 }} dy={10} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 700 }} />
                                    <Tooltip content={<CustomTooltip />} />
                                    <Line type="monotone" dataKey="sales" stroke="#3b82f6" strokeWidth={3} dot={false} activeDot={{ r: 6 }} />
                                    <Line type="monotone" dataKey="poc" stroke="#10b981" strokeWidth={3} dot={false} />
                                    <Line type="monotone" dataKey="marketing" stroke="#f59e0b" strokeWidth={3} dot={false} />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Pie Chart */}
                    <div className="p-6 bg-white dark:bg-[#0a0a0a] border border-slate-100 dark:border-[#1a1a1a] rounded-[32px]">
                        <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-widest flex items-center gap-2 mb-6">
                            <PieChartIcon className="w-4 h-4 text-slate-400" />
                            Activity Distribution
                        </h3>
                        <div className="h-[250px] w-full relative">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={safeDist}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={80}
                                        paddingAngle={5}
                                        dataKey="value"
                                    >
                                        {safeDist.map((entry: any, index: number) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                </PieChart>
                            </ResponsiveContainer>
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none">
                                <span className="block text-2xl font-black text-slate-800 dark:text-white">{safeStats.totalActivities}</span>
                                <span className="text-[9px] font-bold text-slate-400 uppercase">Total</span>
                            </div>
                        </div>
                        <div className="flex items-center justify-center gap-4 mt-2 flex-wrap">
                            {safeDist.map((entry: any, index: number) => (
                                <div key={entry.name} className="flex items-center gap-1.5">
                                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                                    <span className="text-[10px] font-bold text-slate-500 uppercase">{entry.name}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Bar Chart - Top Performing Products */}
                    <div className="p-6 bg-white dark:bg-[#0a0a0a] border border-slate-100 dark:border-[#1a1a1a] rounded-[32px]">
                        <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-widest flex items-center gap-2 mb-6">
                            <BarChart3 className="w-4 h-4 text-slate-400" />
                            Top Performing Products
                        </h3>
                        <div className="h-[250px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={safePerf} layout="vertical" barSize={20}>
                                    <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#e2e8f0" opacity={0.5} />
                                    <XAxis type="number" hide />
                                    <YAxis type="category" dataKey="name" width={100} axisLine={false} tickLine={false} tick={{ fontSize: 9, fill: '#64748b', fontWeight: 700 }} />
                                    <Tooltip content={<CustomTooltip />} />
                                    <Bar dataKey="activity" radius={[0, 4, 4, 0]}>
                                        {safePerf.map((entry: any, index: number) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Bar Chart - Budget vs ROI */}
                    <div className="p-6 bg-white dark:bg-[#0a0a0a] border border-slate-100 dark:border-[#1a1a1a] rounded-[32px] lg:col-span-2">
                        <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-widest flex items-center gap-2 mb-6">
                            <BarChart3 className="w-4 h-4 text-slate-400" />
                            Financial Overview (Budget vs ROI)
                        </h3>
                        <div className="h-[300px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={safeFinancials} barSize={20}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" opacity={0.5} />
                                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 700 }} dy={10} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 700 }} />
                                    <Tooltip content={<CustomTooltip />} />
                                    <Bar dataKey="budget" name="Invested Budget" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                                    <Bar dataKey="roi" name="Return on Investment" fill="#10b981" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Detailed Activity Log Table */}
                    <div className="p-6 bg-white dark:bg-[#0a0a0a] border border-slate-100 dark:border-[#1a1a1a] rounded-[32px] lg:col-span-2">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-widest flex items-center gap-2">
                                <Activity className="w-4 h-4 text-slate-400" />
                                Recent Activity Log
                            </h3>
                            <button className="text-[10px] font-black text-blue-600 uppercase tracking-widest hover:underline">View All History</button>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="text-[9px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 dark:border-[#222]">
                                        <th className="pb-3 pl-2">Activity Type</th>
                                        <th className="pb-3">Description</th>
                                        <th className="pb-3">User</th>
                                        <th className="pb-3">Date</th>
                                        <th className="pb-3 text-right pr-2">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50 dark:divide-[#1a1a1a]">
                                    {safeLogs.map((log: any) => (
                                        <tr key={log.id} className="group hover:bg-slate-50/50 dark:hover:bg-[#111] transition-colors">
                                            <td className="py-3 pl-2">
                                                <div className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-[#222] w-fit">
                                                    <span className="text-[9px] font-bold text-slate-600 dark:text-slate-300 uppercase">{log.type}</span>
                                                </div>
                                            </td>
                                            <td className="py-3">
                                                <p className="text-[10px] font-bold text-slate-700 dark:text-slate-200">{log.description}</p>
                                            </td>
                                            <td className="py-3">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-5 h-5 rounded-full bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center">
                                                        <span className="text-[8px] font-black text-indigo-600 dark:text-indigo-400">{log.user.charAt(0)}</span>
                                                    </div>
                                                    <span className="text-[10px] font-medium text-slate-500">{log.user}</span>
                                                </div>
                                            </td>
                                            <td className="py-3">
                                                <span className="text-[10px] font-mono text-slate-400">{new Date(log.date).toLocaleDateString()}</span>
                                            </td>
                                            <td className="py-3 pr-2 text-right">
                                                <span className={cn(
                                                    "text-[9px] font-black uppercase tracking-wider",
                                                    log.status === "Completed" ? "text-emerald-500" :
                                                        log.status === "Pending" ? "text-amber-500" :
                                                            "text-blue-500"
                                                )}>
                                                    {log.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </PageWrapper >
    );
}
