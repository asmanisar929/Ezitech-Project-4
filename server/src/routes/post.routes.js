import { Router } from "express";
import {
  createPost,
  getAllPosts,
  getPostById,
  updatePost,
  deletePost,
  toggleLike,
} from "../controllers/post.controllers.js";
import { verifyJWT } from "../middlewares/auth.middlewares.js";
import { upload } from "../middlewares/multer.middlewares.js"; // assuming multer middleware

const router = Router();

// Public routes
router.route("/").get(getAllPosts);
router.route("/:id").get(getPostById);

// Protected routes (need login)
router.route("/").post(verifyJWT, upload.single("coverImage"), createPost);
router
  .route("/:id")
  .put(verifyJWT, upload.single("coverImage"), updatePost)
  .delete(verifyJWT, deletePost);

router.route("/:id/like").post(verifyJWT, toggleLike);

export default router;
