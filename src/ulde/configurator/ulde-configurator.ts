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

import { AfterViewInit, Component, computed, ElementRef,  signal, ViewChild } from '@angular/core';
import { UldePageRestorationService, UldeViewer } from '@ulde/viewer';
import { isBrowser } from '../../app/global.utils/global.utils';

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
  $pageId = signal<string | null>(null);

  $reload = signal<number>(0);
  $page = computed(() => {
    return { id: this.$pageId(), reload: this.$reload() };
  })

  $theme = signal<string>('dark');
  $visibility = signal<'visible' | 'hidden'>('hidden');

  @ViewChild('configuratorContainer', { static: true })
  configuratorRef!: ElementRef<HTMLElement>;

  constructor(
    private pageRestore: UldePageRestorationService,
  ) { }

  ngAfterViewInit() {

    if (!isBrowser()) return;

    const currentPageId =
      this.pageRestore.getCurrentPageId();

    if (!currentPageId) return;

    // console.log(
    //   `[UldeConfigurator]`,
    //   `\n\tconstructor()`,
    //   `\n\trecovered pageId =`, currentPageId
    // );

    this.$pageId.set(currentPageId);

  }

}
