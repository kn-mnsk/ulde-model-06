// src/ulde/viewer/services/ulde-overlay.service.ts

import { Injectable} from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class UldeOverlayService {

  show(el: HTMLElement | undefined) {
    if (!el) return;

    el.classList.remove('hidden');
    el.classList.add('visible');

    console.log(
      `[UldeOverlayService] show()`,
      '\n\thidden -> visible',
      `\n\tclassname =`, el.className,
    );

  }

  hide(el: HTMLElement | undefined) {
    if (!el) return;

    el.classList.remove('visible');
    el.classList.add('hidden');

    console.log(
      `[UldeOverlayService] hide()`,
      '\n\tvisible -> hidden',
      `\n\tclassname =`, el.className,
    );

    // Fade-out after next paint
    // requestAnimationFrame(() => {
    //   requestAnimationFrame(() => {
    //     queueMicrotask(() => {
    //       el.classList.remove('visible');
    //       el.classList.add('hidden');

    //       console.log(
    //         `[UldeOverlayService] hide()`,
    //         '\n\tvisible -> hidden',
    //         `\n\tclassname =`, el.className,
    //       );

    //     });
    //   });
    // });
  }
}
