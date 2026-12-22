import express, { ErrorRequestHandler } from "express";
import cors from "cors";
import compression from "compression";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { PageNotFound } from "./middlewares/PageNotFound";
import { HandleError } from "./middlewares/HandleError";
import auth from "./routes/auth";
import user from "./routes/user";
import products from "./routes/product";
import wishlist from "./routes/wishlist";
import passport from "passport";
import "./config/passport";
import { apiLimiter } from "./middlewares/rateLimiter";

const app = express();

app.use(compression());
app.use(passport.initialize());
app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  }),
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use("/api", apiLimiter);

app.use("/api/auth", auth);
app.use("/api/user", user);
app.use("/api/products", products);
app.use("/api/wishlist", wishlist);
// app.use("/api/guide", guide);
// app.use("/api/review", review);

app.use(PageNotFound);
app.use(HandleError as ErrorRequestHandler);

export default app;
