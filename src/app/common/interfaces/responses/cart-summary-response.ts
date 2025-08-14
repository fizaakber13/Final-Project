export interface CartSummaryResponse {
  restaurantId: number;
  restaurantName: string;
  totalPrice: number;
  items: CartSummaryItemResponse[];
}

export interface CartSummaryItemResponse {
  id: number;
  menuItemId: number;
  name: string;
  quantity: number;
  unitPrice: number;
  subTotal: number;
}

export interface CartSummaryApiResponse {
  message: string;
  result: CartSummaryResponse[];
}
