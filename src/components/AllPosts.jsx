import React, { useContext, useState } from "react";
import GuestPageCards from "./GuestPageCards";
import UserHeader from "./UserHeader";
import CreatePostModal from "./CreatePostModal";
import { userContext } from "../context/ContextAPI";
import { Spinner } from "react-bootstrap";

const AllPosts = () => {
  const [postField, setPostField] = useState("");
  const { allPosts, user, loading } = useContext(userContext);
  // console.log(allPosts);

  return (
    <div className="commonBg">
      <UserHeader searchBar />
      <div className="page-shell"> 
        <div className="posts-toolbar">
          <div>
          <div className="page-kicker">Community board</div>
          <h1
            onClick={() => setPostField("")}
            style={{ cursor: "pointer" }}
            className="page-heading"
          >
            All Posts
          </h1>
          <p className="page-subtitle">Explore recent lost and found reports from your community.</p>
          </div>
          <CreatePostModal />
        </div>
        <div className="filter-pills">
          <button
            onClick={() => setPostField("lost")}
            className={`btn filter-pill ${postField === "lost" ? "btn-primary" : "btn-outline-primary"}`}
          >
            lost
          </button>
          <button
            onClick={() => setPostField("found")}
            className={`btn filter-pill ${postField === "found" ? "btn-primary" : "btn-outline-primary"}`}
          >
            found
          </button>
        </div>

        {/* </div> */}
        <div className="posts-grid">
          {loading ? (
            <div className="d-flex justify-content-center w-100 h-100 align-items-center mt-5">
              <Spinner animation="border" variant="primary" />
            </div>
          ) : !postField ? (
            allPosts
              .filter(
                (p) => p.postedBy?._id !== user._id 
              )
              .map((item, ind) => <GuestPageCards post={item} key={ind} />)
          ) : (
            allPosts
              .filter(
                (item) =>
                  item.postedBy._id !== user._id &&
                  item.type == postField &&
                  item.status == "active"
              ).length>0?
              allPosts
              .filter(
                (item) =>
                  item.postedBy._id !== user._id &&
                  item.type == postField &&
                  item.status == "active"
              ).map((item, ind) => <GuestPageCards post={item} key={ind} />)
              :
              <div className="empty-state">No {postField} posts are available right now.</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AllPosts;
