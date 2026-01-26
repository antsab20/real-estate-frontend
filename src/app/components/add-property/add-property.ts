import { Component, ElementRef, OnDestroy, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import * as maplibregl from 'maplibre-gl';
import { PropertiesService } from '../../../api/service/properties.service';
import { PropertyCreateRequestBody } from '../../../api/model/model';

@Component({
  selector: 'app-add-property',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './add-property.html',
  styleUrls: ['./add-property.scss']
})
export class AddPropertyComponent implements OnDestroy {
  activeTab: 'details' | 'media' | 'publish' = 'details';
  listingIntents = ['Sell', 'Rent'];
  propertyTypes = ['Apartment', 'House', 'Commercial Space', 'Land'];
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

  propertyData: PropertyCreateRequestBody & { mediaFiles: File[] } = {
    listingIntent: 'Sell',
    listingTitle: '',
    desiredPrice: '',
    propertyType: 'Apartment',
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
    description: '',
    mediaFiles: [] as File[],
    contactName: '',
    contactEmail: '',
    contactPhone: '',
    contactAgency: ''
  };

  mediaPreviews: Array<{ file: File; url: string }> = [];

  isSubmitting = false;
  submitError = '';
  submitSuccess = false;
  hasAttemptedSubmit = false;

  isMapPickerOpen = false;
  private mapPicker?: maplibregl.Map;
  private mapMarker?: maplibregl.Marker;
  private selectedLocation?: maplibregl.LngLat;
  private mapPreview?: maplibregl.Map;
  private mapPreviewMarker?: maplibregl.Marker;
  mapSearchQuery = '';
  mapSearchResults: Array<{ id: string; place_name: string; center: [number, number] }> = [];
  mapSearchStatus: 'idle' | 'loading' | 'error' | 'empty' = 'idle';
  private readonly maptilerKey = 'BXcXJaLdS37XRX5LFpHl';

  @ViewChild('mapPickerCanvas') mapPickerCanvas?: ElementRef<HTMLDivElement>;
  @ViewChild('mapPreviewCanvas') mapPreviewCanvas?: ElementRef<HTMLDivElement>;

  constructor(
    private http: HttpClient,
    private propertiesService: PropertiesService
  ) {}

  ngOnDestroy(): void {
    this.clearMediaPreviews();
    this.mapPreview?.remove();
  }

  setActiveTab(tab: 'details' | 'media' | 'publish'): void {
    this.activeTab = tab;
  }

  setListingIntent(intent: string): void {
    this.propertyData.listingIntent = intent;
  }

  setPropertyType(type: string): void {
    this.propertyData.propertyType = type;
  }

  toggleHouseLevel(option: string): void {
    if (this.propertyData.houseLevels.includes(option)) {
      this.propertyData.houseLevels = this.propertyData.houseLevels.filter((item) => item !== option);
      return;
    }

    this.propertyData.houseLevels = [...this.propertyData.houseLevels, option];
  }

  isFormComplete(): boolean {
    return this.getRequiredFields().every((field) => !this.isFieldMissing(field));
  }

  shouldShowFieldError(field: string): boolean {
    return this.hasAttemptedSubmit && this.isFieldMissing(field);
  }

  isFieldMissing(field: string): boolean {
    if (!this.getRequiredFields().includes(field)) {
      return false;
    }

    const value = (this.propertyData as unknown as Record<string, unknown>)[field];
    return !this.isFilledValue(value);
  }

  private isFilledValue(value: unknown): boolean {
    if (value === null || value === undefined) {
      return false;
    }

    if (Array.isArray(value)) {
      return value.length > 0;
    }

    if (typeof value === 'number') {
      return !Number.isNaN(value);
    }

    if (typeof value === 'string') {
      return value.trim().length > 0;
    }

    return true;
  }

  private getRequiredFields(): string[] {
    const baseFields = [
      'listingTitle',
      'desiredPrice',
      'latitude',
      'longitude',
      'description',
      'mediaFiles',
      'contactName',
      'contactEmail',
      'contactPhone',
      'contactAgency'
    ];

    switch (this.propertyData.propertyType) {
      case 'Land':
        return [
          ...baseFields,
          'landType',
          'landClassification',
          'landSquareMeters',
          'landFrontage'
        ];
      case 'Commercial Space':
        return [...baseFields, 'commercialCategory', 'squareFeet'];
      case 'House':
        return [
          ...baseFields,
          'bedrooms',
          'bathrooms',
          'houseSquareMeters',
          'landSquareMeters',
          'constructionYear',
          'houseType',
          'levelsAboveParter',
          'propertyCondition'
        ];
      default:
        return [
          ...baseFields,
          'bedrooms',
          'bathrooms',
          'squareFeet',
          'constructionYear',
          'level',
          'compartmentalization',
          'confort',
          'propertyCondition'
        ];
    }
  }

  onMediaSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const newFiles = input.files ? Array.from(input.files) : [];
    if (!newFiles.length) {
      return;
    }

    this.propertyData.mediaFiles = [...this.propertyData.mediaFiles, ...newFiles];
    this.refreshMediaPreviews();
    input.value = '';
  }

  isImageFile(file: File): boolean {
    return file.type.startsWith('image/');
  }

  removeMediaFile(index: number): void {
    if (!this.propertyData.mediaFiles.length) {
      return;
    }

    this.propertyData.mediaFiles = this.propertyData.mediaFiles.filter((_, fileIndex) => fileIndex !== index);
    this.refreshMediaPreviews();
  }

  private refreshMediaPreviews(): void {
    this.clearMediaPreviews();
    this.mediaPreviews = (this.propertyData.mediaFiles ?? []).map((file) => ({
      file,
      url: URL.createObjectURL(file)
    }));
  }

  private clearMediaPreviews(): void {
    this.mediaPreviews.forEach((preview) => URL.revokeObjectURL(preview.url));
    this.mediaPreviews = [];
  }

  openMapPicker(): void {
    this.isMapPickerOpen = true;
    this.resetMapSearch();
    setTimeout(() => this.initMapPicker(), 0);
  }

  closeMapPicker(): void {
    this.isMapPickerOpen = false;
    this.mapPicker?.remove();
    this.mapPicker = undefined;
    this.mapMarker = undefined;
    this.resetMapSearch();
  }

  private initMapPicker(): void {
    if (!this.mapPickerCanvas || this.mapPicker) {
      return;
    }

    const center = this.getInitialCenter();
    this.selectedLocation = new maplibregl.LngLat(center[0], center[1]);

    this.mapPicker = new maplibregl.Map({
      container: this.mapPickerCanvas.nativeElement,
      style: `https://api.maptiler.com/maps/hybrid-v4/style.json?key=${this.maptilerKey}`,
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

    const hasValidCoords =
      Number.isFinite(lat) &&
      Number.isFinite(lng) &&
      Math.abs(lat) <= 90 &&
      Math.abs(lng) <= 180 &&
      !(lat === 0 && lng === 0);

    if (hasValidCoords) {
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

  async searchMapLocations(): Promise<void> {
    const query = this.mapSearchQuery.trim();
    if (!query) {
      this.mapSearchResults = [];
      this.mapSearchStatus = 'idle';
      return;
    }

    this.mapSearchStatus = 'loading';

    try {
      const response = await firstValueFrom(
        this.http.get<{ features?: Array<{ id: string; place_name: string; center: [number, number] }> }>(
          `https://api.maptiler.com/geocoding/${encodeURIComponent(query)}.json?key=${this.maptilerKey}`
        )
      );

      this.mapSearchResults = response.features ?? [];
      this.mapSearchStatus = this.mapSearchResults.length ? 'idle' : 'empty';
    } catch (error) {
      console.error('Unable to search map locations', error);
      this.mapSearchResults = [];
      this.mapSearchStatus = 'error';
    }
  }

  selectMapSearchResult(result: { center: [number, number] }): void {
    const [lng, lat] = result.center;
    const location = new maplibregl.LngLat(lng, lat);
    if (this.mapPicker) {
      this.mapPicker.flyTo({ center: [lng, lat], zoom: 14 });
    }
    this.updateMapLocation(location);
  }

  private resetMapSearch(): void {
    this.mapSearchQuery = '';
    this.mapSearchResults = [];
    this.mapSearchStatus = 'idle';
  }

  confirmMapSelection(): void {
    const location = this.selectedLocation ?? this.mapPicker?.getCenter();
    if (location) {
      this.propertyData.latitude = location.lat.toFixed(5);
      this.propertyData.longitude = location.lng.toFixed(5);
      this.selectedLocation = location;
      setTimeout(() => this.initMapPreview(location), 0);
    }
    this.closeMapPicker();
  }

  private initMapPreview(lngLat: maplibregl.LngLat): void {
    if (!this.mapPreviewCanvas) {
      return;
    }

    if (this.mapPreview) {
      this.mapPreview.setCenter(lngLat);
      this.mapPreviewMarker?.setLngLat(lngLat);
      this.mapPreview.resize();
      return;
    }

    this.mapPreview = new maplibregl.Map({
      container: this.mapPreviewCanvas.nativeElement,
      style: `https://api.maptiler.com/maps/hybrid-v4/style.json?key=${this.maptilerKey}`,
      center: lngLat,
      zoom: 14,
      interactive: false
    });

    this.mapPreviewMarker = new maplibregl.Marker({ color: '#ff4d4f' })
      .setLngLat(lngLat)
      .addTo(this.mapPreview);
  }

  private async uploadMediaFiles(): Promise<string[]> {
    const files = this.propertyData.mediaFiles ?? [];
    if (!files.length) {
      return [];
    }

    const uploads = files.map(async (file) => {
      const presign = await firstValueFrom(
        this.propertiesService.createPresignedUpload({
          ownerId: '1',
          fileName: file.name,
          contentType: file.type,
          expiresIn: 3600
        })
      );

      await firstValueFrom(this.propertiesService.uploadMediaFile(presign.url, file));

      return presign.key;
    });

    return Promise.all(uploads);
  }

  async submitProperty(): Promise<void> {
    if (this.isSubmitting) return;

    this.hasAttemptedSubmit = true;

    if (!this.isFormComplete()) {
      return;
    }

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

      await firstValueFrom(this.propertiesService.createProperty(payload));
      this.submitSuccess = true;
    } catch (error) {
      console.error('Failed to submit property listing', error);
      this.submitError = 'Unable to save the property listing. Please try again.';
    } finally {
      this.isSubmitting = false;
    }
  }
}
