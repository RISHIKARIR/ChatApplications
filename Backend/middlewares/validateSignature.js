import crypto from "crypto"


export const validateSignature = async (req, res, next) => {
  try {
    const signature = req.headers["x-razorpay-signature"];
    
    if (!signature)
      return res.status(401).json({
        message: "Signature is Missing",
      });

    const payload = JSON.stringify(req.body);

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_WEBHOOK_SECRET)
      .update(payload)
      .digest("hex");

    if (expectedSignature !== signature)
      return res.status(403).json({
        message: "Invalid Signature",
      });

    next();
  } catch (err) {
    console.log("Validate Signature Error:", err);
  }
};
