"use client";

import { PageWrapper } from "~/components/layout/PageWrapper";
import { ProfileSettings } from "~/components/portals/ProfileSettings";

export default function FinanceHeadSettings() {
    return (
        <PageWrapper role="FINANCE_HEAD">
            <ProfileSettings />
        </PageWrapper>
    );
}
