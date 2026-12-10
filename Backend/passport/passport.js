import passport from "passport";
import { Strategy as GoogleStrategy, Strategy } from "passport-google-oauth20";
import dotenv from "dotenv";
import { createUser } from "../models/userModel.js";
dotenv.config();

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.CLIENT_ID,
      clientSecret: process.env.CLIENT_SECRET,
      callbackURL: process.env.GOOGLE_CALLBACK_URL,
      passReqToCallback : true
    },
    async function (accessToken, refreshToken, profile, cb) {
      await createUser.findOrCreate({ googleId: profile.id }, function (err, user) {
        return cb(err, user);
      });
    },
  ),
);


passport.serializeUser(function(user,cb){
cb(null,user);
})

passport.deserializeUser(function(user,cb){
cb(user,null);
})