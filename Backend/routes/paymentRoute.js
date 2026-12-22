import express from "express"
import { CreateOrder } from "../controllers/payment.Controller.js";
import { verifytoken } from "../middlewares/auth.middlewares.js";
import crypto from "crypto"


 const router = express.Router();



router.post("/payment/create-order",verifytoken,CreateOrder);
router.post("/payment/verify",verifytoken,async(req,res)=>{
    const { order_id,payment_id,signature } = req.body;
    
    const expected = crypto.createHmac("sha256",process.env.RAZORPAY_KEY_SECRET)

    const updated = expected.update(order_id + "|" + payment_id)

    const expectedHex = updated.digest("hex");

    if(expectedHex == signature){
        return res.json({
            success : true
        });
    }else{
        return res.json({
            success : false
        })
    }



})

export default router;