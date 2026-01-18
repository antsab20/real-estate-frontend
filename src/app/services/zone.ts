import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ZoneService {

  getZones() {
    return [
      {
        id: 'zone-1',
        score: 82,
        geometry: {
          type: 'Polygon',
          coordinates: [[[26.1,44.4],[26.11,44.4],[26.11,44.41],[26.1,44.41],[26.1,44.4]]]
        }
      },
      {
        id: 'zone-2',
        score: 55,
        geometry: {
          type: 'Polygon',
          coordinates: [[[26.12,44.4],[26.13,44.4],[26.13,44.41],[26.12,44.41],[26.12,44.4]]]
        }
      }
    ];
  }
}
