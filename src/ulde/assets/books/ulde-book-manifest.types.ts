// src/ulde/assets/books/ulde-book-manifest.types.ts

export interface ULDEManifestResource {
  id: string;
  alias: string;
  path: string;
}

export interface ULDEBookManifest {
  bookId: string;
  title: string;

  resources: {
    documents: ULDEManifestResource[];
    graphs: ULDEManifestResource[];
    images: ULDEManifestResource[];
    mermaid: ULDEManifestResource[];
  };
}
