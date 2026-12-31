// src/ulde/resources/resolvers/ulde-document-resolver.types.ts


import type {
  ULDEBookDocResource,
} from '../../assets/registries/docs/book-docs.registry';


export type ULDEDocumentReference =
  | {
    kind: 'alias';
    alias: string;
    bookId?: string;
  }
  | {
    kind: 'id';
    resourceId: string;
    bookId: string;
  };


export type ULDEDocumentResolutionError =
  | 'MISSING_BOOK_CONTEXT'
  | 'BOOK_NOT_FOUND'
  | 'ALIAS_NOT_FOUND'
  | 'RESOURCE_NOT_FOUND';


export type ULDEDocumentResolutionResult =
  | {
    success: true;
    resource: ULDEBookDocResource;
  }
  | {
    success: false;
    reason: ULDEDocumentResolutionError;
  };

/**
 * A request to display a document.
 *
 * Legacy requests preserve the existing pageId-based
 * navigation system.
 *
 * Reference requests support book-aware resolution.
 */
export type ULDEDocumentRequest =
  | {
    kind: 'legacy';
    pageId: string;
  }
  | {
    kind: 'reference';
    reference: ULDEDocumentReference;
    currentBookId?: string;
  };

export interface ULDEResolvedDocumentIdentity {
  bookId: string;
  resourceId: string;
  pageId: string;
}
