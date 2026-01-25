import { Component, HostListener, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { ChatComponent } from '../chat/chat';
import { MapComponent } from '../map/map';

type NewPropertyApi = {
  id: number;
  listing_intent: string;
  desired_price: number;
  property_type: string;
  rooms: number | null;
  square_feet: number | null;
  media_files: string[] | null;
};

type PropertyCard = {
  id: number;
  image: string;
  alt: string;
};

@Component({
  selector: 'app-home-body',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ChatComponent,
    MapComponent
  ],
  templateUrl: './home-body.html',
  styleUrls: ['./home-body.scss'],
})
export class HomeBodyComponent implements OnInit {
  isSearching = false;
  searchMode: 'buy' | 'rent' = 'buy';
  selectedImage: { image: string; alt: string } | null = null;
  currentStartIndex = 0;
  currentNewOffset = 0;
  itemsPerRow = 4;
  itemsPerPage = 4;
  newItemsPerPage = 8;
  searchLocation = 'Bucharest';
  propertyType = 'Apartment';

  topProperties: PropertyCard[] = [
    { id: 1, image: '/homes/home1.png', alt: 'Modern living room' },
    { id: 2, image: '/homes/home2.png', alt: 'Luxury apartment exterior' },
    { id: 3, image: '/homes/home3.png', alt: 'Bright bedroom interior' },
    { id: 4, image: '/homes/home4.png', alt: 'Contemporary kitchen' },
    { id: 5, image: '/homes/home5.png', alt: 'Modern townhouse balcony' },
    { id: 6, image: '/homes/home6.png', alt: 'Elegant dining space' },
    { id: 7, image: '/homes/home7.png', alt: 'Cozy living area' },
    { id: 8, image: '/homes/home8.png', alt: 'Minimalist bedroom' }
  ];

  newlyAddedProperties: PropertyCard[] = [];

  constructor(
    private http: HttpClient,
    private router: Router
  ) {}

  get visibleTopProperties() {
    return this.topProperties.slice(
      this.currentStartIndex,
      this.currentStartIndex + this.itemsPerPage
    );
  }

  get visibleNewProperties() {
    return this.newlyAddedProperties;
  }

  startSearching(): void {
    const actionType = this.searchMode === 'buy' ? 'BUY' : 'RENT';
    const searchUrl = this.router.createUrlTree(['/search'], {
      queryParams: {
        actionType,
        location: this.searchLocation,
        propertyType: this.propertyType
      }
    });

    this.router.navigateByUrl(searchUrl);
  }

  ngOnInit(): void {
    const didUpdate = this.updateItemsPerPage();
    if (!didUpdate) {
      this.loadNewProperties(0);
    }
  }

  @HostListener('window:resize')
  handleResize(): void {
    this.updateItemsPerPage();
  }

  @HostListener('document:keydown.escape')
  handleEscape(): void {
    this.closeImage();
  }

  openImage(property: { image: string; alt: string }): void {
    this.selectedImage = property;
  }

  closeImage(): void {
    this.selectedImage = null;
  }

  setSearchMode(mode: 'buy' | 'rent'): void {
    this.searchMode = mode;
  }

  nextProperties(): void {
    const total = this.topProperties.length;
    const nextIndex = this.currentStartIndex + this.itemsPerPage;
    this.currentStartIndex = nextIndex >= total ? 0 : nextIndex;
  }

  previousProperties(): void {
    const total = this.topProperties.length;
    const prevIndex = this.currentStartIndex - this.itemsPerPage;
    this.currentStartIndex = prevIndex < 0 ? Math.max(0, total - this.itemsPerPage) : prevIndex;
  }

  nextNewProperties(): void {
    const nextOffset = this.currentNewOffset + this.newItemsPerPage;
    this.loadNewProperties(nextOffset, true);
  }

  previousNewProperties(): void {
    const prevOffset = Math.max(0, this.currentNewOffset - this.newItemsPerPage);
    this.loadNewProperties(prevOffset);
  }

  private updateItemsPerPage(): boolean {
    const width = window.innerWidth;
    let nextItemsPerRow = 4;

    if (width < 640) {
      nextItemsPerRow = 1;
    } else if (width < 1024) {
      nextItemsPerRow = 2;
    }

    if (nextItemsPerRow === this.itemsPerRow) {
      return false;
    }

    this.itemsPerRow = nextItemsPerRow;
    this.itemsPerPage = this.itemsPerRow;
    this.newItemsPerPage = this.itemsPerRow * 2;

    const maxStart = Math.max(0, this.topProperties.length - this.itemsPerPage);
    this.currentStartIndex = Math.min(this.currentStartIndex, maxStart);
    this.loadNewProperties(0);
    return true;
  }

  private loadNewProperties(offset: number, allowWrap = false): void {
    this.http
      .get<NewPropertyApi[]>('http://localhost:3000/api/properties/new', {
        params: {
          limit: this.newItemsPerPage.toString(),
          offset: offset.toString()
        }
      })
      .subscribe({
        next: (rows) => {
          if (!rows.length && allowWrap && offset > 0) {
            this.loadNewProperties(0);
            return;
          }

          this.currentNewOffset = offset;
          this.newlyAddedProperties = rows.map((property) => {
            const image = property.media_files?.[0] ?? '/homes/home1.png';
            const detailParts = [
              property.property_type,
              property.rooms ? `${property.rooms} rooms` : null
            ].filter((value): value is string => Boolean(value));
            const details = detailParts.length ? ` - ${detailParts.join(' • ')}` : '';
            return {
              id: property.id,
              image,
              alt: `${property.listing_intent} listing${details}`
            };
          });
        },
        error: () => {
          this.newlyAddedProperties = [];
        }
      });
  }
}
