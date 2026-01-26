import { HttpClient, HttpHandler, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environment/environment';

@Injectable()
export class PropertiesService {
    private defaultHeader = new HttpHeaders();
    private basePath = environment.api;

    constructor(private httpClient: HttpClient) {

    }

    public getPresignedUrl(key: string): Observable<any> {
     let headers = this.defaultHeader;
     
     return this.httpClient
      .get<{ url: string }>('${this.basePath}/properties/presigned-url', {
        params: { key: key }
      });
    }
}