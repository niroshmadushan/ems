"use client";

import { PageWrapper } from "~/components/layout/PageWrapper";
import { ProfileSettings } from "~/components/portals/ProfileSettings";

export default function AdminSettingsPage() {
    return (
        <PageWrapper role="ADMIN">
            <ProfileSettings />
        </PageWrapper>
    );
}
