import { REVALIDATE_SECONDS } from "@/lib/seo";

/*
 * Chapter + member data for a chapter page. Moved here from
 * app/api/chapter-members/route.ts so server pages can render the member
 * list into the HTML (for search engines) while the API route keeps working.
 *
 * IMPORTANT: fetches must use `next: { revalidate }` to match
 * app/[zone]/[chapter]/layout.tsx (`export const revalidate = 300`).
 * Using `cache: "no-store"` here causes a runtime Internal Server Error.
 */

const PROD   = "https://api.gripforum.com/api";
const LOCAL  = "http://127.0.0.1:4002/api";
const IMAGE_URL = "https://api.gripforum.com/api/public";

/** Only query local backend when explicitly opted in via GRIP_USE_LOCAL_API=1 or GRIP_API_BASE; avoids Next.js fetch-cache serving stale 127.0.0.1 snapshots when local server is stopped. */
const API_BASES = [
  ...(process.env.GRIP_USE_LOCAL_API === "1" || process.env.GRIP_API_BASE
    ? [process.env.GRIP_API_BASE || LOCAL]
    : []),
  process.env.GRIP_API_BASE_PROD || PROD,
].filter((v, i, a) => v && a.indexOf(v) === i);

async function tryFetch(paths: string[]): Promise<Response | null> {
  for (const url of paths) {
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 4000);
      const res = await fetch(url, {
        signal: ctrl.signal,
        next: { revalidate: REVALIDATE_SECONDS },
      });
      clearTimeout(t);
      if (res.ok) return res;
    } catch { /* try next */ }
  }
  return null;
}

function backends(...path: string[]) {
  return path.flatMap((p) => API_BASES.map((base) => `${base}${p}`));
}

function slugify(s: string) {
  return (s || "").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

function isMemberRecordActive(m: any): boolean {
  if (!m || typeof m !== "object") return false;
  if (m.isDelete !== undefined && Number(m.isDelete) === 1) return false;
  if (m.isActive !== undefined && Number(m.isActive) !== 1 && m.isActive !== true) return false;
  if (m.status !== undefined && String(m.status).trim() !== "") {
    if (String(m.status).toLowerCase().trim() !== "active") return false;
  }
  return true;
}

export type ChapterMembersResult = {
  members: any[];
  total: number;
  chapterInfo: any | null;
  /** true = chapter matched, false = API answered but no such chapter, null = API unreachable */
  found: boolean | null;
};

export async function getChapterMembers(chapterSlug: string, zoneSlug: string): Promise<ChapterMembersResult> {
  try {
    // ── 1. Find chapter by name slug via the PUBLIC mobile endpoint ────────
    const listRes = await tryFetch(
      backends(`/mobile/chapters/list?search=${encodeURIComponent(chapterSlug)}&limit=50`)
    );
    if (!listRes) {
      return { members: [], total: 0, chapterInfo: null, found: null };
    }

    const listJson = await listRes.json();
    const chapters: any[] = listJson.data || [];

    // Match by slugified name (+ zone if provided)
    let matched = chapters.find(
      (c: any) =>
        slugify(c.chapterName) === chapterSlug &&
        slugify(c.zoneId?.zoneName || "") === zoneSlug
    ) || chapters.find((c: any) => slugify(c.chapterName) === chapterSlug);

    if (!matched) {
      return { members: [], total: 0, chapterInfo: null, found: false };
    }

    const chapterId = matched._id;

    // ── 2. Fetch head table members (with roles) + all members in parallel ─
    const [headRes, chapterRes] = await Promise.all([
      tryFetch(backends(`/mobile/chapters/headTableMembers/${chapterId}`)),
      tryFetch(backends(`/admin/chapters/${chapterId}`)),
    ]);

    const headJson    = headRes    ? await headRes.json()    : { data: [] };
    const chapterJson = chapterRes ? await chapterRes.json() : { data: null };

    const chapterDetail = chapterJson.data || {};

    // ── 3. Also try new public endpoint if available ───────────────────────
    let headTableRoles: any[] = [];
    let associateList: any[] = [];

    let bgImage: { docPath: string; docName: string } | null = null;
    let memberLinks: { memberId: string; profileLink: string }[] = [];
    let publicOk = false;

    try {
      const pubRes = await tryFetch(
        backends(`/public/chapters/by-slug?chapter=${encodeURIComponent(chapterSlug)}&zone=${encodeURIComponent(zoneSlug)}`)
      );
      if (pubRes) {
        const pubJson = await pubRes.json();
        if (pubJson.success) {
          publicOk = true;
          headTableRoles = pubJson.headTable  || [];
          associateList  = pubJson.associates || [];
          bgImage        = pubJson.chapterInfo?.bgImage || null;
          memberLinks    = pubJson.chapterInfo?.memberLinks || [];
        }
      }
    } catch {
      // public endpoint not deployed yet — fall through to legacy data
    }

    // Neither member source answered: report "unreachable", not "no members"
    if (!publicOk && !chapterRes) {
      return { members: [], total: 0, chapterInfo: null, found: null };
    }

    // ── 4. Normalise members ───────────────────────────────────────────────
    const photoUrl = (img: any) =>
      img?.docPath && img?.docName
        ? `${IMAGE_URL}/${img.docPath}/${img.docName}`
        : null;

    const linkMap: Record<string, string> = {};
    if (Array.isArray(memberLinks)) {
      memberLinks.forEach((item: any) => {
        const mid = String(item.memberId || item.id || item._id || "").trim();
        const link = (item.profileLink || item.link || item.url || "").trim();
        if (mid && link) {
          linkMap[mid] = link;
        }
      });
    }

    // Authoritative active member IDs from /admin/chapters/:id (excludes status:"decline"/inactive/deleted)
    const activeMemberIds: Set<string> | null = Array.isArray(chapterDetail.members)
      ? new Set(
          chapterDetail.members
            .filter(isMemberRecordActive)
            .map((m: any) => String(m.id || m._id || m.memberId || "").trim())
            .filter(Boolean)
        )
      : null;

    const isAllowedActiveMember = (m: any) => {
      if (!isMemberRecordActive(m)) return false;
      if (!activeMemberIds) return true;
      const id = String(m.id || m._id || m.memberId || "").trim();
      return Boolean(id) && activeMemberIds.has(id);
    };

    let members: any[] = [];

    if (headTableRoles.length || associateList.length) {
      // New public endpoint available — filter against active chapter members
      const activeHeadTable = headTableRoles.filter(isAllowedActiveMember);
      const activeAssociates = associateList.filter(isAllowedActiveMember);

      const seenIds = new Set<string>();
      const norm = (arr: any[], defaultRole: string) =>
        arr
          .map((m: any) => {
            const id = String(m.id || m._id || m.memberId || "").trim();
            const link = m.profileLink || linkMap[id] || "";
            const role = m.role || m.roleName || m.position || m.chapterRole || defaultRole;
            return {
              _id: id,
              name: m.name || "—",
              role,
              chapterRole: role,
              company: m.company || m.companyName || "",
              email: m.email || "",
              phone: m.phone || m.mobileNumber || "",
              photo: photoUrl(m.profileImage),
              profileLink: link,
              isTeamHead: !!m.isTeamHead,
            };
          })
          .filter((m) => {
            if (!m._id || seenIds.has(m._id)) return false;
            seenIds.add(m._id);
            return true;
          });

      members = [...norm(activeHeadTable, "Head Team"), ...norm(activeAssociates, "Associate")];

      // Enrich isTeamHead from mobile headTableMembers if public payload omitted it
      const headUsers: any[] = (headJson.data || []).filter(isAllowedActiveMember);
      if (headUsers.length) {
        const headFlag = new Map(
          headUsers.map((u: any) => [String(u.id || u._id), !!u.isTeamHead])
        );
        members = members.map((m) => ({
          ...m,
          isTeamHead: m.isTeamHead || headFlag.get(String(m._id)) || false,
        }));
      }
    } else {
      // Legacy fallback: headTableUsers + active chapter members
      const headUsers: any[] = (headJson.data || []).filter(isAllowedActiveMember);
      const allMembers: any[] = (chapterDetail.members || []).filter(isMemberRecordActive);

      const headIds   = new Set(headUsers.map((u: any) => String(u.id || u._id)).filter(id => id !== "undefined"));
      const headNames = new Set(headUsers.map((u: any) => (u.name || "").toLowerCase().trim()));

      const headMapped = headUsers.map((u: any, i: number) => {
        const id = String(u.id || u._id || `head-${i}`);
        const link = u.profileLink || linkMap[id] || "";
        const role = u.roleName || u.position || u.role || u.chapterRole || "Head Team";
        return {
          _id: id,
          name: u.name || "—",
          role,
          chapterRole: role,
          company: u.companyName || "",
          email: u.email || "",
          phone: u.mobileNumber || "",
          photo: photoUrl(u.profileImage),
          profileLink: link,
          isTeamHead: !!u.isTeamHead,
        };
      });

      const restMapped = allMembers
        .filter((m: any) => {
          const id   = String(m.id || m._id);
          const name = (m.name || "").toLowerCase().trim();
          return !headIds.has(id) && !headNames.has(name);
        })
        .map((m: any, i: number) => {
          const id = String(m.id || m._id || `member-${i}`);
          const link = m.profileLink || linkMap[id] || "";
          const role = m.roleName || m.role || m.chapterRole || "Associate";
          return {
            _id: id,
            name: m.name || "—",
            role,
            chapterRole: role,
            company: m.companyName || "",
            email: m.email || "",
            phone: m.mobileNumber || "",
            photo: photoUrl(m.profileImage),
            profileLink: link,
          };
        });

      members = [...headMapped, ...restMapped];
    }

    // ── 5. Chapter info ────────────────────────────────────────────────────
    const bgImageUrl = bgImage?.docPath && bgImage?.docName
      ? `${IMAGE_URL}/${bgImage.docPath}/${bgImage.docName}`
      : null;

    const activeIdSet = new Set(members.map((m) => String(m._id)));
    const filteredMemberLinks = Array.isArray(memberLinks)
      ? memberLinks.filter((item: any) =>
          activeIdSet.has(String(item.memberId || item.id || item._id || "").trim())
        )
      : [];

    const chapterInfo = {
      name:            matched.chapterName,
      weekday:         matched.weekday || chapterDetail.weekday || "",
      zone:            matched.zoneId?.zoneName || "",
      stateName:       matched.stateName || "",
      venue:           matched.venue || matched.stateName || "",
      meetingTime:     matched.meetingTime || "7:00 AM",
      totalAssociates: members.length,
      bgImageUrl,
      memberLinks:     filteredMemberLinks,
    };

    return { members, total: chapterInfo.totalAssociates, chapterInfo, found: true };

  } catch (err) {
    console.error("chapter-members error:", err);
    return { members: [], total: 0, chapterInfo: null, found: null };
  }
}
