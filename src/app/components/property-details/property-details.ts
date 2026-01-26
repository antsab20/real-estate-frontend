import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, forkJoin, Observable, of } from 'rxjs';
import * as maplibregl from 'maplibre-gl';
import { PropertyResponse } from '../../../api/model/model';
import { PropertiesService } from '../../../api/service/properties.service';

interface DetailItem {
  label: string;
  value: string;
}

interface StatItem {
  label: string;
  value: string;
}

@Component({
  selector: 'app-property-details',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './property-details.html',
  styleUrls: ['./property-details.scss']
})
export class PropertyDetailsComponent implements OnInit, OnDestroy {
  property: PropertyResponse | null = null;
  isLoading = true;
  hasError = false;

  images: string[] = [];
  selectedImageIndex = 0;
  isImageModalOpen = false;
  isMapOpen = false;

  stats: StatItem[] = [];
  details: DetailItem[] = [];
  listingDetails: DetailItem[] = [];
  locationDetails: DetailItem[] = [];
  contactDetails: DetailItem[] = [];

  hasCoordinates = false;

  locationText = '';
  titleText = '';
  priceText = '';
  typeText = '';
  intentText = '';

  private map?: maplibregl.Map;
  private mapMarker?: maplibregl.Marker;
  private currentCoordinates?: { lat: number; lng: number };
  private readonly maptilerKey = 'BXcXJaLdS37XRX5LFpHl';
  private readonly useMockData = true;

  @ViewChild('fullMapCanvas') fullMapCanvas?: ElementRef<HTMLDivElement>;

  constructor(private propertiesService: PropertiesService, private route: ActivatedRoute) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const id = params.get('id');
      if (!id) {
        this.hasError = true;
        this.isLoading = false;
        return;
      }

      this.fetchProperty(id);
    });
  }

  ngOnDestroy(): void {
    this.map?.remove();
  }

  get selectedImage(): string {
    if (!this.images.length) {
      return '/homes/home1.png';
    }
    return this.images[this.selectedImageIndex] ?? this.images[0];
  }

  get sideImages(): string[] {
    return this.images.slice(1, 3);
  }

  get remainingPhotos(): number {
    return Math.max(this.images.length - 3, 0);
  }

  selectImage(index: number): void {
    this.selectedImageIndex = index;
  }

  openImageModal(): void {
    this.isImageModalOpen = true;
  }

  closeImageModal(): void {
    this.isImageModalOpen = false;
  }

  openMap(): void {
    if (!this.currentCoordinates) {
      return;
    }
    this.isMapOpen = true;
    setTimeout(() => {
      this.mountMap();
    }, 0);
  }

  closeMap(): void {
    this.isMapOpen = false;
    this.map?.remove();
    this.map = undefined;
    this.mapMarker = undefined;
  }

  private fetchProperty(id: string): void {
    this.isLoading = true;
    this.hasError = false;

    if (this.useMockData) {
      const mockProperty: PropertyResponse = {
        id,
        listing_intent: 'Sell',
        listing_title: 'fdfdsfdsfsd',
        desired_price: '200000.00',
        property_type: 'Apartment',
        rooms: 0,
        bedrooms: 3,
        bathrooms: 3,
        square_feet: 4535434,
        house_square_meters: '0.00',
        land_square_meters: '0.00',
        land_frontage: '0.00',
        compartmentalization: 'Nedecomandat',
        confort: '3',
        level: '12',
        construction_year: '1941-1977',
        property_condition: 'Renovated',
        description: 'fdsdddda\nfds\nsd\nd\nfd\nfsd',
        contact_name: 'SABIN ANTOHE',
        contact_email: 'antohe.sabin@yahoo.com',
        contact_phone: '0743693283',
        latitude: 44.43083,
        longitude: 26.12227,
        media_files: [
          '/homes/home1.png',
          '/homes/home2.png',
          '/homes/home3.png',
          '/homes/home4.png',
          '/homes/home5.png',
          '/homes/home6.png'
        ]
      };
      this.property = mockProperty;
      this.hydrateView(mockProperty);
      this.isLoading = false;
      return;
    }

    this.propertiesService
      .getProperty(id)
      .pipe(
        catchError(() => {
          this.hasError = true;
          this.isLoading = false;
          return of(null);
        })
      )
      .subscribe((data) => {
        if (!data) {
          return;
        }
        this.property = data;
        this.hydrateView(data);
        this.isLoading = false;
      });
  }

  private hydrateView(data: PropertyResponse): void {
    this.titleText =
      data.listing_title ?? data.listingTitle ?? `${this.resolvePropertyType(data)} in ${this.resolveLocation(data)}`;
    this.intentText = data.listing_intent ?? data.listingIntent ?? 'Listing';
    this.typeText = this.resolvePropertyType(data);
    this.locationText = this.resolveLocation(data);
    this.priceText = this.formatPrice(
      data.desired_price ?? data.desiredPrice ?? data.price ?? null
    );
    this.stats = this.buildStats(data);
    this.details = this.buildDetails(data);
    this.listingDetails = this.buildListingDetails(data);
    this.locationDetails = this.buildLocationDetails(data);
    this.contactDetails = this.buildContactDetails(data);

    const coords = this.resolveCoordinates(data);
    this.currentCoordinates = coords ?? undefined;
    this.hasCoordinates = Boolean(coords);

    const mediaFiles = data.media_files ?? data.mediaFiles ?? [];
    this.resolveMediaUrls(mediaFiles).subscribe((urls) => {
      this.images = urls.length ? urls : ['/homes/home1.png'];
      this.selectedImageIndex = 0;
    });
  }

  private resolveMediaUrls(mediaFiles: string[]): Observable<string[]> {
    const keys = mediaFiles.filter((item) => Boolean(item));
    if (!keys.length) {
      return of(['/homes/home1.png']);
    }

    return forkJoin(
      keys.map((key) => {
        if (key.startsWith('http') || key.startsWith('/')) {
          return of(key);
        }

        return this.propertiesService
          .getPresignedUrl(key)
          .pipe(catchError(() => of('/homes/home1.png')));
      })
    );
  }

  private resolvePropertyType(data: PropertyResponse): string {
    const raw = (data.property_type ?? data.propertyType ?? '').toLowerCase();
    if (raw.includes('apartment')) return 'Apartment';
    if (raw.includes('house')) return 'House';
    if (raw.includes('land')) return 'Land';
    if (raw.includes('commercial')) return 'Commercial';
    return data.property_type ?? data.propertyType ?? 'Property';
  }

  private resolveLocation(data: PropertyResponse): string {
    const parts = [data.address, data.neighborhood, data.city, data.postalCode].filter(
      (value): value is string => Boolean(value)
    );
    return parts.join(', ') || 'Location available on request';
  }

  private resolveCoordinates(data: PropertyResponse): { lat: number; lng: number } | null {
    const latRaw = data.latitude;
    const lngRaw = data.longitude;
    if (latRaw === undefined || lngRaw === undefined || latRaw === null || lngRaw === null) {
      return null;
    }

    const lat = typeof latRaw === 'string' ? Number(latRaw) : latRaw;
    const lng = typeof lngRaw === 'string' ? Number(lngRaw) : lngRaw;

    if (Number.isNaN(lat) || Number.isNaN(lng)) {
      return null;
    }

    return { lat, lng };
  }

  private mountMap(): void {
    if (!this.fullMapCanvas || this.map || !this.currentCoordinates) {
      return;
    }

    this.map = new maplibregl.Map({
      container: this.fullMapCanvas.nativeElement,
      style: `https://api.maptiler.com/maps/hybrid-v4/style.json?key=${this.maptilerKey}`,
      center: [this.currentCoordinates.lng, this.currentCoordinates.lat],
      zoom: 13
    });

    this.mapMarker = new maplibregl.Marker({ color: '#ff4d4f' })
      .setLngLat([this.currentCoordinates.lng, this.currentCoordinates.lat])
      .addTo(this.map);
  }

  private buildStats(data: PropertyResponse): StatItem[] {
    const stats: StatItem[] = [];
    const bedrooms = this.formatNumber(data.bedrooms);
    const bathrooms = this.formatNumber(data.bathrooms);
    const rooms = this.formatNumber(data.rooms);
    const squareFeet = this.formatNumber(data.square_feet ?? data.squareFeet, 'Sq ft');

    if (bedrooms) stats.push({ label: 'Bedrooms', value: bedrooms });
    if (bathrooms) stats.push({ label: 'Bathrooms', value: bathrooms });
    if (rooms) stats.push({ label: 'Rooms', value: rooms });
    if (squareFeet) stats.push({ label: 'Square feet', value: squareFeet });

    return stats;
  }

  private buildDetails(data: PropertyResponse): DetailItem[] {
    const details: DetailItem[] = [];
    const propertyType = this.resolvePropertyType(data).toLowerCase();

    const pushDetail = (label: string, value?: string | number | null) => {
      if (value === undefined || value === null || value === '') {
        return;
      }
      details.push({ label, value: String(value) });
    };

    if (propertyType.includes('apartment')) {
      pushDetail('Bedrooms', data.bedrooms ?? null);
      pushDetail('Bathrooms', data.bathrooms ?? null);
      pushDetail('Square feet', this.formatNumber(data.square_feet ?? data.squareFeet, 'sq ft'));
      pushDetail('Compartmentalization', data.compartmentalization);
      pushDetail('Comfort', data.confort);
      pushDetail('Level', data.level);
      pushDetail('Construction year', data.construction_year ?? data.constructionYear);
      pushDetail('Property condition', data.property_condition ?? data.propertyCondition);
      pushDetail('Price', this.priceText);
    } else if (propertyType.includes('house')) {
      pushDetail('Bedrooms', data.bedrooms ?? null);
      pushDetail('Bathrooms', data.bathrooms ?? null);
      pushDetail('House size', this.formatNumber(data.house_square_meters ?? data.houseSquareMeters, 'm²'));
      pushDetail('House type', data.house_type ?? data.houseType);
      pushDetail('Land size', this.formatNumber(data.land_square_meters ?? data.landSquareMeters, 'm²'));
      pushDetail('Price', this.priceText);
      pushDetail('Construction year', data.construction_year ?? data.constructionYear);
      pushDetail('Levels above Parter', data.levels_above_parter ?? data.levelsAboveParter);
      pushDetail('Property condition', data.property_condition ?? data.propertyCondition);
    } else if (propertyType.includes('commercial')) {
      pushDetail('Category', data.commercial_category ?? data.commercialCategory);
      pushDetail('Square feet', this.formatNumber(data.square_feet ?? data.squareFeet, 'sq ft'));
      pushDetail('Price', this.priceText);
    } else if (propertyType.includes('land')) {
      pushDetail('Type of land', data.land_type ?? data.landType);
      pushDetail('Land classification', data.land_classification ?? data.landClassification);
      pushDetail('Land size', this.formatNumber(data.land_square_meters ?? data.landSquareMeters, 'm²'));
      pushDetail('Front stradal', this.formatNumber(data.land_frontage ?? data.landFrontage, 'm'));
      pushDetail('Price', this.priceText);
    } else {
      pushDetail('Bedrooms', data.bedrooms ?? null);
      pushDetail('Bathrooms', data.bathrooms ?? null);
      pushDetail('Square feet', this.formatNumber(data.square_feet ?? data.squareFeet, 'sq ft'));
      pushDetail('Price', this.priceText);
    }

    return details;
  }

  private buildListingDetails(data: PropertyResponse): DetailItem[] {
    const details: DetailItem[] = [];
    const pushDetail = (label: string, value?: string | number | null) => {
      if (value === undefined || value === null || value === '') {
        return;
      }
      details.push({ label, value: String(value) });
    };

    pushDetail('Listing title', data.listing_title ?? data.listingTitle ?? data.title);
    pushDetail('Listing intent', data.listing_intent ?? data.listingIntent);
    pushDetail('Property type', this.resolvePropertyType(data));
    pushDetail('Desired price', this.priceText);

    return details;
  }

  private buildLocationDetails(data: PropertyResponse): DetailItem[] {
    const details: DetailItem[] = [];
    const pushDetail = (label: string, value?: string | number | null) => {
      if (value === undefined || value === null || value === '') {
        return;
      }
      details.push({ label, value: String(value) });
    };

    pushDetail('Address', data.address);
    pushDetail('Neighborhood', data.neighborhood);
    pushDetail('City', data.city);
    pushDetail('Postal code', data.postalCode);
    pushDetail('Latitude', data.latitude ?? null);
    pushDetail('Longitude', data.longitude ?? null);

    return details;
  }

  private buildContactDetails(data: PropertyResponse): DetailItem[] {
    const details: DetailItem[] = [];
    const pushDetail = (label: string, value?: string | number | null) => {
      if (value === undefined || value === null || value === '') {
        return;
      }
      details.push({ label, value: String(value) });
    };

    pushDetail('Full name', data.contactName ?? data.contact_name ?? null);
    pushDetail('Email', data.contactEmail ?? data.contact_email ?? null);
    pushDetail('Phone number', data.contactPhone ?? data.contact_phone ?? null);
    pushDetail('Agency', data.contactAgency ?? data.contact_agency ?? null);

    return details;
  }

  private formatNumber(value?: number | string | null, unit?: string): string | null {
    if (value === undefined || value === null || value === '') {
      return null;
    }
    const parsed = typeof value === 'string' ? Number(value) : value;
    if (Number.isNaN(parsed)) {
      return null;
    }
    return unit ? `${parsed} ${unit}` : `${parsed}`;
  }

  private formatPrice(value: number | string | null): string {
    if (value === null || value === undefined || value === '') {
      return 'Price on request';
    }

    const parsed = typeof value === 'string' ? Number(value) : value;
    if (Number.isNaN(parsed)) {
      return 'Price on request';
    }

    return new Intl.NumberFormat('en-GB', {
      style: 'currency',
      currency: 'EUR',
      maximumFractionDigits: 0
    }).format(parsed);
  }
}
