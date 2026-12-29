import React, { useContext, useState } from "react";
import Card from "react-bootstrap/Card";
import Button from "react-bootstrap/Button";
import { Link } from "react-router-dom";
import EditPostModal from "./EditPostModal";
import SERVER_URL from "../server/server";
import { userContext } from "../context/userContext";
import Modal from "react-bootstrap/Modal";
import { deletePostAPI, restorePostAPI } from "../server/allAPI";
import { toast } from "react-toastify";
import { Spinner } from "react-bootstrap";
import itemPlaceholder from "../assets/image-upload.png";

const GuestPageCards = ({ admin, post, myPost, report }) => {
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const { fetchAllPosts } = useContext(userContext);

  const handleDeletePost = async () => {
    setLoading(true);
    const token = sessionStorage.getItem("token");
    const reqHeader = token ? { authorization: `Bearer ${token}` } : {};
    try {
      const res = await deletePostAPI(post._id, reqHeader);
      toast.success(res.data.message);
      setShow(false);
      fetchAllPosts();
    } catch (error) {
      toast.error(error.message || "Could not delete this post");
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = async () => {
    setLoading(true);
    const token = sessionStorage.getItem("token");
    if (!token) return setLoading(false);
    try {
      await restorePostAPI(
        post._id,
        { status: "active" },
        { authorization: `Bearer ${token}` },
      );
      toast.success("Post restored");
      fetchAllPosts();
    } catch {
      toast.error("Could not restore this post");
    } finally {
      setLoading(false);
    }
  };

  const location =
    typeof post?.location === "string"
      ? post.location
      : post?.location?.city || "Location not provided";

  return (
    <>
      <Card data-aos="fade-up" className="post-card">
        <div className="post-card-media">
          <img
            src={
              post?.postImage
                ? `${SERVER_URL}/uploads/${post.postImage}`
                : itemPlaceholder
            }
            onError={(event) => {
              event.currentTarget.onerror = null;
              event.currentTarget.src = itemPlaceholder;
            }}
            alt={post?.title || "Posted item"}
          />
          <span
            className={`post-status ${post?.type === "lost" ? "lost" : "found"}`}
          >
            {post?.type || "post"}
          </span>
        </div>
        <Card.Body>
          <Card.Title>{post?.title || "Untitled post"}</Card.Title>
          <div className="d-flex gap-2 align-items-center mb-2">
            <span className="badge text-bg-light">
              {post?.category || "Other"}
            </span>
            {Number.isFinite(post?.score) && (
              <span
                className={`badge ${post.score >= 65 ? "text-bg-success" : post.score >= 35 ? "text-bg-warning" : "text-bg-secondary"}`}
              >
                {post.score >= 65
                  ? "Strong"
                  : post.score >= 35
                    ? "Possible"
                    : "Low"}{" "}
                match · {post.score}%
              </span>
            )}
          </div>
          <div className="post-card-meta">
            <span>
              <i className="fa-solid fa-location-dot"></i>
              {location}
            </span>
            <span>
              <i className="fa-regular fa-calendar"></i>
              {post?.date?.split("T")[0] || "Date not provided"}
            </span>
          </div>

          <div className="post-card-actions">
            {!admin && !report && post?.status === "active" && (
              <Link to={`/view-post/${post._id}`}>
                <Button variant="primary">
                  View post <i className="fa-solid fa-arrow-right ms-1"></i>
                </Button>
              </Link>
            )}
            {admin && post?.status === "active" && (
              <div className="card-action-icon">
                <EditPostModal post={post} />
              </div>
            )}
            {admin && post?.status === "active" && (
              <div onClick={() => setShow(true)} className="card-action-icon">
                <Button
                  className="w-100"
                  variant="danger"
                  aria-label="Delete post"
                >
                  <i className="fa-solid fa-trash"></i>
                </Button>
              </div>
            )}
            {admin && post?.status === "removed" && (
              <div>
                {loading ? (
                  <div className="d-flex justify-content-center">
                    <Spinner animation="border" variant="primary" />
                  </div>
                ) : (
                  <Button className="w-100" onClick={handleRestore}>
                    Restore post
                  </Button>
                )}
              </div>
            )}
            {myPost && (
              <div className="card-action-icon">
                <EditPostModal post={post} />
              </div>
            )}
            {myPost && (
              <div onClick={() => setShow(true)} className="card-action-icon">
                <Button
                  className="w-100"
                  variant="danger"
                  aria-label="Delete post"
                >
                  <i className="fa-solid fa-trash"></i>
                </Button>
              </div>
            )}
          </div>
          {myPost && post?.type === "lost" && (
            <Link
              to={`/match-posts/${post?._id}`}
              className="btn btn-outline-primary w-100 mt-2"
            >
              View matches
            </Link>
          )}
        </Card.Body>
      </Card>

      <Modal
        show={show}
        onHide={() => setShow(false)}
        backdrop="static"
        keyboard={false}
      >
        <Modal.Header closeButton>
          <Modal.Title>Delete post?</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          This post will no longer be visible to other users.
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShow(false)}>
            Cancel
          </Button>
          {loading ? (
            <Spinner animation="border" variant="primary" />
          ) : (
            <Button onClick={handleDeletePost} variant="danger">
              Delete
            </Button>
          )}
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default GuestPageCards;
