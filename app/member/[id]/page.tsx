import type { Metadata } from "next";
import { notFound } from "next/navigation";
import JsonLd from "@/components/JsonLd";
import MemberProfileClient, { type MemberProfile } from "./MemberProfileClient";
import { getAllMembers, isTestMember, phoneDigits, type MemberEntry } from "@/lib/members";
import { SITE_URL, breadcrumbLd, withSeo } from "@/lib/seo";

interface Props {
  params: Promise<{ id: string }>;
}

// Built on first visit, then cached and refreshed every 5 minutes
export const revalidate = 300;
export async function generateStaticParams() {
  return [];
}

async function findMember(id: string) {
  const all = await getAllMembers();
  // API unreachable: throw, so the last good copy of the page keeps being served
  // instead of a 404 that would remove the member from Google.
  if (!all) throw new Error("Member list is unavailable right now");
  return { all, member: all.find((m) => m._id === id) || null };
}

const clean = (s: string) => (s || "").replace(/\s+/g, " ").trim();
const titleCase = (s: string) => clean(s).toLowerCase().replace(/(^|[\s.(-])([a-z])/g, (_, a, b) => a + b.toUpperCase());
/** "CHENNAI T NAGAR ZONE" -> "Chennai T Nagar" */
const areaOf = (zone: string) => titleCase(zone).replace(/ Zone$/i, "");

function toProfile(m: MemberEntry): MemberProfile {
  const website = m.profileLink ? (/^https?:\/\//i.test(m.profileLink) ? m.profileLink : `https://${m.profileLink}`) : "";
  return {
    _id: m._id,
    name: clean(m.name),
    company: clean(m.company),
    role: m.role,
    email: m.email,
    phone: m.phone,
    photo: m.photo,
    companyLogo: null,
    address: "",
    city: "",
    state: "Tamilnadu",
    pincode: "",
    website,
    category: "",
    subCategory: m.role,
    chapter: m.chapterName,
    zone: m.zoneName,
    profileLink: website,
  };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const { member } = await findMember(id);
  if (!member) return { title: "Member not found | GRIP Business Forum", robots: { index: false } };

  const name = titleCase(member.name);
  const company = clean(member.company);
  const phone = phoneDigits(member.phone);
  const area = areaOf(member.zoneName);
  // The phone number comes early so it stays visible in the search result
  return withSeo(`/member/${id}`, {
    title: `${name}${phone ? ` – ${phone}` : ""} | ${company || `GRIP ${titleCase(member.chapterName)} Chapter`}`,
    description: `${phone ? `${phone} (+91 ${phone.slice(0, 5)} ${phone.slice(5)}) is the phone number of ${name}` : name}${
      company ? `${phone ? "," : " of"} ${company}` : ""
    }, ${area}. GRIP ${titleCase(member.chapterName)} Chapter member.`,
    ...(isTestMember(member) ? { robots: { index: false, follow: true } } : {}),
  });
}

export default async function MemberProfilePage({ params }: Props) {
  const { id } = await params;
  const { all, member } = await findMember(id);
  if (!member) notFound();

  const name = titleCase(member.name);
  const company = clean(member.company);
  const phone = phoneDigits(member.phone);
  const chapterName = `GRIP ${titleCase(member.chapterName)} Chapter`;
  const profile = toProfile(member);
  const pageUrl = `${SITE_URL}/member/${id}`;

  // Links between members of the same chapter help search engines find every profile
  const others = all.filter((m) => m._id !== id && m.chapterPath === member.chapterPath && !isTestMember(m));
  const related = others.map((m) => ({ id: m._id, name: titleCase(m.name), company: clean(m.company) }));

  return (
    <>
      <JsonLd
        data={[
          breadcrumbLd([
            { name: "Home", path: "/" },
            { name: titleCase(member.zoneName), path: `/${member.chapterPath.split("/")[1]}` },
            { name: chapterName, path: member.chapterPath },
            { name, path: `/member/${id}` },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "ProfilePage",
            url: pageUrl,
            mainEntity: {
              "@type": "Person",
              "@id": `${pageUrl}#person`,
              name,
              url: pageUrl,
              ...(phone ? { telephone: `+91${phone}` } : {}),
              ...(member.photo ? { image: member.photo } : {}),
              ...(profile.website ? { sameAs: [profile.website] } : {}),
              ...(company ? { worksFor: { "@type": "Organization", name: company, ...(phone ? { telephone: `+91${phone}` } : {}) } } : {}),
              memberOf: {
                "@type": "Organization",
                name: chapterName,
                url: `${SITE_URL}${member.chapterPath}`,
              },
            },
          },
        ]}
      />
      <MemberProfileClient
        member={profile}
        phone={phone}
        displayName={name}
        area={areaOf(member.zoneName)}
        chapterName={chapterName}
        chapterPath={member.chapterPath}
        related={related}
      />
    </>
  );
}
