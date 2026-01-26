import { Component, DestroyRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, forkJoin, map, Observable, of, switchMap } from 'rxjs';
import { MapComponent } from '../map/map';
import { PropertiesService } from '../../../api/service/properties.service';
import { PropertyListing, PropertyResponse } from '../../../api/model/model';

@Component({
  selector: 'app-search-body',
  standalone: true,
  imports: [CommonModule, FormsModule, MapComponent],
  templateUrl: './search-body.html',
  styleUrls: ['./search-body.scss']
})
export class SearchBodyComponent {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private propertiesService = inject(PropertiesService);
  private destroyRef = inject(DestroyRef);

  filters = {
    actionType: 'BUY',
    location: '',
    propertyType: '',
    minPrice: null as number | null,
    maxPrice: null as number | null,
    bedrooms: null as number | null
  };

  actionTypes = [
    { label: 'Buy', value: 'BUY' },
    { label: 'Rent', value: 'RENT' }
  ];

  propertyTypes = ['Apartment', 'House', 'Townhouse', 'Villa', 'Studio'];

  properties: PropertyListing[] = [];

  constructor() {
    this.route.queryParams
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((params) => {
        this.filters.actionType = (params['actionType'] as 'BUY' | 'RENT') ?? 'BUY';
        this.filters.location = params['location'] ?? '';
        this.filters.propertyType = params['propertyType'] ?? '';
        this.filters.minPrice = this.parseNumberParam(params['minPrice'] ?? null);
        this.filters.maxPrice = this.parseNumberParam(params['maxPrice'] ?? null);
        this.filters.bedrooms = this.parseNumberParam(params['bedrooms'] ?? null);
        this.fetchProperties(params);
      });
  }

  get filteredProperties(): PropertyListing[] {
    return this.properties.filter((property) => {
      if (this.filters.actionType && property.actionType !== this.filters.actionType) {
        return false;
      }

      if (this.filters.propertyType && property.propertyType !== this.filters.propertyType) {
        return false;
      }

      if (this.filters.location) {
        const needle = this.filters.location.toLowerCase();
        if (!property.location.toLowerCase().includes(needle)) {
          return false;
        }
      }

      if (this.filters.minPrice !== null && property.price < this.filters.minPrice) {
        return false;
      }

      if (this.filters.maxPrice !== null && property.price > this.filters.maxPrice) {
        return false;
      }

      if (this.filters.bedrooms !== null && property.bedrooms < this.filters.bedrooms) {
        return false;
      }

      return true;
    });
  }

  updateQueryParams(): void {
    const currentParams = { ...this.route.snapshot.queryParams };
    const nextParams: Params = {
      ...currentParams,
      actionType: this.filters.actionType,
      location: this.filters.location || null,
      propertyType: this.filters.propertyType || null,
      minPrice: this.filters.minPrice ?? null,
      maxPrice: this.filters.maxPrice ?? null,
      bedrooms: this.filters.bedrooms ?? null
    };

    Object.keys(nextParams).forEach((key) => {
      if (nextParams[key] === null || nextParams[key] === '') {
        delete nextParams[key];
      }
    });

    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: nextParams,
      replaceUrl: true
    });
  }

  trackByPropertyId(_: number, property: PropertyListing): string {
    return property.id;
  }

  goToPropertyDetails(propertyId: string): void {
    this.router.navigate(['/properties', propertyId]);
  }

  private parseNumberParam(value: string | null): number | null {
    if (!value) {
      return null;
    }
    const parsed = Number(value);
    return Number.isNaN(parsed) ? null : parsed;
  }

  private fetchProperties(params: Params): void {
    this.propertiesService
      .searchProperties(params)
      .pipe(
        switchMap((rows) => this.mapProperties(rows, params)),
        catchError(() => of([])),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((properties) => {
        this.properties = properties;
      });
  }

  private mapProperties(rows: PropertyResponse[], params: Params): Observable<PropertyListing[]> {
    if (!rows.length) {
      return of([]);
    }
    const fallbackLocation = (params['location'] as string) ?? 'Barcelona';
    return forkJoin(rows.map((property) => this.mapProperty(property, fallbackLocation)));
  }

  private mapProperty(property: PropertyResponse, fallbackLocation: string): Observable<PropertyListing> {
    const location =
      property.location ?? property.address ?? property.city ?? property.neighborhood ?? fallbackLocation;
    const propertyType = property.property_type ?? property.propertyType ?? 'Home';
    const actionTypeRaw = (property.listing_intent ?? property.actionType ?? 'BUY').toString();
    const actionType: 'BUY' | 'RENT' = actionTypeRaw.toUpperCase() === 'RENT' ? 'RENT' : 'BUY';
    const price = this.parsePrice(property.desired_price ?? property.price);
    const title = property.listing_title ?? property.title ?? `${propertyType} in ${location}`;
    const rooms = this.parseCount(property.rooms);
    const bedrooms = this.parseCount(property.bedrooms);
    const bathrooms = this.parseCount(property.bathrooms);

    return this.resolvePrimaryImage(property.media_files).pipe(
      map((image) => ({
        id: property.id,
        title,
        location,
        price,
        rooms,
        bedrooms,
        bathrooms,
        image,
        propertyType,
        actionType
      }))
    );
  }

  private resolvePrimaryImage(mediaFiles?: string[] | null): Observable<string> {
    const candidate = mediaFiles?.[0];
    if (!candidate) {
      return of('/homes/home1.png');
    }
    if (candidate.startsWith('http')) {
      return of(candidate);
    }
    return this.propertiesService
      .getPresignedUrl(candidate)
      .pipe(catchError(() => of('/homes/home1.png')));
  }

  private parsePrice(value?: number | string): number {
    if (value === undefined || value === null) {
      return 0;
    }
    const parsed = typeof value === 'string' ? Number(value) : value;
    return Number.isNaN(parsed) ? 0 : parsed;
  }

  private parseCount(value?: number | string | null): number {
    if (value === undefined || value === null) {
      return 0;
    }
    const parsed = typeof value === 'string' ? Number(value) : value;
    return Number.isNaN(parsed) ? 0 : parsed;
  }
}
