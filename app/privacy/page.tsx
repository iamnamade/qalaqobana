import type { Metadata } from "next";

import { SiteFrame } from "@/components/layout/site-frame";
import { PlaceholderPage } from "@/components/shared/placeholder-page";

export const metadata: Metadata = {
  title: "კონფიდენციალურობა",
};

export default function PrivacyPage() {
  return (
    <SiteFrame>
      <PlaceholderPage
        eyebrow="დოკუმენტი მალე"
        title="კონფიდენციალურობის გვერდი შემდეგ ფაზაში დაემატება"
        description="აქ განთავსდება მონაცემების დამუშავების წესები, ანგარიშის უსაფრთხოების განმარტებები და პლატფორმის კონფიდენციალურობის ტექსტი."
      />
    </SiteFrame>
  );
}
