import Razorpay from "razorpay";
import { payment, webhook_events } from "../models/payments.js";
import crypto from "crypto";
import { seq } from "../db/db.js";
import { createUser } from "../models/userModel.js";

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

export const CreateOrder = async (req, res) => {
  try {
    const amount = 3000;
    const order = await razorpay.orders.create({
      amount,
      currency: "INR",
      receipt: `order_receipt_${Date.now()}`,
    });

    await payment.create({
      userId: req.user.id,
      orderId: order.id,
      amount,
      status: order.status,
    });

    res.json({
      orderId: order.id,
      amount: order.amount,
      keyId: process.env.RAZORPAY_KEY_ID,
      order: order,
    });
  } catch (err) {
    console.log("Create Error Caused :", err);
    return res.status(500).json({
      success: false,
      message: "Failed to create order",
    });
  }
};

export const verifyPayment = async (req, res) => {
  try {
    const { order_id, payment_id, signature } = req.body;

    if (!order_id || !payment_id || !signature) {
      return res
        .status(401)
        .json({ message: "Payment Verification Details are missing" });
    }

    const expected = crypto.createHmac(
      "sha256",
      process.env.RAZORPAY_KEY_SECRET,
    );

    const updated = expected.update(order_id + "|" + payment_id);

    const expectedHex = updated.digest("hex");

    if (expectedHex == signature) {
      await seq.transaction(async (t) => {
        await payment.update(
          { paymentId: payment_id, status: "paid" },
          {
            where: {
              orderId: order_id,
              status: "pending",
            },
            transaction: t,
          },
        );
        await createUser.update(
          {
            isPremium: true,
          },
          {
            where: {
              id: req.user.id,
            },
            transaction: t,
          },
        );
      });

      return res.json({
        success: true,
        message: "Payment Verified Successfully,Enjoy Your Service",
      });
    } else {
      return res.status(400).json({
        message: "Invalid Payment Signature",
        success: false,
      });
    }
  } catch (err) {
    return res.status(500).json({
      message: "Payment Verification Error Occured",
      success: false,
    });
  }
};

export const razorpayWebhook = async (req, res) => {
  try {
    const eventId = req.headers["x-razorpay-event-id"];

    if (!eventId) return res.sendStatus(200);

    const { event, payload } = req.body;

    const userPayment = payload.payment.entity;

    const [record, created] = await webhook_events.findOrCreate({
      where: {
        event_id: eventId,
      },
      defaults: {
        event_type: event,
        amount: userPayment.amount,
        payload: payload,
        status: "received",
      },
    });

    if (record.status !== "received") return res.status(200);

    let status = "ignored";

    switch (event) {
      case "payment.authorized":
        status = "authorized";
        console.log("Authorizeddd");
        break;
      case "payment.captured":
        status = "captured";
        await payment.update({
          paymentId: userPayment.id,
          status: status,
        },

        

          {
            where: {
              orderId: userPayment.order_id,
            },
          });
      
        break;
      case "payment.failed":
        status = "failed";
        console.log("failed");
        break;
    }

    if (status != "captured") {
      record.update({ status: status });
    }

    return res.status(200);
  } catch (err) {
    console.log("WebHook Error", err);

    return res.status(500).json({
      message: "WebHook Error",
    });
  }
};
