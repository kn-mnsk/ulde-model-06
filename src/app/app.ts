// src/app/app.ts

import { Component, signal } from '@angular/core';
import {RouterOutlet} from '@angular/router';
// import { UldeConfigurator } from '../ulde/configurator/ulde-configurator';
// import { PageNotFound, Error } from '@ulde/errorhandling';


@Component({
  selector: 'app-root',
  imports: [
    // UldeConfigurator,
    RouterOutlet,
    // PageNotFound,
    // Error
],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  protected readonly title = signal('App');

}
