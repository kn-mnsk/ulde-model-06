// src/app/app.routes.ts

import type { Routes } from '@angular/router';
// import { App } from './app';
import { PageNotFound, Error } from '@ulde/errorhandling';


export const routes: Routes = [
  {
    path: 'home',
    // // component: App,
    // loadComponent: () =>
    //   import('./app')
    //     .then(m => m.App)
     loadComponent: () =>
      import('@ulde/configurator')
        .then(m => m.UldeConfigurator)
  },
  {
    path: 'PageNotFound',
    component: PageNotFound,
  },
  {
    path: 'PageError',
    title: 'PageError',
    component: Error,
  },
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full'
  },
  {
    path: '**',
    component: PageNotFound,
  }
];
