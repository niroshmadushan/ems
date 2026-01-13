"use client";

import { PageWrapper } from "~/components/layout/PageWrapper";
import { SharedDashboard } from "~/components/portals/SharedDashboard";

export default function CLevelDashboard() {
    return (
        <PageWrapper role="CLEVEL">
            <SharedDashboard role="CLEVEL" />
        </PageWrapper>
    );
}
