"use client";

import { useSession } from "next-auth/react";
import { useState } from "react";
import {
    Plus,
    Search,
    Users,
    Building2,
    Handshake
} from "lucide-react";
import { PageWrapper } from "~/components/layout/PageWrapper";
import { api } from "~/trpc/react";
import { cn } from "~/lib/utils";
import { CustomerTable } from "~/components/cpm/CustomerTable";
import { PartnerTable } from "~/components/cpm/PartnerTable";
import { AddCustomerModal } from "~/components/cpm/AddCustomerModal";
import { AddPartnerModal } from "~/components/cpm/AddPartnerModal";

export default function CPMPage() {
    const { data: session } = useSession();
    const role = session?.user?.role || "USER";

    const [activeTab, setActiveTab] = useState<"customers" | "partners">("customers");
    const [searchTerm, setSearchTerm] = useState("");

    // Modals
    const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false);
    const [isPartnerModalOpen, setIsPartnerModalOpen] = useState(false);
    const [editCustomer, setEditCustomer] = useState<any>(null);
    const [editPartner, setEditPartner] = useState<any>(null);

    // Data - Fetch both or conditionally? Both for now is fine, usually not huge lists yet.
    const { data: customers, isLoading: isCustomersLoading } = api.cpm.getAllCustomers.useQuery();
    const { data: partners, isLoading: isPartnersLoading } = api.cpm.getAllPartners.useQuery();

    // Delete Mutations
    const utils = api.useUtils();
    const deleteCustomer = api.cpm.deleteCustomer.useMutation({
        onSuccess: () => utils.cpm.getAllCustomers.invalidate()
    });
    const deletePartner = api.cpm.deletePartner.useMutation({
        onSuccess: () => utils.cpm.getAllPartners.invalidate()
    });

    // Filtering
    const filteredCustomers = customers?.filter(c =>
        c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.industry?.toLowerCase().includes(searchTerm.toLowerCase())
    ) || [];

    const filteredPartners = partners?.filter(p =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.type?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.email?.toLowerCase().includes(searchTerm.toLowerCase())
    ) || [];

    return (
        <PageWrapper role={role}>
            {/* Header */}
            <div className="flex items-center gap-4 mb-6 bg-white dark:bg-[#0a0a0a] p-3 rounded-[24px] border border-slate-100 dark:border-[#1a1a1a]">
                <div className="flex-shrink-0">
                    <h2 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-tighter italic leading-none">CPM</h2>
                    <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Customer & Partner Management</p>
                </div>

                <div className="h-8 w-px bg-slate-100 dark:bg-[#1a1a1a]" />

                {/* Tabs */}
                <div className="flex bg-slate-100 dark:bg-[#111] p-1 rounded-xl">
                    <button
                        onClick={() => setActiveTab("customers")}
                        className={cn(
                            "flex items-center gap-2 px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all",
                            activeTab === "customers" ? "bg-white dark:bg-[#0a0a0a] text-slate-900 dark:text-white shadow-sm" : "text-slate-400 hover:text-slate-600"
                        )}
                    >
                        <Building2 className="w-3 h-3" />
                        Customers
                    </button>
                    <button
                        onClick={() => setActiveTab("partners")}
                        className={cn(
                            "flex items-center gap-2 px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all",
                            activeTab === "partners" ? "bg-white dark:bg-[#0a0a0a] text-slate-900 dark:text-white shadow-sm" : "text-slate-400 hover:text-slate-600"
                        )}
                    >
                        <Handshake className="w-3 h-3" />
                        Partners
                    </button>
                </div>

                <div className="h-8 w-px bg-slate-100 dark:bg-[#1a1a1a]" />

                <div className="relative flex-1 group">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 group-focus-within:text-violet-500 transition-colors" />
                    <input
                        type="text"
                        placeholder={activeTab === "customers" ? "Search customers..." : "Search partners..."}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-violet-500/30 rounded-xl text-[10px] font-bold outline-none transition-all"
                    />
                </div>

                <button
                    onClick={() => {
                        if (activeTab === "customers") {
                            setEditCustomer(null);
                            setIsCustomerModalOpen(true);
                        } else {
                            setEditPartner(null);
                            setIsPartnerModalOpen(true);
                        }
                    }}
                    className="h-9 w-9 bg-violet-600 hover:bg-violet-700 text-white rounded-xl font-black transition-all active:scale-95 flex items-center justify-center shadow-lg shadow-violet-500/10"
                    title={activeTab === "customers" ? "New Customer" : "New Partner"}
                >
                    <Plus className="w-4 h-4" />
                </button>
            </div>

            {/* Content */}
            <div className="space-y-6">
                {activeTab === "customers" ? (
                    isCustomersLoading ? (
                        <div className="p-8 text-center text-[10px] text-slate-400 font-bold uppercase tracking-widest">Loading Customers...</div>
                    ) :
                        <CustomerTable
                            customers={filteredCustomers}
                            role={role}
                            userId={session?.user?.id}
                            onEdit={(c) => { setEditCustomer(c); setIsCustomerModalOpen(true); }}
                            onDelete={(id) => { if (confirm("Are you sure?")) deleteCustomer.mutate({ id }); }}
                        />
                ) : (
                    isPartnersLoading ? (
                        <div className="p-8 text-center text-[10px] text-slate-400 font-bold uppercase tracking-widest">Loading Partners...</div>
                    ) :
                        <PartnerTable
                            partners={filteredPartners}
                            role={role}
                            userId={session?.user?.id}
                            onEdit={(p) => { setEditPartner(p); setIsPartnerModalOpen(true); }}
                            onDelete={(id) => { if (confirm("Are you sure?")) deletePartner.mutate({ id }); }}
                        />
                )}
            </div>

            {/* Modals */}
            <AddCustomerModal
                isOpen={isCustomerModalOpen}
                onClose={() => setIsCustomerModalOpen(false)}
                customer={editCustomer}
            />
            <AddPartnerModal
                isOpen={isPartnerModalOpen}
                onClose={() => setIsPartnerModalOpen(false)}
                partner={editPartner}
            />

        </PageWrapper>
    );
}
