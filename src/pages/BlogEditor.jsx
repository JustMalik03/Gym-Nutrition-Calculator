
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import Header from "../components/components.jsx";
import { useAuth } from "../context/AuthContext";
import "../css/Blogs.css";

// Converts comma-separated tags into an array.
function parseTags(text) {
    return [...new Set(
        text
            .split(",")
            .map((tag) => tag.trim().toLowerCase())
            .filter((tag) => tag.length > 0)
    )];
}

// One page for both creating and editing blog posts.
function BlogEditor() {
    const { id } = useParams();
    const { user, authFetch } = useAuth();
    const navigate = useNavigate();

    const isEditing = id !== undefined;
    const canPost = isEditing || user?.isVerified;

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting }
    } = useForm({
        defaultValues: {
            title: "",
            body: "",
            tags: ""
        }
    });

    const [loading, setLoading] = useState(isEditing);
    const [loadError, setLoadError] = useState("");
    const [serverError, setServerError] = useState("");

    // Load the existing post when editing.
    useEffect(() => {
        if (!isEditing) return;

        let cancelled = false;

        const loadPost = async () => {
            try {
                const res = await authFetch(`/api/blogs/${id}`);
                const result = await res.json();

                if (cancelled) return;

                if (!res.ok) {
                    setLoadError(
                        result.message || "Could not load the post"
                    );
                } else if (!result.isMine) {
                    setLoadError("You can only edit your own posts.");
                } else {
                    reset({
                        title: result.title,
                        body: result.body,
                        tags: (result.tags || []).join(", ")
                    });
                }
            } catch {
                if (!cancelled) {
                    setLoadError("Could not connect to the server");
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        void loadPost();

        return () => {
            cancelled = true;
        };

    }, [id, isEditing, authFetch, reset]);

    // Save a new or existing post.
    const onSubmit = async (data) => {
        setServerError("");

        if (!canPost) {
            setServerError(
                "You must verify your email before creating a post."
            );
            return;
        }

        const url = isEditing
            ? `/api/blogs/${id}`
            : "/api/blogs";

        const method = isEditing ? "PUT" : "POST";

        const postData = {
            title: data.title.trim(),
            body: data.body.trim(),
            tags: parseTags(data.tags)
        };

        try {
            const res = await authFetch(url, {
                method,
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(postData)
            });

            const result = await res.json();

            if (res.ok) {
                navigate(`/blogs/${result.id}`);
            } else {
                setServerError(
                    result.message || "Could not save your post"
                );
            }
        } catch {
            setServerError("Could not connect to the server");
        }
    };

    let buttonText = isEditing ? "Save changes" : "Post";

    if (isSubmitting) {
        buttonText = "Saving...";
    }

    return (
        <>
            <Header />

            <main className="home-content blog-page">

                <p>
                    <Link to="/blogs">← Back to all posts</Link>
                </p>

                <h1>
                    {isEditing ? "Edit your post" : "Write a post"}
                </h1>

                {loading && <p>Loading...</p>}

                {loadError && (
                    <p className="error-message">{loadError}</p>
                )}

                {!canPost && (
                    <p className="blog-verification-notice">
                        You must verify your email before creating
                        a community post.
                    </p>
                )}

                {!loading && !loadError && canPost && (
                    <form
                        onSubmit={handleSubmit(onSubmit)}
                        className="blog-form"
                    >

                        <label htmlFor="title">Title</label>

                        <input
                            id="title"
                            className="input"
                            type="text"
                            {...register("title", {
                                required: "Give your post a title",
                                maxLength: {
                                    value: 120,
                                    message: "Titles can be at most 120 characters"
                                },
                                validate: (value) =>
                                    value.trim().length > 0 ||
                                    "Give your post a title"
                            })}
                        />

                        {errors.title && (
                            <span className="error-message">
                                {errors.title.message}
                            </span>
                        )}

                        <label htmlFor="body">Your post</label>

                        <textarea
                            id="body"
                            className="input"
                            {...register("body", {
                                required: "Write something before posting",
                                maxLength: {
                                    value: 5000,
                                    message: "Posts can be at most 5000 characters"
                                },
                                validate: (value) =>
                                    value.trim().length > 0 ||
                                    "Write something before posting"
                            })}
                        />

                        {errors.body && (
                            <span className="error-message">
                                {errors.body.message}
                            </span>
                        )}

                        {/* Optional tags */}
                        <label htmlFor="tags">Tags (optional)</label>

                        <input
                            id="tags"
                            className="input blog-tags-input"
                            type="text"
                            placeholder="fitness, beginner, motivation"
                            aria-describedby="tags-help"
                            {...register("tags", {
                                validate: (value) => {
                                    const tags = parseTags(value);

                                    if (tags.length > 5) {
                                        return "You can add at most 5 tags";
                                    }

                                    if (tags.some((tag) => tag.length > 30)) {
                                        return "Each tag can be at most 30 characters";
                                    }

                                    return true;
                                }
                            })}
                        />

                        <p id="tags-help" className="blog-field-help">
                            Separate tags with commas. You can add up to
                            5 tags, with 30 characters per tag.
                        </p>

                        {errors.tags && (
                            <span className="error-message">
                                {errors.tags.message}
                            </span>
                        )}

                        {serverError && (
                            <span className="error-message">
                                {serverError}
                            </span>
                        )}

                        <button type="submit" disabled={isSubmitting}>
                            {buttonText}
                        </button>

                    </form>
                )}

            </main>
        </>
    );
}

export default BlogEditor;
