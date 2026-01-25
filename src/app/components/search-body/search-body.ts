import { Component, DestroyRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ChatComponent } from '../chat/chat';
import { MapComponent } from '../map/map';

interface SearchParam {
  label: string;
  value: string;
}

@Component({
  selector: 'app-search-body',
  standalone: true,
  imports: [CommonModule, ChatComponent, MapComponent],
  templateUrl: './search-body.html',
  styleUrls: ['./search-body.scss']
})
export class SearchBodyComponent {
  private route = inject(ActivatedRoute);
  private destroyRef = inject(DestroyRef);

  searchParams: SearchParam[] = [];

  constructor() {
    this.route.queryParamMap
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((params) => {
        const preferredKeys = ['actionType', 'location', 'propertyType'];
        const remainingKeys = params
          .keys
          .filter((key) => !preferredKeys.includes(key));
        const orderedKeys = preferredKeys
          .filter((key) => params.has(key))
          .concat(remainingKeys);

        this.searchParams = orderedKeys
          .map((key) => ({
            label: this.formatLabel(key),
            value: params.get(key) ?? ''
          }))
          .filter((param) => param.value.trim().length > 0);
      });
  }

  private formatLabel(value: string): string {
    return value
      .replace(/([A-Z])/g, ' $1')
      .replace(/[-_]+/g, ' ')
      .trim()
      .replace(/^\w/, (letter) => letter.toUpperCase());
  }
}
