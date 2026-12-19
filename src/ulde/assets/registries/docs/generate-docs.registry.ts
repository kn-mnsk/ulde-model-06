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

  const fileName = path.basename(file, '.md');
  const pageId = fileName.toLowerCase();
  const filePath = file.replace('./src/', '');

  registry.push(`
    '${pageId}':
      {
        pageId: '${pageId}',
        fileName: '${fileName}',
        filePath: '${filePath}'
      },`
  );

});

/**
 * @see https://v17.angular.io/guide/dynamic-component-loader
 *
 * https://stackoverflow.com/questions/60971689/how-to-dynamically-lazy-load-module-without-router-angular-9
 */
const dateGenerated = new Intl.DateTimeFormat('ja-Jp', {
        dateStyle: "short",
        timeStyle: "long",
        timeZone: "Japan",
      }).format(Date.now());

const output = `
// src/ulde/assets/registries/docs/docs.registry.ts

/*
* The rgistry was programatically generated
* Date generated: ${dateGenerated}
*/

export interface ULDEDocResource {
  pageId: string;
  fileName: string;
  filePath: string;
};

/**
 * key: pageId
 */
export const DOC_REGISTRY: Record<string, ULDEDocResource> = {\n${registry.join('\n')}\n};\n`;

fs.writeFileSync('./src/ulde/assets/registries/docs/docs.registry.ts', output);

