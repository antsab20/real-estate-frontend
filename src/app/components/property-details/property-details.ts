import { AfterViewInit, Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, forkJoin, map, Observable, of } from 'rxjs';
import * as maplibregl from 'maplibre-gl';

interface PropertyApi {
  id: number | string;
  listing_title?: string;
  listingTitle?: string;
  listing_intent?: string;
  listingIntent?: string;
  desired_price?: number | string;
  desiredPrice?: number | string;
  price?: number | string;
  property_type?: string;
  propertyType?: string;
  address?: string;
  city?: string;
  neighborhood?: string;
  postalCode?: string;
  description?: string;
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
}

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
export class PropertyDetailsComponent implements OnInit, AfterViewInit, OnDestroy {
  property: PropertyApi | null = null;
  isLoading = true;
  hasError = false;

  images: string[] = [];
  selectedImageIndex = 0;
  thumbnailStart = 0;
  readonly thumbnailsToShow = 6;
  isImageModalOpen = false;

  stats: StatItem[] = [];
  details: DetailItem[] = [];

  locationText = '';
  titleText = '';
  priceText = '';
  typeText = '';
  intentText = '';

  private map?: maplibregl.Map;
  private mapMarker?: maplibregl.Marker;
  private pendingCoordinates?: { lat: number; lng: number };
  private readonly maptilerKey = 'BXcXJaLdS37XRX5LFpHl';

  @ViewChild('mapCanvas') mapCanvas?: ElementRef<HTMLDivElement>;

  constructor(private http: HttpClient, private route: ActivatedRoute) {}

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

  ngAfterViewInit(): void {
    if (this.pendingCoordinates) {
      this.initMap(this.pendingCoordinates);
    }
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

  get visibleImages(): string[] {
    return this.images.slice(this.thumbnailStart, this.thumbnailStart + this.thumbnailsToShow);
  }

  get canScrollPrev(): boolean {
    return this.thumbnailStart > 0;
  }

  get canScrollNext(): boolean {
    return this.thumbnailStart + this.thumbnailsToShow < this.images.length;
  }

  selectImage(index: number): void {
    this.selectedImageIndex = index;
    this.ensureThumbnailWindow(index);
  }

  openImageModal(): void {
    this.isImageModalOpen = true;
  }

  closeImageModal(): void {
    this.isImageModalOpen = false;
  }

  scrollThumbnails(direction: 'prev' | 'next'): void {
    if (direction === 'prev' && this.canScrollPrev) {
      this.thumbnailStart = Math.max(0, this.thumbnailStart - 1);
      return;
    }

    if (direction === 'next' && this.canScrollNext) {
      this.thumbnailStart = Math.min(
        this.images.length - this.thumbnailsToShow,
        this.thumbnailStart + 1
      );
    }
  }

  private fetchProperty(id: string): void {
    this.isLoading = true;
    this.hasError = false;

    this.http
      .get<PropertyApi>(`http://localhost:3000/api/properties/${id}`)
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

  private hydrateView(data: PropertyApi): void {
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

    const coords = this.resolveCoordinates(data);
    if (coords) {
      if (this.mapCanvas) {
        this.initMap(coords);
      } else {
        this.pendingCoordinates = coords;
      }
    }

    const mediaFiles = data.media_files ?? data.mediaFiles ?? [];
    this.resolveMediaUrls(mediaFiles).subscribe((urls) => {
      this.images = urls.length ? urls : ['/homes/home1.png'];
      this.selectedImageIndex = 0;
      this.thumbnailStart = 0;
    });
  }

  private ensureThumbnailWindow(index: number): void {
    if (index < this.thumbnailStart) {
      this.thumbnailStart = index;
      return;
    }

    const end = this.thumbnailStart + this.thumbnailsToShow - 1;
    if (index > end) {
      this.thumbnailStart = Math.min(index - this.thumbnailsToShow + 1, this.images.length - 1);
    }
  }

  private resolveMediaUrls(mediaFiles: string[]): Observable<string[]> {
    const keys = mediaFiles.filter((item) => Boolean(item));
    if (!keys.length) {
      return of(['/homes/home1.png']);
    }

    return forkJoin(
      keys.map((key) => {
        if (key.startsWith('http')) {
          return of(key);
        }

        return this.http
          .get<{ url: string }>('http://localhost:3000/api/properties/presigned-url', {
            params: { key }
          })
          .pipe(
            map((response) => response.url),
            catchError(() => of('/homes/home1.png'))
          );
      })
    );
  }

  private resolvePropertyType(data: PropertyApi): string {
    const raw = (data.property_type ?? data.propertyType ?? '').toLowerCase();
    if (raw.includes('apartment')) return 'Apartment';
    if (raw.includes('house')) return 'House';
    if (raw.includes('land')) return 'Land';
    if (raw.includes('commercial')) return 'Commercial';
    return data.property_type ?? data.propertyType ?? 'Property';
  }

  private resolveLocation(data: PropertyApi): string {
    const parts = [data.address, data.neighborhood, data.city, data.postalCode].filter(
      (value): value is string => Boolean(value)
    );
    return parts.join(', ') || 'Location available on request';
  }

  private resolveCoordinates(data: PropertyApi): { lat: number; lng: number } | null {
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

  private initMap(coords: { lat: number; lng: number }): void {
    if (!this.mapCanvas || this.map) {
      return;
    }

    this.map = new maplibregl.Map({
      container: this.mapCanvas.nativeElement,
      style: `https://api.maptiler.com/maps/hybrid-v4/style.json?key=${this.maptilerKey}`,
      center: [coords.lng, coords.lat],
      zoom: 13
    });

    this.mapMarker = new maplibregl.Marker({ color: '#ff4d4f' })
      .setLngLat([coords.lng, coords.lat])
      .addTo(this.map);
  }

  private buildStats(data: PropertyApi): StatItem[] {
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

  private buildDetails(data: PropertyApi): DetailItem[] {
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
