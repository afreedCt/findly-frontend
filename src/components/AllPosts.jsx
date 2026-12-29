import { useCallback, useContext, useEffect, useRef, useState } from "react";
import { Button, Form, Spinner } from "react-bootstrap";
import GuestPageCards from "./GuestPageCards";
import UserHeader from "./UserHeader";
import CreatePostModal from "./CreatePostModal";
import { userContext } from "../context/userContext";
import { getAllPostsAPI } from "../server/allAPI";

const categories = [
  "Electronics",
  "Documents",
  "Accessories",
  "Wallets and bags",
  "Clothing",
  "Keys",
  "Pets",
  "Vehicles",
  "Other",
];
export default function AllPosts() {
  const { user, searchData } = useContext(userContext);
  const [type, setType] = useState("");
  const [category, setCategory] = useState("");
  const [location, setLocation] = useState("");
  const [posts, setPosts] = useState([]);
  const [cursor, setCursor] = useState(null);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [resetKey, setResetKey] = useState(0);
  const sentinel = useRef(null);
  const generation = useRef(0);
  const busy = useRef(false);
  const fetchPage = useCallback(
    async (nextCursor, replace = false) => {
      if (busy.current && !replace) return;
      const requestGeneration = replace
        ? ++generation.current
        : generation.current;
      busy.current = true;
      setLoading(true);
      setError("");
      try {
        const token = sessionStorage.getItem("token");
        const { data } = await getAllPostsAPI(
          searchData,
          token ? { authorization: `Bearer ${token}` } : {},
          { type, category, location, cursor: nextCursor || "", limit: 16 },
        );
        if (requestGeneration !== generation.current) return;
        setPosts((current) => {
          const combined = replace
            ? data.posts || []
            : [...current, ...(data.posts || [])];
          return [
            ...new Map(
              combined.map((post) => [String(post._id), post]),
            ).values(),
          ];
        });
        setCursor(data.nextCursor || null);
        setHasMore(Boolean(data.hasMore));
      } catch (requestError) {
        if (requestGeneration === generation.current)
          setError(
            requestError.response?.data?.message ||
              "Could not load reports. Check your connection and retry.",
          );
      } finally {
        if (requestGeneration === generation.current) {
          busy.current = false;
          setLoading(false);
        }
      }
    },
    [searchData, type, category, location],
  );
  useEffect(() => {
    setPosts([]);
    setCursor(null);
    setHasMore(true);
    busy.current = false;
    fetchPage(null, true);
  }, [fetchPage, resetKey]);
  useEffect(() => {
    const target = sentinel.current;
    if (!target || !hasMore || loading || error) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !busy.current) fetchPage(cursor, false);
      },
      { rootMargin: "500px 0px" },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [cursor, error, fetchPage, hasMore, loading, posts.length]);
  const change = (setter) => (event) => {
    setter(event.target.value);
    setResetKey((key) => key + 1);
  };
  const clear = () => {
    setType("");
    setCategory("");
    setLocation("");
    setResetKey((key) => key + 1);
  };
  const visiblePosts = posts.filter(
    (post) => !user || String(post.postedBy?._id) !== String(user._id),
  );
  return (
    <div className="commonBg">
      <UserHeader searchBar />
      <main className="page-shell">
        <div className="posts-toolbar">
          <div>
            <div className="page-kicker">Community board</div>
            <h1 className="page-heading">Lost and found reports</h1>
            <p className="page-subtitle">
              Search public reports and connect safely with your community.
            </p>
          </div>
          {user && <CreatePostModal />}
        </div>
        <div className="d-flex gap-2 flex-wrap mb-3">
          <Button
            variant={!type ? "primary" : "outline-primary"}
            onClick={() => {
              setType("");
              setResetKey((key) => key + 1);
            }}
          >
            All
          </Button>
          <Button
            variant={type === "lost" ? "primary" : "outline-primary"}
            onClick={() => {
              setType("lost");
              setResetKey((key) => key + 1);
            }}
          >
            Lost
          </Button>
          <Button
            variant={type === "found" ? "primary" : "outline-primary"}
            onClick={() => {
              setType("found");
              setResetKey((key) => key + 1);
            }}
          >
            Found
          </Button>
          <Form.Select
            aria-label="Filter by category"
            className="w-auto"
            value={category}
            onChange={change(setCategory)}
          >
            <option value="">All categories</option>
            {categories.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </Form.Select>
          <Form.Control
            aria-label="Filter by location"
            className="w-auto"
            placeholder="Location"
            value={location}
            onChange={change(setLocation)}
          />
          <Button variant="link" onClick={clear}>
            Clear filters
          </Button>
        </div>
        {visiblePosts.length ? (
          <div className="posts-grid">
            {visiblePosts.map((post) => (
              <GuestPageCards key={post._id} post={post} />
            ))}
          </div>
        ) : !loading && !error ? (
          <div className="empty-state">
            <h2 className="h4">No matching reports</h2>
            <p>Try changing the search or clearing filters.</p>
            <Button variant="outline-primary" onClick={clear}>
              Clear filters
            </Button>
          </div>
        ) : null}
        {error && (
          <div className="text-center my-4">
            <p role="alert">{error}</p>
            <Button
              variant="outline-primary"
              disabled={loading}
              onClick={() => fetchPage(cursor, !posts.length)}
            >
              Retry
            </Button>
          </div>
        )}
        {loading && (
          <div className="text-center py-4" aria-live="polite">
            <Spinner /> <span className="ms-2">Loading reports…</span>
          </div>
        )}
        <div ref={sentinel} aria-hidden="true" style={{ height: 1 }} />
        {!hasMore && posts.length > 0 && (
          <p className="text-center text-muted py-3">You’re all caught up.</p>
        )}
      </main>
    </div>
  );
}
