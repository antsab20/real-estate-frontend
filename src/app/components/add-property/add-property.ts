import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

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
    useMapLocation: false,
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

  isMapPickerOpen = false;
  mapPin = { x: 50, y: 50 };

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
  }

  closeMapPicker(): void {
    this.isMapPickerOpen = false;
  }

  setMapPin(event: MouseEvent): void {
    const target = event.currentTarget as HTMLElement;
    const rect = target.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    this.mapPin = {
      x: Math.min(100, Math.max(0, x)),
      y: Math.min(100, Math.max(0, y))
    };
  }

  confirmMapSelection(): void {
    const latitude = (90 - this.mapPin.y * 1.8).toFixed(5);
    const longitude = (-180 + this.mapPin.x * 3.6).toFixed(5);
    this.propertyData.latitude = latitude;
    this.propertyData.longitude = longitude;
    this.propertyData.useMapLocation = true;
    this.closeMapPicker();
  }

  switchToManualLocation(): void {
    this.propertyData.useMapLocation = false;
  }
}
