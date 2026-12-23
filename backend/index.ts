"use strict";

/** Express app for chat app. */

import express, {
  type NextFunction,
  type Request,
  type Response,
} from "express";

import authRouter from "./auth/auth";
import universityRouter from "./routes/university";
import facultyRouter from "./routes/faculty";
import courseRouter from "./routes/course";
import fieldOfStudyRouter from "./routes/filedOfStudy";
import helpRequestRouter from "./routes/helpRequest";
import offerRouter from "./routes/offer";
import reviewRouter from "./routes/review";
import sessionRouter from "./routes/session";
import chatRouter from "./routes/chat";
import messageRouter from "./routes/message";
import userRouter from "./routes/user";
// using cors to communicate with the front-end
import cors from "cors";
import morgan from "morgan";
import { NotFoundError } from "./expressError";
import { authenticateJWT } from "./middleware/auth";

const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan("tiny"));
app.use(authenticateJWT);

app.use("/auth", authRouter);
app.use("/users", userRouter);
app.use("/universities", universityRouter);
app.use("/faculties", facultyRouter);
app.use("/courses", courseRouter);
app.use("/fields-of-study", fieldOfStudyRouter);
app.use("/help-requests", helpRequestRouter);
app.use("/offers", offerRouter);
app.use("/reviews", reviewRouter);
app.use("/sessions", sessionRouter);
app.use("/chats", chatRouter);
app.use("/messages", messageRouter);

/** Handle 404 errors -- this matches everything */
app.use(function (req, res, next) {
  return next(new NotFoundError());
});

/** Generic error handler; anything unhandled goes here. */
// middleware to handle errors
app.use(function (
  err: Error & { status?: number },
  req: Request,
  res: Response,
  next: NextFunction,
) {
  if (process.env.NODE_ENV !== "test") console.error(err.stack);
  const status = err.status || 500;
  const message = err.message;

  return res.status(status).json({
    error: { message, status },
  });
});

export default app;
