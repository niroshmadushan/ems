"use client";

import { PageWrapper } from "~/components/layout/PageWrapper";
import { SharedDashboard } from "~/components/portals/SharedDashboard";

export default function MarketingEmpDashboard() {
    return (
        <PageWrapper role="MARKETING_EMP">
            <SharedDashboard role="MARKETING_EMP" />
        </PageWrapper>
    );
}
