import jwt from "jsonwebtoken"



export const signAccessToken = (user)=>{
return jwt.sign({email : user.email},process.env.JWT_ACCESS_SECRET_KEY,{expiresIn : "15m"})
}


export const signRefreshToken = (user)=>{
   return jwt.sign({email : user.email }, process.env.JWT_REFRESH_SECRET_KEY,{expiresIn : "7d"});
}


export const refreshTokenOptions = {
    httpOnly : true,
    secure : process.env.NODE_ENV === "production",
    sameSite : "none",
    maxAge : 7 * 24 * 60 * 60 * 1000
}
