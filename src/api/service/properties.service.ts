import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../environment/environment';
import { PropertyApi } from '../model/model';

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

  public getProperty(id: string): Observable<PropertyApi> {
    return this.httpClient.get<PropertyApi>(`${this.basePath}/properties/${id}`);
  }

  public searchProperties(params: Record<string, string | number | null | undefined>): Observable<PropertyApi[]> {
    return this.httpClient.get<PropertyApi[]>(`${this.basePath}/properties/search`, {
      params: this.buildParams(params)
    });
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
