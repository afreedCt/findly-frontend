import React, { useState } from "react";
import { FloatingLabel, Spinner } from "react-bootstrap";
import Form from "react-bootstrap/Form";
import { sendContactMailAPI } from "../server/allAPI";
import { toast } from "react-toastify";

const Contact = ({ contactRef }) => {
  const [contactData, setContactData] = useState({ username: "", email: "", message: "" });
  const [loading, setLoading] = useState(false);

  const updateField = (field) => (event) => setContactData({ ...contactData, [field]: event.target.value });
  const handleSubmit = async (event) => {
    event.preventDefault();
    const { username, email, message } = contactData;
    if (!username || !email || !message) return toast.info("Please complete every field");
    setLoading(true);
    try {
      const res = await sendContactMailAPI(contactData);
      toast.success(res.data.message);
      setContactData({ username: "", email: "", message: "" });
    } catch (error) {
      toast.error(error.response?.data?.message || "We could not send your message");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section ref={contactRef} className="contact-section">
      <div className="contact-orb contact-orb-one"></div><div className="contact-orb contact-orb-two"></div>
      <div className="container position-relative">
        <div className="row justify-content-center">
          <div className="col-lg-10">
            <div className="contact-card row g-0">
              <div className="col-md-5 contact-intro">
                <span className="hero-eyebrow"><i className="fa-regular fa-paper-plane"></i> We are here to help</span>
                <h2>Have a question?</h2>
                <p>Send us a message and our team will get back to you as soon as possible.</p>
                <div className="contact-detail"><i className="fa-solid fa-shield-heart"></i><span>A safer lost and found community.</span></div>
              </div>
              <div className="col-md-7 contact-form-wrap">
                <div className="page-kicker">Get in touch</div><h2>Let’s start a conversation</h2>
                <form onSubmit={handleSubmit} className="mt-4">
                  <FloatingLabel controlId="contactName" label="Your name" className="mb-3">
                    <Form.Control required value={contactData.username} onChange={updateField("username")} type="text" placeholder="Your name" />
                  </FloatingLabel>
                  <FloatingLabel controlId="contactEmail" label="Email address" className="mb-3">
                    <Form.Control required value={contactData.email} onChange={updateField("email")} type="email" placeholder="Email address" />
                  </FloatingLabel>
                  <FloatingLabel controlId="contactMessage" label="How can we help?" className="mb-4">
                    <Form.Control required value={contactData.message} onChange={updateField("message")} as="textarea" style={{ minHeight: "126px" }} placeholder="How can we help?" />
                  </FloatingLabel>
                  <button type="submit" disabled={loading} className="btn btn-primary contact-submit">
                    {loading ? <Spinner size="sm" animation="border" /> : <>Send message <i className="fa-solid fa-arrow-right ms-1"></i></>}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
