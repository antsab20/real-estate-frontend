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
    bedrooms: null as number | null,
    bathrooms: null as number | null,
    squareFeet: null as number | null,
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

  onMediaSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.propertyData.mediaFiles = input.files ? Array.from(input.files) : [];
  }
}
