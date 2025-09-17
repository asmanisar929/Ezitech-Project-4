import { Router } from "express";
import {
  addComment,
  deleteComment,
  getCommentsByPost,
} from "../controllers/comment.controllers.js";
import { verifyJWT } from "../middlewares/auth.middlewares.js";

const router = Router();

// Get all comments for a specific post
router.route("/post/:postId").get(getCommentsByPost);

// Protected routes (need login)
router.route("/post/:postId").post(verifyJWT, addComment);
router.route("/:id").delete(verifyJWT, deleteComment);

export default router;
