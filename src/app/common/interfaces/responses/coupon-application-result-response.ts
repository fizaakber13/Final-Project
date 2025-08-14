export enum DiscountType {
  Percentage = "Percentage",
  FixedAmount = "FixedAmount",
  // Add other possible values if known from backend
}

export interface CouponApplicationResultResponse {
  success: boolean;
  message: string;
  code: string | null;
  discountAmount: number | null;
  discountType: DiscountType | null;
}
