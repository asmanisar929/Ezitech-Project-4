// src/controllers/post.controllers.js
import { Post } from "../models/post.model.js";
import { Comment } from "../models/comment.model.js";
import { ApiError } from "../utils/ApiErrorHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";

// Create Post
const createPost = asyncHandler(async (req, res) => {
  const { title, content, tags, category } = req.body;

  if (!title || !content) {
    throw new ApiError(400, "Title and content are required");
  }

  // (1) multer saves file locally (req.file.path)
  const coverImageLocalPath = req.file?.path;

  // (2) upload to Cloudinary
  let coverImage = null;
  if (coverImageLocalPath) {
    const uploadedFile = await uploadOnCloudinary(coverImageLocalPath);
    if (!uploadedFile) {
      throw new ApiError(400, "File upload to Cloudinary failed");
    }
    coverImage = uploadedFile.url; // Cloudinary returns secure URL
  }

  const newPost = await Post.create({
    title,
    content,
    tags,
    category,
    author: req.user._id,
    coverImage,
  });

  res
    .status(201)
    .json(new ApiResponse(201, "Post created successfully", newPost));
});

// Get All Posts
const getAllPosts = asyncHandler(async (req, res) => {
  const posts = await Post.find()
    .populate("author", "name email")
    .populate("comments")
    .sort({ createdAt: -1 });
  res.status(200).json(new ApiResponse(200, "Posts fetched", posts));
});

// Get Single Post
const getPostById = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id)
    .populate("author", "name email")
    .populate({
      path: "comments",
      populate: { path: "author", select: "name email" },
    });

  if (!post) throw new ApiError(404, "Post not found");

  res.status(200).json(new ApiResponse(200, "Post fetched", post));
});

// Update Post
const updatePost = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { title, content, tags, category } = req.body;

  const post = await Post.findById(id);
  if (!post) throw new ApiError(404, "Post not found");

  if (post.author.toString() !== req.user._id.toString()) {
    throw new ApiError(403, "Unauthorized");
  }

  // If a new file is uploaded, replace coverImage
  let coverImage = post.coverImage;
  if (req.file?.path) {
    const uploadedFile = await uploadOnCloudinary(req.file.path);
    if (uploadedFile) {
      coverImage = uploadedFile.url;
    }
  }

  post.title = title || post.title;
  post.content = content || post.content;
  post.tags = tags || post.tags;
  post.category = category || post.category;
  post.coverImage = coverImage;

  await post.save();
  res.status(200).json(new ApiResponse(200, "Post updated", post));
});

// Delete Post
const deletePost = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const post = await Post.findById(id);
  if (!post) throw new ApiError(404, "Post not found");

  if (post.author.toString() !== req.user._id.toString()) {
    throw new ApiError(403, "Unauthorized");
  }

  await Comment.deleteMany({ post: post._id });
  await post.deleteOne();

  res.status(200).json(new ApiResponse(200, "Post deleted"));
});

// Like / Unlike Post
const toggleLike = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const post = await Post.findById(id);
  if (!post) throw new ApiError(404, "Post not found");

  const userId = req.user._id;
  const alreadyLiked = post.likes.includes(userId);

  if (alreadyLiked) {
    post.likes = post.likes.filter(
      (like) => like.toString() !== userId.toString()
    );
  } else {
    post.likes.push(userId);
  }

  await post.save();
  res.status(200).json(new ApiResponse(200, "Like toggled", post.likes));
});

export {
  createPost,
  getAllPosts,
  getPostById,
  updatePost,
  deletePost,
  toggleLike,
};
