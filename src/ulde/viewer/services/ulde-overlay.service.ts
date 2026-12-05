import { Injectable, ElementRef } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class UldeOverlayService {

  show(el: HTMLElement | undefined) {
    if (!el) return;

    el.classList.remove('hidden');
    el.classList.add('visible');
  }

  hide(el: HTMLElement | undefined) {
    if (!el) return;

    // Fade-out after next paint
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        queueMicrotask(() => {
          el.classList.remove('visible');
          el.classList.add('hidden');
        });
      });
    });
  }
}
