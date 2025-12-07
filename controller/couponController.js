import { coupons, userCouponUsage } from "../data/couponStore.js";
import { findBestCoupon } from "../utils/coupon.js";


export const createCoupon = (req, res) => {

  const coupon = req.body;

  if (!coupon || !coupon.code) {
    return res.status(400).json({
      message: "Coupon data missing or invalid"
    });
  }

  const exists = coupons.find(c => c.code === coupon.code);
  if (exists) {
    return res.status(400).json({ message: "Coupon already exists" });
  }

  coupons.push(coupon);

  res.status(201).json({
    message: "Coupon Created Successfully",
    coupon
  });
};




export const getBestCoupon = (req, res) => {
  const { user, cart } = req.body;

  if (!user || !cart) {
    return res.status(400).json({ message: "User & Cart required" });
  }

  const bestCoupon = findBestCoupon(user, cart, coupons, userCouponUsage);
  res.json(bestCoupon);
};
