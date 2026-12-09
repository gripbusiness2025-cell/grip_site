import type { Metadata } from "next";
import Link from "next/link";
import { breadcrumbLd, withSeo } from "@/lib/seo";
import { formatDate, getAllPosts } from "@/lib/blog";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumb from "@/components/Breadcrumb";
import UnderlineSvg from "@/components/UnderlineSvg";
import JsonLd from "@/components/JsonLd";

export const metadata: Metadata = withSeo("/blog", {
  title: "GRIP Blog – Business Networking, Referrals & Growth Tips",
  description:
    "Guides on business networking in Chennai, building a referral network, networking events and franchising, from GRIP – The Business Forum.",
});

export default function BlogIndex() {
  const posts = getAllPosts();

  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "Home", path: "/" }, { name: "Blog", path: "/blog" }])} />
      <Header />
      <Breadcrumb title="Blog" />

      <section className="si__our__blog__area pb-120 pt-90">
        <div className="container">
          <div className="row">
            <div className="col-lg-12">
              <div className="si__section__title pb-40 text-center">
                <h5>
                  <i className="fa-regular fa-chevrons-left"></i> GRIP Blog{" "}
                  <i className="fa-regular fa-chevrons-right"></i>
                </h5>
                <h2 className="text-anime-style-3 as-h1">
                  Ideas to Grow Your Business Through{" "}
                  <span className="si__section__title__highlight">
                    Referrals <UnderlineSvg />
                  </span>
                </h2>
              </div>
            </div>
          </div>
          <div className="row">
            {posts.length === 0 ? (
              <div className="col-12 text-center py-5 text-muted">New articles are coming soon.</div>
            ) : (
              posts.map((post) => (
                <div key={post.slug} className="col-lg-4 col-md-6 mb-4">
                  <article className="si__our__blog__box grip__blog__card">
                    <div className="si__our__blog__thumb">
                      <div className="si__our__blog__thumb__inner">
                        <Link href={`/blog/${post.slug}`}>
                          <img src={post.image} alt={post.imageAlt} loading="lazy" />
                        </Link>
                      </div>
                    </div>
                    <div className="si__our__blog__inner">
                      <div className="si__our__blog__content">
                        <p className="grip__blog__meta">
                          <time dateTime={post.date}>{formatDate(post.date)}</time> · {post.readingMinutes} min read
                        </p>
                        <h3 className="grip__blog__card-title">
                          <Link className="si__our__blog__content__text" href={`/blog/${post.slug}`}>
                            {post.title}
                          </Link>
                        </h3>
                        <p>{post.description}</p>
                        <Link className="grip__blog__more" href={`/blog/${post.slug}`}>
                          Read article &rarr;
                        </Link>
                      </div>
                    </div>
                  </article>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
}
