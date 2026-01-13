"use client";

import { PageWrapper } from "~/components/layout/PageWrapper";
import { SharedDashboard } from "~/components/portals/SharedDashboard";

export default function BUHeadDashboard() {
    return (
        <PageWrapper role="BU_HEAD">
            <SharedDashboard role="BU_HEAD" />
        </PageWrapper>
    );
}
