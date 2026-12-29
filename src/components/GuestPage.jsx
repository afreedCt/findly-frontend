import React, { useContext, useRef } from "react";
import Header from "./Header";
import GuestPageCards from "./GuestPageCards";
import { Link } from "react-router-dom";
import Contact from "./Contact";
import { userContext } from "../context/userContext";

const faqs = [
  [
    "What is Findly?",
    "Findly is a community space for reporting lost and found items, connecting with others, and reclaiming belongings safely.",
  ],
  [
    "Is this service free?",
    "Yes. Creating a lost or found report is completely free.",
  ],
  [
    "How do I report an item?",
    "Create a post, add a clear photo and details such as the location and date, then publish it for the community.",
  ],
  [
    "How can I claim an item?",
    "Open the relevant found-item post and send a claim message. The finder can then review your request.",
  ],
  [
    "Is my information safe?",
    "Only the information needed to make a connection is shown. Sensitive information remains private.",
  ],
];

const GuestPage = () => {
  const { guestPosts } = useContext(userContext);
  const faqRef = useRef(null);
  const contactRef = useRef(null);
  const scrollToSection = (ref) =>
    ref.current?.scrollIntoView({ behavior: "smooth" });

  return (
    <main>
      <div className="landing-hero">
        <div className="guest-header">
          <Header
            onAboutClick={() => scrollToSection(faqRef)}
            onContactClick={() => scrollToSection(contactRef)}
          />
        </div>
        <span className="hero-eyebrow">
          <i className="fa-solid fa-sparkles"></i> A kinder way to reconnect
        </span>
        <h1>Lost something? Let’s bring it home.</h1>
        <p>
          Findly makes it simple to share lost and found items with people who
          want to help.
        </p>
        <div className="hero-actions">
          <Link to="/all-posts" className="btn btn-light">
            Browse items <i className="fa-solid fa-arrow-right ms-1"></i>
          </Link>
          <Link to="/register" className="btn btn-outline-light">
            Join Findly
          </Link>
        </div>
      </div>

      <section className="landing-section container">
        <div className="row g-3 text-center">
          <div className="col-md-4">
            <article className="card h-100 p-4">
              <h2 className="h4">1. Share a clear report</h2>
              <p className="mb-0">
                Describe what was lost or found and where, keeping private proof
                to yourself.
              </p>
            </article>
          </div>
          <div className="col-md-4">
            <article className="card h-100 p-4">
              <h2 className="h4">2. Review possible matches</h2>
              <p className="mb-0">
                Browse community reports and check suggested matches as leads,
                not proof.
              </p>
            </article>
          </div>
          <div className="col-md-4">
            <article className="card h-100 p-4">
              <h2 className="h4">3. Return it safely</h2>
              <p className="mb-0">
                Verify ownership privately, coordinate in Findly, and confirm
                the handoff together.
              </p>
            </article>
          </div>
        </div>
      </section>

      <section className="landing-section">
        <div className="landing-posts">
          <div className="section-heading">
            <div>
              <div className="page-kicker">Community updates</div>
              <h2>Latest reports</h2>
              <p>A few items that could use the community’s attention.</p>
            </div>
            <Link to="/all-posts" className="btn btn-outline-primary">
              See all posts
            </Link>
          </div>
          <div className="posts-grid">
            {guestPosts?.slice(0, 4).map((post) => (
              <GuestPageCards key={post._id} post={post} />
            ))}
            {!guestPosts?.length && (
              <div className="empty-state">
                No posts have been shared yet. Check back soon.
              </div>
            )}
          </div>
        </div>
      </section>

      <section ref={faqRef} className="landing-section landing-section-alt">
        <div className="container" style={{ maxWidth: "900px" }}>
          <div className="text-center mb-4">
            <div className="page-kicker">Need help?</div>
            <h2 className="fw-bold">Frequently asked questions</h2>
          </div>
          <div className="accordion" id="faqAccordion">
            {faqs.map(([question, answer], index) => (
              <div className="accordion-item" key={question}>
                <h2 className="accordion-header">
                  <button
                    className={`accordion-button ${index ? "collapsed" : ""}`}
                    type="button"
                    data-bs-toggle="collapse"
                    data-bs-target={`#faq-${index}`}
                  >
                    {question}
                  </button>
                </h2>
                <div
                  id={`faq-${index}`}
                  className={`accordion-collapse collapse ${index ? "" : "show"}`}
                  data-bs-parent="#faqAccordion"
                >
                  <div className="accordion-body text-muted">{answer}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Contact contactRef={contactRef} />
    </main>
  );
};

export default GuestPage;
