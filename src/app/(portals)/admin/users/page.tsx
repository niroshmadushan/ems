"use client";

import { PageWrapper } from "~/components/layout/PageWrapper";
import { api } from "~/trpc/react";
import OrgChart from "~/components/admin/OrgChart";
import {
    Users,
    UserPlus,
    Search,
    ShieldCheck,
    ShieldX,
    Filter,
    Edit3,
    Trash2,
    Loader2,
    X,
    AlertTriangle,
    RefreshCw,
    Network,
    ArrowUpRight
} from "lucide-react";
import Link from "next/link";
import { useState, useMemo } from "react";
import { createPortal } from "react-dom";
import type { user_role } from "@prisma/client";

const Role = {
    ADMIN: "ADMIN",
    CLEVEL: "CLEVEL",
    PM: "PM",
    BU_HEAD: "BU_HEAD",
    SALES_HEAD: "SALES_HEAD",
    MARKETING_HEAD: "MARKETING_HEAD",
    CHANEL_HEAD: "CHANEL_HEAD",
    FINANCE_HEAD: "FINANCE_HEAD",
    DIGITAL_HEAD: "DIGITAL_HEAD",
    PRESALES_HEAD: "PRESALES_HEAD",
    MARKETING_EMP: "MARKETING_EMP",
    CHANEL_EMP: "CHANEL_EMP",
    FINANCE_EMP: "FINANCE_EMP",
    DIGITAL_EMP: "DIGITAL_EMP",
    PRESALES_EMP: "PRESALES_EMP"
} as const;

export default function AdminUsersPage() {
    const utils = api.useUtils();
    const { data: users, isLoading } = api.user.getAllUsers.useQuery();

    // Mutations
    const toggleStatus = api.user.toggleStatus.useMutation({
        onSuccess: () => {
            utils.user.getAllUsers.invalidate();
            setModalState({ type: 'NONE' });
        }
    });

    const enrollUser = api.user.adminCreateUser.useMutation({
        onSuccess: () => {
            utils.user.getAllUsers.invalidate();
            setModalState({ type: 'NONE' });
            setIsConfirmingUpdate(false);
        }
    });

    const deleteUser = api.user.deleteUser.useMutation({
        onSuccess: () => {
            utils.user.getAllUsers.invalidate();
            setModalState({ type: 'NONE' });
        }
    });

    const updateUser = api.user.adminUpdateUser.useMutation({
        onSuccess: () => {
            utils.user.getAllUsers.invalidate();
            if (modalState.type === 'EDIT') {
                setModalState({ type: 'NONE' });
                setIsConfirmingUpdate(false);
            }
        }
    });

    const batchUpdateOrg = api.user.batchUpdateOrg.useMutation({
        onSuccess: () => {
            utils.user.getAllUsers.invalidate();
            // Optimization: Show toast notification here if we had one
        }
    });

    // Old interactive handlers removed in favor of Batch Save

    // State
    const [activeTab, setActiveTab] = useState<'LIST' | 'TREE'>('LIST');
    const [searchTerm, setSearchTerm] = useState("");
    const [roleFilter, setRoleFilter] = useState<string>("ALL");
    const [statusFilter, setStatusFilter] = useState<string>("ALL");
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    const [modalState, setModalState] = useState<{
        type: 'NONE' | 'CONFIRM_STATUS' | 'CONFIRM_DELETE' | 'EDIT' | 'ADD';
        user?: any;
    }>({ type: 'NONE' });

    // Filtered & Paginated Data
    const filteredUsers = useMemo(() => {
        if (!users) return [];
        return users.filter(u => {
            const matchesSearch =
                u.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                u.email?.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesRole = roleFilter === "ALL" || u.role === roleFilter;
            const matchesStatus = statusFilter === "ALL" || u.status === statusFilter;
            return matchesSearch && matchesRole && matchesStatus;
        });
    }, [users, searchTerm, roleFilter, statusFilter]);

    const paginatedUsers = useMemo(() => {
        const start = (currentPage - 1) * itemsPerPage;
        return filteredUsers.slice(start, start + itemsPerPage);
    }, [filteredUsers, currentPage]);

    const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);

    // Form State
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        role: "ADMIN" as Role,
        designation: "",
        department: "",
        status: "ACTIVE",
        reportingToId: ""
    });
    const [isConfirmingUpdate, setIsConfirmingUpdate] = useState(false);

    // Initial form load for edit
    const openEdit = (user: any) => {
        setFormData({
            name: user.name || "",
            email: user.email || "",
            password: "",
            role: user.role,
            designation: user.designation || "",
            department: user.department || "",
            status: user.status,
            reportingToId: user.reportingTo?.id || ""
        });
        setModalState({ type: 'EDIT', user });
    };

    const openAdd = () => {
        setFormData({
            name: "",
            email: "",
            password: "",
            role: "ADMIN",
            designation: "",
            department: "",
            status: "ACTIVE",
            reportingToId: ""
        });
        setModalState({ type: 'ADD' });
    };

    const isFormType = modalState.type === 'EDIT' || modalState.type === 'ADD';
    const modalTitle = modalState.type === 'CONFIRM_STATUS' ? "Status Authorization" :
        modalState.type === 'CONFIRM_DELETE' ? "Termination Confirmation" :
            modalState.type === 'EDIT' ? (isConfirmingUpdate ? "Confirm Data Override" : "Update Employee Data") : "New Operator Entry";

    const modalDescription = modalState.type === 'CONFIRM_STATUS' ? `Are you sure you want to ${modalState.user?.status === 'ACTIVE' ? 'DEACTIVATE' : 'ACTIVATE'} this user?` :
        modalState.type === 'CONFIRM_DELETE' ? "This action is irreversible. All user data will be wiped from the terminal." :
            isConfirmingUpdate ? "Are you sure you want to commit these changes to the employee records?" : "";

    const handleModalAction = async () => {
        if (modalState.type === 'CONFIRM_STATUS' && modalState.user) {
            await toggleStatus.mutateAsync({ id: modalState.user.id });
        } else if (modalState.type === 'CONFIRM_DELETE' && modalState.user) {
            await deleteUser.mutateAsync({ id: modalState.user.id });
        } else if (modalState.type === 'ADD') {
            await enrollUser.mutateAsync({
                ...formData,
                reportingToId: formData.reportingToId || undefined
            } as any);
        } else if (modalState.type === 'EDIT' && modalState.user) {
            if (!isConfirmingUpdate) {
                setIsConfirmingUpdate(true);
                return;
            }
            await updateUser.mutateAsync({
                id: modalState.user.id,
                ...formData,
                reportingToId: formData.reportingToId === "" ? null : formData.reportingToId
            } as any);
        }
    };

    return (
        <PageWrapper role="ADMIN">
            {modalState.type !== 'NONE' && createPortal(
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-white/60 dark:bg-black/80 backdrop-blur-md" onClick={() => { setModalState({ type: 'NONE' }); setIsConfirmingUpdate(false); }} />
                    <div className={`relative w-full ${isFormType && !isConfirmingUpdate ? 'max-w-2xl' : 'max-w-sm'} bg-white dark:bg-[#0a0a0a] border border-slate-100 dark:border-[#1a1a1a] rounded-[32px] overflow-hidden animate-in zoom-in-95 duration-300`}>
                        <div className="p-8 space-y-6">
                            <div className="flex flex-col items-center text-center space-y-4">
                                <div className={`w-16 h-16 rounded-[24px] flex items-center justify-center ${modalState.type === 'CONFIRM_DELETE' ? 'bg-red-500/10 text-red-500' : 'bg-orange-500/10 text-orange-500'}`}>
                                    <AlertTriangle className="w-8 h-8" />
                                </div>
                                <div className="space-y-1">
                                    <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight italic">{modalTitle}</h3>
                                    <p className="text-xs text-slate-500 dark:text-gray-500 font-bold">{modalDescription}</p>
                                </div>
                            </div>

                            {isFormType && !isConfirmingUpdate && (
                                <div className="grid grid-cols-2 gap-4 animate-in fade-in slide-in-from-bottom-2 duration-500">
                                    <div className="space-y-1">
                                        <label className="text-[9px] font-black uppercase text-slate-400 ml-1">Full Name</label>
                                        <input
                                            autoFocus
                                            value={formData.name}
                                            onChange={e => setFormData({ ...formData, name: e.target.value })}
                                            className="w-full px-4 py-3 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-blue-500/50 rounded-xl text-xs font-bold outline-none transition-all"
                                            placeholder="Employee Name"
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[9px] font-black uppercase text-slate-400 ml-1">Email Address</label>
                                        <input
                                            value={formData.email}
                                            onChange={e => setFormData({ ...formData, email: e.target.value })}
                                            className="w-full px-4 py-3 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-blue-500/50 rounded-xl text-xs font-bold outline-none transition-all"
                                            placeholder="name@company.com"
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[9px] font-black uppercase text-slate-400 ml-1">Assigned Role</label>
                                        <select
                                            value={formData.role}
                                            onChange={e => setFormData({ ...formData, role: e.target.value as Role })}
                                            className="w-full px-4 py-3 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-blue-500/50 rounded-xl text-xs font-bold outline-none transition-all appearance-none cursor-pointer"
                                        >
                                            {Object.values(Role).map(r => <option key={r} value={r}>{r.replace("_", " ")}</option>)}
                                        </select>
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[9px] font-black uppercase text-slate-400 ml-1">Reports To</label>
                                        <select
                                            value={formData.reportingToId}
                                            onChange={e => setFormData({ ...formData, reportingToId: e.target.value })}
                                            className="w-full px-4 py-3 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-blue-500/50 rounded-xl text-xs font-bold outline-none transition-all appearance-none cursor-pointer"
                                        >
                                            <option value="">No Manager (Root Node)</option>
                                            {users?.filter(u => u.id !== modalState.user?.id).map(u => (
                                                <option key={u.id} value={u.id}>{u.name} ({u.role})</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[9px] font-black uppercase text-slate-400 ml-1">Designation</label>
                                        <input
                                            value={formData.designation}
                                            onChange={e => setFormData({ ...formData, designation: e.target.value })}
                                            className="w-full px-4 py-3 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-blue-500/50 rounded-xl text-xs font-bold outline-none transition-all"
                                            placeholder="e.g. Senior Manager"
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[9px] font-black uppercase text-slate-400 ml-1">Department</label>
                                        <input
                                            value={formData.department}
                                            onChange={e => setFormData({ ...formData, department: e.target.value })}
                                            className="w-full px-4 py-3 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-blue-500/50 rounded-xl text-xs font-bold outline-none transition-all"
                                            placeholder="e.g. Operations"
                                        />
                                    </div>
                                    {modalState.type === 'ADD' && (
                                        <div className="col-span-2 space-y-1">
                                            <label className="text-[9px] font-black uppercase text-slate-400 ml-1">Security Password</label>
                                            <input
                                                type="password"
                                                value={formData.password}
                                                onChange={e => setFormData({ ...formData, password: e.target.value })}
                                                className="w-full px-4 py-3 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-blue-500/50 rounded-xl text-xs font-bold outline-none transition-all"
                                                placeholder="Min 8 characters"
                                            />
                                        </div>
                                    )}
                                </div>
                            )}

                            <div className="grid grid-cols-2 gap-3">
                                <button
                                    onClick={() => { setModalState({ type: 'NONE' }); setIsConfirmingUpdate(false); }}
                                    className="h-9 rounded-xl font-black text-[9px] uppercase tracking-widest text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors"
                                >
                                    {isConfirmingUpdate ? "Back" : "Abort"}
                                </button>
                                <button
                                    onClick={handleModalAction}
                                    disabled={toggleStatus.isPending || deleteUser.isPending || enrollUser.isPending || updateUser.isPending}
                                    className={`h-9 text-white rounded-xl font-black text-[9px] uppercase tracking-widest transition-all active:scale-95 flex items-center justify-center ${modalState.type === 'CONFIRM_DELETE' ? 'bg-red-500 hover:bg-red-600' :
                                        isConfirmingUpdate ? 'bg-blue-600 hover:bg-blue-700' :
                                            'bg-orange-500 hover:bg-orange-600'}`}
                                >
                                    {toggleStatus.isPending || deleteUser.isPending || enrollUser.isPending || updateUser.isPending ?
                                        <Loader2 className="w-3.5 h-3.5 animate-spin" /> :
                                        (isConfirmingUpdate ? "Confirm Update" : modalState.type === 'EDIT' ? "Proceed" : "Apply Changes")}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>,
                document.body
            )}

            {/* Consolidated Header Toolbar */}
            <div className="flex items-center justify-between mb-4 bg-white dark:bg-[#0a0a0a] p-2 rounded-2xl border border-slate-100 dark:border-[#1a1a1a]">
                <div className="flex items-center gap-6">
                    <div className="pl-2">
                        <h2 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-tighter italic leading-none">Personnel Directory</h2>
                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Manage node access</p>
                    </div>

                    {/* Compact Tabs */}
                    <div className="flex items-center gap-1 p-0.5 bg-slate-100 dark:bg-[#111] rounded-lg border border-slate-200 dark:border-[#222]">
                        <button
                            onClick={() => setActiveTab('LIST')}
                            className={`px-3 py-1 rounded-md text-[9px] font-black uppercase tracking-widest transition-all ${activeTab === 'LIST' ? 'bg-white dark:bg-[#050505] text-blue-500' : 'text-slate-400 hover:text-slate-600'}`}
                        >
                            <div className="flex items-center gap-1.5">
                                <Users className="w-3 h-3" />
                                List
                            </div>
                        </button>
                        <button
                            onClick={() => setActiveTab('TREE')}
                            className={`px-3 py-1 rounded-md text-[9px] font-black uppercase tracking-widest transition-all ${activeTab === 'TREE' ? 'bg-white dark:bg-[#050505] text-purple-500' : 'text-slate-400 hover:text-slate-600'}`}
                        >
                            <div className="flex items-center gap-1.5">
                                <Network className="w-3 h-3" />
                                Tree
                            </div>
                        </button>
                    </div>
                </div>

                {/* Micro Stats */}
                <div className="flex items-center gap-3 pr-2">
                    <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-500/5 rounded-lg border border-blue-500/10">
                        <Users className="w-3 h-3 text-blue-500" />
                        <div className="flex items-baseline gap-1">
                            <span className="text-[9px] font-bold text-slate-400 uppercase">Total</span>
                            <span className="text-xs font-black text-slate-700 dark:text-slate-200">{users?.length || 0}</span>
                        </div>
                    </div>
                    <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-500/5 rounded-lg border border-emerald-500/10">
                        <ShieldCheck className="w-3 h-3 text-emerald-500" />
                        <div className="flex items-baseline gap-1">
                            <span className="text-[9px] font-bold text-slate-400 uppercase">Active</span>
                            <span className="text-xs font-black text-slate-700 dark:text-slate-200">{users?.filter(u => u.status === 'ACTIVE').length || 0}</span>
                        </div>
                    </div>
                    <div className="flex items-center gap-2 px-3 py-1.5 bg-red-500/5 rounded-lg border border-red-500/10">
                        <ShieldX className="w-3 h-3 text-red-500" />
                        <div className="flex items-baseline gap-1">
                            <span className="text-[9px] font-bold text-slate-400 uppercase">Blocked</span>
                            <span className="text-xs font-black text-slate-700 dark:text-slate-200">{users?.filter(u => u.status === 'DEACTIVATED').length || 0}</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content Area */}
            <div className="bg-white dark:bg-[#0a0a0a] border border-slate-100 dark:border-[#1a1a1a] rounded-[24px] overflow-hidden flex flex-col min-h-[600px]">
                {activeTab === 'LIST' ? (
                    <>
                        {/* Header / Filter Toolbar */}
                        <div className="p-4 border-b border-slate-100 dark:border-[#1a1a1a] flex flex-col sm:flex-row items-center gap-4 bg-slate-50/50 dark:bg-slate-900/10">
                            <div className="relative flex-1 group">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                                <input
                                    type="text"
                                    placeholder="Universal search..."
                                    value={searchTerm}
                                    onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                                    className="w-full pl-9 pr-4 py-2 bg-white dark:bg-black border border-slate-100 dark:border-[#222] rounded-lg text-[10px] font-medium outline-none focus:border-blue-500/50 transition-all placeholder:text-slate-400"
                                />
                            </div>

                            <button
                                onClick={openAdd}
                                className="bg-blue-600 hover:bg-blue-700 text-white h-9 w-9 rounded-lg flex items-center justify-center transition-all active:scale-95 group shrink-0"
                            >
                                <UserPlus className="w-4 h-4 group-hover:rotate-12 transition-transform" />
                            </button>

                            <div className="flex items-center gap-2">
                                <select
                                    value={roleFilter}
                                    onChange={(e) => { setRoleFilter(e.target.value); setCurrentPage(1); }}
                                    className="bg-white dark:bg-black border border-slate-100 dark:border-[#222] pl-3 pr-8 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest outline-none focus:border-blue-500/50 transition-all appearance-none cursor-pointer"
                                >
                                    <option value="ALL">All Roles</option>
                                    {Object.values(Role).map(r => <option key={r} value={r}>{r.replace("_", " ")}</option>)}
                                </select>

                                <select
                                    value={statusFilter}
                                    onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
                                    className="bg-white dark:bg-black border border-slate-100 dark:border-[#222] pl-3 pr-8 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest outline-none focus:border-blue-500/50 transition-all appearance-none cursor-pointer"
                                >
                                    <option value="ALL">All Status</option>
                                    <option value="ACTIVE text-emerald-500">Active Only</option>
                                    <option value="DEACTIVATED text-red-500">Deactivated</option>
                                </select>

                                <button
                                    onClick={() => { setSearchTerm(""); setRoleFilter("ALL"); setStatusFilter("ALL"); setCurrentPage(1); }}
                                    className="p-2.5 bg-white dark:bg-black border border-slate-100 dark:border-[#222] rounded-xl hover:text-blue-500 transition-colors"
                                >
                                    <RefreshCw className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        </div>

                        {/* Table */}
                        <div className="flex-1 overflow-x-auto">
                            <table className="w-full text-left">
                                <thead>
                                    <tr className="bg-slate-50/50 dark:bg-white/[0.02] text-[8px] font-black uppercase tracking-[0.15em] text-slate-400 border-b border-slate-100 dark:border-[#1a1a1a]">
                                        <th className="px-4 py-2.5">Node Profile</th>
                                        <th className="px-4 py-2.5">Role / Dept</th>
                                        <th className="px-4 py-2.5 text-center">Protocol Status</th>
                                        <th className="px-4 py-2.5">Reporting To</th>
                                        <th className="px-4 py-2.5 text-right">Utility</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50 dark:divide-[#1a1a1a]">
                                    {isLoading ? (
                                        <tr>
                                            <td colSpan={5} className="py-20 text-center">
                                                <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto" />
                                            </td>
                                        </tr>
                                    ) : paginatedUsers.length === 0 ? (
                                        <tr>
                                            <td colSpan={5} className="py-20 text-center">
                                                <div className="flex flex-col items-center gap-2 opacity-30">
                                                    <Search className="w-10 h-10" />
                                                    <p className="text-[10px] font-black uppercase tracking-widest">No matching personnel records found</p>
                                                </div>
                                            </td>
                                        </tr>
                                    ) : paginatedUsers.map((user) => (
                                        <tr key={user.id} className="group hover:bg-slate-50/50 dark:hover:bg-white/[0.01] transition-all">
                                            <td className="px-4 py-2">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-[#111] p-0.5 border border-slate-200 dark:border-[#1a1a1a] group-hover:border-blue-500/50 transition-colors">
                                                        <div className="w-full h-full rounded-[6px] bg-white dark:bg-[#050505] flex items-center justify-center overflow-hidden">
                                                            {user.image ? (
                                                                <img src={user.image} alt="" className="w-full h-full object-cover" />
                                                            ) : (
                                                                <span className="text-[9px] font-black text-slate-400 uppercase">
                                                                    {user.name?.charAt(0)}
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                    <div>
                                                        <p className="text-[10px] font-black text-slate-800 dark:text-white leading-tight">{user.name}</p>
                                                        <p className="text-[8px] font-bold text-slate-400 leading-tight mt-0.5">{user.email}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-4 py-2">
                                                <div className="space-y-0.5">
                                                    <span className="inline-flex px-1.5 py-0.5 rounded-md bg-blue-500/10 text-blue-600 dark:text-blue-400 text-[8px] font-black uppercase tracking-widest">
                                                        {user.role?.replace("_", " ")}
                                                    </span>
                                                    <p className="text-[8px] font-bold text-slate-500 dark:text-gray-500 italic opacity-60">
                                                        {user.department || "General Terminal"}
                                                    </p>
                                                </div>
                                            </td>
                                            <td className="px-4 py-2">
                                                <div className="flex items-center justify-center">
                                                    <button
                                                        onClick={() => setModalState({ type: 'CONFIRM_STATUS', user })}
                                                        className={`px-2 py-0.5 rounded-full text-[7px] font-black uppercase tracking-[0.1em] border transition-all hover:scale-105 active:scale-95 ${user.status === 'ACTIVE'
                                                            ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20'
                                                            : 'bg-red-500/10 text-red-600 border-red-500/20'
                                                            }`}
                                                    >
                                                        {user.status === 'ACTIVE' ? 'Online' : 'Restricted'}
                                                    </button>
                                                </div>
                                            </td>
                                            <td className="px-4 py-2 text-[8px] font-bold text-slate-500 dark:text-gray-500">
                                                {user.reportingTo ? (
                                                    <div className="flex items-center gap-1.5">
                                                        <div className="w-4 h-4 rounded-full bg-slate-100 flex items-center justify-center text-[8px]">
                                                            {user.reportingTo.name.charAt(0)}
                                                        </div>
                                                        <span>{user.reportingTo.name}</span>
                                                    </div>
                                                ) : (
                                                    <span className="opacity-30">-</span>
                                                )}
                                            </td>
                                            <td className="px-4 py-2 text-right">
                                                <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-all">
                                                    <Link
                                                        href={`/admin/users/${user.id}`}
                                                        className="w-7 h-7 rounded-lg border border-slate-100 dark:border-[#222] flex items-center justify-center text-slate-400 hover:text-blue-500 hover:border-blue-500/30 transition-all"
                                                    >
                                                        <ArrowUpRight className="w-3.5 h-3.5" />
                                                    </Link>
                                                    <button
                                                        onClick={() => openEdit(user)}
                                                        className="w-7 h-7 rounded-lg border border-slate-100 dark:border-[#222] flex items-center justify-center text-slate-400 hover:text-orange-500 hover:border-orange-500/30 transition-all"
                                                    >
                                                        <Edit3 className="w-3.5 h-3.5" />
                                                    </button>
                                                    <button
                                                        onClick={() => setModalState({ type: 'CONFIRM_DELETE', user })}
                                                        className="w-7 h-7 rounded-lg border border-slate-100 dark:border-[#222] flex items-center justify-center text-slate-400 hover:text-red-500 hover:border-red-500/30 transition-all"
                                                    >
                                                        <Trash2 className="w-3.5 h-3.5" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Footer / Pagination */}
                        <div className="p-4 border-t border-slate-100 dark:border-[#1a1a1a] flex items-center justify-between bg-slate-50/50 dark:bg-white/[0.01]">
                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">
                                Showing {paginatedUsers.length} of {filteredUsers.length} network nodes
                            </p>

                            <div className="flex items-center gap-1">
                                <button
                                    disabled={currentPage === 1}
                                    onClick={() => setCurrentPage(p => p - 1)}
                                    className="p-2 rounded-lg border border-slate-100 dark:border-[#222] disabled:opacity-30 hover:bg-white dark:hover:bg-black transition-colors"
                                >
                                    <X className="w-3 h-3 rotate-180" />
                                </button>
                                {[...Array(totalPages)].map((_, i) => (
                                    <button
                                        key={i}
                                        onClick={() => setCurrentPage(i + 1)}
                                        className={`w-8 h-8 rounded-lg text-[10px] font-black transition-all ${currentPage === i + 1
                                            ? 'bg-blue-600 text-white'
                                            : 'border border-slate-100 dark:border-[#222] text-slate-400 hover:bg-white dark:hover:bg-black'
                                            }`}
                                    >
                                        {i + 1}
                                    </button>
                                ))}
                                <button
                                    disabled={currentPage === totalPages}
                                    onClick={() => setCurrentPage(p => p + 1)}
                                    className="p-2 rounded-lg border border-slate-100 dark:border-[#222] disabled:opacity-30 hover:bg-white dark:hover:bg-black transition-colors"
                                >
                                    <X className="w-3 h-3" />
                                </button>
                            </div>
                        </div>
                    </>
                ) : (
                    <div className="w-full h-[700px]">
                        <OrgChart
                            users={users || []}
                            onSave={(updates) => batchUpdateOrg.mutate(updates)}
                            isSaving={batchUpdateOrg.isPending}
                        />
                    </div>
                )}
            </div>
        </PageWrapper>
    );
}
