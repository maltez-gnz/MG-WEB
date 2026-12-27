import { Routes } from '@angular/router';
import { ServicesPage } from './pages/services/services';
import { ProjectsPage } from './pages/projects/projects';
import { ContactPage } from './pages/contact/contact';
import { HomePage } from './pages/home/home';

export const routes: Routes = [
    {path: '', component: HomePage},
    {path: 'servicios', component: ServicesPage},
    {path: 'proyectos', component: ProjectsPage},
    {path: 'contacto', component: ContactPage},
    {path: '**', redirectTo: ''},
];
