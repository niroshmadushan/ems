"use client";

import { PageWrapper } from "~/components/layout/PageWrapper";
import { ProfileSettings } from "~/components/portals/ProfileSettings";

export default function SalesHeadSettings() {
    return (
        <PageWrapper role="SALES_HEAD">
            <ProfileSettings />
        </PageWrapper>
    );
}
