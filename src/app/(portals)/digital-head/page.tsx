"use client";

import { PageWrapper } from "~/components/layout/PageWrapper";
import { SharedDashboard } from "~/components/portals/SharedDashboard";

export default function DigitalHeadDashboard() {
    return (
        <PageWrapper role="DIGITAL_HEAD">
            <SharedDashboard role="DIGITAL_HEAD" />
        </PageWrapper>
    );
}
