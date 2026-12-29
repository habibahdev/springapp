export interface Address {
  id: number;
  label: string;
  recipientName: string;
  street: string;
  additionalAddress: string|null;
  postalCode: string;
  city: string;
  country: string;
  phone: string;
  defaultAddress: boolean;
}

export interface AddressRequest {
  label: string;
  recipientName: string;
  street: string;
  additionalAddress: string|null;
  postalCode: string;
  city: string;
  country: string;
  phone: string;
  defaultAddress: boolean;
}
