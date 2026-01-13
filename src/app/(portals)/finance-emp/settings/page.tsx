"use client";

import { PageWrapper } from "~/components/layout/PageWrapper";
import { ProfileSettings } from "~/components/portals/ProfileSettings";

export default function FinanceEmpSettings() {
    return (
        <PageWrapper role="FINANCE_EMP">
            <ProfileSettings />
        </PageWrapper>
    );
}
