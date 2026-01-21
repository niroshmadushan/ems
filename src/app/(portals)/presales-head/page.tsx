"use client";

import { PageWrapper } from "~/components/layout/PageWrapper";
import { SharedDashboard } from "~/components/portals/SharedDashboard";

export default function PresalesHeadDashboard() {
    return (
        <PageWrapper role="PRESALES_HEAD">
            <SharedDashboard role="PRESALES_HEAD" />
        </PageWrapper>
    );
}
