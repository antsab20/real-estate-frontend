import { Component, DestroyRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MapComponent } from '../map/map';

interface PropertyListing {
  id: string;
  title: string;
  location: string;
  price: number;
  bedrooms: number;
  bathrooms: number;
  image: string;
  propertyType: string;
  actionType: 'BUY' | 'RENT';
}

interface PropertyApi {
  id: string;
  title?: string;
  location?: string;
  address?: string;
  city?: string;
  desired_price?: number;
  price?: number;
  bedrooms?: number;
  bathrooms?: number;
  media_files?: string[];
  property_type?: string;
  propertyType?: string;
  listing_intent?: string;
  actionType?: 'BUY' | 'RENT' | string;
}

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
  private http = inject(HttpClient);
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

  private parseNumberParam(value: string | null): number | null {
    if (!value) {
      return null;
    }
    const parsed = Number(value);
    return Number.isNaN(parsed) ? null : parsed;
  }

  private fetchProperties(params: Params): void {
    this.http
      .get<PropertyApi[]>('http://localhost:3000/api/properties/search', {
        params
      })
      .subscribe({
        next: (rows) => {
          this.properties = rows.map((property) => {
            const location = property.location ?? property.address ?? property.city ?? 'Barcelona';
            const propertyType = property.property_type ?? property.propertyType ?? 'Home';
            const actionTypeRaw = (property.listing_intent ?? property.actionType ?? 'BUY').toString();
            const actionType = actionTypeRaw.toUpperCase() === 'RENT' ? 'RENT' : 'BUY';
            const price = property.desired_price ?? property.price ?? 0;
            const image = property.media_files?.[0] ?? '/homes/home1.png';
            const title =
              property.title ?? `${propertyType} in ${location}`;

            return {
              id: property.id,
              title,
              location,
              price,
              bedrooms: property.bedrooms ?? 0,
              bathrooms: property.bathrooms ?? 0,
              image,
              propertyType,
              actionType
            };
          });
        },
        error: () => {
          this.properties = [];
        }
      });
  }
}
