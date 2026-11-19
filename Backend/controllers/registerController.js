import bcrypt from "bcrypt";
import { createUser } from "../models/userModel.js";
import { where } from "sequelize";
import jwt from "jsonwebtoken";
import { redis } from "../db/redis.js";

const filter = "gamertags";

async function bloomExists(gamerTag) {
  try {
    return await redis.call("BF.EXISTS", filter, gamerTag);
  } catch (err) {
    console.log(err, "errorrr");
  }
}

async function createBloom(gamerTag) {
  try {
    return await redis.call("BF.ADD", filter, gamerTag);
  } catch (err) {
    console.log("error");
  }
}

export const register = async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({
      message: "All fields are required",
      success: false,
    });
  }

  try {
    const isTaken = await bloomExists(name);

    console.log(isTaken, "isketajhuhuh");

    if (isTaken == 1) {
      const existingTag = await createUser.findOne({
        where: { name },
      });

      if (existingTag) {
        return res.status(400).json({
          message: "GamerTag is already taken",
          success: false,
          reason: "GAMER_TAG"
        });
      }
    }

    const exist = await createUser.findOne({ where: { email: email } });

    if (exist) {
      return res.status(400).json({
        message: "User with this email already exists",
        success: false,
      });
    }

    const hashedpassword = await bcrypt.hash(password, 10);

    let accesstokentoken = jwt.sign(
      { email: email },
      process.env.JWT_ACCESS_SECRET_KEY,
      {
        expiresIn: "15h",
      },
    );

    let refreshtoken = jwt.sign(
      {
        email: email,
      },
      process.env.JWT_REFRESH_SECRET_KEY,
      {
        expiresIn: "7d",
      },
    );



    refreshtoken = await bcrypt.hash(refreshtoken, 10);

    const user = await createUser.create({
      name,
      email,
      password: hashedpassword,
      refreshtoken: refreshtoken,
    });

      const bloom = await createBloom(name);


          res.cookie("accesstoken", accesstokentoken, {
      httpOnly: true,
      secure: true,
      sameSite: "none",
      maxAge: 15 * 6000 * 1000,
    });

    res.cookie("refreshtoken", refreshtoken, {
      httpOnly: true,
      secure: true,
      sameSite: "none",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
  

      

    return res.status(200).json({
      message: "User has been Successfully created",
      success: true,
      data: {
        name: user.name,
        email: user.email,
      },
    });
  } catch (err) {
    console.log(err, "ye errror hai");
    return res.status(500).json({
      message: "Something went wrong",
      err: err,
    });
  }
};
