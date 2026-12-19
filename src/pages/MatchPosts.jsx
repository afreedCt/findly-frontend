import React, { useCallback } from "react";
import UserHeader from "../components/UserHeader";
import { useParams } from "react-router-dom";
import GuestPageCards from "../components/GuestPageCards";
import { matchedPostsAPI } from "../server/allAPI";
import { useEffect } from "react";
import { useState } from "react";

const MatchPosts = () => {
  const { id: postId } = useParams();

  const [matchedPosts,setMatchedPosts]=useState([])
  // console.log(postId);
  // const user=JSON.parse(sessionStorage.getItem("user"))
  // const userPosts = dummyPosts.filter((p) => p.postedBy == user?.id);
  // const lostPost = dummyPosts.find((p) => p.id == postId);
  // const MatchedPosts = dummyPosts.filter(
  //   (p) =>
  //     (p.type == "found" &&
  //       p?.title
  //         .toLowerCase()
  //         .startsWith(lostPost.title.toLocaleLowerCase())) ||
  //     p.description
  //       .toLowerCase()
  //       .includes(lostPost.title.toLocaleLowerCase())
  // );
  // console.log("matched posts", MatchedPosts);

  const getMatchedPosts = useCallback(async () => {
    try {
      const token=sessionStorage.getItem("token")
      if(token){
        let reqHeader={
          authorization:`Bearer ${token}`
        }
        const res=await matchedPostsAPI(postId,reqHeader)
        console.log(res)
        setMatchedPosts(res.data.matches)
      }
    } catch (error) {
      console.log("error to get matched posts : ",error.message)
    }
  }, [postId]);

  useEffect(() => {
    getMatchedPosts();
  }, [getMatchedPosts]);
  return (
    <div className="commonBg">
      <UserHeader />

      <div className="page-shell"><div className="page-kicker">Smart suggestions</div><h1 className="page-heading mb-1">Matched Posts</h1><p className="page-subtitle mb-4">Potential matches based on your lost-item report.</p>
      <div className="posts-grid">
        {matchedPosts.length > 0 ? (
          <div className="posts-grid" style={{gridColumn:"1 / -1"}}>
            {matchedPosts.map((item, ind) => (
              <GuestPageCards key={ind} post={item} />
            ))}
          </div>
        ) : (
          <div className="empty-state">No matching posts were found yet.</div>
        )}
      </div></div>
    </div>
  );
};

export default MatchPosts;
