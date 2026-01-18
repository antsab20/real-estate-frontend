import { Component } from '@angular/core';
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
export class HomeBodyComponent {
  isSearching = false;

  startSearching(): void {
    this.isSearching = true;
  }
}
