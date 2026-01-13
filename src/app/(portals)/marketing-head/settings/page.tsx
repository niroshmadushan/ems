"use client";

import { PageWrapper } from "~/components/layout/PageWrapper";
import { ProfileSettings } from "~/components/portals/ProfileSettings";

export default function MarketingHeadSettings() {
    return (
        <PageWrapper role="MARKETING_HEAD">
            <ProfileSettings />
        </PageWrapper>
    );
}
