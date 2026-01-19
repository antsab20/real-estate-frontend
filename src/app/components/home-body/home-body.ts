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
  currentStartIndex = 0;
  itemsPerPage = 4;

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

  get visibleTopProperties() {
    return this.topProperties.slice(
      this.currentStartIndex,
      this.currentStartIndex + this.itemsPerPage
    );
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

  private updateItemsPerPage(): void {
    const width = window.innerWidth;
    let nextItemsPerPage = 4;

    if (width < 640) {
      nextItemsPerPage = 1;
    } else if (width < 1024) {
      nextItemsPerPage = 2;
    }

    if (nextItemsPerPage !== this.itemsPerPage) {
      this.itemsPerPage = nextItemsPerPage;
      const maxStart = Math.max(0, this.topProperties.length - this.itemsPerPage);
      this.currentStartIndex = Math.min(this.currentStartIndex, maxStart);
    }
  }
}
