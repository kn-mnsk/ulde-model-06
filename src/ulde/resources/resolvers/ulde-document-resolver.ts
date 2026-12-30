// src/ulde/resources/resolvers/ulde-document-resolver.ts


import {
  BOOK_DOC_REGISTRY,
} from '../../assets/registries/docs/book-docs.registry';

import type {
  ULDEBookDocResource,
} from '../../assets/registries/docs/book-docs.registry';

import type {
  ULDEDocumentReference,
  ULDEDocumentResolutionResult,
} from './ulde-document-resolver.types';


export class ULDEDocumentResolver {

  /**
   * Secondary index:
   *
   * bookId -> resourceId -> resource
   */
  private readonly byId = new Map<
    string,
    Map<string, ULDEBookDocResource>
  >();


  constructor() {
    this.buildIdIndex();
  }


  /**
   * Build a UUID lookup index once.
   */
  private buildIdIndex(): void {

    for (const [bookId, documents] of Object.entries(
      BOOK_DOC_REGISTRY
    )) {

      const resources = new Map<
        string,
        ULDEBookDocResource
      >();

      for (const resource of Object.values(documents)) {
        resources.set(resource.resourceId, resource);
      }

      this.byId.set(bookId, resources);
    }
  }


  /**
   * Resolve a document reference.
   *
   * currentBookId is required only for local aliases.
   */
  resolve(
    reference: ULDEDocumentReference,
    currentBookId?: string
  ): ULDEDocumentResolutionResult {

    const bookId =
      reference.kind === 'alias'
        ? reference.bookId ?? currentBookId
        : reference.bookId;


    if (!bookId) {
      return {
        success: false,
        reason: 'MISSING_BOOK_CONTEXT',
      };
    }


    const bookDocuments = BOOK_DOC_REGISTRY[bookId];

    if (!bookDocuments) {
      return {
        success: false,
        reason: 'BOOK_NOT_FOUND',
      };
    }


    if (reference.kind === 'alias') {

      const resource = bookDocuments[reference.alias];

      if (!resource) {
        return {
          success: false,
          reason: 'ALIAS_NOT_FOUND',
        };
      }

      return {
        success: true,
        resource,
      };
    }


    const resource = this.byId
      .get(bookId)
      ?.get(reference.resourceId);


    if (!resource) {
      return {
        success: false,
        reason: 'RESOURCE_NOT_FOUND',
      };
    }


    return {
      success: true,
      resource,
    };
  }
}
