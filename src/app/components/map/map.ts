import { Component, AfterViewInit, DestroyRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import * as maplibregl from 'maplibre-gl';
import { StateService } from '../../services/state';
import { FeatureCollection, Geometry } from 'geojson';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

interface ZoneProperties {
  score: number;
  id: string;
}

@Component({
  selector: 'app-map',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './map.html',
  styleUrls: ['./map.scss']
})
export class MapComponent implements AfterViewInit {
  private state = inject(StateService);
  private destroyRef = inject(DestroyRef);

  map!: maplibregl.Map;

  ngAfterViewInit(): void {
    this.initMap();
  }

  // NOTE: Map code below is intentionally not modified.
  private initMap(): void {
    this.map = new maplibregl.Map({
      container: 'map',
      style: 'https://api.maptiler.com/maps/hybrid-v4/style.json?key=BXcXJaLdS37XRX5LFpHl',
      center: [26.1025, 44.4268],
      zoom: 11.5
    });
;

    this.map.on('load', () => {
      this.state.zones$
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe(zones => {
          if (!zones.length) {
            return;
          }

          const geojson: FeatureCollection<Geometry> = {
            type: 'FeatureCollection',
            features: zones.map(z => ({
              type: 'Feature',
              geometry: z.geometry,
              properties: {
                score: z.score,
                id: z.id
              }
            }))
          };

          this.updateZonesLayer(geojson);
        });
    });
  }

  private updateZonesLayer(geojson: FeatureCollection<Geometry>): void {
    const source = this.map.getSource('zones') as maplibregl.GeoJSONSource | undefined;

    if (source) {
      source.setData(geojson);
      return;
    }

    this.map.addSource('zones', {
      type: 'geojson',
      data: geojson
    });

    this.map.addLayer({
      id: 'zones-layer',
      type: 'fill',
      source: 'zones',
      paint: {
        'fill-color': [
          'interpolate',
          ['linear'],
          ['get', 'score'],
          0, '#ff0000',
          60, '#ffff00',
          80, '#00ff00'
        ],
        'fill-opacity': 0.6
      }
    });

    this.map.on('click', 'zones-layer', e => {
      const props = e.features?.[0]?.properties as ZoneProperties | undefined;
      if (!props) {
        return;
      }
      /*
      this.state.selectedZone$.next(props);
      this.state.messages$.next([
        ...this.state.messages$.value,
        `Agent: Ai selectat o zonă cu scor ${props.score}%`
      ]);
      */
    });
  }
}
