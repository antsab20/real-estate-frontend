export interface PropertyListing {
  id: string;
  title: string;
  location: string;
  price: number;
  rooms: number;
  bedrooms: number;
  bathrooms: number;
  image: string;
  propertyType: string;
  actionType: 'BUY' | 'RENT';
}

export interface PropertyApi {
  id: string;
  title?: string;
  listing_title?: string;
  location?: string;
  address?: string;
  city?: string;
  neighborhood?: string;
  desired_price?: number;
  price?: number;
  rooms?: number;
  bedrooms?: number;
  bathrooms?: number;
  media_files?: string[];
  property_type?: string;
  propertyType?: string;
  listing_intent?: string;
  actionType?: 'BUY' | 'RENT' | string;
}
