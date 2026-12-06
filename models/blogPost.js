import mongoose from "mongoose";

// a community blog post: a title, the text, and who wrote it
const blogPostSchema = new mongoose.Schema(
  {
    // who wrote the post (links to the User collection)
    author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },

    // trim removes extra spaces from the start and end
    title: { type: String, required: true, trim: true, maxlength: 120 },
    body: { type: String, required: true, trim: true, maxlength: 5000 },
  },
  // createdAt = when it was posted, updatedAt = when it was last edited
  { timestamps: true }
);

const BlogPost = mongoose.model("BlogPost", blogPostSchema);
export default BlogPost;
