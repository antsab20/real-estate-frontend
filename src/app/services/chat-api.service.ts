import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class ChatApiService {
private readonly url = 'http://localhost:3000/api/chat';

  constructor(private http: HttpClient) {}

sendMessage(payload: { message: string }): Observable<{ reply: string }> {
  return this.http
    .post(this.url, payload, { responseType: 'text' })
    .pipe(
      map((text) => ({ reply: text }))
    );
}

}