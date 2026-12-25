import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LOGO_URL, SITE_URL, breadcrumbLd, withSeo } from "@/lib/seo";
import { formatDate, getAllPosts, getPost } from "@/lib/blog";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumb from "@/components/Breadcrumb";
import JsonLd from "@/components/JsonLd";

interface Props {
  params: Promise<{ slug: string }>;
}

// Every post is built as a static page; unknown slugs return a real 404
export const dynamicParams = false;

export function generateStaticParams() {
  return getAllPosts().map((p) => ({ slug: p.slug }));
}

const absolute = (src: string) => (src.startsWith("http") ? src : `${SITE_URL}${src}`);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};
  return withSeo(`/blog/${post.slug}`, {
    title: `${post.title} | GRIP Blog`,
    description: post.description,
    keywords: post.tags,
    authors: [{ name: post.author }],
    openGraph: {
      title: post.title,
      description: post.description,
      url: `/blog/${post.slug}`,
      type: "article",
      publishedTime: post.date,
      modifiedTime: post.updated || post.date,
      images: [{ url: absolute(post.image), alt: post.imageAlt }],
    },
  });
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  const recent = getAllPosts().filter((p) => p.slug !== post.slug).slice(0, 4);
  const url = `${SITE_URL}/blog/${post.slug}`;

  return (
    <>
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            headline: post.title,
            description: post.description,
            image: [absolute(post.image)],
            datePublished: post.date,
            dateModified: post.updated || post.date,
            author: { "@type": "Organization", name: post.author, url: SITE_URL },
            publisher: { "@type": "Organization", name: "GRIP", logo: { "@type": "ImageObject", url: LOGO_URL } },
            mainEntityOfPage: { "@type": "WebPage", "@id": url },
            keywords: post.tags.join(", "),
          },
          breadcrumbLd([
            { name: "Home", path: "/" },
            { name: "Blog", path: "/blog" },
            { name: post.title, path: `/blog/${post.slug}` },
          ]),
        ]}
      />
      <Header />
      <Breadcrumb title={post.title} />

      <section className="si__blog__details__area">
        <div className="container">
          <div className="row">
            <div className="col-lg-8">
              <article className="grip__blog__article">
                <div className="si__blog__details__thumb">
                  <img src={post.image} alt={post.imageAlt} />
                </div>
                <p className="grip__blog__meta">
                  <i className="fa-regular fa-calendar"></i> <time dateTime={post.date}>{formatDate(post.date)}</time>
                  {"  ·  "}
                  <i className="fa-regular fa-user"></i> {post.author}
                  {"  ·  "}
                  {post.readingMinutes} min read
                </p>
                <div className="grip__blog__body" dangerouslySetInnerHTML={{ __html: post.html }} />

                {post.tags.length > 0 && (
                  <ul className="grip__blog__tags" aria-label="Topics">
                    {post.tags.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                )}

                <div className="grip__blog__cta">
                  <h2>Want referrals like these for your business?</h2>
                  <p>Visit a GRIP chapter meeting as a guest and see how structured referral networking works.</p>
                  <Link href="/enquiry" className="si__btn">
                    Become an Associate
                  </Link>
                  <Link href="/upcoming-events" className="grip__blog__more" style={{ marginLeft: 20 }}>
                    See upcoming events &rarr;
                  </Link>
                </div>
              </article>
            </div>

            <div className="col-lg-4">
              <aside className="si__blog__details__sidebar">
                {recent.length > 0 && (
                  <div className="si__blog__details__widget mb-4">
                    <h6>More from the blog</h6>
                    <ul className="grip__blog__recent">
                      {recent.map((p) => (
                        <li key={p.slug}>
                          <Link href={`/blog/${p.slug}`}>{p.title}</Link>
                          <span>{formatDate(p.date)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                <div className="si__blog__details__widget">
                  <h6>Join GRIP</h6>
                  <p style={{ marginTop: 14 }}>
                    India&apos;s digital referral networking forum, with regular chapter meetings, a mentor for every
                    chapter and the GRIP app to track every referral.
                  </p>
                  <Link href="/enquiry" className="si__btn" style={{ marginTop: 10 }}>
                    Enquire now
                  </Link>
                </div>
              </aside>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
}
