"use client";

import { PageWrapper } from "~/components/layout/PageWrapper";
import { ProfileSettings } from "~/components/portals/ProfileSettings";

export default function PMSettings() {
    return (
        <PageWrapper role="PM">
            <ProfileSettings />
        </PageWrapper>
    );
}
