// src/ulde/engine/ulde-content.engine.service.ts

import { Injectable } from '@angular/core';

import { Router } from '@angular/router';
import { fetchWithRetry } from '@ulde/tools';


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

  async loadPage(pageId: string): Promise<string | undefined> {

    // const url = `assets/${pageId}.md`;
    const url = `assets/`;


    try {
???
      const response = await fetch(url);
      console.log(response.status);
      if (response.ok) {
        throw new Error;
      }

      const raw = response.text();

      return raw;

    } catch (err) {
      await this.router.navigateByUrl('/PageError');
      throw new Error(`fetch: ${url}`);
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
