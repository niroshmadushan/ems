"use client";

import { PageWrapper } from "~/components/layout/PageWrapper";
import { ProfileSettings } from "~/components/portals/ProfileSettings";

export default function ChanelHeadSettings() {
    return (
        <PageWrapper role="CHANEL_HEAD">
            <ProfileSettings />
        </PageWrapper>
    );
}
