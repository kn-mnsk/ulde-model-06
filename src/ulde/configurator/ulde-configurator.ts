// src/ulde/configurator/configurator.ts

/**
 * Ownership
 *
 * Document
 * ULDE Home Menu
 *  1. Two functionalities
 *  1-1. Markdoen viewer
 *  1-2. Markdown editor?
 *    To be IMplemented

 */

import {
  AfterViewInit,
  Component,
  ElementRef,
  signal,
  ViewChild,
} from '@angular/core';
import { UldeViewer } from '../viewer/ulde-viewer';
import { isBrowser } from '@ulde/tools';

@Component({
  selector: 'ulde-configurator',
  standalone: true,
  imports: [
    UldeViewer,

  ],
  templateUrl: 'ulde-configurator.html',
  styleUrl: 'ulde-configurator.scss',
})
export class UldeConfigurator implements AfterViewInit {

  component = 'UldeConfigurator';
  $visibility = signal<'visible' | 'hidden'>('hidden');

  @ViewChild('configuratorContainer', { static: true })
  configuratorRef!: ElementRef<HTMLElement>;

  constructor() { }

  ngAfterViewInit() {

    if (!isBrowser()) return;
  }

}
