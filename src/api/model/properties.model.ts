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
  squareFeet?: number | null;
  houseSquareMeters?: number | null;
  landSquareMeters?: number | null;
  landFrontage?: number | null;
  commercialCategory?: string;
  landType?: string;
  landClassification?: string;
  houseType?: string;
  levelsAboveParter?: number | null;
  compartmentalization?: string;
  confort?: string;
  level?: string;
  constructionYear?: string;
  propertyCondition?: string;
}

// API response shape for a property (normalized and raw API field names included).
export interface PropertyResponse {
  id: string;
  title?: string;
  listing_title?: string;
  listingTitle?: string;
  listing_intent?: string;
  listingIntent?: string;
  location?: string;
  address?: string;
  city?: string;
  neighborhood?: string;
  postalCode?: string;
  description?: string;
  desired_price?: number | string;
  desiredPrice?: number | string;
  price?: number | string;
  property_type?: string;
  propertyType?: string;
  latitude?: number | string;
  longitude?: number | string;
  rooms?: number | string | null;
  bedrooms?: number | string | null;
  bathrooms?: number | string | null;
  square_feet?: number | string | null;
  squareFeet?: number | string | null;
  house_square_meters?: number | string | null;
  houseSquareMeters?: number | string | null;
  land_square_meters?: number | string | null;
  landSquareMeters?: number | string | null;
  land_type?: string;
  landType?: string;
  land_classification?: string;
  landClassification?: string;
  land_frontage?: number | string | null;
  landFrontage?: number | string | null;
  house_type?: string;
  houseType?: string;
  levels_above_parter?: number | string | null;
  levelsAboveParter?: number | string | null;
  commercial_category?: string;
  commercialCategory?: string;
  compartmentalization?: string;
  confort?: string;
  level?: string;
  construction_year?: string;
  constructionYear?: string;
  property_condition?: string;
  propertyCondition?: string;
  media_files?: string[] | null;
  mediaFiles?: string[] | null;
  contact_name?: string;
  contactName?: string;
  contact_email?: string;
  contactEmail?: string;
  contact_phone?: string;
  contactPhone?: string;
  contact_agency?: string;
  contactAgency?: string;
  actionType?: 'BUY' | 'RENT' | string;
}

export interface PropertyPresignRequest {
  ownerId: string;
  fileName: string;
  contentType: string;
  expiresIn: number;
}

export interface PropertyPresignResponse {
  url: string;
  key: string;
  bucket: string;
  expiresIn: string | number;
}

// API request body for creating a property (camelCase only, required fields).
export interface PropertyCreateRequestBody {
  listingIntent: string;
  listingTitle: string;
  desiredPrice: string;
  propertyType: string;
  latitude: string;
  longitude: string;
  rooms: number | null;
  bedrooms: number | null;
  bathrooms: number | null;
  squareFeet: number | null;
  houseSquareMeters: number | null;
  landSquareMeters: number | null;
  landType: string;
  landClassification: string;
  landFrontage: number | null;
  houseType: string;
  levelsAboveParter: number | null;
  houseLevels: string[];
  commercialCategory: string;
  compartmentalization: string;
  confort: string;
  level: string;
  constructionYear: string;
  propertyCondition: string;
  address: string;
  city: string;
  neighborhood: string;
  postalCode: string;
  description: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  contactAgency: string;
}

export interface PropertyCreateRequest extends PropertyCreateRequestBody {
  mediaKeys: string[];
}
