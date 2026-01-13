"use client";

import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { useSidebar } from "~/components/providers/sidebar-provider";
import { motion } from "framer-motion";

export function PageWrapper({
    children,
    role
}: {
    children: React.ReactNode;
    role: string
}) {
    const { isCollapsed } = useSidebar();

    return (
        <div className="flex min-h-screen bg-[#fafafa] dark:bg-[#050505] transition-colors selection:bg-blue-600/10">
            <Sidebar role={role} />

            <motion.div
                layout
                className="flex-1 flex flex-col min-w-0"
            >
                <Header />
                <main className="flex-1 p-3 md:p-4 overflow-y-auto animate-in fade-in zoom-in-95 duration-500">
                    <div className="max-w-[1600px] mx-auto space-y-3">
                        {children}
                    </div>
                </main>
                <Footer />
            </motion.div>
        </div>
    );
}
