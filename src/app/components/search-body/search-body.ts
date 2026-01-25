import { Component, DestroyRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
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

  properties: PropertyListing[] = [
    {
      id: 'listing-1',
      title: 'Sunlit marina apartment',
      location: 'Barceloneta, Barcelona',
      price: 420000,
      bedrooms: 2,
      bathrooms: 2,
      image: '/homes/home1.png',
      propertyType: 'Apartment',
      actionType: 'BUY'
    },
    {
      id: 'listing-2',
      title: 'Modern courtyard loft',
      location: 'Eixample, Barcelona',
      price: 1850,
      bedrooms: 1,
      bathrooms: 1,
      image: '/homes/home2.png',
      propertyType: 'Studio',
      actionType: 'RENT'
    },
    {
      id: 'listing-3',
      title: 'Panoramic city penthouse',
      location: 'Gràcia, Barcelona',
      price: 685000,
      bedrooms: 3,
      bathrooms: 2,
      image: '/homes/home3.png',
      propertyType: 'Apartment',
      actionType: 'BUY'
    },
    {
      id: 'listing-4',
      title: 'Garden terrace home',
      location: 'Sant Gervasi, Barcelona',
      price: 3200,
      bedrooms: 3,
      bathrooms: 2,
      image: '/homes/home4.png',
      propertyType: 'Townhouse',
      actionType: 'RENT'
    },
    {
      id: 'listing-5',
      title: 'Sea breeze villa',
      location: 'Sarria, Barcelona',
      price: 1250000,
      bedrooms: 4,
      bathrooms: 3,
      image: '/homes/home5.png',
      propertyType: 'Villa',
      actionType: 'BUY'
    },
    {
      id: 'listing-6',
      title: 'Rooftop artist studio',
      location: 'El Born, Barcelona',
      price: 1400,
      bedrooms: 1,
      bathrooms: 1,
      image: '/homes/home6.png',
      propertyType: 'Studio',
      actionType: 'RENT'
    },
    {
      id: 'listing-7',
      title: 'Family-ready house',
      location: 'Sant Andreu, Barcelona',
      price: 740000,
      bedrooms: 4,
      bathrooms: 3,
      image: '/homes/home7.png',
      propertyType: 'House',
      actionType: 'BUY'
    },
    {
      id: 'listing-8',
      title: 'Cozy city apartment',
      location: 'Poble-sec, Barcelona',
      price: 2100,
      bedrooms: 2,
      bathrooms: 2,
      image: '/homes/home8.png',
      propertyType: 'Apartment',
      actionType: 'RENT'
    }
  ];

  constructor() {
    this.route.queryParamMap
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((params) => {
        this.filters.actionType = (params.get('actionType') as 'BUY' | 'RENT') ?? 'BUY';
        this.filters.location = params.get('location') ?? '';
        this.filters.propertyType = params.get('propertyType') ?? '';
        this.filters.minPrice = this.parseNumberParam(params.get('minPrice'));
        this.filters.maxPrice = this.parseNumberParam(params.get('maxPrice'));
        this.filters.bedrooms = this.parseNumberParam(params.get('bedrooms'));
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
}
