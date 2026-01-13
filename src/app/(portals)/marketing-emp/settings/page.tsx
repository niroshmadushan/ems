"use client";

import { PageWrapper } from "~/components/layout/PageWrapper";
import { ProfileSettings } from "~/components/portals/ProfileSettings";

export default function MarketingEmpSettings() {
    return (
        <PageWrapper role="MARKETING_EMP">
            <ProfileSettings />
        </PageWrapper>
    );
}
