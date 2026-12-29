import React, { useContext } from "react";
import GuestPageCards from "./GuestPageCards";
import AdminHeader from "./AdminHeader";
import { userContext } from "../context/userContext";
import { Spinner } from "react-bootstrap";
const AdminAllPosts = () => {
  const { allPosts, loading } = useContext(userContext);
  return (
    <div className="dashboard">
      <AdminHeader />
      <div className="page-shell">
        <div className="page-kicker">Administration</div>
        <h1 className="page-heading mb-4">All Posts</h1>
        {loading ? (
          <div className="d-flex justify-content-center mx-4">
            <Spinner animation="border" variant="primary" />
          </div>
        ) : (
          <div className="posts-grid">
            {allPosts?.map((item) => (
              <GuestPageCards admin post={item} key={item?._id} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminAllPosts;
