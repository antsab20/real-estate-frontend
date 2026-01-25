import { Routes } from '@angular/router';
import { HomeBodyComponent } from './components/home-body/home-body';
import { AddPropertyComponent } from './components/add-property/add-property';
import { SearchBodyComponent } from './components/search-body/search-body';

export const routes: Routes = [
  {
    path: '',
    component: HomeBodyComponent
  },
  {
    path: 'addproperty',
    component: AddPropertyComponent
  },
  {
    path: 'search',
    component: SearchBodyComponent
  },
  {
    path: '**',
    redirectTo: ''
  }
];
