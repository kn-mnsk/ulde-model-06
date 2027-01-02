//src/ulde/resources/ulde-document-identity.utils.ts

import type {
  ULDEResolvedDocumentIdentity
} from './resolvers/ulde-document-resolver.types';

/**
 * Generate a stable page-history key.
 *
 * Independent of document alias and physical location.
 */
export function getDocumentHistoryKey(
  identity: ULDEResolvedDocumentIdentity
): string {
  return `${identity.bookId}:${identity.resourceId}`;
}
