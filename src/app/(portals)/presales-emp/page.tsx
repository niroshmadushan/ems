import { PageWrapper } from "~/components/layout/PageWrapper";

export default function PresalesEmpPage() {
    return (
        <PageWrapper role="PRESALES_EMP">
            <div className="flex flex-col gap-6">
                <div>
                    <h1 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tighter italic">My Workstation</h1>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Presales Activities</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Stats Cards */}
                    <div className="bg-white dark:bg-[#0a0a0a] border border-slate-100 dark:border-[#222] rounded-[32px] p-6 flex flex-col gap-2">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Assigned Leads</span>
                        <span className="text-4xl font-black text-blue-500 tracking-tighter">8</span>
                    </div>
                    <div className="bg-white dark:bg-[#0a0a0a] border border-slate-100 dark:border-[#222] rounded-[32px] p-6 flex flex-col gap-2">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Tasks Pending</span>
                        <span className="text-4xl font-black text-orange-500 tracking-tighter">3</span>
                    </div>
                    <div className="bg-white dark:bg-[#0a0a0a] border border-slate-100 dark:border-[#222] rounded-[32px] p-6 flex flex-col gap-2">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Closures</span>
                        <span className="text-4xl font-black text-emerald-500 tracking-tighter">5</span>
                    </div>
                </div>

                <div className="bg-white dark:bg-[#0a0a0a] border border-slate-100 dark:border-[#222] rounded-[32px] p-8 min-h-[400px] flex items-center justify-center">
                    <div className="text-center space-y-2">
                        <p className="text-sm font-bold text-slate-900 dark:text-white">Activity Feed Coming Soon</p>
                        <p className="text-xs text-slate-400">Your daily presales tasks and updates will appear here.</p>
                    </div>
                </div>
            </div>
        </PageWrapper>
    );
}
