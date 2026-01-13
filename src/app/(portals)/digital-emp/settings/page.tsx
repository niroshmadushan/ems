"use client";

import { PageWrapper } from "~/components/layout/PageWrapper";
import { ProfileSettings } from "~/components/portals/ProfileSettings";

export default function DigitalEmpSettings() {
    return (
        <PageWrapper role="DIGITAL_EMP">
            <ProfileSettings />
        </PageWrapper>
    );
}
