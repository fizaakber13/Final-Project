export interface CouponApplyRequest {
  restaurantId: number;
  couponCode: string;
  cartTotal: number;
}