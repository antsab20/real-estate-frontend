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
    rooms: null as number | null,
    bedrooms: null as number | null,
    bathrooms: null as number | null,
    squareFeet: null as number | null,
    houseSquareMeters: null as number | null,
    landSquareMeters: null as number | null,
    landFrontage: null as number | null,
    constructionYear: '',
    propertyCondition: '',
    compartmentalization: '',
    confort: '',
    level: '',
    houseType: '',
    levelsAboveParter: null as number | null,
    commercialCategory: '',
    landType: '',
    landClassification: ''
  };

  actionTypes = [
    { label: 'Buy', value: 'BUY' },
    { label: 'Rent', value: 'RENT' }
  ];

  propertyTypes = ['Apartment', 'House', 'Commercial Space', 'Land'];
  showMoreFilters = false;

  constructionYearOptions = [
    'inainte 1941',
    '1941-1977',
    '1978-1990',
    '1991-2000',
    '2001-2010',
    'dupa 2011'
  ];
  compartmentalizations = ['Decomandat', 'Semidecomandat', 'Nedecomandat', 'Circular'];
  confortOptions = ['1', '2', '3', 'Lux'];
  levelOptions = ['Demisol', 'Parter', 'Mansarda', ...Array.from({ length: 40 }, (_, index) => `${index + 1}`)];
  houseTypes = ['Individuala', 'Duplex', 'Trilex', 'Insiruita', 'Altele'];
  landTypes = ['Constructii', 'Agricol', 'Padure', 'Livada', 'Faneata', 'Pasune', 'Helesteu'];
  landClassifications = ['Intravilan', 'Extravilan'];
  commercialCategories = [
    'Birou',
    'Comercial',
    'Industrial',
    'Teren investitii',
    'Hotel/Pensiune',
    'Proprietati speciale'
  ];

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
        this.filters.rooms = this.parseNumberParam(params['rooms'] ?? null);
        this.filters.bedrooms = this.parseNumberParam(params['bedrooms'] ?? null);
        this.filters.bathrooms = this.parseNumberParam(params['bathrooms'] ?? null);
        this.filters.squareFeet = this.parseNumberParam(params['squareFeet'] ?? null);
        this.filters.houseSquareMeters = this.parseNumberParam(params['houseSquareMeters'] ?? null);
        this.filters.landSquareMeters = this.parseNumberParam(params['landSquareMeters'] ?? null);
        this.filters.landFrontage = this.parseNumberParam(params['landFrontage'] ?? null);
        this.filters.constructionYear = params['constructionYear'] ?? '';
        this.filters.propertyCondition = params['propertyCondition'] ?? '';
        this.filters.compartmentalization = params['compartmentalization'] ?? '';
        this.filters.confort = params['confort'] ?? '';
        this.filters.level = params['level'] ?? '';
        this.filters.houseType = params['houseType'] ?? '';
        this.filters.levelsAboveParter = this.parseNumberParam(params['levelsAboveParter'] ?? null);
        this.filters.commercialCategory = params['commercialCategory'] ?? '';
        this.filters.landType = params['landType'] ?? '';
        this.filters.landClassification = params['landClassification'] ?? '';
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

      if (this.filters.rooms !== null && property.rooms < this.filters.rooms) {
        return false;
      }

      if (this.filters.bedrooms !== null && property.bedrooms < this.filters.bedrooms) {
        return false;
      }

      if (this.filters.bathrooms !== null && property.bathrooms < this.filters.bathrooms) {
        return false;
      }

      if (this.filters.squareFeet !== null && (property.squareFeet ?? 0) < this.filters.squareFeet) {
        return false;
      }

      if (
        this.filters.houseSquareMeters !== null &&
        (property.houseSquareMeters ?? 0) < this.filters.houseSquareMeters
      ) {
        return false;
      }

      if (
        this.filters.landSquareMeters !== null &&
        (property.landSquareMeters ?? 0) < this.filters.landSquareMeters
      ) {
        return false;
      }

      if (this.filters.landFrontage !== null && (property.landFrontage ?? 0) < this.filters.landFrontage) {
        return false;
      }

      if (this.filters.constructionYear && property.constructionYear !== this.filters.constructionYear) {
        return false;
      }

      if (this.filters.propertyCondition && property.propertyCondition !== this.filters.propertyCondition) {
        return false;
      }

      if (
        this.filters.compartmentalization &&
        property.compartmentalization !== this.filters.compartmentalization
      ) {
        return false;
      }

      if (this.filters.confort && property.confort !== this.filters.confort) {
        return false;
      }

      if (this.filters.level && property.level !== this.filters.level) {
        return false;
      }

      if (this.filters.houseType && property.houseType !== this.filters.houseType) {
        return false;
      }

      if (
        this.filters.levelsAboveParter !== null &&
        (property.levelsAboveParter ?? 0) < this.filters.levelsAboveParter
      ) {
        return false;
      }

      if (
        this.filters.commercialCategory &&
        property.commercialCategory !== this.filters.commercialCategory
      ) {
        return false;
      }

      if (this.filters.landType && property.landType !== this.filters.landType) {
        return false;
      }

      if (this.filters.landClassification && property.landClassification !== this.filters.landClassification) {
        return false;
      }

      return true;
    });
  }

  get activePropertyType(): string {
    return this.filters.propertyType;
  }

  toggleMoreFilters(): void {
    this.showMoreFilters = !this.showMoreFilters;
  }

  onPropertyTypeChange(): void {
    this.clearTypeSpecificFilters();
    this.updateQueryParams();
  }

  clearAllFilters(): void {
    this.filters = {
      ...this.filters,
      location: '',
      propertyType: '',
      minPrice: null,
      maxPrice: null,
      rooms: null,
      bedrooms: null,
      bathrooms: null,
      squareFeet: null,
      houseSquareMeters: null,
      landSquareMeters: null,
      landFrontage: null,
      constructionYear: '',
      propertyCondition: '',
      compartmentalization: '',
      confort: '',
      level: '',
      houseType: '',
      levelsAboveParter: null,
      commercialCategory: '',
      landType: '',
      landClassification: ''
    };
    this.showMoreFilters = false;
    this.updateQueryParams();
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
      rooms: this.filters.rooms ?? null,
      bedrooms: this.filters.bedrooms ?? null,
      bathrooms: this.filters.bathrooms ?? null,
      squareFeet: this.filters.squareFeet ?? null,
      houseSquareMeters: this.filters.houseSquareMeters ?? null,
      landSquareMeters: this.filters.landSquareMeters ?? null,
      landFrontage: this.filters.landFrontage ?? null,
      constructionYear: this.filters.constructionYear || null,
      propertyCondition: this.filters.propertyCondition || null,
      compartmentalization: this.filters.compartmentalization || null,
      confort: this.filters.confort || null,
      level: this.filters.level || null,
      houseType: this.filters.houseType || null,
      levelsAboveParter: this.filters.levelsAboveParter ?? null,
      commercialCategory: this.filters.commercialCategory || null,
      landType: this.filters.landType || null,
      landClassification: this.filters.landClassification || null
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

  private clearTypeSpecificFilters(): void {
    const selectedType = this.filters.propertyType;
    if (selectedType !== 'Apartment' && selectedType !== 'Commercial Space') {
      this.filters.squareFeet = null;
    }
    if (selectedType !== 'House') {
      this.filters.houseSquareMeters = null;
      this.filters.houseType = '';
      this.filters.levelsAboveParter = null;
    }
    if (selectedType !== 'House' && selectedType !== 'Land') {
      this.filters.landSquareMeters = null;
    }
    if (selectedType !== 'Land') {
      this.filters.landFrontage = null;
      this.filters.landType = '';
      this.filters.landClassification = '';
    }
    if (selectedType !== 'Apartment') {
      this.filters.compartmentalization = '';
      this.filters.confort = '';
      this.filters.level = '';
    }
    if (selectedType !== 'Commercial Space') {
      this.filters.commercialCategory = '';
    }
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
    const squareFeet = this.parseOptionalCount(property.square_feet ?? property.squareFeet);
    const houseSquareMeters = this.parseOptionalCount(
      property.house_square_meters ?? property.houseSquareMeters
    );
    const landSquareMeters = this.parseOptionalCount(property.land_square_meters ?? property.landSquareMeters);
    const landFrontage = this.parseOptionalCount(property.land_frontage ?? property.landFrontage);
    const commercialCategory = property.commercial_category ?? property.commercialCategory ?? '';
    const landType = property.land_type ?? property.landType ?? '';
    const landClassification = property.land_classification ?? property.landClassification ?? '';
    const houseType = property.house_type ?? property.houseType ?? '';
    const levelsAboveParter = this.parseOptionalCount(
      property.levels_above_parter ?? property.levelsAboveParter
    );
    const compartmentalization = property.compartmentalization ?? '';
    const confort = property.confort ?? '';
    const level = property.level ?? '';
    const constructionYear = property.construction_year ?? property.constructionYear ?? '';
    const propertyCondition = property.property_condition ?? property.propertyCondition ?? '';

    return this.resolvePrimaryImage(property.media_files).pipe(
      map((image) => ({
        id: property.id,
        title,
        location,
        price,
        rooms,
        bedrooms,
        bathrooms,
        squareFeet,
        houseSquareMeters,
        landSquareMeters,
        landFrontage,
        commercialCategory,
        landType,
        landClassification,
        houseType,
        levelsAboveParter,
        compartmentalization,
        confort,
        level,
        constructionYear,
        propertyCondition,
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

  private parseOptionalCount(value?: number | string | null): number | null {
    if (value === undefined || value === null || value === '') {
      return null;
    }
    const parsed = typeof value === 'string' ? Number(value) : value;
    return Number.isNaN(parsed) ? null : parsed;
  }
}
