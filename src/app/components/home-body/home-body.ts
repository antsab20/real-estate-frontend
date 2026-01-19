import { Component, HostListener, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ChatComponent } from '../chat/chat';
import { MapComponent } from '../map/map';

@Component({
  selector: 'app-home-body',
  standalone: true,
  imports: [
    CommonModule,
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
  currentNewStartIndex = 0;
  itemsPerRow = 4;
  itemsPerPage = 4;
  newItemsPerPage = 8;
  buyPriceRanges = ['Any price', '$250k - $500k', '$500k - $1M', '$1M+'];
  rentPriceRanges = ['Any rent', '$1k - $2k', '$2k - $3.5k', '$3.5k+'];

  topProperties = [
    { id: 1, image: '/homes/home1.png', alt: 'Modern living room' },
    { id: 2, image: '/homes/home2.png', alt: 'Luxury apartment exterior' },
    { id: 3, image: '/homes/home3.png', alt: 'Bright bedroom interior' },
    { id: 4, image: '/homes/home4.png', alt: 'Contemporary kitchen' },
    { id: 5, image: '/homes/home5.png', alt: 'Modern townhouse balcony' },
    { id: 6, image: '/homes/home6.png', alt: 'Elegant dining space' },
    { id: 7, image: '/homes/home7.png', alt: 'Cozy living area' },
    { id: 8, image: '/homes/home8.png', alt: 'Minimalist bedroom' }
  ];

  newlyAddedProperties = [
    { id: 101, image: '/homes/home1.png', alt: 'Bright open living room' },
    { id: 102, image: '/homes/home2.png', alt: 'Modern townhouse exterior' },
    { id: 103, image: '/homes/home3.png', alt: 'Sunlit primary suite' },
    { id: 104, image: '/homes/home4.png', alt: 'Open concept kitchen' },
    { id: 105, image: '/homes/home5.png', alt: 'Contemporary city balcony' },
    { id: 106, image: '/homes/home6.png', alt: 'Dining room with statement lighting' },
    { id: 107, image: '/homes/home7.png', alt: 'Cozy den with soft lighting' },
    { id: 108, image: '/homes/home8.png', alt: 'Minimalist bedroom styling' }
  ];

  get visibleTopProperties() {
    return this.topProperties.slice(
      this.currentStartIndex,
      this.currentStartIndex + this.itemsPerPage
    );
  }

  get visibleNewProperties() {
    return this.newlyAddedProperties.slice(
      this.currentNewStartIndex,
      this.currentNewStartIndex + this.newItemsPerPage
    );
  }

  get activePriceRanges() {
    return this.searchMode === 'buy' ? this.buyPriceRanges : this.rentPriceRanges;
  }

  startSearching(): void {
    this.isSearching = true;
  }

  ngOnInit(): void {
    this.updateItemsPerPage();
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
    const total = this.newlyAddedProperties.length;
    const nextIndex = this.currentNewStartIndex + this.newItemsPerPage;
    this.currentNewStartIndex = nextIndex >= total ? 0 : nextIndex;
  }

  previousNewProperties(): void {
    const total = this.newlyAddedProperties.length;
    const prevIndex = this.currentNewStartIndex - this.newItemsPerPage;
    this.currentNewStartIndex = prevIndex < 0 ? Math.max(0, total - this.newItemsPerPage) : prevIndex;
  }

  private updateItemsPerPage(): void {
    const width = window.innerWidth;
    let nextItemsPerRow = 4;

    if (width < 640) {
      nextItemsPerRow = 1;
    } else if (width < 1024) {
      nextItemsPerRow = 2;
    }

    if (nextItemsPerRow !== this.itemsPerRow) {
      this.itemsPerRow = nextItemsPerRow;
      this.itemsPerPage = this.itemsPerRow;
      this.newItemsPerPage = this.itemsPerRow * 2;

      const maxStart = Math.max(0, this.topProperties.length - this.itemsPerPage);
      this.currentStartIndex = Math.min(this.currentStartIndex, maxStart);

      const maxNewStart = Math.max(0, this.newlyAddedProperties.length - this.newItemsPerPage);
      this.currentNewStartIndex = Math.min(this.currentNewStartIndex, maxNewStart);
    }
  }
}
