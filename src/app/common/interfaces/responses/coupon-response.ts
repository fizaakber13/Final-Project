export interface CouponResponse {
  id: number;
  code: string;
  discountAmount: number;
  discountType: string; // This might be a string representation of DiscountType enum
  condition: string;
  minOrderAmount: number | null;
  expirationDate: string | null; // DateTime
  isActive: boolean;
}
