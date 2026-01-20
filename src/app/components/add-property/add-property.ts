import { Component, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import * as maplibregl from 'maplibre-gl';

@Component({
  selector: 'app-add-property',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './add-property.html',
  styleUrls: ['./add-property.scss']
})
export class AddPropertyComponent {
  listingIntents = ['Sell', 'Rent'];
  propertyTypes = ['Apartment', 'House', 'Commercial Space', 'Land'];
  highlightOptions = ['Pet friendly', 'Pool', 'EV charging', 'Garden', 'Smart home'];
  compartmentalizations = ['Decomandat', 'Semidecomandat', 'Nedecomandat', 'Circular'];
  confortOptions = ['1', '2', '3', 'Lux'];
  levelOptions = ['Demisol', 'Parter', 'Mansarda', ...Array.from({ length: 40 }, (_, index) => `${index + 1}`)];
  houseTypes = ['Individuala', 'Duplex', 'Trilex', 'Insiruita', 'Altele'];
  houseLevelOptions = ['Subsol', 'Demisol', 'Mansarda'];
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
  constructionYearOptions = [
    'inainte 1941',
    '1941-1977',
    '1978-1990',
    '1991-2000',
    '2001-2010',
    'dupa 2011'
  ];

  propertyData = {
    listingIntent: '',
    listingTitle: '',
    desiredPrice: '',
    propertyType: '',
    useMapLocation: true,
    latitude: '',
    longitude: '',
    rooms: null as number | null,
    bedrooms: null as number | null,
    bathrooms: null as number | null,
    squareFeet: null as number | null,
    houseSquareMeters: null as number | null,
    landSquareMeters: null as number | null,
    landType: '',
    landClassification: '',
    landFrontage: null as number | null,
    houseType: '',
    levelsAboveParter: null as number | null,
    houseLevels: [] as string[],
    commercialCategory: '',
    compartmentalization: '',
    confort: '',
    level: '',
    constructionYear: '',
    propertyCondition: '',
    address: '',
    city: '',
    neighborhood: '',
    postalCode: '',
    highlights: [] as string[],
    description: '',
    mediaFiles: [] as File[],
    contactName: '',
    contactEmail: '',
    contactPhone: '',
    contactAgency: ''
  };

  isSubmitting = false;
  submitError = '';
  submitSuccess = false;

  isMapPickerOpen = false;
  private mapPicker?: maplibregl.Map;
  private mapMarker?: maplibregl.Marker;
  private selectedLocation?: maplibregl.LngLat;

  @ViewChild('mapPickerCanvas') mapPickerCanvas?: ElementRef<HTMLDivElement>;

  constructor(private http: HttpClient) {}

  setListingIntent(intent: string): void {
    this.propertyData.listingIntent = intent;
  }

  setPropertyType(type: string): void {
    this.propertyData.propertyType = type;
  }

  toggleHighlight(option: string): void {
    if (this.propertyData.highlights.includes(option)) {
      this.propertyData.highlights = this.propertyData.highlights.filter((item) => item !== option);
      return;
    }

    this.propertyData.highlights = [...this.propertyData.highlights, option];
  }

  toggleHouseLevel(option: string): void {
    if (this.propertyData.houseLevels.includes(option)) {
      this.propertyData.houseLevels = this.propertyData.houseLevels.filter((item) => item !== option);
      return;
    }

    this.propertyData.houseLevels = [...this.propertyData.houseLevels, option];
  }

  onMediaSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.propertyData.mediaFiles = input.files ? Array.from(input.files) : [];
  }

  openMapPicker(): void {
    this.isMapPickerOpen = true;
    setTimeout(() => this.initMapPicker(), 0);
  }

  closeMapPicker(): void {
    this.isMapPickerOpen = false;
    this.mapPicker?.remove();
    this.mapPicker = undefined;
    this.mapMarker = undefined;
  }

  private initMapPicker(): void {
    if (!this.mapPickerCanvas || this.mapPicker) {
      return;
    }

    const center = this.getInitialCenter();
    this.selectedLocation = new maplibregl.LngLat(center[0], center[1]);

    this.mapPicker = new maplibregl.Map({
      container: this.mapPickerCanvas.nativeElement,
      style: 'https://api.maptiler.com/maps/hybrid-v4/style.json?key=BXcXJaLdS37XRX5LFpHl',
      center,
      zoom: 12
    });

    this.mapMarker = new maplibregl.Marker({ color: '#ff4d4f' })
      .setLngLat(center)
      .addTo(this.mapPicker);

    this.mapPicker.on('click', (event) => {
      this.updateMapLocation(event.lngLat);
    });
  }

  private getInitialCenter(): [number, number] {
    const fallback: [number, number] = [26.1025, 44.4268];
    const lat = Number(this.propertyData.latitude);
    const lng = Number(this.propertyData.longitude);

    if (Number.isFinite(lat) && Number.isFinite(lng)) {
      return [lng, lat];
    }

    return fallback;
  }

  private updateMapLocation(lngLat: maplibregl.LngLat): void {
    this.selectedLocation = lngLat;
    if (this.mapMarker) {
      this.mapMarker.setLngLat(lngLat);
    }
  }

  confirmMapSelection(): void {
    const location = this.selectedLocation ?? this.mapPicker?.getCenter();
    if (location) {
      this.propertyData.latitude = location.lat.toFixed(5);
      this.propertyData.longitude = location.lng.toFixed(5);
    }
    this.propertyData.useMapLocation = true;
    this.closeMapPicker();
  }

  switchToManualLocation(): void {
    this.propertyData.useMapLocation = false;
  }

private async uploadMediaFiles(): Promise<string[]> {
  const files = this.propertyData.mediaFiles ?? [];
  if (!files.length) return [];

  // Current date + 6 months (backend may ignore/override; still send as requested)
  const expiresIn = new Date();
  expiresIn.setMonth(expiresIn.getMonth() + 6);

  const uploads = files.map(async (file) => {
    // 1) Get presigned URL
    const presign = await firstValueFrom(
      this.http.post<{
        url: string;
        key: string;
        bucket: string;
        expiresIn: string | number;
      }>('http://localhost:3000/api/properties/presigned-url', {
        ownerId: '1',
        fileName: file.name,
        contentType: file.type,
        expiresIn: 3600
      })
    );

    // 2) PUT file bytes to S3 using the presigned URL
    await firstValueFrom(
      this.http.put(presign.url, file, {
        headers: { 'Content-Type': file.type },
        responseType: 'text'
      })
    );

    // 3) Return the S3 key so the API can persist it
    return presign.key;
  });

  return Promise.all(uploads);
}

  async submitProperty(): Promise<void> {
    if (this.isSubmitting) return;

    this.isSubmitting = true;
    this.submitError = '';
    this.submitSuccess = false;

    try {
      const mediaKeys = await this.uploadMediaFiles();

      const { mediaFiles, ...propertyPayload } = this.propertyData;
      const payload = {
        ...propertyPayload,
        mediaKeys
      };

      await firstValueFrom(this.http.post('http://localhost:3000/api/properties', payload));
      this.submitSuccess = true;
    } catch (error) {
      console.error('Failed to submit property listing', error);
      this.submitError = 'Unable to save the property listing. Please try again.';
    } finally {
      this.isSubmitting = false;
    }
  }
}
