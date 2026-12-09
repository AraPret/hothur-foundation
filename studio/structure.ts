import { orderableDocumentListDeskItem } from '@sanity/orderable-document-list';
import type { StructureResolver } from 'sanity/structure';

import { singletonTypes } from './schemaTypes/documents';

const singleton = (S: Parameters<StructureResolver>[0], type: string, title: string) =>
  S.listItem().title(title).id(type).child(S.document().schemaType(type).documentId(type));

export const structure: StructureResolver = (S, context) =>
  S.list()
    .title('Content')
    .items([
      singleton(S, 'siteSettings', 'Site settings'),
      orderableDocumentListDeskItem({ type: 'heroSlide', title: 'Hero slides', S, context }),
      S.divider(),
      ...S.documentTypeListItems().filter((item) => {
        const id = item.getId();
        return id !== undefined && !singletonTypes.has(id) && id !== 'heroSlide';
      }),
      S.divider(),
      singleton(S, 'araLumiere', 'Ara Lumière'),
    ]);
