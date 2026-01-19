import { Routes } from '@angular/router';
import { HomeBodyComponent } from './components/home-body/home-body';
import { AddPropertyComponent } from './components/add-property/add-property';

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
    path: '**',
    redirectTo: ''
  }
];
