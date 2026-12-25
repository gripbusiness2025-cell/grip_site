import type { Metadata } from "next";
import { withSeo } from "@/lib/seo";
import HomePage from "@/components/HomePage";
import { fetchWebsiteEvents } from "@/lib/websiteEvents";

export const metadata: Metadata = withSeo("/", {
  title: "Business Networking in Chennai | GRIP Business Forum",
  description:
    "GRIP Forum is a business referral network in Chennai. Join a business networking group, meet local business owners every week and exchange quality referrals.",
});

export default async function Home() {
  const events = await fetchWebsiteEvents();
  return <HomePage events={events} />;
}
