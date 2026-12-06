import BlogPost from "../models/blogPost.js";

// turns a post from the database into a plain object for the page,
// and adds isMine so the page knows whether to show the Edit and Delete buttons
function postForPage(post, userId) {
    const postData = post.toObject();

    // the author is null if their account was deleted
    if (post.author !== null) {
        postData.isMine = String(post.author._id) === String(userId);
    } else {
        postData.isMine = false;
    }

    return postData;
}

// GET /api/blogs - every blog post, newest first (any logged-in user can read them)
const getBlogPosts = async (req, res) => {
    try {
        // populate() swaps the author's id for their username
        const blogPosts = await BlogPost.find()
            .sort({ createdAt: -1 })
            .populate("author", "username");

        const postsForPage = [];
        for (const post of blogPosts) {
            postsForPage.push(postForPage(post, req.userId));
        }

        res.status(200).json(postsForPage);
    } catch (err) {
        console.error("Loading blog posts failed:", err);
        res.status(500).json({ message: "Could not load the blog posts. Please try again." });
    }
}

// GET /api/blogs/:id - one blog post
const getBlogPost = async (req, res) => {
    try {
        const post = await BlogPost.findById(req.params.id).populate("author", "username");
        if (!post) {
            return res.status(404).json({ message: "Blog post not found" });
        }

        res.status(200).json(postForPage(post, req.userId));
    } catch (err) {
        // the id in the URL isn't a valid MongoDB id
        if (err.name === "CastError") {
            return res.status(404).json({ message: "Blog post not found" });
        }
        console.error("Loading blog post failed:", err);
        res.status(500).json({ message: "Could not load the blog post. Please try again." });
    }
}

// POST /api/blogs - write a new blog post
const createBlogPost = async (req, res) => {
    try {
        const { title, body } = req.body;

        // the author is the logged-in user - never taken from the form
        const post = new BlogPost({ author: req.userId, title, body });
        await post.save(); // the model's rules (required, maxlength) are checked here

        res.status(201).json({ id: post.id });
    } catch (err) {
        // a rule in the model failed - e.g. no title, or the text is too long
        if (err.name === "ValidationError") {
            return res.status(400).json({ message: "Your post needs a title (up to 120 characters) and some text (up to 5000 characters)." });
        }
        console.error("Creating blog post failed:", err);
        res.status(500).json({ message: "Could not save your post. Please try again." });
    }
}

// PUT /api/blogs/:id - edit a blog post (only the author can)
const updateBlogPost = async (req, res) => {
    try {
        const { title, body } = req.body;

        // only finds the post if the logged-in user wrote it
        const post = await BlogPost.findOne({ _id: req.params.id, author: req.userId });
        if (!post) {
            return res.status(404).json({ message: "Blog post not found" });
        }

        post.title = title;
        post.body = body;
        await post.save(); // the model's rules are checked again here

        res.status(200).json({ id: post.id });
    } catch (err) {
        if (err.name === "ValidationError") {
            return res.status(400).json({ message: "Your post needs a title (up to 120 characters) and some text (up to 5000 characters)." });
        }
        if (err.name === "CastError") {
            return res.status(404).json({ message: "Blog post not found" });
        }
        console.error("Updating blog post failed:", err);
        res.status(500).json({ message: "Could not save your changes. Please try again." });
    }
}

// DELETE /api/blogs/:id - delete a blog post (only the author can)
const deleteBlogPost = async (req, res) => {
    try {
        // only deletes the post if the logged-in user wrote it
        const post = await BlogPost.findOneAndDelete({ _id: req.params.id, author: req.userId });
        if (!post) {
            return res.status(404).json({ message: "Blog post not found" });
        }

        res.status(200).json({ message: "Blog post deleted" });
    } catch (err) {
        if (err.name === "CastError") {
            return res.status(404).json({ message: "Blog post not found" });
        }
        console.error("Deleting blog post failed:", err);
        res.status(500).json({ message: "Could not delete the post. Please try again." });
    }
}

export { getBlogPosts, getBlogPost, createBlogPost, updateBlogPost, deleteBlogPost };
