"use client";

import { PageWrapper } from "~/components/layout/PageWrapper";
import { SharedDashboard } from "~/components/portals/SharedDashboard";

export default function ChanelHeadDashboard() {
    return (
        <PageWrapper role="CHANEL_HEAD">
            <SharedDashboard role="CHANEL_HEAD" />
        </PageWrapper>
    );
}
