"use client";

import { PageWrapper } from "~/components/layout/PageWrapper";
import { SharedDashboard } from "~/components/portals/SharedDashboard";

export default function FinanceHeadDashboard() {
    return (
        <PageWrapper role="FINANCE_HEAD">
            <SharedDashboard role="FINANCE_HEAD" />
        </PageWrapper>
    );
}
