"use client";

import { PageWrapper } from "~/components/layout/PageWrapper";
import { SharedDashboard } from "~/components/portals/SharedDashboard";

export default function ChanelEmpDashboard() {
    return (
        <PageWrapper role="CHANEL_EMP">
            <SharedDashboard role="CHANEL_EMP" />
        </PageWrapper>
    );
}
