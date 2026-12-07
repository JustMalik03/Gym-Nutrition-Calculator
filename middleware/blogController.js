
import BlogPost from "../models/blogPost.js";
import User from "../models/user.js";

// Converts a database post into an object for the frontend
// and determines whether the logged-in user owns the post.
function postForPage(post, userId) {
    const postData = post.toObject();

    postData.isMine =
        post.author != null &&
        String(post.author._id) === String(userId);

    return postData;
}

// Prevents search input from being interpreted as a regular expression.
function escapeRegex(text) {
    return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Cleans and normalizes tags.
function normalizeTags(tags) {
    if (!Array.isArray(tags)) {
        return [];
    }

    return [...new Set(
        tags
            .filter((tag) => typeof tag === "string")
            .map((tag) => tag.trim().toLowerCase())
            .filter((tag) => tag.length > 0)
    )];
}

// GET /api/blogs
// Returns posts with search, filtering, and pagination.
const getBlogPosts = async (req, res) => {
    try {
        const search = String(req.query.search || "").trim();
        const tag = String(req.query.tag || "").trim().toLowerCase();

        const page = Math.max(
            1,
            parseInt(req.query.page, 10) || 1
        );

        const limit = Math.min(
            50,
            Math.max(1, parseInt(req.query.limit, 10) || 10)
        );

        const filter = {};

        // Search the title and body of each post.
        if (search) {
            const safeSearch = escapeRegex(search);

            filter.$or = [
                {
                    title: {
                        $regex: safeSearch,
                        $options: "i"
                    }
                },
                {
                    body: {
                        $regex: safeSearch,
                        $options: "i"
                    }
                }
            ];
        }

        // Filter by a specific tag.
        if (tag) {
            filter.tags = tag;
        }

        const total = await BlogPost.countDocuments(filter);

        const blogPosts = await BlogPost.find(filter)
            .sort({ createdAt: -1, _id: -1 })
            .skip((page - 1) * limit)
            .limit(limit)
            .populate("author", "username");

        const posts = blogPosts.map((post) =>
            postForPage(post, req.userId)
        );

        // Retrieve available tags for the filter menu.
        const availableTags = await BlogPost.distinct("tags");
        availableTags.sort();

        res.status(200).json({
            posts,
            page,
            total,
            hasMore: page * limit < total,
            availableTags
        });

    } catch (err) {
        console.error("Loading blog posts failed:", err);

        res.status(500).json({
            message: "Could not load the blog posts. Please try again."
        });
    }
};

// GET /api/blogs/:id
// Returns an individual blog post.
const getBlogPost = async (req, res) => {
    try {
        const post = await BlogPost.findById(req.params.id)
            .populate("author", "username");

        if (!post) {
            return res.status(404).json({
                message: "Blog post not found"
            });
        }

        res.status(200).json(
            postForPage(post, req.userId)
        );

    } catch (err) {
        if (err.name === "CastError") {
            return res.status(404).json({
                message: "Blog post not found"
            });
        }

        console.error("Loading blog post failed:", err);

        res.status(500).json({
            message: "Could not load the blog post. Please try again."
        });
    }
};

// POST /api/blogs
// Creates a new blog post.
const createBlogPost = async (req, res) => {
    try {
        // Only verified users can create posts.
        const user = await User.findById(req.userId)
            .select("isVerified");

        if (!user) {
            return res.status(401).json({
                message: "User no longer exists."
            });
        }

        if (!user.isVerified) {
            return res.status(403).json({
                message: "You must verify your email before creating a post."
            });
        }

        const { title, body, tags } = req.body;

        const post = new BlogPost({
            author: req.userId,
            title,
            body,
            tags: normalizeTags(tags)
        });

        await post.save();

        res.status(201).json({
            id: post.id
        });

    } catch (err) {
        if (err.name === "ValidationError") {
            return res.status(400).json({
                message: "Posts require a title and body, with a maximum of 5 tags and 30 characters per tag."
            });
        }

        console.error("Creating blog post failed:", err);

        res.status(500).json({
            message: "Could not save your post. Please try again."
        });
    }
};

// PUT /api/blogs/:id
// Updates a blog post, but only if the user owns it.
const updateBlogPost = async (req, res) => {
    try {
        const { title, body, tags } = req.body;

        const post = await BlogPost.findOne({
            _id: req.params.id,
            author: req.userId
        });

        if (!post) {
            return res.status(404).json({
                message: "Blog post not found"
            });
        }

        post.title = title;
        post.body = body;

        if (tags !== undefined) {
            post.tags = normalizeTags(tags);
        }

        await post.save();

        res.status(200).json({
            id: post.id
        });

    } catch (err) {
        if (err.name === "ValidationError") {
            return res.status(400).json({
                message: "Posts require a title and body, with a maximum of 5 tags and 30 characters per tag."
            });
        }

        if (err.name === "CastError") {
            return res.status(404).json({
                message: "Blog post not found"
            });
        }

        console.error("Updating blog post failed:", err);

        res.status(500).json({
            message: "Could not save your changes. Please try again."
        });
    }
};

// DELETE /api/blogs/:id
// Deletes a blog post, but only if the user owns it.
const deleteBlogPost = async (req, res) => {
    try {
        const post = await BlogPost.findOneAndDelete({
            _id: req.params.id,
            author: req.userId
        });

        if (!post) {
            return res.status(404).json({
                message: "Blog post not found"
            });
        }

        res.status(200).json({
            message: "Blog post deleted"
        });

    } catch (err) {
        if (err.name === "CastError") {
            return res.status(404).json({
                message: "Blog post not found"
            });
        }

        console.error("Deleting blog post failed:", err);

        res.status(500).json({
            message: "Could not delete the post. Please try again."
        });
    }
};

export {
    getBlogPosts,
    getBlogPost,
    createBlogPost,
    updateBlogPost,
    deleteBlogPost
};
