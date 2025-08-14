import { CreateOrderItemRequest } from './create-order-item-request';

export interface CreateOrderRequest {
  userId: number;
  restaurantId: number;
  addressId: number;
  paymentMethod: string;
  couponCode?: string;
  orderItems: CreateOrderItemRequest[];
}
