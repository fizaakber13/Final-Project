import { OrderItemResponse } from './order-item-response';

export interface OrderResponse {
  id: number;
  userId: number;
  restaurantId: number;
  orderDate: string; // DateTime
  totalAmount: number;
  status: string;
  address: string;
  paymentMethod: string;
  orderItems: OrderItemResponse[];
}
