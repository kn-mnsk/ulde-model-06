// src/ulde/resources/resolvers/ulde-document-resolver.test.ts

import { ULDEDocumentResolver } from './ulde-document-resolver';
import type { ULDEDocumentReference } from './ulde-document-resolver.types';
import { BOOK_DOC_REGISTRY } from '@ulde/assets/registries/docs/book-docs.registry';

export class UldeDocumentResolverTest {

  private docResolver!: ULDEDocumentResolver;

  constructor(
  ) {
    this.docResolver = new ULDEDocumentResolver()
  }

  testRun(pageId: string): void {

    // Pesronal Notes Book
    const PersonalNotes_BookId: string = "16e7136f-fc74-48ea-9d9e-41e52f400391";

    const PersonalNotes_alias = pageId==='index' ? 'personal-notes.index' : pageId;
    const PersonalNotes_Ref_Alias: ULDEDocumentReference = {
      kind: 'alias',
      alias: PersonalNotes_alias,
      bookId: PersonalNotes_BookId
    };

    const PersonalNotes_ResourceId: string = BOOK_DOC_REGISTRY[PersonalNotes_BookId][PersonalNotes_alias]?.resourceId ?? '';

    const PersonalNotes_Ref_Id: ULDEDocumentReference = {
      kind: 'id',
      resourceId: PersonalNotes_ResourceId,
      bookId: PersonalNotes_BookId
    };

    console.log(`[UldeDocumentResolverTest] PersonalNotes Book`,
      `\n\t pageId=${pageId} alias=${PersonalNotes_alias}`,
      `\n\t Resove by Alias[${PersonalNotes_alias}]`, JSON.stringify(this.docResolver.resolve(PersonalNotes_Ref_Alias)),
      `\n\t Resove by Id[${PersonalNotes_ResourceId}]`, JSON.stringify(this.docResolver.resolve(PersonalNotes_Ref_Id)),
    );

    // Introduction Vector and Tensor Analysis Book
    const VectorTensorAnalysis_BookId: string = "a07a92a4-56ad-4d4d-8c78-c211b769387e";

    const VectorTensorAnalysis_alias = pageId;
    const VectorTensorAnalysis_Ref_Alias: ULDEDocumentReference = {
      kind: 'alias',
      alias: VectorTensorAnalysis_alias,
      bookId: VectorTensorAnalysis_BookId
    };

    const VectorTensorAnalysis_ResourceId: string = BOOK_DOC_REGISTRY[VectorTensorAnalysis_BookId][VectorTensorAnalysis_alias]?.resourceId ?? '';

    const VectorTensorAnalysis_Ref_Id: ULDEDocumentReference = {
      kind: 'id',
      resourceId: VectorTensorAnalysis_ResourceId,
      bookId: VectorTensorAnalysis_BookId
    };

    console.log(`[UldeDocumentResolverTest] VectorTensorAnalysis Book`,
      `\n\t pageId=${pageId} alias=${VectorTensorAnalysis_alias}`,
      `\n\t Resove by Alias[${VectorTensorAnalysis_alias}]`, JSON.stringify(this.docResolver.resolve(VectorTensorAnalysis_Ref_Alias)),
      `\n\t Resove by Id[${VectorTensorAnalysis_ResourceId}]`, JSON.stringify(this.docResolver.resolve(VectorTensorAnalysis_Ref_Id)),
    );


    // Non-existent Book
    const NonExistent_BookId = "z07z92z4-56ad-4d4d-8c78-c211b769387e";
      const NonExistent_alias = pageId;
    const NonExistent_Ref_Alias: ULDEDocumentReference = {
      kind: 'alias',
      alias: NonExistent_alias,
      // bookId: NonExistent_BookId
    };

    const NonExistent_ResourceId: string = BOOK_DOC_REGISTRY[NonExistent_BookId]?.[NonExistent_alias]?.resourceId ?? '';

    const NonExistent_Ref_Id: ULDEDocumentReference = {
      kind: 'id',
      resourceId: NonExistent_ResourceId,
      bookId: NonExistent_BookId
    };

    console.log(`[UldeDocumentResolverTest] Non-Existent Book`,
      `\n\t pageId=${pageId} alias=${NonExistent_alias}`,
      `\n\t Resove by Alias[${NonExistent_alias}]`, JSON.stringify(this.docResolver.resolve(NonExistent_Ref_Alias)),
      `\n\t Resove by Alias[${NonExistent_alias}] currentBookId=${NonExistent_BookId}`, JSON.stringify(this.docResolver.resolve(NonExistent_Ref_Alias, NonExistent_BookId)),
      `\n\t Resove by Id[${NonExistent_ResourceId}]`, JSON.stringify(this.docResolver.resolve(NonExistent_Ref_Id)),
    );



  }
}
