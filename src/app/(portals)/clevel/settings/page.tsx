"use client";

import { PageWrapper } from "~/components/layout/PageWrapper";
import { ProfileSettings } from "~/components/portals/ProfileSettings";

export default function CLevelSettings() {
    return (
        <PageWrapper role="CLEVEL">
            <ProfileSettings />
        </PageWrapper>
    );
}
