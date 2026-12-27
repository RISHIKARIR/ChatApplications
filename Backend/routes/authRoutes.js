import express from "express";
import { register } from "../controllers/registerController.js";
import { login } from "../controllers/loginController.js";
import { GenerateNewAccess } from "../controllers/GenerateNewAccess.js";
import { logout } from "../controllers/logoutConroller.js";
import { Authme } from "../controllers/auth.Controller.js";
import { verifytoken } from "../middlewares/auth.middlewares.js";
import { rateLimiter } from "../middlewares/rateLimiter.js";
import passport from "passport";
import { refreshTokenOptions, signRefreshToken } from "../utils/tokens.js";
import bcrypt from "bcrypt";
import { createUser } from "../models/userModel.js";

const router = express.Router();

router.post("/register", rateLimiter, register);

router.get(
  "/google",
  passport.authenticate("google", {
    scope: ["profile", "email"],
    session: false,
  }),
);
router.get(
  "/google/callback",
  passport.authenticate("google", {
    session: false,
    failureRedirect: "/login",
  }),
  async function (req, res) {
    const refreshToken = signRefreshToken(req.user);

    const hashedtoken = await bcrypt.hash(refreshToken, 10);

  const [updated] =   await createUser.update(
      {
        refreshtoken: hashedtoken,
      },
      {
        where: { id: req.user.id },
      },
    );


    console.log(refreshToken,"jdofihfeiuhiufh")

    res.cookie("refreshtoken", refreshToken, refreshTokenOptions);
    res.redirect(`${process.env.CLIENT_URL}/ChatSection`);
  },
);
router.post("/login", rateLimiter, login);
router.post("/generateAccess", GenerateNewAccess);
router.post("/logout", logout);

router.get("/me", verifytoken, Authme);

export default router;
