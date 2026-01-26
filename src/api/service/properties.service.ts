import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, forkJoin, map, Observable, of, switchMap } from 'rxjs';
import { environment } from '../../environment/environment';
import { PropertyApi, PropertyListing } from '../model/model';

@Injectable({ providedIn: 'root' })
export class PropertiesService {
  private basePath = environment.api.replace(/\/$/, '');

  constructor(private httpClient: HttpClient) {}

  public getPresignedUrl(key: string): Observable<string> {
    return this.httpClient
      .get<{ url: string }>(`${this.basePath}/properties/presigned-url`, {
        params: { key }
      })
      .pipe(map((response) => response.url));
  }

  public searchProperties(params: Record<string, string | number | null | undefined>): Observable<PropertyListing[]> {
    return this.httpClient
      .get<PropertyApi[]>(`${this.basePath}/properties/search`, {
        params: this.buildParams(params)
      })
      .pipe(
        switchMap((rows) => {
          if (!rows.length) {
            return of([]);
          }
          const fallbackLocation = (params['location'] as string) ?? 'Barcelona';
          return forkJoin(rows.map((property) => this.mapProperty(property, fallbackLocation)));
        }),
        catchError(() => of([]))
      );
  }

  private mapProperty(property: PropertyApi, fallbackLocation: string): Observable<PropertyListing> {
    const location =
      property.location ?? property.address ?? property.city ?? property.neighborhood ?? fallbackLocation;
    const propertyType = property.property_type ?? property.propertyType ?? 'Home';
    const actionTypeRaw = (property.listing_intent ?? property.actionType ?? 'BUY').toString();
    const actionType: 'BUY' | 'RENT' = actionTypeRaw.toUpperCase() === 'RENT' ? 'RENT' : 'BUY';
    const price = this.parsePrice(property.desired_price ?? property.price);
    const title = property.listing_title ?? property.title ?? `${propertyType} in ${location}`;
    const rooms = property.rooms ?? 0;
    const bedrooms = property.bedrooms ?? 0;
    const bathrooms = property.bathrooms ?? 0;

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
    return this.getPresignedUrl(candidate).pipe(
      catchError(() => of('/homes/home1.png'))
    );
  }

  private parsePrice(value?: number | string): number {
    if (value === undefined || value === null) {
      return 0;
    }
    const parsed = typeof value === 'string' ? Number(value) : value;
    return Number.isNaN(parsed) ? 0 : parsed;
  }

  private buildParams(params: Record<string, string | number | null | undefined>): HttpParams {
    const cleaned: Record<string, string> = {};
    Object.entries(params).forEach(([key, value]) => {
      if (value === null || value === undefined || value === '') {
        return;
      }
      cleaned[key] = String(value);
    });
    return new HttpParams({ fromObject: cleaned });
  }
}
