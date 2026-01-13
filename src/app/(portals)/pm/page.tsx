"use client";

import { PageWrapper } from "~/components/layout/PageWrapper";
import { SharedDashboard } from "~/components/portals/SharedDashboard";

export default function PMDashboard() {
    return (
        <PageWrapper role="PM">
            <SharedDashboard role="PM" />
        </PageWrapper>
    );
}
