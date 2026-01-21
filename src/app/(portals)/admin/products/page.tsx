"use client";

import { PageWrapper } from "~/components/layout/PageWrapper";
import { api } from "~/trpc/react";
import {
    Plus,
    Search,
    Edit3,
    Trash2,
    Loader2,
    Briefcase,
    Package,
    AlertTriangle,
    X,
    RefreshCw
} from "lucide-react";
import { useState, useMemo } from "react";
import { createPortal } from "react-dom";

export default function AdminProductsPage() {
    const utils = api.useUtils();
    const { data: products, isLoading } = api.product.getAll.useQuery();

    // Mutations
    const createProduct = api.product.create.useMutation({
        onSuccess: () => {
            utils.product.getAll.invalidate();
            setModalState({ type: 'NONE' });
        }
    });

    const updateProduct = api.product.update.useMutation({
        onSuccess: () => {
            utils.product.getAll.invalidate();
            setModalState({ type: 'NONE' });
            setIsConfirmingUpdate(false);
        }
    });

    const deleteProduct = api.product.delete.useMutation({
        onSuccess: () => {
            utils.product.getAll.invalidate();
            setModalState({ type: 'NONE' });
        }
    });

    // State
    const [searchTerm, setSearchTerm] = useState("");
    const [modalState, setModalState] = useState<{
        type: 'NONE' | 'ADD' | 'EDIT' | 'CONFIRM_DELETE';
        product?: any;
    }>({ type: 'NONE' });

    const [formData, setFormData] = useState({
        name: "",
        description: "",
        logo: "",
        managerId: "" // Link to PM User
    });
    const [isConfirmingUpdate, setIsConfirmingUpdate] = useState(false);
    const [isUploading, setIsUploading] = useState(false);

    // Filtered Data
    const filteredProducts = useMemo(() => {
        if (!products) return [];
        return products.filter(p =>
            p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            p.description.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [products, searchTerm]);

    // -- Responsibility Matrix Logic --
    const { data: eligibleUsers } = api.product.getEligibleUsers.useQuery();
    const updateActivityUsers = api.product.updateActivityUsers.useMutation({
        onSuccess: () => {
            utils.product.getAll.invalidate();
        }
    });

    const DEFAULT_ACTIVITIES = [
        "POC, Demonstrations & PPT",
        "Sales Funnel",
        "Marketing",
        "Channels",
        "Key Account planning",
        "Trainings",
        "Challenges & Improvement"
    ];

    // State for local matrix: { "Activity Name": ["userId1", "userId2"] }
    const [responsibilityMatrix, setResponsibilityMatrix] = useState<Record<string, string[]>>({});
    const [customActivity, setCustomActivity] = useState("");

    // Initialize/Reset
    const resetForm = () => {
        setFormData({ name: "", description: "", logo: "", managerId: "" });

        // Init default empty matrix
        const initialMatrix: Record<string, string[]> = {};
        DEFAULT_ACTIVITIES.forEach(act => initialMatrix[act] = []);
        setResponsibilityMatrix(initialMatrix);
    };

    // Modal Logic
    const isFormType = modalState.type === 'ADD' || modalState.type === 'EDIT';
    const modalTitle = modalState.type === 'CONFIRM_DELETE' ? "Remove Product" :
        modalState.type === 'ADD' ? "Launch New Product" :
            (isConfirmingUpdate ? "Confirm Revision" : "Modify Product Data");

    const modalDescription = modalState.type === 'CONFIRM_DELETE' ? "This usage is irreversible. The product will be delisted immediately." :
        isConfirmingUpdate ? "Are you sure you want to commit these changes to the catalog?" : "";

    const handleModalAction = async () => {
        let targetProductId = "";

        if (modalState.type === 'ADD') {
            const newProduct = await createProduct.mutateAsync(formData);
            targetProductId = newProduct.id;
        } else if (modalState.type === 'EDIT' && modalState.product) {
            if (!isConfirmingUpdate) {
                setIsConfirmingUpdate(true);
                return;
            }
            await updateProduct.mutateAsync({
                id: modalState.product.id,
                ...formData
            });
            targetProductId = modalState.product.id;
        } else if (modalState.type === 'CONFIRM_DELETE' && modalState.product) {
            await deleteProduct.mutateAsync({ id: modalState.product.id });
            return;
        }

        // Save Matrix (if ADD or EDIT)
        if (targetProductId) {
            // For simplicity, we save all rows. Parallel requests are fine for this scale.
            await Promise.all(Object.entries(responsibilityMatrix).map(([activity, userIds]) =>
                updateActivityUsers.mutateAsync({
                    productId: targetProductId,
                    activity,
                    userIds
                })
            ));
        }
    };

    const openAdd = () => {
        resetForm();
        setModalState({ type: 'ADD' });
    };

    const openEdit = (product: any) => {
        setFormData({
            name: product.name,
            description: product.description,
            logo: product.logo || "",
            managerId: product.managerId || ""
        });

        // Reconstruct Matrix from fetched data
        const matrix: Record<string, string[]> = {};
        // 1. Start with defaults
        DEFAULT_ACTIVITIES.forEach(act => matrix[act] = []);

        // 2. Fill from DB
        if (product.responsibilities) {
            product.responsibilities.forEach((r: any) => {
                const act = r.activity;
                if (!matrix[act]) matrix[act] = [];
                matrix[act].push(r.user.id);
            });
        }

        setResponsibilityMatrix(matrix);
        setModalState({ type: 'EDIT', product });
    };

    const openView = (product: any) => {
        // Reconstruct Matrix for view
        const matrix: Record<string, string[]> = {};
        if (product.responsibilities) {
            product.responsibilities.forEach((r: any) => {
                const act = r.activity;
                if (!matrix[act]) matrix[act] = [];
                matrix[act].push(r.user.id);
            });
        }
        setResponsibilityMatrix(matrix);
        setModalState({ type: 'VIEW', product });
    };

    return (
        <PageWrapper role="ADMIN">
            {modalState.type !== 'NONE' && createPortal(
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-white/60 dark:bg-black/80 backdrop-blur-md" onClick={() => { setModalState({ type: 'NONE' }); setIsConfirmingUpdate(false); }} />
                    <div className={`relative w-full ${isFormType && !isConfirmingUpdate || modalState.type === 'VIEW' ? 'max-w-5xl' : 'max-w-sm'} bg-white dark:bg-[#0a0a0a] border border-slate-100 dark:border-[#1a1a1a] rounded-[32px] overflow-hidden animate-in zoom-in-95 duration-300 shadow-2xl shadow-blue-500/5`}>
                        {modalState.type === 'VIEW' && (
                            <button
                                onClick={() => setModalState({ type: 'NONE' })}
                                className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-slate-100 dark:bg-[#222] text-slate-400 hover:text-slate-900 dark:hover:text-white flex items-center justify-center transition-all hover:scale-105 active:scale-95 cursor-pointer"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        )}
                        <div className="p-8 space-y-6">
                            {modalState.type !== 'VIEW' && (
                                <div className="flex flex-col items-center text-center space-y-4">
                                    <div className={`w-16 h-16 rounded-[24px] flex items-center justify-center ${modalState.type === 'CONFIRM_DELETE' ? 'bg-red-500/10 text-red-500' : 'bg-blue-500/10 text-blue-500'}`}>
                                        {modalState.type === 'CONFIRM_DELETE' ? <AlertTriangle className="w-8 h-8" /> : <Package className="w-8 h-8" />}
                                    </div>
                                    <div className="space-y-1">
                                        <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight italic">{modalTitle}</h3>
                                        <p className="text-xs text-slate-500 dark:text-gray-500 font-bold">{modalDescription}</p>
                                    </div>
                                </div>
                            )}

                            {isFormType && !isConfirmingUpdate && (
                                <div className={`animate-in fade-in slide-in-from-bottom-2 duration-500 grid grid-cols-2 gap-8`}>

                                    {/* Left Column (or Single Column for ADD) */}
                                    <div className="space-y-4">
                                        <div className="space-y-1">
                                            <label className="text-[9px] font-black uppercase text-slate-400 ml-1">Product Name</label>
                                            <input
                                                autoFocus
                                                value={formData.name}
                                                onChange={e => setFormData({ ...formData, name: e.target.value })}
                                                className="w-full px-4 py-3 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-blue-500/50 rounded-xl text-xs font-bold outline-none transition-all"
                                                placeholder="e.g. Enterprise Suite"
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-[9px] font-black uppercase text-slate-400 ml-1">Description</label>
                                            <textarea
                                                value={formData.description}
                                                onChange={e => setFormData({ ...formData, description: e.target.value })}
                                                className="w-full px-4 py-3 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-blue-500/50 rounded-xl text-xs font-bold outline-none transition-all resize-none h-24"
                                                placeholder="Detailed product overview..."
                                            />
                                        </div>

                                        {/* PM Allocation */}
                                        <div className="space-y-1">
                                            <label className="text-[9px] font-black uppercase text-slate-400 ml-1">Product Manager</label>
                                            <div className="relative">
                                                <select
                                                    value={formData.managerId}
                                                    onChange={(e) => setFormData({ ...formData, managerId: e.target.value })}
                                                    className="w-full h-11 px-4 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-blue-500/50 rounded-xl text-xs font-bold outline-none transition-all text-slate-700 dark:text-slate-200 appearance-none"
                                                >
                                                    <option value="">Unassigned</option>
                                                    {eligibleUsers?.filter((u: any) => u.role === 'PM').map((u: any) => (
                                                        <option key={u.id} value={u.id}>{u.name}</option>
                                                    ))}
                                                </select>
                                                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                                                    <Briefcase className="w-3.5 h-3.5" />
                                                </div>
                                            </div>
                                        </div>

                                        <div className="space-y-1">
                                            <label className="text-[9px] font-black uppercase text-slate-400 ml-1">Product Logo</label>
                                            <div className="flex items-center gap-3">
                                                <label className="cursor-pointer group">
                                                    <input
                                                        type="file"
                                                        accept="image/*"
                                                        className="hidden"
                                                        onChange={async (e) => {
                                                            const file = e.target.files?.[0];
                                                            if (!file) return;

                                                            setIsUploading(true);
                                                            const data = new FormData();
                                                            data.append("file", file);

                                                            try {
                                                                const res = await fetch("/api/upload", {
                                                                    method: "POST",
                                                                    body: data,
                                                                });
                                                                const json = await res.json();
                                                                if (json.success) {
                                                                    setFormData({ ...formData, logo: json.url });
                                                                }
                                                            } catch (err) {
                                                                console.error("Upload failed", err);
                                                            } finally {
                                                                setIsUploading(false);
                                                            }
                                                        }}
                                                    />
                                                    <div className="h-24 w-24 rounded-2xl bg-slate-50 dark:bg-[#111] border border-dashed border-slate-200 dark:border-[#222] flex flex-col items-center justify-center gap-2 group-hover:bg-blue-50 dark:group-hover:bg-blue-900/10 group-hover:border-blue-200 transition-all">
                                                        {isUploading ? (
                                                            <Loader2 className="w-6 h-6 text-blue-500 animate-spin" />
                                                        ) : formData.logo ? (
                                                            <img src={formData.logo} alt="Preview" className="w-full h-full object-contain p-2" />
                                                        ) : (
                                                            <>
                                                                <div className="w-8 h-8 rounded-full bg-white dark:bg-black shadow-sm flex items-center justify-center">
                                                                    <Plus className="w-4 h-4 text-blue-500" />
                                                                </div>
                                                                <span className="text-[8px] font-black uppercase tracking-widest text-slate-400">Upload</span>
                                                            </>
                                                        )}
                                                    </div>
                                                </label>
                                                <div className="flex-1 space-y-1">
                                                    <p className="text-[10px] font-bold text-slate-900 dark:text-white">
                                                        {formData.logo ? "Logo Uploaded" : "No logo selected"}
                                                    </p>
                                                    <p className="text-[9px] font-medium text-slate-400">
                                                        PNG, JPG or GIF. Max 2MB.
                                                        {formData.logo && <button onClick={() => setFormData({ ...formData, logo: "" })} className="ml-2 text-red-500 hover:underline">Remove</button>}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>


                                    </div>

                                    {/* Matrix (Right Column) */}
                                    {(modalState.type === 'EDIT' || modalState.type === 'ADD') && (
                                        <div className="flex flex-col h-full max-h-[500px]">
                                            <div className="flex items-center justify-between mb-4">
                                                <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-tight italic">Team Responsibilities</h3>

                                            </div>

                                            <div className="flex-1 overflow-y-auto pr-2 space-y-2 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:bg-slate-200 [&::-webkit-scrollbar-thumb]:rounded-full">
                                                {Object.entries(responsibilityMatrix).map(([activity, assignedUserIds]) => (
                                                    <div key={activity} className="p-3 bg-slate-50 dark:bg-[#111] rounded-xl border border-slate-100 dark:border-[#222]">
                                                        <div className="flex items-center justify-between mb-2">
                                                            <span className="text-[10px] font-bold text-slate-700 dark:text-slate-300">{activity}</span>
                                                            {!DEFAULT_ACTIVITIES.includes(activity) && (
                                                                <button
                                                                    onClick={() => {
                                                                        const newMatrix = { ...responsibilityMatrix };
                                                                        delete newMatrix[activity];
                                                                        setResponsibilityMatrix(newMatrix);
                                                                    }}
                                                                    className="text-slate-400 hover:text-red-500 cursor-pointer"
                                                                >
                                                                    <X className="w-3 h-3" />
                                                                </button>
                                                            )}
                                                        </div>

                                                        {/* User Multiselect Chips */}
                                                        <div className="flex flex-wrap gap-1.5 mb-2">
                                                            {(assignedUserIds || []).map((uid: string) => {
                                                                const u = eligibleUsers?.find((eu: any) => eu.id === uid);
                                                                if (!u) return null;
                                                                return (
                                                                    <div key={uid} className="flex items-center gap-1 pl-1 pr-2 py-0.5 bg-white dark:bg-black rounded-md border border-slate-200 dark:border-[#333]">
                                                                        <div className="w-3 h-3 rounded-full bg-slate-100 dark:bg-[#222] flex items-center justify-center text-[6px] font-black">{u.name?.charAt(0)}</div>
                                                                        <span className="text-[8px] font-bold text-slate-600 dark:text-slate-400">{u.name}</span>
                                                                        <button
                                                                            onClick={() => {
                                                                                setResponsibilityMatrix(prev => ({
                                                                                    ...prev,
                                                                                    [activity]: (prev[activity] || []).filter((id: string) => id !== uid)
                                                                                }));
                                                                            }}
                                                                            className="ml-1 text-slate-300 hover:text-red-500 cursor-pointer"
                                                                        >
                                                                            <X className="w-2.5 h-2.5" />
                                                                        </button>
                                                                    </div>
                                                                );
                                                            })}
                                                        </div>

                                                        {/* User Add Dropdown */}
                                                        <select
                                                            value=""
                                                            onChange={e => {
                                                                const uid = e.target.value;
                                                                if (uid && !(assignedUserIds || []).includes(uid)) {
                                                                    setResponsibilityMatrix(prev => ({
                                                                        ...prev,
                                                                        [activity]: [...(prev[activity] || []), uid]
                                                                    }));
                                                                }
                                                            }}
                                                            className="w-full bg-white dark:bg-black border border-slate-200 dark:border-[#333] rounded-lg px-2 py-1.5 text-[9px] font-medium outline-none"
                                                        >
                                                            <option value="">+ Assign Personnel...</option>
                                                            {eligibleUsers
                                                                ?.filter((u: any) => !(assignedUserIds || []).includes(u.id))
                                                                .map((u: any) => (
                                                                    <option key={u.id} value={u.id}>
                                                                        {u.name} ({u.role})
                                                                    </option>
                                                                ))}
                                                        </select>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {modalState.type === 'VIEW' && modalState.product && (
                                <div className="grid grid-cols-2 gap-8 animate-in fade-in zoom-in-95 duration-300">
                                    {/* Left Column: Product Details */}
                                    <div className="space-y-6">
                                        <div className="flex flex-col items-center text-center p-6 rounded-3xl bg-slate-50 dark:bg-[#111] border border-slate-100 dark:border-[#222]">
                                            <div className="w-32 h-32 rounded-2xl bg-white dark:bg-black p-4 mb-4 shadow-sm border border-slate-100 dark:border-[#222] flex items-center justify-center">
                                                {modalState.product.logo ? (
                                                    <img src={modalState.product.logo} alt={modalState.product.name} className="w-full h-full object-contain" />
                                                ) : (
                                                    <Package className="w-12 h-12 text-slate-300" />
                                                )}
                                            </div>
                                            <h2 className="text-2xl font-black uppercase tracking-tighter text-slate-900 dark:text-white leading-none mb-2">{modalState.product.name}</h2>
                                            <div className="flex items-center gap-2 mb-4">
                                                <span className="px-2 py-1 rounded-md bg-emerald-500/10 text-emerald-500 text-[9px] font-black uppercase tracking-widest">Active SKU</span>
                                                <span className="px-2 py-1 rounded-md bg-blue-500/10 text-blue-500 text-[9px] font-black uppercase tracking-widest">v1.0.0</span>
                                            </div>
                                            <p className="text-[11px] font-medium text-slate-500 leading-relaxed max-w-[90%]">{modalState.product.description}</p>
                                        </div>

                                        <div className="p-5 rounded-3xl bg-slate-50 dark:bg-[#111] border border-slate-100 dark:border-[#222] space-y-3">
                                            <h3 className="text-[10px] font-black uppercase text-slate-400">Quick Stats</h3>
                                            <div className="grid grid-cols-2 gap-3">
                                                <div className="p-3 bg-white dark:bg-black rounded-xl border border-slate-100 dark:border-[#222]">
                                                    <span className="block text-2xl font-black text-slate-900 dark:text-white">{Object.keys(responsibilityMatrix).length}</span>
                                                    <span className="text-[9px] font-bold text-slate-400 uppercase">Activities</span>
                                                </div>
                                                <div className="p-3 bg-white dark:bg-black rounded-xl border border-slate-100 dark:border-[#222]">
                                                    <span className="block text-2xl font-black text-slate-900 dark:text-white">
                                                        {new Set(Object.values(responsibilityMatrix).flat()).size}
                                                    </span>
                                                    <span className="text-[9px] font-bold text-slate-400 uppercase">Team Members</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Right Column: Responsibility Matrix */}
                                    <div className="flex flex-col h-full max-h-[600px]">
                                        <div className="flex items-center justify-between mb-4">
                                            <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight italic">Responsibility Matrix</h3>
                                            <span className="px-3 py-1 rounded-full bg-slate-100 dark:bg-[#222] text-[10px] font-bold text-slate-500">Read Only View</span>
                                        </div>

                                        <div className="flex-1 overflow-y-auto pr-2 space-y-3 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:bg-slate-200 [&::-webkit-scrollbar-thumb]:rounded-full">
                                            {Object.keys(responsibilityMatrix).length === 0 ? (
                                                <div className="h-48 flex flex-col items-center justify-center rounded-2xl bg-slate-50 dark:bg-[#111] border border-dashed border-slate-200 dark:border-[#333]">
                                                    <Briefcase className="w-8 h-8 text-slate-300 mb-2" />
                                                    <p className="text-[10px] text-slate-400 font-bold">No responsibilities assigned</p>
                                                </div>
                                            ) : Object.entries(responsibilityMatrix).map(([activity, assignedUserIds]) => (
                                                <div key={activity} className="p-4 bg-slate-50 dark:bg-[#111] rounded-2xl border border-slate-100 dark:border-[#222] transition-colors hover:border-blue-500/20 group">
                                                    <div className="flex items-center gap-3 mb-3">
                                                        <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-500 flex items-center justify-center">
                                                            <Briefcase className="w-4 h-4" />
                                                        </div>
                                                        <span className="text-xs font-bold text-slate-700 dark:text-slate-200 group-hover:text-blue-500 transition-colors">{activity}</span>
                                                    </div>

                                                    <div className="flex flex-wrap gap-2">
                                                        {(assignedUserIds || []).map((uid: string) => {
                                                            const u = eligibleUsers?.find((eu: any) => eu.id === uid);
                                                            if (!u) return null;
                                                            return (
                                                                <div key={uid} className="flex items-center gap-2 pl-1 pr-3 py-1 bg-white dark:bg-black rounded-lg border border-slate-200 dark:border-[#333] shadow-sm">
                                                                    <div className="w-5 h-5 rounded-full bg-slate-100 dark:bg-[#222] flex items-center justify-center text-[8px] font-black shrink-0 border border-slate-100 dark:border-[#333]">{u.name?.charAt(0)}</div>
                                                                    <div className="flex flex-col leading-none">
                                                                        <span className="text-[10px] font-bold text-slate-700 dark:text-slate-300">{u.name}</span>
                                                                        <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider scale-90 origin-left">{u.role}</span>
                                                                    </div>
                                                                </div>
                                                            );
                                                        })}
                                                        {(!assignedUserIds || assignedUserIds.length === 0) && (
                                                            <span className="text-[10px] italic text-slate-400 px-2">Pending assignment...</span>
                                                        )}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}

                            <div className="flex items-center justify-end gap-3 mt-4">
                                {modalState.type !== 'VIEW' && (
                                    <>
                                        <button
                                            onClick={() => { setModalState({ type: 'NONE' }); setIsConfirmingUpdate(false); }}
                                            className="h-8 px-4 rounded-lg font-black text-[9px] uppercase tracking-widest text-slate-400 hover:bg-slate-50 dark:hover:bg-[#111] hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
                                        >
                                            {isConfirmingUpdate ? "Back" : "Abort"}
                                        </button>
                                        <button
                                            onClick={handleModalAction}
                                            disabled={createProduct.isPending || updateProduct.isPending || deleteProduct.isPending}
                                            className={`h-8 px-6 text-white rounded-lg font-black text-[9px] uppercase tracking-widest transition-all active:scale-95 flex items-center justify-center shadow-lg shadow-blue-500/20 ${modalState.type === 'CONFIRM_DELETE' ? 'bg-red-500 hover:bg-red-600' :
                                                isConfirmingUpdate ? 'bg-blue-600 hover:bg-blue-700' :
                                                    'bg-blue-600 hover:bg-blue-700'}`}
                                        >
                                            {createProduct.isPending || updateProduct.isPending || deleteProduct.isPending ?
                                                <Loader2 className="w-3.5 h-3.5 animate-spin" /> :
                                                (isConfirmingUpdate ? "Confirm Update" : modalState.type === 'ADD' ? "Create Product" : modalState.type === 'EDIT' ? "Proceed" : "Confirm")}
                                        </button>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                </div>,
                document.body
            )
            }

            <div className="flex items-center justify-between mb-4">
                <div>
                    <h2 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-tighter italic leading-none">Product Catalog</h2>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Manage solution portfolio</p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="relative group hidden sm:block">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                        <input
                            type="text"
                            placeholder="Search catalog..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-48 pl-8 pr-4 py-2 bg-white dark:bg-black border border-slate-100 dark:border-[#222] rounded-xl text-[10px] font-bold outline-none focus:border-blue-500/50 transition-all placeholder:text-slate-400"
                        />
                    </div>
                    <button
                        onClick={openAdd}
                        className="h-9 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl flex items-center gap-2 transition-all active:scale-95"
                    >
                        <Plus className="w-4 h-4" />
                        <span className="text-[10px] font-black uppercase tracking-widest hidden sm:inline">New Product</span>
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {isLoading ? (
                    [...Array(4)].map((_, i) => (
                        <div key={i} className="h-[140px] rounded-[24px] bg-white dark:bg-[#0a0a0a] border border-slate-100 dark:border-[#1a1a1a] animate-pulse" />
                    ))
                ) : filteredProducts.map(product => (
                    <div
                        key={product.id}
                        onClick={(e) => {
                            // Prevent triggering if clicking action buttons
                            if ((e.target as HTMLElement).closest('button')) return;
                            openView(product);
                        }}
                        className="bg-white dark:bg-[#0a0a0a] border border-slate-100 dark:border-[#1a1a1a] rounded-[24px] p-5 flex flex-col group hover:border-blue-500/30 transition-all relative cursor-pointer active:scale-[0.98]"
                    >
                        <div className="flex items-start justify-between mb-3">
                            <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-[#111] flex items-center justify-center text-slate-400 overflow-hidden border border-slate-100 dark:border-[#222]">
                                {product.logo ? (
                                    <img src={product.logo} alt={product.name} className="w-full h-full object-cover" onError={(e) => { e.currentTarget.style.display = 'none'; e.currentTarget.parentElement?.classList.add('fallback-icon'); }} />
                                ) : (
                                    <Package className="w-5 h-5" />
                                )}
                                {product.logo && <Package className="w-5 h-5 hidden fallback-icon:block" />}
                            </div>
                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button
                                    onClick={() => openEdit(product)}
                                    className="w-7 h-7 rounded-lg hover:bg-orange-500/10 hover:text-orange-500 flex items-center justify-center transition-colors text-slate-400 cursor-pointer"
                                >
                                    <Edit3 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                    onClick={() => setModalState({ type: 'CONFIRM_DELETE', product })}
                                    className="w-7 h-7 rounded-lg hover:bg-red-500/10 hover:text-red-500 flex items-center justify-center transition-colors text-slate-400 cursor-pointer"
                                >
                                    <Trash2 className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        </div>
                        <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-tight line-clamp-1">{product.name}</h3>
                        <p className="text-[10px] font-bold text-slate-400 mt-1 line-clamp-2 leading-relaxed h-8">
                            {product.description}
                        </p>

                        {/* Manager Display */}
                        {product.manager && (
                            <div className="mt-3 flex items-center gap-2 px-3 py-1.5 bg-slate-50 dark:bg-[#111] rounded-lg border border-slate-50 dark:border-[#222] w-fit">
                                <div className="w-4 h-4 rounded-full bg-slate-200 dark:bg-[#333] flex items-center justify-center overflow-hidden">
                                    {product.manager.image ? <img src={product.manager.image} className="w-full h-full object-cover" /> : <span className="text-[8px] font-black">{product.manager.name?.charAt(0)}</span>}
                                </div>
                                <div className="flex flex-col leading-none">
                                    <span className="text-[9px] font-bold text-slate-700 dark:text-slate-300">{product.manager.name}</span>
                                    <span className="text-[7px] font-bold text-slate-400 uppercase tracking-wider">Manager</span>
                                </div>
                            </div>
                        )}

                        <div className="mt-auto pt-3 flex items-center justify-between border-t border-slate-50 dark:border-[#1a1a1a]">
                            <span className="text-[8px] font-black text-slate-300 uppercase tracking-widest">Active SKU</span>
                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        </div>
                    </div>
                ))}
            </div>
        </PageWrapper >
    );
}
