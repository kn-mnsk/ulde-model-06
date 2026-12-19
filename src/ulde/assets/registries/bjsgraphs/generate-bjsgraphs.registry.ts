// src/ulde/assets/registies/bjsgraphs/generate-bjsgraphs.registry.ts

import fg from 'fast-glob';
import fs from 'fs';
import path from 'path';


// const files = fg.sync('src/app/babylon/eg**/**/!(*.spec).component.ts');
const files = fg.sync('./src/ulde/assets/bjsgraphs/components/bjs**/!(*.spec).ts', { ignore: ['./src/ulde/assets/bjsgraphs/components/bjs**/index.ts'] }); // angular v20 and later
const registry: string[] = [];

console.log(files);

files.forEach((file) => {

  const fileName = path.basename(file, '.ts');
  const graphId = path.dirname(file).match(/bjs\d{3}/); // with 3 digits e.g., 000 to 999
  // https://regextutorial.org/regex-for-numbers-and-ranges.php
  // const graphId = "bjsgraphs/components/" + path.dirname(file).match(/bjs\d{3}/) + `/${fileName}`; // with 3 digits e.g., 000 to 999

  const importPath = file.replace('./src/ulde/assets', '../..').replace(/\\/g, '/').replace(".ts", "");

  registry.push(`
    '${graphId}':
      {
        graphId: '${graphId}',
        fileName: '${fileName}',
        loader: () => import('${importPath}').then(m => m.default)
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
// src/ulde/assets/registries/bjsgraphs/bjsgraps.registry.ts

/*
* The rgistry was programatically generated
* Date generated: ${dateGenerated}
*/

import {Type} from '@angular/core';

export interface ULDEBjsGraphResource {
  graphId: string;
  fileName: string;
  loader: () => Promise<Type<any>>;
};

/**
 * key: graphId
 */
export const ULDE_BJSGRAPH_REGISTRY: Record<string, ULDEBjsGraphResource> = {\n${registry.join('\n')}\n};\n`;

fs.writeFileSync('./src/ulde/assets/registries/bjsgraphs/bjsgraphs.registry.ts', output);

