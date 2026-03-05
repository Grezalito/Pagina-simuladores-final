import { Routes } from '@angular/router';
import { HomeComponent } from './home/home';
import { Reviews } from './reviews/reviews';
import { VisitRegistryComponent } from './visit-registry/visit-registry';

export const routes: Routes = [
    { path: '', component: HomeComponent },
    { path: 'admin/reviews', component: Reviews },
    { path: 'admin/registro-visitas', component: VisitRegistryComponent },
];
