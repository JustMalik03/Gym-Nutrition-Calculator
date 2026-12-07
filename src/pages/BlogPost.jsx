import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Header from "../components/components.jsx";
import { useAuth } from "../context/AuthContext";
import "../css/Blogs.css";

// shows one full blog post
function BlogPost() {
    const { id } = useParams(); // the post id from the URL /blogs/:id
    const { authFetch } = useAuth();
    const navigate = useNavigate();
    const [post, setPost] = useState(null);
    const [error, setError] = useState("");

    // load the post when the page opens
    useEffect(() => {
        const loadPost = async () => {
            try {
                const res = await authFetch(`/api/blogs/${id}`);
                const result = await res.json();

                if (res.ok) {
                    setPost(result);
                } else {
                    setError(result.message || "Could not load the post");
                }
            } catch {
                setError("Could not connect to the server");
            }
        };

        void loadPost();
    }, [id, authFetch]);

    // delete this post, then go back to the list
    const deletePost = async () => {
        // the browser's built-in yes/no box - stop here if they click Cancel
        if (!window.confirm("Delete this post? This can't be undone.")) return;

        try {
            const res = await authFetch(`/api/blogs/${id}`, { method: "DELETE" });
            const result = await res.json();

            if (res.ok) {
                navigate("/blogs");
            } else {
                setError(result.message || "Could not delete the post");
            }
        } catch {
            setError("Could not connect to the server");
        }
    };

    return (
        <>
            <Header />
            <main className="home-content blog-page">
                <p><Link to="/blogs">← Back to all posts</Link></p>

                {error && <p className="error-message">{error}</p>}
                {!post && !error && <p>Loading...</p>}

                {post && (
                    <article className="blog-card">
                        <h1 className="blog-title">{post.title}</h1>
                        <p className="blog-meta">
                            By {post.author ? post.author.username : "a deleted user"}
                            {" · "}
                            {new Date(post.createdAt).toLocaleDateString()}
                            {post.updatedAt !== post.createdAt && " · edited"}
                        </p>

                        {/* Display the post's tags */}
                        {post.tags?.length > 0 && (
                            <div className="blog-tags">
                                {post.tags.map((tag) => (
                                    <span key={tag} className="blog-tag">
                                        #{tag}
                                    </span>
                                ))}
                            </div>
                        )}
                        {/* shown as plain text - the CSS keeps the line breaks the author typed */}
                        <p className="blog-body">{post.body}</p>

                        {/* only the author sees these */}
                        {post.isMine && (
                            <div className="blog-actions">
                                <Link to={`/blogs/${post._id}/edit`} className="blog-button">Edit</Link>
                                <button className="blog-delete" onClick={() => void deletePost()}>
                                    Delete
                                </button>
                            </div>
                        )}
                    </article>
                )}
            </main>
        </>
    );
}

export default BlogPost;
