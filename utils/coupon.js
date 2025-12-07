export const findBestCoupon = (user, cart, coupons, userCouponUsage) => {
  const now = new Date();
  let best = null;
  let bestDiscount = 0;

  const cartValue = cart.items.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );

  for (const coupon of coupons) {
    
    const start = new Date(coupon.startDate);
    const end = new Date(coupon.endDate);

    if (now < start || now > end) continue;

    const used = userCouponUsage[`${user.userId}_${coupon.code}`] || 0;
    if (coupon.usageLimitPerUser && used >= coupon.usageLimitPerUser) continue;

    const e = coupon.eligibility || {};

    if (e.allowedUserTiers && !e.allowedUserTiers.includes(user.userTier)) continue;
    if (e.minLifetimeSpend && user.lifetimeSpend < e.minLifetimeSpend) continue;
    if (e.minOrdersPlaced && user.ordersPlaced < e.minOrdersPlaced) continue;
    if (e.firstOrderOnly && user.ordersPlaced > 0) continue;
    if (e.allowedCountries && !e.allowedCountries.includes(user.country)) continue;

    if (e.minCartValue && cartValue < e.minCartValue) continue;
    if (e.minItemsCount) {
      const items = cart.items.reduce((s, i) => s + i.quantity, 0);
      if (items < e.minItemsCount) continue;
    }

    if (e.applicableCategories) {
      const ok = cart.items.some(i => e.applicableCategories.includes(i.category));
      if (!ok) continue;
    }

    if (e.excludedCategories) {
      const bad = cart.items.some(i => e.excludedCategories.includes(i.category));
      if (bad) continue;
    }

    let discount = 0;
    if (coupon.discountType === "FLAT") {
      discount = coupon.discountValue;
    } else {
      discount = (coupon.discountValue / 100) * cartValue;
      if (coupon.maxDiscountAmount) {
        discount = Math.min(discount, coupon.maxDiscountAmount);
      }
    }

    if (
      discount > bestDiscount ||
      (discount === bestDiscount && best && new Date(coupon.endDate) < new Date(best.endDate)) ||
      (discount === bestDiscount && best && coupon.code < best.code)
    ) {
      best = { ...coupon, discount };
      bestDiscount = discount;
    }
  }

  if (best) {
    const key = `${user.userId}_${best.code}`;
    userCouponUsage[key] = (userCouponUsage[key] || 0) + 1;
  }

  return best || { message: "No applicable coupon found" };
};
