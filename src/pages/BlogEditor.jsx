import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import Header from "../components/components.jsx";
import { useAuth } from "../context/AuthContext";
import "../css/Blogs.css";

// one page for both writing a new post (/blogs/new) and editing a post (/blogs/:id/edit)
function BlogEditor() {
    const { id } = useParams(); // there's only an id when editing
    const { authFetch } = useAuth();
    const navigate = useNavigate();

    // true when editing an existing post, false when writing a new one
    const isEditing = id !== undefined;

    const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
        defaultValues: { title: "", body: "" },
    });

    const [loading, setLoading] = useState(isEditing); // only need to load when editing
    const [loadError, setLoadError] = useState("");     // a problem loading the post - hides the form
    const [serverError, setServerError] = useState(""); // a problem saving - shown under the form

    // when editing, load the post and put its title and text into the form
    useEffect(() => {
        if (!isEditing) return;

        const loadPost = async () => {
            try {
                const res = await authFetch(`/api/blogs/${id}`);
                const result = await res.json();

                if (!res.ok) {
                    setLoadError(result.message || "Could not load the post");
                } else if (!result.isMine) {
                    setLoadError("You can only edit your own posts.");
                } else {
                    // reset() fills the form with these values
                    reset({ title: result.title, body: result.body });
                }
            } catch {
                setLoadError("Could not connect to the server");
            } finally {
                setLoading(false);
            }
        };

        loadPost();
    }, [id, isEditing, authFetch, reset]);

    // save the post: PUT when editing, POST when it's new
    const onSubmit = async (data) => {
        setServerError("");

        let url = "/api/blogs";
        let method = "POST";
        if (isEditing) {
            url = `/api/blogs/${id}`;
            method = "PUT";
        }

        try {
            const res = await authFetch(url, {
                method: method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data), // { title, body }
            });
            const result = await res.json();

            if (res.ok) {
                // open the saved post
                navigate(`/blogs/${result.id}`);
            } else {
                setServerError(result.message || "Could not save your post");
            }
        } catch {
            setServerError("Could not connect to the server");
        }
    };

    // the text on the save button
    let buttonText = "Post";
    if (isEditing) {
        buttonText = "Save changes";
    }
    if (isSubmitting) {
        buttonText = "Saving...";
    }

    return (
        <>
            <Header />
            <main className="home-content blog-page">
                <p><Link to="/blogs">← Back to all posts</Link></p>
                <h1>{isEditing ? "Edit your post" : "Write a post"}</h1>

                {loading && <p>Loading...</p>}
                {loadError && <p className="error-message">{loadError}</p>}

                {/* only show the form once it has loaded, and only if it's your post */}
                {!loading && !loadError && (
                    <form onSubmit={handleSubmit(onSubmit)} className="blog-form">
                        <label htmlFor="title">Title</label>
                        <input id="title" className="input" type="text" {...register("title", {
                            required: "Give your post a title",
                            maxLength: { value: 120, message: "Titles can be at most 120 characters" },
                        })} />
                        {errors.title && <span className="error-message">{errors.title.message}</span>}

                        <label htmlFor="body">Your post</label>
                        <textarea id="body" className="input" {...register("body", {
                            required: "Write something before posting",
                            maxLength: { value: 5000, message: "Posts can be at most 5000 characters" },
                        })} />
                        {errors.body && <span className="error-message">{errors.body.message}</span>}

                        {serverError && <span className="error-message">{serverError}</span>}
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
