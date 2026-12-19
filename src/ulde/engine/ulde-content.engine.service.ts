// src/ulde/engine/ulde-content.engine.service.ts

import { Injectable } from '@angular/core';
import { Router } from '@angular/router';

import { DOC_REGISTRY } from '@ulde/assets';
import { isBrowser } from '@ulde/tools';


import MarkdownIt from 'markdown-it';

import Token from 'markdown-it/lib/token.mjs';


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

  /**
   * Use loadPage
   * @param pageId
   * @returns
   * @depricated
   */
  async load(pageId: string): Promise<string | undefined> {
    /* existing loader */


    const url = `assets/${pageId}.md`;
    // const url = '/assets/does-not-exist.md';


    try {
      const response = await fetch(url);


      if (response.redirected) {
        // const router = inject(Router);
        await this.router.navigate(['PageNotFound']);

        throw new Error(
          `Invalid URL: ${url}`
        );
      }

      const raw = await response.text();

      console.log(`[${this.title}] load() \npageId=`, pageId, `\nresponse=`, response, `\nmarkdwon raw=\n`, raw);

      return raw;

    } catch (err) {
      console.error(
        `${this.title} load() pageId=${pageId} error:`, err);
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
