import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Header from "../components/components.jsx";
import { useAuth } from "../context/AuthContext";
import "../css/Blogs.css";

// shortens a long post to the first 200 characters, for the card preview
function makePreview(text) {
    if (text.length > 200) {
        return text.slice(0, 200) + "...";
    }
    return text;
}

// the Community Blogs page: a list of every post
function Blogs(){
    const { authFetch } = useAuth();
    const [blogPosts, setBlogPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // load all the posts when the page opens
    useEffect(() => {
        const loadPosts = async () => {
            try {
                const res = await authFetch("/api/blogs");
                const result = await res.json();

                if (res.ok) {
                    setBlogPosts(result);
                } else {
                    setError(result.message || "Could not load the blog posts");
                }
            } catch {
                setError("Could not connect to the server");
            } finally {
                setLoading(false);
            }
        };

        loadPosts();
    }, [authFetch]);

    // delete one of your own posts
    const deletePost = async (id) => {
        // the browser's built-in yes/no box - stop here if they click Cancel
        if (!window.confirm("Delete this post? This can't be undone.")) return;

        setError("");
        try {
            const res = await authFetch(`/api/blogs/${id}`, { method: "DELETE" });
            const result = await res.json();

            if (res.ok) {
                // remove the deleted post's card: keep every post except this one
                setBlogPosts(blogPosts.filter((post) => post._id !== id));
            } else {
                setError(result.message || "Could not delete the post");
            }
        } catch {
            setError("Could not connect to the server");
        }
    };

    return(
        <>
        <Header />
        <main className="home-content blog-page">
            <h1>Community Blogs</h1>
            <p className="blog-intro">Read and share experiences with the FitBalancer community.</p>

            <Link to="/blogs/new" className="blog-write-button">Write a post</Link>

            {error && <p className="error-message">{error}</p>}
            {loading && <p>Loading...</p>}

            {!loading && blogPosts.length === 0 && (
                <p className="blog-intro">No posts yet. Be the first to write one!</p>
            )}

            {/* one card per post */}
            {blogPosts.map((post) => (
                <div className="blog-card" key={post._id}>
                    <Link to={`/blogs/${post._id}`} className="blog-card-link">
                        <h2>{post.title}</h2>
                        <p className="blog-meta">
                            By {post.author ? post.author.username : "a deleted user"}
                            {" · "}
                            {new Date(post.createdAt).toLocaleDateString()}
                            {post.updatedAt !== post.createdAt && " · edited"}
                        </p>
                        <p className="blog-preview">{makePreview(post.body)}</p>
                    </Link>

                    {/* only the author sees these */}
                    {post.isMine && (
                        <div className="blog-actions">
                            <Link to={`/blogs/${post._id}/edit`} className="blog-button">Edit</Link>
                            <button className="blog-delete" onClick={() => deletePost(post._id)}>Delete</button>
                        </div>
                    )}
                </div>
            ))}
        </main>
        </>
    );
}

export default Blogs;
