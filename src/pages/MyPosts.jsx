import React, { useContext } from "react";
import UserHeader from "../components/UserHeader";
import GuestPageCards from "../components/GuestPageCards";
import { userContext } from "../context/userContext";

const MyPosts = () => {
  // const user = JSON.parse(sessionStorage.getItem("user"));
  const { user, allPosts } = useContext(userContext);
  const userPosts = allPosts.filter((p) => p.postedBy._id === user?._id);
  console.log("userPosts", userPosts);
  return (
    <div className="commonBg">
      <UserHeader />
      <div className="page-shell">
        <div className="page-kicker">Your reports</div>
        <h1 className="page-heading mb-1">My Posts</h1>
        <p className="page-subtitle mb-4">
          Manage the lost and found reports you have shared.
        </p>
        <div className="posts-grid">
          {userPosts.length > 0 ? (
            userPosts.map((post, ind) => (
              <GuestPageCards key={ind} post={post} myPost />
            ))
          ) : (
            <div className="empty-state">You have not shared a post yet.</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MyPosts;
