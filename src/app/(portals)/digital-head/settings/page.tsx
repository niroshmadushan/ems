"use client";

import { PageWrapper } from "~/components/layout/PageWrapper";
import { ProfileSettings } from "~/components/portals/ProfileSettings";

export default function DigitalHeadSettings() {
    return (
        <PageWrapper role="DIGITAL_HEAD">
            <ProfileSettings />
        </PageWrapper>
    );
}
