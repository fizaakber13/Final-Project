export interface CreateCouponRequest {
  code: string;
  discountAmount: number;
  discountType: string;
  condition: string;
  minOrderAmount: number | null;
  expirationDate: string | null; // DateTime
  isActive: boolean;
}
