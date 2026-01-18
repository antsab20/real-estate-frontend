import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HomeBodyComponent } from './components/home-body/home-body';
import { Header } from './header/header';
import { Footer } from './footer/footer';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    HomeBodyComponent,
    Header,
    Footer
  ],
  template: `
    <div class="layout">
      <app-header></app-header>
      <app-home-body></app-home-body>
      <footer>
        <app-footer></app-footer>
      </footer>
    </div>
  `
})
export class AppComponent {}
