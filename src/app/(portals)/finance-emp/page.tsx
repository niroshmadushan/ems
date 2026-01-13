"use client";

import { PageWrapper } from "~/components/layout/PageWrapper";
import { SharedDashboard } from "~/components/portals/SharedDashboard";

export default function FinanceEmpDashboard() {
    return (
        <PageWrapper role="FINANCE_EMP">
            <SharedDashboard role="FINANCE_EMP" />
        </PageWrapper>
    );
}
