import passport from "passport";
import { Strategy as GoogleStrategy, Strategy } from "passport-google-oauth20";
import dotenv from "dotenv";
import { createUser } from "../models/userModel.js";
import { Op, where } from "sequelize";
dotenv.config();

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.CLIENT_ID,
      clientSecret: process.env.CLIENT_SECRET,
      callbackURL: process.env.GOOGLE_CALLBACK_URL,
      // passReqToCallback : true
    },
    async function (accessToken, refreshToken, profile, cb) {

      console.log(profile,"feosfoirfhiorhoui");

      try{
    const [user,created] =  await createUser.findOrCreate({
        where : {
          [Op.or] : [
          {google_id : profile.id},
          {email : profile.emails[0].value}
          ]
        },
        defaults : {
          name : profile.displayName,
          email : profile.emails[0].value
        }
      });

      return cb(null,user);


    }catch(err){
      console.log("Google Auth error : ",err)
      return;
    }

    },
  ),
);



export { passport };