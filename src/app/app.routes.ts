// src/app/app.routes.ts

import type { Routes } from '@angular/router';
import { App } from './app';
import { PageNotFound } from '../ulde/errorhandling/page-not-found/page-not-found';
import {Error} from '../ulde/errorhandling/page-error/error';


export const routes: Routes = [
  {
    path: 'home',
    component: App,
    // loadComponent: () =>
    //   import('./app')
    //     .then(m => m.App)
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
