"use client";

import { PageWrapper } from "~/components/layout/PageWrapper";
import { ProfileSettings } from "~/components/portals/ProfileSettings";

export default function MHeadSettings() {
    return (
        <PageWrapper role="M_HEAD">
            <ProfileSettings />
        </PageWrapper>
    );
}
