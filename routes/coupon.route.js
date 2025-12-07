import express from "express";
import { createCoupon, getBestCoupon } from "../controller/couponController.js";

const router = express.Router();

router.post("/create", createCoupon);
router.post("/best", getBestCoupon);

export default router;
