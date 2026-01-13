"use client";

import { PageWrapper } from "~/components/layout/PageWrapper";
import { SharedDashboard } from "~/components/portals/SharedDashboard";

export default function MarketingHeadDashboard() {
    return (
        <PageWrapper role="MARKETING_HEAD">
            <SharedDashboard role="MARKETING_HEAD" />
        </PageWrapper>
    );
}
