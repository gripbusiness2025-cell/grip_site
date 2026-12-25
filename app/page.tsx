import type { Metadata } from "next";
import { withSeo } from "@/lib/seo";
import HomePage from "@/components/HomePage";
import { fetchWebsiteEvents } from "@/lib/websiteEvents";

export const metadata: Metadata = withSeo("/", {
  title: "GRIP | Referral & Business Networking Forum in Tamil Nadu",
  description:
    "GRIP is a business referral forum in Chennai, Tamil Nadu. Join a business networking group, meet local business owners weekly and exchange quality referrals.",
});

export default async function Home() {
  const events = await fetchWebsiteEvents();
  return <HomePage events={events} />;
}
