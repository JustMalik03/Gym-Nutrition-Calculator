
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Header from "../components/components.jsx";
import { useAuth } from "../context/AuthContext";
import "../css/Blogs.css";


function makePreview(text) {
    if (text.length > 200) {
        return text.slice(0, 200) + "...";
    }

    return text;
}

function Blogs() {
    const { user, authFetch } = useAuth();

    const [blogPosts, setBlogPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [searchInput, setSearchInput] = useState("");
    const [search, setSearch] = useState("");
    const [selectedTag, setSelectedTag] = useState("");
    const [availableTags, setAvailableTags] = useState([]);

    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [hasMore, setHasMore] = useState(false);
    const [refresh, setRefresh] = useState(0);

    useEffect(() => {
        let cancelled = false;

        const loadPosts = async () => {
            setLoading(true);
            setError("");

            try {
                const params = new URLSearchParams({
                    search,
                    tag: selectedTag,
                    page: String(page),
                    limit: "10"
                });

                const res = await authFetch(
                    `/api/blogs?${params.toString()}`
                );

                const result = await res.json();

                if (cancelled) return;

                if (!res.ok) {
                    setError(
                        result.message || "Could not load the blog posts"
                    );
                    return;
                }

                setBlogPosts((previousPosts) =>
                    page === 1
                        ? result.posts
                        : [
                            ...previousPosts,
                            ...result.posts.filter(
                                (post) => !previousPosts.some(
                                    (previous) => previous._id === post._id
                                )
                            )
                        ]
                );

                setTotal(result.total);
                setHasMore(result.hasMore);
                setAvailableTags(result.availableTags);

            } catch {
                if (!cancelled) {
                    setError("Could not connect to the server");
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        void loadPosts();

        return () => {
            cancelled = true;
        };

    }, [authFetch, search, selectedTag, page, refresh]);


    const handleSearch = (event) => {
        event.preventDefault();

        setPage(1);
        setSearch(searchInput.trim());
        setRefresh((previous) => previous + 1);
    };


    const handleTagChange = (tag) => {
        setPage(1);
        setSelectedTag(tag);
    };


    const clearFilters = () => {
        setSearchInput("");
        setSearch("");
        setSelectedTag("");
        setPage(1);
        setRefresh((previous) => previous + 1);
    };


    const deletePost = async (id) => {
        if (!window.confirm(
            "Delete this post? This can't be undone."
        )) return;

        setError("");

        try {
            const res = await authFetch(
                `/api/blogs/${id}`,
                { method: "DELETE" }
            );

            const result = await res.json();

            if (!res.ok) {
                setError(
                    result.message || "Could not delete the post"
                );
                return;
            }


            setBlogPosts((previousPosts) =>
                previousPosts.filter((post) => post._id !== id)
            );

            setTotal((previous) => Math.max(0, previous - 1));
            setPage(1);
            setRefresh((previous) => previous + 1);

        } catch {
            setError("Could not connect to the server");
        }
    };

    return (
        <>
            <Header />

            <main className="home-content blog-page">

                <h1>Community Blogs</h1>

                <p className="blog-intro">
                    Read and share experiences with the
                    FitBalancer community.
                </p>


                {user?.isVerified ? (
                    <Link
                        to="/blogs/new"
                        className="blog-write-button"
                    >
                        Write a post
                    </Link>
                ) : (
                    <p className="blog-verification-notice">
                        Verify your email to create a community post.
                    </p>
                )}


                <div className="blog-toolbar">

                    <form
                        className="blog-search-form"
                        onSubmit={handleSearch}
                    >
                        <input
                            type="search"
                            className="blog-search-input"
                            placeholder="Search community posts..."
                            aria-label="Search community posts"
                            value={searchInput}
                            onChange={(event) =>
                                setSearchInput(event.target.value)
                            }
                        />

                        <button
                            type="submit"
                            className="blog-search-button"
                        >
                            Search
                        </button>
                    </form>

                    <div className="blog-filter-row">

                        <select
                            className="blog-tag-filter"
                            aria-label="Filter posts by tag"
                            value={selectedTag}
                            onChange={(event) =>
                                handleTagChange(event.target.value)
                            }
                        >
                            <option value="">All tags</option>

                            {availableTags.map((tag) => (
                                <option key={tag} value={tag}>
                                    {tag}
                                </option>
                            ))}
                        </select>

                        {(search || selectedTag || searchInput) && (
                            <button
                                type="button"
                                className="blog-clear-button"
                                onClick={clearFilters}
                            >
                                Clear filters
                            </button>
                        )}

                    </div>
                </div>


                {!loading && !error && (
                    <p className="blog-result-count">
                        Showing {blogPosts.length} of {total}
                        {" "}
                        {total === 1 ? "post" : "posts"}
                    </p>
                )}

                {error && (
                    <p className="error-message">{error}</p>
                )}

                {loading && page === 1 && (
                    <p>Loading posts...</p>
                )}


                {!loading && !error && blogPosts.length === 0 && (
                    <p className="blog-intro">
                        {search || selectedTag
                            ? "No posts match your search or filters."
                            : "No posts yet. Be the first to write one!"}
                    </p>
                )}


                {!(loading && page === 1) &&
                    blogPosts.map((post) => (
                        <div className="blog-card" key={post._id}>

                            <Link
                                to={`/blogs/${post._id}`}
                                className="blog-card-link"
                            >
                                <h2>{post.title}</h2>

                                <p className="blog-meta">
                                    By {post.author
                                    ? post.author.username
                                    : "a deleted user"}

                                    {" · "}

                                    {new Date(
                                        post.createdAt
                                    ).toLocaleDateString()}

                                    {post.updatedAt !== post.createdAt
                                        && " · edited"}
                                </p>

                                <p className="blog-preview">
                                    {makePreview(post.body)}
                                </p>
                            </Link>


                            {post.tags?.length > 0 && (
                                <div className="blog-tags">
                                    {post.tags.map((tag) => (
                                        <button
                                            key={tag}
                                            type="button"
                                            className="blog-tag"
                                            onClick={() =>
                                                handleTagChange(tag)
                                            }
                                        >
                                            #{tag}
                                        </button>
                                    ))}
                                </div>
                            )}


                            {post.isMine && (
                                <div className="blog-actions">

                                    <Link
                                        to={`/blogs/${post._id}/edit`}
                                        className="blog-button"
                                    >
                                        Edit
                                    </Link>

                                    <button
                                        className="blog-delete"
                                        onClick={() =>
                                            void deletePost(post._id)
                                        }
                                    >
                                        Delete
                                    </button>

                                </div>
                            )}

                        </div>
                    ))
                }


                {hasMore && (
                    <div className="blog-pagination">
                        <button
                            type="button"
                            className="blog-load-more"
                            disabled={loading}
                            onClick={() =>
                                setPage((previous) => previous + 1)
                            }
                        >
                            {loading ? "Loading..." : "Load more posts"}
                        </button>
                    </div>
                )}

            </main>
        </>
    );
}

export default Blogs;
