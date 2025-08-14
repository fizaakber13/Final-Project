export interface RestaurantRegistrationRequestResponse {
  id: number;
  restaurantName: string;
  email: string;
  contact: string;
  location: string;
  requestedAt: string; // DateTime
}
