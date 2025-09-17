import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

const app = express();

app.use(
  cors({
    origin: process.env.CORS_ORIGIN,
    credentials: true, //to allow cookies to be sent with requests
  })
);

app.use(
  express.json({
    limit: "10mb",
  })
); //to parse json data from request body

app.use(express.urlencoded({ extended: true })); //to parse urlencoded data from request body
app.use(express.static("public")); //to serve static files from public folder
app.use(cookieParser()); //to parse cookies from request headers

// import routes
import userRouter from "./routes/user.routes.js";
import postRouter from "./routes/post.routes.js";
import commentRouter from "./routes/comment.routes.js";

app.get("/", (req, res) => {
  res.send("API is running...");
});

// routes declaration
app.use("/api/v1/users", userRouter);
// http://localhost:3000/api/v1/users/register

app.use("/api/v1/posts", postRouter);
// http://localhost:3000/api/v1/posts/

app.use("/api/v1/comments", commentRouter);
// http://localhost:3000/api/v1/comments/post/:postId

export { app };
