// src/ulde/engine/ulde-content.engine.service.ts

import { Injectable } from '@angular/core';
import { Router } from '@angular/router';

import { DOC_REGISTRY } from '../assets/registries/docs/docs.registry';
import { MERMAID_REGISTRY } from '../assets/registries/mermaid/mermaid.registry';
import { IMAGE_REGISTRY } from '../assets/registries/images/images.registry';
import { isBrowser } from '@ulde/tools';

import MarkdownIt from 'markdown-it';

import type Token from 'markdown-it/lib/token.mjs';

/** Document Resolver Test */
import { UldeDocumentResolverTest } from '../resources/resolvers/ulde-document-resolver.test';
/** Document Resolver Test */


@Injectable({
  providedIn: 'root',
})
export class ContentEngineService {

  title = "ContentEngineService";

  constructor(
    private router: Router,
  ) { }

  async loadPage(
    pageId: string
  ): Promise<string | undefined> {

    if (!isBrowser()) return undefined;


    /** Document Resolver Test */
    // const docResolverTest = new UldeDocumentResolverTest();
    // docResolverTest.testRun(pageId);
    /** Document Resolver Test */


    const url = DOC_REGISTRY[pageId]?.filePath;
    if (!url) {
      const ok = await this.router.navigate(
        ['/PageError'],
        {
          state: {
            title: `[ContentEngineService] loadPage() error`,
            message: `Failed to load markdown file: ${pageId}`,
            url: `Fetch url: ${url}`
          }
        }
      );
      return undefined

    }
    //  const url = `ulde/assets/${pageId}.md`;
    // const url = 'ulde/assets/does-not-exist.md';

    try {

      const response = await fetch(url);

      const raw = await response.text();

      if (raw.startsWith('<!DOCTYPE html')) {

        console.log(
          'Before navigation',
          this.router.url
        );

        const ok = await this.router.navigate(
          ['/PageError'],
          {
            state: {
              title: `[ContentEngineService] loadPage() error`,
              message: `Failed to load markdown file: ${pageId}`,
              url: `Fetch url: ${url}`
            }
          }
        );

        // const ok = await this.router.navigate(
        //   [{ outlets: { pageerror: ['PageError']}}]
        // );

        console.log(
          'Navigation result',
          ok
        );

        throw new Error('Received HTML instead of Markdown');
      }

      return raw;

    } catch (err) {

      console.error(`fetch: ${url}`, err);

      console.log(
        'After navigation',
        this.router.url
      );

      // throw new Error('Received HTML instead of Markdown');
      return undefined;
    }

  }


async loadPageByPath(
  filePath: string
): Promise<string | undefined> {

  if (!isBrowser()) return undefined;

  try {
    const response = await fetch(filePath);

    if (!response.ok) {
      throw new Error(
        `HTTP ${response.status}: ${filePath}`
      );
    }

    const raw = await response.text();

    if (raw.startsWith('<!DOCTYPE html')) {
      throw new Error(
        `Received HTML instead of Markdown: ${filePath}`
      );
    }

    return raw;

  } catch (err) {
    console.error(
      '[ContentEngineService] loadPageByPath()',
      err
    );

    return undefined;
  }
}


  async loadMermaid(
    mermaidId: string
  ): Promise<string | undefined> {

    if (!isBrowser()) return undefined;


    const url = MERMAID_REGISTRY[mermaidId]?.filePath;
    if (!url) {
      const ok = await this.router.navigate(
        ['/PageError'],
        {
          state: {
            title: `[ContentEngineService] loadMermaid() error`,
            message: `Failed to load Mermaid file: ${mermaidId}`,
            url: `Fetch url: ${url}`
          }
        }
      );
      return undefined

    }
    //  const url = `ulde/assets/${pageId}.md`;
    // const url = 'ulde/assets/does-not-exist.md';

    try {

      const response = await fetch(url);

      const raw = await response.text();

      if (raw.startsWith('<!DOCTYPE html')) {

        console.log(
          'Before navigation',
          this.router.url
        );

        const ok = await this.router.navigate(
          ['/PageError'],
          {
            state: {
              title: `[ContentEngineService] loadPage() error`,
              message: `Failed to load mermaid file: ${mermaidId}`,
              url: `Fetch url: ${url}`
            }
          }
        );

        // const ok = await this.router.navigate(
        //   [{ outlets: { pageerror: ['PageError']}}]
        // );

        console.log(
          'Navigation result',
          ok
        );

        throw new Error('Received HTML instead of Mermaid');
      }

      return raw;

    } catch (err) {

      console.error(`fetch: ${url}`, err);

      console.log(
        'After navigation',
        this.router.url
      );

      // throw new Error('Received HTML instead of Markdown');
      return undefined;
    }

  }

  async loadImage(imageId: string): Promise<HTMLElement | undefined> {


    if (!isBrowser()) return undefined;


    const path = IMAGE_REGISTRY[imageId]?.filePath;
    if (!path) {
      const ok = await this.router.navigate(
        ['/PageError'],
        {
          state: {
            title: `[ContentEngineService] loadImage() error`,
            message: `Failed to load image file path: ${imageId}`,
            url: `Fetch url: ${path}`
          }
        }
      );
      return undefined;
    }

    // fetch('image-url')
    //   .then(response => response.blob())
    //   .then(blob => URL.createObjectURL(blob))
    //   .then(url => {
    //     const img = document.createElement('img');
    //     img.src = url;
    //     document.body.appendChild(img);
    //   });

    try {

      const response = await fetch(path);

      if (!response.ok) {

        console.log(
          'Before navigation',
          this.router.url
        );

        const ok = await this.router.navigate(
          ['/PageError'],
          {
            state: {
              title: `[ContentEngineService] loadImage() error`,
              message: `Failed to load image file: ${imageId}`,
              url: `Fetch url: ${path}`
            }
          }
        );

        console.log(
          'Navigation result',
          ok
        );

        throw new Error(`Response = ${response.ok}`);
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const img = document.createElement('img');
      img.src = url;


      return img

    } catch (err) {

      console.error(`fetch: ${path}`, err);

      console.log(
        'After navigation',
        this.router.url
      );

      return undefined;
    }



  }


  async transform(raw: string): Promise<Token[]> {
    /* existing parser */

    const md = new MarkdownIt({
      html: true
    });
    // const md = new MarkdownIt();
    const tokens = md.parse(raw, {});

    // console.log(`Log: [${this.title}] tokens=\n`, tokens);

    return tokens;

  }
}
