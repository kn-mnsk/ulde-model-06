// src/ulde/configurator/configurator.ts

/**
 * Ownership
 *
 * Document
 * ULDE Home Menu
 *  1. Two functionalities
 *  1-1. Markdoen viewer
 *    input initial PageId to ulde-viewer selector
 *  1-2. Markdown editor
 *    To be IMplemented

 */

import {
  AfterViewInit,
  Component,
  ElementRef,
  signal,
  ViewChild,
  // computed
} from '@angular/core';
// import {Router, RouterOutlet} from '@angular/router';
// import { UldeViewer } from '@ulde/viewer';
import { UldeViewer } from '../viewer/ulde-viewer';
import { isBrowser } from '@ulde/tools';

@Component({
  selector: 'ulde-configurator',
  standalone: true,
  imports: [
    UldeViewer,
    // RouterOutlet
  ],
  templateUrl: 'ulde-configurator.html',
  styleUrl: 'ulde-configurator.scss',
})
export class UldeConfigurator implements AfterViewInit {

  component = 'UldeConfigurator';
  // $pageId = signal<string | null>(null);

  // $url = computed<string>(() => this.router.url);

  // $theme = signal<string>('dark');
  $visibility = signal<'visible' | 'hidden'>('hidden');

  @ViewChild('configuratorContainer', { static: true })
  configuratorRef!: ElementRef<HTMLElement>;

  constructor(
    // private router: Router,
    // private pageRestore: UldePageRestorationService,
  ) { }

  ngAfterViewInit() {

    if (!isBrowser()) return;

    // const currentPageId =
    //   this.pageRestore.currentPageId;

    // if (!currentPageId) return;

    // this.$pageId.set(currentPageId);

  }


  // restorePageId(): string | null{

  //   return this.pageRestore.currentPageId;
  // }

}
