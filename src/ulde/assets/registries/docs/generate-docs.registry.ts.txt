// src/ulde/assets/registies/docs/generate-docs.registry.ts

import fg from 'fast-glob';
import fs from 'fs';
import path from 'path';


// const files = fg.sync('src/app/babylon/eg**/**/!(*.spec).component.ts');
const files = fg.sync('./src/ulde/assets/docs/**/*.md'); // angular v20 and later
const registry: string[] = [];

console.log(files);

files.forEach((file) => {

  // https://regextutorial.org/regex-for-numbers-and-ranges.php

  const filePath = file.replace('./src/', '');
  const pageId = filePath.replace('ulde/assets/', '').replace('.md', '');

  registry.push(`
    '${pageId}':
      {
        pageId: '${pageId}',
        filePath: '${filePath}'
      },`
  );

});

/**
 * @see https://v17.angular.io/guide/dynamic-component-loader
 *
 * https://stackoverflow.com/questions/60971689/how-to-dynamically-lazy-load-module-without-router-angular-9
 */

const output = `
// src/ulde/assets/registries/docs/docs.registry.ts

export interface ULDEDocResource {
  pageId: string;
  filePath: string;
};

/**
 * key: pageId
 */
export const DOC_REGISTRY: Record<string, ULDEDocResource> = {\n${registry.join('\n')}\n};\n`;

fs.writeFileSync('./src/ulde/assets/registries/docs/docs.registry.ts', output);

