// app/feature/docs-viewer/toc-resizer.directive.ts

import { Directive, ElementRef, HostListener, input, Renderer2 } from '@angular/core';

@Directive({
  selector: '[uldeViewerTocResizerDirective]',
})
export class UldeViewerTocResizerDirective {

  // The TOC container of which width are to be modified
  $viewerTocResizer = input<HTMLElement | null>(null);

  private resizer!: HTMLElement | null;
  private toc!: ParentNode | null;
  private isResizing = false;
  private minWidth = 200;
  private maxWidth = 350;

  constructor(
    // private el: ElementRef<HTMLElement>,
    private renderer: Renderer2
  ) { }

  // -------------------------------
  // Start resizing
  // -------------------------------
  @HostListener('mousedown', ['$event'])
  onMouseDown(event: MouseEvent) {

    this.resizer = this.$viewerTocResizer();

    if (!this.resizer) return;

    this.toc = this.resizer.parentElement as HTMLElement;

    this.isResizing = true;

    console.log(
      `[Resizer]`,
      `\n\tresizer=`, this.resizer,
      `\n\ttoc=`, this.toc,
    )

    this.renderer.setStyle(this.toc, 'cursor', 'e-resize');
    this.renderer.setStyle(this.resizer, 'background', '#4a87f8');
    this.renderer.setStyle(this.resizer, 'width', '6px');

    event.preventDefault();
  }

  // -------------------------------
  // Resize as mouse moves
  // (document-level listener)
  // -------------------------------
  @HostListener('document:mousemove', ['$event'])
  onMouseMove(event: MouseEvent) {

    if (!this.isResizing) return;

    // const newWidth = event.clientX;
    const newWidth = event.offsetX;
    if (newWidth > this.minWidth && newWidth < this.maxWidth) {

      console.log('[Resizer]  newWidth=', newWidth);

      this.renderer.setStyle(this.toc, 'width', `${newWidth}px`);

    }
  }

  // -------------------------------
  // Stop resizing
  // (document-level listener)
  // -------------------------------
  @HostListener('document:mouseup')
  onMouseUp() {

    if (!this.isResizing) return;

    this.isResizing = false;

    this.renderer.removeStyle(this.toc, 'cursor');
    this.renderer.setStyle(this.resizer, 'background', 'transparent');
    this.renderer.setStyle(this.resizer, 'width', '6px');

  }
}
