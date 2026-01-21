"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
    LayoutDashboard,
    Users,
    ShieldCheck,
    PieChart,
    BarChart,
    Briefcase,
    Target,
    Activity,
    UserCircle,
    ChevronLeft,
    ChevronRight,
    Zap,
    BarChart3,
    Megaphone,
    Network,
    Trophy,
    GraduationCap,
    Lightbulb,
    Handshake
} from "lucide-react";
import { cn } from "~/lib/utils";
import { useSidebar } from "~/components/providers/sidebar-provider";

interface NavItem {
    name: string;
    href: string;
    icon: any;
}

// ACTIVITY_ITEMS with dynamic name support for "My Tasks"
const getActivityItems = (role: string) => [
    { name: role.endsWith("_HEAD") ? "Team Tasks" : "My Tasks", href: "/tasks", icon: ShieldCheck },
    { name: "CPM", href: "/activities/cpm", icon: Handshake },
    { name: "POC & Demos", href: "/activities/poc", icon: Activity },
    { name: "Sales Funnel", href: "/activities/sales", icon: Target },
    { name: "Marketing", href: "/activities/marketing", icon: Megaphone },
    { name: "Channels", href: "/activities/channels", icon: Network },
    { name: "Key Accounts", href: "/activities/key-accounts", icon: Briefcase },
    { name: "Trainings", href: "/activities/trainings", icon: GraduationCap },
    { name: "Challenges", href: "/activities/challenges", icon: Trophy },
    { name: "Analytics", href: "/reports", icon: BarChart3 },
];

const roleNavItems: Record<string, NavItem[]> = {
    ADMIN: [
        { name: "Dashboard", href: "/admin", icon: LayoutDashboard },
        { name: "Manage Users", href: "/admin/users", icon: Users },
        { name: "Manage Products", href: "/admin/products", icon: Briefcase },
        { name: "System Analytics", href: "/reports", icon: BarChart3 },
    ],
    CLEVEL: [
        { name: "Dashboard", href: "/clevel", icon: LayoutDashboard },
        { name: "Global Analytics", href: "/clevel/analytics", icon: PieChart },
        { name: "Reports", href: "/clevel/reports", icon: BarChart },
    ],
    SALES_HEAD: [
        { name: "Dashboard", href: "/sales-head", icon: LayoutDashboard },
        { name: "My Team", href: "/sales-head/team", icon: Users },
    ],
    PM: [
        { name: "Dashboard", href: "/pm", icon: LayoutDashboard },
        { name: "My Products", href: "/pm/projects", icon: Briefcase },
    ],
    PRESALES_HEAD: [
        { name: "Dashboard", href: "/presales-head", icon: LayoutDashboard },
        { name: "My Team", href: "/presales-head/team", icon: Users },
    ],
    PRESALES_EMP: [
        { name: "Dashboard", href: "/presales-emp", icon: LayoutDashboard },
    ],
    MARKETING_EMP: [
        { name: "Dashboard", href: "/marketing-emp", icon: LayoutDashboard },
    ],
    DIGITAL_EMP: [
        { name: "Dashboard", href: "/digital-emp", icon: LayoutDashboard },
    ],
    CHANEL_EMP: [
        { name: "Dashboard", href: "/channel-emp", icon: LayoutDashboard },
    ],
    FINANCE_EMP: [
        { name: "Dashboard", href: "/finance-emp", icon: LayoutDashboard },
    ],
    MARKETING_HEAD: [
        { name: "Dashboard", href: "/marketing-head", icon: LayoutDashboard },
        { name: "My Team", href: "/marketing-head/team", icon: Users },
    ],
    CHANEL_HEAD: [
        { name: "Dashboard", href: "/channel-head", icon: LayoutDashboard },
        { name: "My Team", href: "/channel-head/team", icon: Users },
    ],
    FINANCE_HEAD: [
        { name: "Dashboard", href: "/finance-head", icon: LayoutDashboard },
        { name: "My Team", href: "/finance-head/team", icon: Users },
    ],
    DIGITAL_HEAD: [
        { name: "Dashboard", href: "/digital-head", icon: LayoutDashboard },
        { name: "My Team", href: "/digital-head/team", icon: Users },
    ],
    BU_HEAD: [
        { name: "Dashboard", href: "/bu-head", icon: LayoutDashboard },
        { name: "My Team", href: "/bu-head/team", icon: Users },
    ],
};

export function Sidebar({ role }: { role: string }) {
    const pathname = usePathname();
    const { isCollapsed, toggleSidebar } = useSidebar();

    const navItems = roleNavItems[role] ?
        (role === 'ADMIN' ? roleNavItems[role] : [...roleNavItems[role], ...getActivityItems(role)])
        : [
            { name: "Dashboard", href: `/${role.toLowerCase().replace("_", "-")}`, icon: LayoutDashboard },
            ...getActivityItems(role)
        ];

    // Roles that should NOT see the My Profile / Updates secondary navigation
    const hiddenProfileRoles = [
        'MARKETING_EMP', 'DIGITAL_EMP', 'PRESALES_EMP', 'CHANEL_EMP', 'FINANCE_EMP',
        'MARKETING_HEAD', 'CHANEL_HEAD', 'FINANCE_HEAD', 'PRESALES_HEAD'
    ];
    const showSecondaryNav = !hiddenProfileRoles.includes(role);

    return (
        <motion.aside
            initial={false}
            animate={{ width: isCollapsed ? 64 : 260 }}
            className="h-screen bg-white dark:bg-[#0a0a0a] border-r border-slate-200 dark:border-[#1a1a1a] sticky top-0 flex flex-col z-50 group/sidebar"
        >
            {/* Header section with Logo */}
            <div className="px-5 flex items-center justify-between overflow-hidden h-16">
                <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shrink-0">
                        <Zap className="text-white w-5 h-5" />
                    </div>
                    <AnimatePresence>
                        {!isCollapsed && (
                            <motion.div
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -10 }}
                                transition={{ duration: 0.2 }}
                                className="whitespace-nowrap"
                            >
                                <h1 className="text-lg font-black tracking-tighter dark:text-white">EMS PLATFORM</h1>
                                <p className="text-[9px] font-bold text-blue-600 uppercase tracking-widest leading-none">PRISM V2.0</p>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>

            {/* Navigation section */}
            <nav className="flex-1 px-3 space-y-1 mt-2">
                {navItems.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            title={isCollapsed ? item.name : ""}
                            className={cn(
                                "flex items-center gap-3 px-3 py-2 rounded-xl transition-all duration-300 relative group overflow-hidden",
                                isActive
                                    ? "bg-blue-600/10 text-blue-600 dark:bg-blue-600/20 dark:text-blue-400 font-bold"
                                    : "text-slate-500 hover:bg-slate-50 dark:text-gray-500 dark:hover:bg-[#111] dark:hover:text-gray-300"
                            )}
                        >
                            {isActive && (
                                <motion.div
                                    layoutId="sidebar-active"
                                    className="absolute left-0 top-0 bottom-0 w-0.5 bg-blue-600"
                                />
                            )}
                            <item.icon className={cn("w-4.5 h-4.5 shrink-0", isActive ? "text-blue-600 dark:text-blue-400" : "group-hover:text-blue-600 dark:group-hover:text-blue-400")} />

                            <AnimatePresence mode="wait">
                                {!isCollapsed && (
                                    <motion.span
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: -10 }}
                                        className="text-[13px] whitespace-nowrap"
                                    >
                                        {item.name}
                                    </motion.span>
                                )}
                            </AnimatePresence>
                        </Link>
                    );
                })}


            </nav>


            {/* Footer / Access Level section */}
            <div className="p-3 mt-auto">
                <AnimatePresence mode="wait">
                    {!isCollapsed ? (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0c0c0c] border border-slate-100 dark:border-[#1a1a1a]"
                        >
                            <div className="flex items-center gap-2.5">
                                <div className="w-7 h-7 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                                    <ShieldCheck className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                                </div>
                                <div>
                                    <p className="text-[8px] font-black text-slate-400 dark:text-gray-600 uppercase tracking-widest">
                                        SYSTEM ROLE
                                    </p>
                                    <p className="text-[10px] font-black text-slate-800 dark:text-gray-200 leading-tight">
                                        {role.replace("_", " ")}
                                    </p>
                                </div>
                            </div>
                        </motion.div>
                    ) : (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="w-10 h-10 mx-auto rounded-xl bg-slate-50 dark:bg-[#151515] flex items-center justify-center border border-slate-100 dark:border-[#1a1a1a]"
                        >
                            <ShieldCheck className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Zip/Unzip Toggle */}
                <button
                    suppressHydrationWarning
                    onClick={toggleSidebar}
                    className="mt-2 w-full h-8 flex items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-[#111] transition-colors border border-dashed border-slate-200 dark:border-[#222]"
                >
                    {isCollapsed ? <ChevronRight className="w-3.5 h-3.5 text-slate-400" /> : <div className="flex items-center gap-2"><ChevronLeft className="w-3.5 h-3.5 text-slate-400" /><span className="text-[8px] font-black uppercase tracking-widest text-slate-400">Zip Design</span></div>}
                </button>
            </div>
        </motion.aside >
    );
}
