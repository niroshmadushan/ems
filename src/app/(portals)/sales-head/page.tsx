"use client";

import { PageWrapper } from "~/components/layout/PageWrapper";
import { SharedDashboard } from "~/components/portals/SharedDashboard";

export default function SalesHeadDashboard() {
    return (
        <PageWrapper role="SALES_HEAD">
            <SharedDashboard role="SALES_HEAD" />
        </PageWrapper>
    );
}
