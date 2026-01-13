"use client";

import { PageWrapper } from "~/components/layout/PageWrapper";
import { ProfileSettings } from "~/components/portals/ProfileSettings";

export default function BUHeadSettings() {
    return (
        <PageWrapper role="BU_HEAD">
            <ProfileSettings />
        </PageWrapper>
    );
}
