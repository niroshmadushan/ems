"use client";

import { PageWrapper } from "~/components/layout/PageWrapper";
import { SharedDashboard } from "~/components/portals/SharedDashboard";

export default function MHeadDashboard() {
    return (
        <PageWrapper role="M_HEAD">
            <SharedDashboard role="M_HEAD" />
        </PageWrapper>
    );
}
