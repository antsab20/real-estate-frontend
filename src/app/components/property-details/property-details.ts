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
        listing_intent: 'Rent',
        listing_title: 'Sunny two-bedroom near central park',
        desired_price: '1850.00',
        property_type: 'Apartment',
        rooms: 4,
        bedrooms: 2,
        bathrooms: 2,
        square_feet: 980,
        house_square_meters: '91.00',
        land_square_meters: '0.00',
        land_frontage: '0.00',
        compartmentalization: 'Decomandat',
        confort: '1',
        level: '5',
        construction_year: '2000-2008',
        property_condition: 'Move-in ready',
        description:
          'Light-filled living area with balcony access.\nModern kitchen with updated appliances.\nWalkable to transit, cafes, and parks.',
        contact_name: 'Jamie Reynolds',
        contact_email: 'jamie.reynolds@example.com',
        contact_phone: '(555) 321-7788',
        latitude: 44.4313,
        longitude: 26.1216,
        media_files: [
          '/homes/home2.png',
          '/homes/home4.png',
          '/homes/home1.png',
          '/homes/home5.png',
          '/homes/home3.png',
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
    if (raw.includes('house') || raw.includes('home')) return 'Home';
    if (raw.includes('land')) return 'Land';
    if (raw.includes('commercial')) return 'Commercial Space';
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
    const propertyType = this.resolvePropertyType(data).toLowerCase();
    const bedrooms = this.formatNumber(data.bedrooms);
    const squareFeet = this.formatNumber(data.square_feet ?? data.squareFeet, 'sq ft');
    const houseSize = this.formatNumber(data.house_square_meters ?? data.houseSquareMeters, 'm²');
    const landSize = this.formatNumber(data.land_square_meters ?? data.landSquareMeters, 'm²');
    const landType = data.land_type ?? data.landType ?? null;

    const pushStat = (label: string, value?: string | null) => {
      if (!value) {
        return;
      }
      stats.push({ label, value });
    };

    if (propertyType.includes('apartment') || propertyType.includes('home')) {
      pushStat('Price', this.priceText);
      pushStat('Square feet', squareFeet ?? houseSize ?? undefined);
      pushStat('Bedroom', bedrooms);
    } else if (propertyType.includes('land')) {
      pushStat('Price', this.priceText);
      pushStat('Land size', landSize);
      pushStat('Type of land', landType ?? undefined);
    } else if (propertyType.includes('commercial')) {
      pushStat('Price', this.priceText);
      pushStat('Square feet', squareFeet);
      pushStat('Type of land', landType ?? undefined);
    } else {
      pushStat('Price', this.priceText);
      pushStat('Square feet', squareFeet);
      pushStat('Bedroom', bedrooms);
    }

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
      pushDetail('Level', data.level);
      pushDetail('Construction year', data.construction_year ?? data.constructionYear);
    } else if (propertyType.includes('home')) {
      pushDetail('Land size', this.formatNumber(data.land_square_meters ?? data.landSquareMeters, 'm²'));
      pushDetail('Construction year', data.construction_year ?? data.constructionYear);
    } else if (propertyType.includes('commercial')) {
      pushDetail('Square feet', this.formatNumber(data.square_feet ?? data.squareFeet, 'sq ft'));
      pushDetail('Category', data.commercial_category ?? data.commercialCategory);
    } else if (propertyType.includes('land')) {
      pushDetail('Front stradal', this.formatNumber(data.land_frontage ?? data.landFrontage, 'm'));
      pushDetail('Land classification', data.land_classification ?? data.landClassification);
    } else {
      pushDetail('Construction year', data.construction_year ?? data.constructionYear);
    }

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

    pushDetail('Contact name', data.contactName ?? data.contact_name ?? null);
    pushDetail('Phone', data.contactPhone ?? data.contact_phone ?? null);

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
