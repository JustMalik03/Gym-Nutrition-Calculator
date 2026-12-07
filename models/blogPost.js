import mongoose from "mongoose";

// A community blog post
const blogPostSchema = new mongoose.Schema(
    {
        // Links the author to the User collection
        author: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        title: {
            type: String,
            required: true,
            trim: true,
            maxlength: 120
        },

        body: {
            type: String,
            required: true,
            trim: true,
            maxlength: 5000
        },

        // Optional tags used for categorizing and filtering posts
        tags: {
            type: [
                {
                    type: String,
                    trim: true,
                    lowercase: true,
                    maxlength: 30
                }
            ],
            default: [],
            validate: {
                validator: (tags) => tags.length <= 5,
                message: "A post can have at most 5 tags."
            }
        }
    },
    {
        timestamps: true
    }
);


blogPostSchema.index({ createdAt: -1 });
blogPostSchema.index({ tags: 1, createdAt: -1 });

const BlogPost = mongoose.model("BlogPost", blogPostSchema);

export default BlogPost;