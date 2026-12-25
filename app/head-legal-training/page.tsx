import type { Metadata } from "next";
import { withSeo } from "@/lib/seo";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumb from "@/components/Breadcrumb";
import SubNav from "@/components/SubNav";

export const metadata: Metadata = withSeo("/head-legal-training", {
  title: "Head – Legal & Training – GRIP India's 1st Digital Business Networking Forum",
  description: "GRIP Head of Legal and Training – leadership driving compliance and learning.",
  // Placeholder page: keep it out of search until the real profile is added
  robots: { index: false, follow: true },
});

export default function HeadLegalTraining() {
  return (
    <>
      <Header />
      <Breadcrumb title="Head – Legal & Training" />
      <SubNav pt="pt-60" />

      <section className="si__our__team__area pt-60 pb-120">
        <div className="container">
          <div className="row">
            <div className="col-lg-12 text-center pb-40">
              <h2 className="text-anime-style-3 as-h1">Head – Legal &amp; Training</h2>
              <p>
                Our legal and training leadership ensures every GRIP associate
                operates with full integrity, knowledge, and compliance.
              </p>
            </div>
          </div>
          <div className="row">
            <div className="col-lg-12">
              <div
                style={{
                  background: "#f5f5f5",
                  borderRadius: "12px",
                  padding: "40px",
                  textAlign: "center",
                }}
              >
                <p style={{ fontSize: "16px", color: "#666" }}>
                  The full profile will be added here soon. For legal or training
                  questions, please contact the GRIP team.
                </p>
                <a
                  href="/contact"
                  className="si__btn mt-15 d-inline-block"
                >
                  Contact GRIP
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
}
