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
    bedrooms: null as number | null,
    bathrooms: null as number | null,
    squareFeet: null as number | null,
    houseSquareMeters: null as number | null,
    landSquareMeters: null as number | null,
    landFrontage: null as number | null,
    levelsAboveParter: null as number | null,
    constructionYear: '',
    level: '',
    houseType: '',
    landType: '',
    landClassification: '',
    commercialCategory: '',
    compartmentalization: '',
    confort: '',
    propertyCondition: ''
  };

  actionTypes = [
    { label: 'Buy', value: 'BUY' },
    { label: 'Rent', value: 'RENT' }
  ];

  propertyTypes = ['Apartment', 'House', 'Commercial Space', 'Land'];
  constructionYearOptions = [
    'inainte 1941',
    '1941-1977',
    '1978-1990',
    '1991-2000',
    '2001-2010',
    'dupa 2011'
  ];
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
  compartmentalizations = ['Decomandat', 'Semidecomandat', 'Nedecomandat', 'Circular'];
  confortOptions = ['1', '2', '3', 'Lux'];
  propertyConditionOptions = ['New', 'Good', 'Needs renovation'];
  showMoreFilters = false;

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
        this.filters.bathrooms = this.parseNumberParam(params['bathrooms'] ?? null);
        this.filters.squareFeet = this.parseNumberParam(params['squareFeet'] ?? null);
        this.filters.houseSquareMeters = this.parseNumberParam(params['houseSquareMeters'] ?? null);
        this.filters.landSquareMeters = this.parseNumberParam(params['landSquareMeters'] ?? null);
        this.filters.landFrontage = this.parseNumberParam(params['landFrontage'] ?? null);
        this.filters.levelsAboveParter = this.parseNumberParam(params['levelsAboveParter'] ?? null);
        this.filters.constructionYear = params['constructionYear'] ?? '';
        this.filters.level = params['level'] ?? '';
        this.filters.houseType = params['houseType'] ?? '';
        this.filters.landType = params['landType'] ?? '';
        this.filters.landClassification = params['landClassification'] ?? '';
        this.filters.commercialCategory = params['commercialCategory'] ?? '';
        this.filters.compartmentalization = params['compartmentalization'] ?? '';
        this.filters.confort = params['confort'] ?? '';
        this.filters.propertyCondition = params['propertyCondition'] ?? '';
        if (!this.hasExpandableFilters) {
          this.showMoreFilters = false;
        } else if (this.hasTypeSpecificFilterParams(params)) {
          this.showMoreFilters = true;
        }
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

      if (this.filters.bathrooms !== null && property.bathrooms < this.filters.bathrooms) {
        return false;
      }

      return true;
    });
  }

  get hasExpandableFilters(): boolean {
    return this.filters.propertyType.length > 0;
  }

  get toggleFiltersLabel(): string {
    return this.showMoreFilters ? 'Hide advanced filters' : 'Show advanced filters';
  }

  get activeFilterCount(): number {
    return [
      this.filters.actionType !== 'BUY' ? this.filters.actionType : '',
      this.filters.location,
      this.filters.propertyType,
      this.filters.minPrice,
      this.filters.maxPrice,
      this.filters.bedrooms,
      this.filters.bathrooms,
      this.filters.squareFeet,
      this.filters.houseSquareMeters,
      this.filters.landSquareMeters,
      this.filters.landFrontage,
      this.filters.levelsAboveParter,
      this.filters.constructionYear,
      this.filters.level,
      this.filters.houseType,
      this.filters.landType,
      this.filters.landClassification,
      this.filters.commercialCategory,
      this.filters.compartmentalization,
      this.filters.confort,
      this.filters.propertyCondition
    ].filter((value) => value !== null && value !== '').length;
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
      bedrooms: this.filters.bedrooms ?? null,
      bathrooms: this.filters.bathrooms ?? null,
      squareFeet: this.filters.squareFeet ?? null,
      houseSquareMeters: this.filters.houseSquareMeters ?? null,
      landSquareMeters: this.filters.landSquareMeters ?? null,
      landFrontage: this.filters.landFrontage ?? null,
      levelsAboveParter: this.filters.levelsAboveParter ?? null,
      constructionYear: this.filters.constructionYear || null,
      level: this.filters.level || null,
      houseType: this.filters.houseType || null,
      landType: this.filters.landType || null,
      landClassification: this.filters.landClassification || null,
      commercialCategory: this.filters.commercialCategory || null,
      compartmentalization: this.filters.compartmentalization || null,
      confort: this.filters.confort || null,
      propertyCondition: this.filters.propertyCondition || null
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

  onPropertyTypeChange(): void {
    this.showMoreFilters = false;
    this.resetTypeSpecificFilters();
    this.updateQueryParams();
  }

  setActionType(actionType: string): void {
    if (this.filters.actionType === actionType) {
      return;
    }
    this.filters.actionType = actionType;
    this.updateQueryParams();
  }

  clearFilters(): void {
    this.filters.actionType = 'BUY';
    this.filters.location = '';
    this.filters.propertyType = '';
    this.filters.minPrice = null;
    this.filters.maxPrice = null;
    this.filters.bedrooms = null;
    this.filters.bathrooms = null;
    this.resetTypeSpecificFilters();
    this.showMoreFilters = false;
    this.updateQueryParams();
  }

  toggleMoreFilters(): void {
    if (!this.hasExpandableFilters) {
      return;
    }
    this.showMoreFilters = !this.showMoreFilters;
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

  private hasTypeSpecificFilterParams(params: Params): boolean {
    return [
      'bathrooms',
      'squareFeet',
      'houseSquareMeters',
      'landSquareMeters',
      'landFrontage',
      'levelsAboveParter',
      'constructionYear',
      'level',
      'houseType',
      'landType',
      'landClassification',
      'commercialCategory',
      'compartmentalization',
      'confort',
      'propertyCondition'
    ].some((key) => params[key] !== undefined && params[key] !== null && params[key] !== '');
  }

  private resetTypeSpecificFilters(): void {
    this.filters.squareFeet = null;
    this.filters.houseSquareMeters = null;
    this.filters.landSquareMeters = null;
    this.filters.landFrontage = null;
    this.filters.levelsAboveParter = null;
    this.filters.constructionYear = '';
    this.filters.level = '';
    this.filters.houseType = '';
    this.filters.landType = '';
    this.filters.landClassification = '';
    this.filters.commercialCategory = '';
    this.filters.compartmentalization = '';
    this.filters.confort = '';
    this.filters.propertyCondition = '';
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
