//src/ulde/assets/books/register-documents.ts

import fg from 'fast-glob';
import fs from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';

import type {
  ULDEBookManifest,
  ULDEManifestResource,
} from './ulde-book-manifest.types';

const ASSETS_ROOT = path.resolve('src/ulde/assets');
const BOOKS_ROOT = path.join(ASSETS_ROOT, 'books');

type BookName = 'PersonalNotes' | 'VectorTensorAnalysis';

const BOOKS: Record<BookName, string> = {
  PersonalNotes: 'Personal Notes',
  VectorTensorAnalysis: 'Introduction to Vector and Tensor Analysis',
};

function normalizePath(filePath: string): string {
  return filePath.replace(/\\/g, '/');
}

function getBookName(resourcePath: string): BookName {
  return resourcePath.startsWith('docs/VectorTensorAnalysis/')
    ? 'VectorTensorAnalysis'
    : 'PersonalNotes';
}

function getAlias(resourcePath: string): string {
  if (resourcePath === 'docs/index.md') {
    return 'personal-notes.index';
  }

  return path.posix
    .basename(resourcePath, '.md')
    .toLowerCase();
}

function createManifest(bookName: BookName): ULDEBookManifest {
  return {
    bookId: randomUUID(),
    title: BOOKS[bookName],
    resources: {
      documents: [],
      graphs: [],
      images: [],
      mermaid: [],
    },
  };
}

function readManifest(
  bookName: BookName
): ULDEBookManifest | undefined {

  const manifestPath = path.join(
    BOOKS_ROOT,
    bookName,
    'book.manifest.json'
  );

  if (!fs.existsSync(manifestPath)) {
    return undefined;
  }

  return JSON.parse(
    fs.readFileSync(manifestPath, 'utf8')
  ) as ULDEBookManifest;
  // note: this type assertion does not validate the JSON structure at runtime, so needs to adding explicit manifest schema validation for later improvemeny
}

function isValidUUID(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
    .test(value);
}

function validateDocuments(
  manifest: ULDEBookManifest
): void {

  if (!isValidUUID(manifest.bookId)) {
    throw new Error(
      `Invalid book UUID: ${manifest.bookId}`
    );
  }

  const ids = new Set<string>();
  const aliases = new Set<string>();
  const paths = new Set<string>();

  for (const resource of manifest.resources.documents) {

    if (!isValidUUID(resource.id)) {
      throw new Error(
        `Invalid resource UUID: ${resource.id}`
      );
    }

    if (ids.has(resource.id)) {
      throw new Error(`Duplicate resource UUID: ${resource.id}`);
    }

    if (aliases.has(resource.alias)) {
      throw new Error(`Duplicate document alias: ${resource.alias}`);
    }

    if (paths.has(resource.path)) {
      throw new Error(`Duplicate resource path: ${resource.path}`);
    }

    ids.add(resource.id);
    aliases.add(resource.alias);
    paths.add(resource.path);

    const absolutePath = path.resolve(
      ASSETS_ROOT,
      resource.path
    );

    if (!fs.existsSync(absolutePath)) {
      throw new Error(
        `Registered resource not found: ${resource.path}`
      );
    }
  }
}

function writeManifest(
  bookName: BookName,
  manifest: ULDEBookManifest
): void {
  const directory = path.join(BOOKS_ROOT, bookName);

  fs.mkdirSync(directory, { recursive: true });

  const manifestPath = path.join(
    directory,
    'book.manifest.json'
  );

  fs.writeFileSync(
    manifestPath,
    JSON.stringify(manifest, null, 2) + '\n',
    'utf8'
  );
}

function registerDocuments(): void {
  const apply = process.argv.includes('--apply');

  const files = fg.sync('docs/**/*.md', {
    cwd: ASSETS_ROOT,
    onlyFiles: true,
  });

  const manifests = new Map<BookName, ULDEBookManifest>();

  for (const bookName of Object.keys(BOOKS) as BookName[]) {
    manifests.set(
      bookName,
      readManifest(bookName) ?? createManifest(bookName)
    );
  }

  for (const file of files) {
    const resourcePath = normalizePath(file);
    const bookName = getBookName(resourcePath);
    const manifest = manifests.get(bookName)!;

    /** Note
     * If an existing registered file is moved or renamed, the script will not recognize it by UUID.
     * For now, the correct procedure remains:
        1. Move the file.
        2. Update its manifest path manually.
        3. Preserve its UUID.
        4. Run registration validation.
      * Later, Model 07 can automate that operation.
     */
    const existing = manifest.resources.documents.find(
      resource => resource.path === resourcePath
    );


    if (existing) {
      continue;
    }

    const resource: ULDEManifestResource = {
      id: randomUUID(),
      alias: getAlias(resourcePath),
      path: resourcePath,
    };

    manifest.resources.documents.push(resource);

    console.log(
      `[NEW] ${bookName}: ${resource.alias} -> ${resource.path}`
    );
  }

  // Step 1: Validate all manifests before writing anything.
  for (const [bookName, manifest] of manifests) {
    validateDocuments(manifest);

    console.log(`[VALIDATED] ${bookName}`);
  }

  // Step 2: Write only after all validations succeed.
  if (apply) {
    for (const [bookName, manifest] of manifests) {
      writeManifest(bookName, manifest);

      console.log(`[SAVED] ${bookName}`);
    }
  } else {
    for (const bookName of manifests.keys()) {
      console.log(`[PREVIEW] ${bookName}`);
    }

    console.log(
      '\nPreview only. Run with --apply to save manifests.'
    );
  }
  

}

registerDocuments();
