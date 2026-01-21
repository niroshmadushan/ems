"use client";

import { useState } from "react";
import { api } from "~/trpc/react";
import OrgChart from "~/components/admin/OrgChart";
import { Loader2 } from "lucide-react";
import { PageWrapper } from "~/components/layout/PageWrapper";
import UserDetailsModal from "./UserDetailsModal";

export default function TeamViewer({ role }: { role: string }) {
    const { data: team, isLoading } = api.user.getMyTeam.useQuery();
    const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

    return (
        <PageWrapper role={role}>
            <div className="flex flex-col h-[calc(100vh-100px)]">
                <div className="mb-6">
                    <h1 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tighter">My Team Structure</h1>
                    <p className="text-sm font-bold text-slate-500 dark:text-slate-400">Organizational hierarchy and reporting lines</p>
                </div>

                <div className="flex-1 bg-white dark:bg-[#0a0a0a] border border-slate-100 dark:border-[#1a1a1a] rounded-2xl overflow-hidden relative">
                    {isLoading ? (
                        <div className="absolute inset-0 flex items-center justify-center">
                            <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                        </div>
                    ) : (
                        <OrgChart
                            users={team || []}
                            onSave={() => { }}
                            isSaving={false}
                            readOnly={true}
                            onNodeClick={(user) => setSelectedUserId(user.id)}
                        />
                    )}
                </div>
            </div>

            {selectedUserId && (
                <UserDetailsModal
                    userId={selectedUserId}
                    onClose={() => setSelectedUserId(null)}
                />
            )}
        </PageWrapper>
    );
}
