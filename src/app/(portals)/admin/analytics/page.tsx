"use client";

import { PageWrapper } from "~/components/layout/PageWrapper";
import { api } from "~/trpc/react";
import {
    Activity,
    Database,
    Users,
    ShieldCheck,
    ArrowUpRight,
    ArrowDownRight,
    Zap,
    RefreshCw,
    Server,
    Cpu,
    Network
} from "lucide-react";
import {
    LineChart,
    Line,
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    BarChart,
    Bar,
    Cell
} from "recharts";
import { useState } from "react";

const MOCK_TIME_DATA = [
    { time: "08:00", health: 98, load: 12 },
    { time: "10:00", health: 97, load: 45 },
    { time: "12:00", health: 99, load: 88 },
    { time: "14:00", health: 98, load: 65 },
    { time: "16:00", health: 96, load: 42 },
    { time: "18:00", health: 99, load: 15 },
];

export default function AnalyticsPage() {
    const { data: stats, isLoading, refetch } = api.user.getSystemStats.useQuery();
    const [isRefetching, setIsRefetching] = useState(false);

    const handleRefresh = async () => {
        setIsRefetching(true);
        await refetch();
        setTimeout(() => setIsRefetching(false), 1000);
    };

    return (
        <PageWrapper role="ADMIN">
            <div className="flex items-center justify-between mb-1.5">
                <div>
                    <h2 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-tighter italic leading-none">System Diagnostics</h2>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Real-time health & network metrics</p>
                </div>
                <button
                    onClick={handleRefresh}
                    disabled={isLoading || isRefetching}
                    className="p-2.5 rounded-xl border border-slate-100 dark:border-[#1a1a1a] hover:bg-slate-50 dark:hover:bg-[#111] transition-all disabled:opacity-50"
                >
                    <RefreshCw className={`w-3.5 h-3.5 text-blue-500 ${isRefetching ? 'animate-spin' : ''}`} />
                </button>
            </div>

            {/* Top Grid: Real-time Sensors */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-3">
                <StatCard
                    label="Online Nodes"
                    value={stats?.onlineUsers || 0}
                    icon={Users}
                    trend="+12%"
                    color="emerald"
                />
                <StatCard
                    label="DB Capacity"
                    value={stats?.dbUsage || "0.0 MB"}
                    icon={Database}
                    trend="+0.3%"
                    color="blue"
                />
                <StatCard
                    label="System Health"
                    value={(stats?.systemHealth || 0) + "%"}
                    icon={Activity}
                    trend="Optimal"
                    color="orange"
                />
                <StatCard
                    label="Total Entries"
                    value={stats?.totalUsers || 0}
                    icon={ShieldCheck}
                    trend="Stable"
                    color="slate"
                />
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 mb-3">
                {/* Network Load Area Chart */}
                <div className="bg-white dark:bg-[#0a0a0a] border border-slate-100 dark:border-[#1a1a1a] rounded-[24px] p-5 flex flex-col h-[300px]">
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-500">
                                <Network className="w-4 h-4" />
                            </div>
                            <h3 className="text-[11px] font-black uppercase tracking-widest">Network Throughput</h3>
                        </div>
                        <span className="text-[9px] font-mono text-slate-400">GH/S BANDWIDTH</span>
                    </div>
                    <div className="flex-1 min-h-0">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={MOCK_TIME_DATA}>
                                <defs>
                                    <linearGradient id="colorLoad" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#333" opacity={0.1} />
                                <XAxis
                                    dataKey="time"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fontSize: 9, fontWeight: 900, fill: '#64748b' }}
                                />
                                <YAxis hide />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: '#000',
                                        border: '1px solid #222',
                                        borderRadius: '12px',
                                        fontSize: '10px'
                                    }}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="load"
                                    stroke="#3b82f6"
                                    strokeWidth={3}
                                    fillOpacity={1}
                                    fill="url(#colorLoad)"
                                    animationDuration={2000}
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Health Stability Line Chart */}
                <div className="bg-white dark:bg-[#0a0a0a] border border-slate-100 dark:border-[#1a1a1a] rounded-[24px] p-5 flex flex-col h-[300px]">
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-lg bg-orange-500/10 flex items-center justify-center text-orange-500">
                                <Cpu className="w-4 h-4" />
                            </div>
                            <h3 className="text-[11px] font-black uppercase tracking-widest">Latency Matrix</h3>
                        </div>
                        <span className="text-[9px] font-mono text-slate-400">MS RESPONSE TIME</span>
                    </div>
                    <div className="flex-1 min-h-0">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={MOCK_TIME_DATA}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#333" opacity={0.1} />
                                <XAxis
                                    dataKey="time"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fontSize: 9, fontWeight: 900, fill: '#64748b' }}
                                />
                                <YAxis domain={[90, 100]} hide />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: '#000',
                                        border: '1px solid #222',
                                        borderRadius: '12px',
                                        fontSize: '10px'
                                    }}
                                />
                                <Line
                                    type="stepAfter"
                                    dataKey="health"
                                    stroke="#f97316"
                                    strokeWidth={3}
                                    dot={{ r: 4, fill: '#f97316', strokeWidth: 0 }}
                                    activeDot={{ r: 6 }}
                                    animationDuration={2500}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* Bottom Row: Resource Allocation */}
            <div className="bg-white dark:bg-[#0a0a0a] border border-slate-100 dark:border-[#1a1a1a] rounded-[24px] p-5">
                <div className="flex items-center gap-2 mb-6">
                    <div className="w-8 h-8 rounded-lg bg-slate-500/10 flex items-center justify-center text-slate-500">
                        <Server className="w-4 h-4" />
                    </div>
                    <h3 className="text-[11px] font-black uppercase tracking-widest">Instance Allocation</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {stats?.roleDistribution.map((item: any, idx: number) => (
                        <div key={idx} className="space-y-2">
                            <div className="flex items-center justify-between">
                                <span className="text-[9px] font-black uppercase text-slate-400 tracking-tighter">{item.role.replace("_", " ")}</span>
                                <span className="text-[10px] font-mono text-slate-600 dark:text-gray-400">{item._count._all} NODES</span>
                            </div>
                            <div className="h-1.5 w-full bg-slate-100 dark:bg-[#111] rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-blue-500 transition-all duration-1000"
                                    style={{ width: `${(item._count._all / (stats?.totalUsers || 1)) * 100}%` }}
                                />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </PageWrapper>
    );
}

function StatCard({ label, value, icon: Icon, trend, color }: any) {
    const colorClasses: any = {
        emerald: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
        blue: "bg-blue-500/10 text-blue-500 border-blue-500/20",
        orange: "bg-orange-500/10 text-orange-500 border-orange-500/20",
        slate: "bg-slate-500/10 text-slate-500 border-slate-500/20",
    };

    return (
        <div className="bg-white dark:bg-[#0a0a0a] border border-slate-100 dark:border-[#1a1a1a] p-4 rounded-[18px] flex flex-col justify-between h-28 hover:border-slate-300 dark:hover:border-[#222] transition-all group">
            <div className="flex items-center justify-between">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${colorClasses[color]} border`}>
                    <Icon className="w-4 h-4" />
                </div>
                <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full border ${colorClasses[color]}`}>
                    {trend}
                </span>
            </div>
            <div>
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-0.5">{label}</p>
                <div className="flex items-center gap-1.5">
                    <p className="text-xl font-black text-slate-900 dark:text-white mt-1 uppercase italic leading-none">{value}</p>
                    <ArrowUpRight className="w-4 h-4 text-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
            </div>
        </div>
    );
}
