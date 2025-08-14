export interface CartItem {
  id: number;
  userId: number;
  menuItemId: number;
  quantity: number;
}

export interface AddCartItemRequest {
  userId: number;
  restaurantId: number;
  menuItemId: number;
  quantity: number;
}
