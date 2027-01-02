// src/ulde/viewer/services/ulde-sessionstate-manage.service.ts

import { Injectable } from '@angular/core';

import { isBrowser } from '@ulde/tools';
import type { ULDEThemeName } from '../../constants';
import {
  ULDE_DEFAULT_PAGE_ID,
  ULDE_DEFAULT_DOCUMENT,
  ULDE_DEFAULT_THEME
} from '../../constants';
import type{
  ULDEResolvedDocumentIdentity
} from '../../resources/resolvers/ulde-document-resolver.types';
import {
  getDocumentHistoryKey
} from '../../resources/ulde-document-identity.utils';


// Session State
export interface ULDESessionState {

  pageId: string;
  lastVisitedPageId: string // i.e., prevPageId

  currentDocument?: ULDEResolvedDocumentIdentity,
  lastVisitedDocument?: ULDEResolvedDocumentIdentity,

  docTheme: string;

  /**
   * key: pageId
   * value: history
   */
  pageHistories: Record<
    string,
    ULDEPagePosition
  >;

}

export interface ULDEPagePosition {
  scrollTop: number;
  archiveAnchorId?: string;
  archiveSectionId?: string;
}

const ULDE_SESSION_STATE_KEY = 'UldeSessionState';

export const ULDE_DEFAULT_PAGE_HISTORY: Record<string, ULDEPagePosition> = {
  'index': {
    scrollTop: 0
  }
};

export const ULDE_SESSION_STATE_DEFAULT: ULDESessionState = {
  // selector: 'ulde-viewer',
  pageId: ULDE_DEFAULT_PAGE_ID,
  lastVisitedPageId: ULDE_DEFAULT_PAGE_ID,

  currentDocument: ULDE_DEFAULT_DOCUMENT,
  lastVisitedDocument: ULDE_DEFAULT_DOCUMENT,

  docTheme: ULDE_DEFAULT_THEME,
  // pageHistories: {
  //   'index': {
  //     scrollTop: 0
  //   }
  pageHistories: ULDE_DEFAULT_PAGE_HISTORY
};

@Injectable({
  providedIn: 'root',
})
export class UldeSessionstateManageService {

  private readonly title = '[UldeSessionstateManageService]';

  constructor() { }

  // -------------------------
  // Session state helpers
  // -------------------------

  private readSessionState(
    isBrowser: boolean
  ): ULDESessionState {

    if (!isBrowser) {
      return ULDE_SESSION_STATE_DEFAULT;
    }

    const raw =
      localStorage.getItem(ULDE_SESSION_STATE_KEY);
    if (!raw) {
      return ULDE_SESSION_STATE_DEFAULT;
    }

    try {
      const parsed =
        JSON.parse(raw) as Partial<ULDESessionState>;

      return {
        pageId: parsed.pageId ?? ULDE_DEFAULT_PAGE_ID,
        lastVisitedPageId: parsed.lastVisitedPageId ?? ULDE_DEFAULT_PAGE_ID,

        currentDocument: parsed.currentDocument ?? ULDE_DEFAULT_DOCUMENT,
        lastVisitedDocument: parsed.lastVisitedDocument ?? ULDE_DEFAULT_DOCUMENT,

        docTheme: parsed.docTheme ?? ULDE_DEFAULT_THEME,
        // pageHistories: parsed.pageHistories ?? {
        //   'index': {
        //     scrollTop: 0
        //   }
        //  }
        pageHistories: parsed.pageHistories ?? ULDE_DEFAULT_PAGE_HISTORY
      };

    } catch {
      return ULDE_SESSION_STATE_DEFAULT;
    }
  }

  private writeSessionState(
    partial: Partial<ULDESessionState>,
    isBrowser: boolean,
    debug?: string | null
  ): void {

    if (!isBrowser) return;

    const current =
      this.readSessionState(isBrowser);

    const next: ULDESessionState = {
      ...current,
      ...partial,
    };

    localStorage.setItem(
      ULDE_SESSION_STATE_KEY,
      JSON.stringify(next)
    );

    /**Debug purpose */
    const debugMsg =
      debug !== undefined ?
        `\n[Debug: called from ${debug}]` :
        '';

    // console.log(
    //   `Debug: [${this.title}]`,
    //   `\n\twriteSessionState call finished`,
    //   `\n\tDebug message=`, debugMsg,
    // );

  }

  initState(): void {

    this.writeSessionState(
      ULDE_SESSION_STATE_DEFAULT,
      isBrowser(),
      `${this.title} initState()`
    );

  }

  get defaultPageId()
    : string {

    return ULDE_DEFAULT_PAGE_ID;

  }

  getState()
    : ULDESessionState {

    return this.readSessionState(isBrowser())

  }

  /**
   * get scrollTop of the pageId
   * @param pageId
   * @param isBrowser
   * @returns
   */
  getPagePosition(
    pageId: string,
    isBrowser: boolean
  ): number {

    const state = this.readSessionState(isBrowser);

    // in case of undefined
    state.pageHistories ??= {};
    state.pageHistories[pageId] ??= {
      scrollTop: 0
    };

    /**Test C */
    // this.testC();

    return state.pageHistories?.[pageId].scrollTop;
  }

  getDocumentPosition(
    identity: ULDEResolvedDocumentIdentity
  ): ULDEPagePosition | undefined {

    const key = getDocumentHistoryKey(identity);

    const state = this.getState();

    return state?.pageHistories[key];
  }


  /**
   * pagePositions[pageId].scrollTop = scrollTop
   * @param pageId - current pageId as key
   * @param scrollTop
   * @param isBrowser
   */
  setPagePosition(
    pageId: string,
    scrollTop: number,
    isBrowser: boolean
  ): void {

    const state = this.readSessionState(isBrowser);

    // in case of undefined
    state.pageHistories ??= {};
    state.pageHistories[pageId] ??= {
      scrollTop: 0
    };

    state.pageHistories[pageId].scrollTop = scrollTop;

    // update
    this.writeSessionState(
      state,
      isBrowser,
      `[${this.title}] setPagePosition()`
    );

    /**Test B */
    // this.testB();

  }

  setDocumentPosition(
    identity: ULDEResolvedDocumentIdentity,
    scrollTop: number
  ): void {

    const key = getDocumentHistoryKey(identity);

    const state = this.getState();

    // if (!state) return;

    // const existing = state.pageHistories[key];

    state.pageHistories[key] = {
      ...state.pageHistories[key],
      scrollTop
    };

    this.writeSessionState(state, isBrowser());//   this.persistState(state);

  }

  /** Step1.11F-B Tests */

  private testA(): ULDEResolvedDocumentIdentity {

    const identity: ULDEResolvedDocumentIdentity = {
      bookId: 'a07a92a4-56ad-4d4d-8c78-c211b769387e',
      resourceId: '351eeb39-e6e8-4d17-acd4-f0bd68729221',
      pageId: 'chap02-sec01'
    };

    console.log(
      `\n\tStep1.11F-B Test A: Generate a stable key =>\n\t`,
      JSON.stringify(getDocumentHistoryKey(identity))
    );

    return identity;

  }

  private testB(): void {

    console.log(`\nTEST B Begins:\n`);

    const identity = this.testA();

    // console.log(
    //   `Test B`,
    //   `\n\tOriginal identity=`, identity,
    // )

    this.setDocumentPosition(identity, 350);

    const position =
      this.getDocumentPosition(identity);

    console.log(
      `\n\tStep1.11F-B Test B: Save and retrieve =>`,
      position?.scrollTop
    );

    console.log(`\nTEST B Ends:\n`);
  }

  testC(): void {
    console.log(`\nTEST C Begins:\n`);

    const identity = this.testA();

    const renamedIdentity = {
      ...identity,
      pageId: 'vector-introduction'
    };

    console.log(
      `Test C`,
      `\n\tRenamed identity=\n\t`, JSON.stringify(renamedIdentity,
      ));

    const position =
      this.getDocumentPosition(renamedIdentity);
    console.log(
      `\n\tStep1.11F-B Test C: Alias independence =>`,
      position?.scrollTop
    );

    console.log(`\nTEST C Ends:\n`);

  }



  clearSessionState(
    isBrowser: boolean
  ): void {

    if (!isBrowser) return;

    localStorage.removeItem(
      ULDE_SESSION_STATE_KEY
    );

    console.log(`Log: ${this.title} clearSessionState()`);

  }

  /**
   * swap pageId  for lastVisitedPageId, and
   * Set newPageId to pageId
   * @param newpageId
   */
  swapPage(newPageId: string): void {

    const state = this.readSessionState(isBrowser());

    // console.log(`Log: [${this.title}]`,
    //   `\n\tswapPage()`,
    //   '\n\tbefore=', state,
    // );

    const swapped = {
      pageId: newPageId,
      lastVisitedPageId: state.pageId ?? '',
    };

    const newState = { ...state, ...swapped };

    // console.log(`Log: [${this.title}]`,
    //   `\n\tswapPage()`,
    //   '\n\tafter=', newState,
    // );

    this.writeSessionState(
      newState,
      isBrowser(),

    )

  }

  /**
   * Keep pagePoisition in sync
   * @param pageId
   * @param partial
   */
  persistPageHistory(
    pageId: string,
    partial: Partial<ULDEPagePosition>
  ): void {

    const sessionState =
      this.readSessionState(
        isBrowser()
      );


    sessionState.pageHistories ??= {};

    const current =
      sessionState.pageHistories[pageId] ?? {
        scrollTop: 0
      };

    sessionState.pageHistories[pageId] = {
      ...current,
      ...partial
    };

    this.writeSessionState(
      sessionState,
      isBrowser(),
      `[${this.title}] persistPageHistory()`
    );

  }

  persistTheme(theme: ULDEThemeName): void {

    this.writeSessionState(
      { docTheme: theme },
      isBrowser(),
      `[${this.title}] persistTheme()`
    );

  }

  getTheme(): ULDEThemeName {

    const { docTheme } =
      this.readSessionState(isBrowser());

    return docTheme as ULDEThemeName;

  }

  /**
   * return a history by pageId
   * @param pageId
   * @returns
   */
  getPageHistory(
    pageId: string
  ): ULDEPagePosition | undefined {

    const { pageHistories } =
      this.readSessionState(isBrowser());

    return pageHistories?.[pageId];

  }

}

