import { withSeo } from "@/lib/seo";

// Title, description and canonical for this client-rendered page
export const metadata = withSeo("/franchise-partners", {
  title: "GRIP Franchise Partners | Business Networking Leaders",
  description:
    "Meet the GRIP franchise partners who lead and grow business networking chapters across regions, and find out how to become a partner yourself.",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
