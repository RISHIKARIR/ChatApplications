import "dotenv/config";
import express from "express";
import { connectDb, seq } from "./db/db.js";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/authRoutes.js";
import user from "./routes/userRoutes.js";
import conversation from "./routes/conversations.route.js";
import { verifytoken } from "./middlewares/auth.middlewares.js";
import messages from "./routes/messages.routes.js";
import cors from "cors";
import mediaRoute from "./routes/media.route.js";
import groupRoute from "./routes/groupRoute.js";
import { redis } from "./db/redis.js";

import http, { createServer } from "http";
import { Server } from "socket.io";
import { initialiseSocket } from "./socket/index.js";
import "./models/payments.js"
import "./passport/passport.js"
import { passport } from "./passport/passport.js";
import { webhook_events } from "./models/payments.js";
import PaymentRoutes from "./routes/paymentRoute.js"



const app = express();
const server = createServer(app);

const allowedOrigins = [process.env.CLIENT_URL, "http://localhost:3000"].filter(Boolean);

export const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    credentials: true,
  },
});

async function init() {
  try {
    const initialise = await redis.call(
      "BF.RESERVE",
      "gamertags",
      0.01,
      200000,
    );
    console.log(`Bloom Filter status is ${initialise}`);
  } catch (err) {
    console.log(err);
  }
}

app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));



app.use(passport.initialize());




app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  }),
);

connectDb();
const path = process.env.PORT || 5000;

seq.sync({ alter: true });

app.use("/user", conversation);
app.use("/user", messages);
app.use("/user", user);
app.use("/user", groupRoute);

app.use("/user/media", mediaRoute);

app.use("/auth", authRoutes);

app.use("/api",PaymentRoutes)


// export const  server = http.createServer(app);

initialiseSocket(io);
// init();

// initialiseSocket(server);

server.listen(path, () => console.log(` ${path} running`));
