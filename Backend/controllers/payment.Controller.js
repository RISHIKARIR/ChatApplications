import Razorpay from "razorpay";
import { payment } from "../models/payments.js";




const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

export const CreateOrder = async (req, res) => {
  try {
    const amount = 5000;
    const order = await razorpay.orders.create({
        amount,
        currency : "INR",
        receipt : `order_receipt_${Date.now()}`,        
    })
    




    
    await payment.create({
        userId : req.user.id,
        orderId : order.id,
        amount,
        status : order.status
    })
    
    res.json({
        orderId : order.id,
        amount : order.amount,
        keyId : process.env.RAZORPAY_KEY_ID ,
        order : order
    })
    
  } catch (err) {
    console.log("Create Error Caused :", err);
    return;
  }
};




// {
//     "email": "rishikarir0@gmail.com",
//     "password": "Rishi@2005"
// }