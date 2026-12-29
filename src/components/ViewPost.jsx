import React, { useContext, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button, FloatingLabel, Form, Modal, Spinner } from "react-bootstrap";
import { toast } from "react-toastify";
import { userContext } from "../context/ContextAPI";
import SERVER_URL from "../server/server";
import { addClaimRequestAPI } from "../server/allAPI";
import ReportModal from "./ReportModal";
import ReportUser from "./ReportUser";
import UserHeader from "./UserHeader";
import itemPlaceholder from "../assets/image-upload.png";

const ViewPost = () => {
  const [show, setShow] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const { user, allPosts } = useContext(userContext);
  const { id } = useParams();
  const navigate = useNavigate();
  const post = allPosts.find((item) => item._id === id);
  const isOwner = user?._id === (post?.postedBy?._id || post?.postedBy);

  useEffect(() => {
    if (allPosts.length && !post) {
      toast.warning("That item could not be found");
      navigate("/all-posts");
    }
  }, [allPosts.length, navigate, post]);

  const handleSubmit = async () => {
    if (!message.trim()) {
      toast.warning("Please add a message with your claim");
      return;
    }
    setLoading(true);
    const token = sessionStorage.getItem("token");
    try {
      await addClaimRequestAPI({ postId: id, message: message.trim() }, token ? { authorization: `Bearer ${token}` } : {});
      toast.success("Claim request sent");
      setShow(false);
      setMessage("");
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not send your claim");
    } finally {
      setLoading(false);
    }
  };

  if (!post) {
    return <><UserHeader /><div className="detail-page"><div className="empty-state">Loading post details…</div></div></>;
  }

  return (
    <>
      <UserHeader />
      <main className="detail-page">
        <button type="button" className="back-button" onClick={() => navigate(-1)}><i className="fa-solid fa-arrow-left"></i> Back to posts</button>
        <section className="post-detail-card">
          <div className="row g-0">
            <div className="col-lg-6 detail-image-wrap">
              <img src={post.postImage ? `${SERVER_URL}/uploads/${post.postImage}` : itemPlaceholder} onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = itemPlaceholder; }} alt={post.title} />
            </div>
            <div className="col-lg-6 detail-content">
              <div className="detail-topline">
                <span className={`detail-type ${post.type === "lost" ? "post-status lost" : "post-status found"}`}>{post.type} item</span>
                {!isOwner && <ReportUser post={post} />}
              </div>
              <h1 className="detail-title">{post.title}</h1>
              <p className="detail-description">{post.description}</p>
              <div className="detail-meta">
                <div className="detail-meta-item"><span><i className="fa-solid fa-location-dot me-1"></i>Location</span><strong>{typeof post.location === "string" ? post.location : post.location?.city}</strong></div>
                <div className="detail-meta-item"><span><i className="fa-regular fa-calendar me-1"></i>Reported on</span><strong>{post.date?.split("T")[0]}</strong></div>
              </div>
              {!isOwner && <div className="detail-actions">
                <ReportModal post={post} />
                {post.type === "found" && <Button onClick={() => setShow(true)}>Claim this item <i className="fa-solid fa-arrow-right ms-1"></i></Button>}
              </div>}
            </div>
          </div>
        </section>
      </main>

      <Modal show={show} onHide={() => setShow(false)} centered>
        <Modal.Header closeButton><Modal.Title>Claim this item</Modal.Title></Modal.Header>
        <Modal.Body>
          <p className="text-muted small">Tell the finder why you believe this item is yours. Avoid sharing sensitive information.</p>
          <FloatingLabel controlId="claimMessage" label="Your message">
            <Form.Control as="textarea" style={{ minHeight: "130px" }} value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Your message" />
          </FloatingLabel>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="light" onClick={() => setShow(false)}>Cancel</Button>
          {loading ? <Spinner animation="border" variant="primary" /> : <Button onClick={handleSubmit}>Send claim</Button>}
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default ViewPost;
