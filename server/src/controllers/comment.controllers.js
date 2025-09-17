import { Comment } from "../models/comment.model.js";
import { Post } from "../models/post.model.js";
import { ApiError } from "../utils/ApiErrorHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

// Add Comment
const addComment = asyncHandler(async (req, res) => {
  const { postId } = req.params;
  const { text } = req.body;

  if (!text) throw new ApiError(400, "Comment text is required");

  const post = await Post.findById(postId);
  if (!post) throw new ApiError(404, "Post not found");

  const newComment = await Comment.create({
    text,
    author: req.user._id,
    post: postId,
  });

  post.comments.push(newComment._id);
  await post.save();

  res.status(201).json(new ApiResponse(201, "Comment added", newComment));
});

// Delete Comment
const deleteComment = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const comment = await Comment.findById(id);
  if (!comment) throw new ApiError(404, "Comment not found");

  if (comment.author.toString() !== req.user._id.toString()) {
    throw new ApiError(403, "Unauthorized");
  }

  await comment.deleteOne();
  await Post.findByIdAndUpdate(comment.post, {
    $pull: { comments: comment._id },
  });

  res.status(200).json(new ApiResponse(200, "Comment deleted"));
});

// Get Comments for Post
const getCommentsByPost = asyncHandler(async (req, res) => {
  const { postId } = req.params;
  const comments = await Comment.find({ post: postId })
    .populate("author", "name email")
    .sort({ createdAt: -1 });

  res.status(200).json(new ApiResponse(200, "Comments fetched", comments));
});

export { addComment, deleteComment, getCommentsByPost };
