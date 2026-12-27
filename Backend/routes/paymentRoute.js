import express from "express";
import { CreateOrder, verifyPayment } from "../controllers/payment.Controller.js";
import { verifytoken } from "../middlewares/auth.middlewares.js";
import crypto from "crypto";
import { payment } from "../models/payments.js";
import { seq } from "../db/db.js";
import { createUser } from "../models/userModel.js";
import { validateSignature } from "../middlewares/validateSignature.js";
import { razorpayWebhook } from "../controllers/payment.Controller.js";

const router = express.Router();

router.post("/payment/create-order", verifytoken, CreateOrder);
router.post("/payment/verify", verifytoken,verifyPayment);
router.post("/payment/webhook",validateSignature,razorpayWebhook)





export default router;



