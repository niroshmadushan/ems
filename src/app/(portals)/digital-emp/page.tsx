"use client";

import { PageWrapper } from "~/components/layout/PageWrapper";
import { SharedDashboard } from "~/components/portals/SharedDashboard";

export default function DigitalEmpDashboard() {
    return (
        <PageWrapper role="DIGITAL_EMP">
            <SharedDashboard role="DIGITAL_EMP" />
        </PageWrapper>
    );
}
