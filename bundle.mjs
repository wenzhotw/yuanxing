// Rebuild the portable entry point from the files used by the hosted demo.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const base = fileURLToPath(new URL('.',import.meta.url));
const read = file => readFileSync(base+'dist/'+file,'utf8');
const svg = name => 'data:image/svg+xml;base64,'+Buffer.from(read(name)).toString('base64');
const css = read('styles.css').replace('./campus.svg',svg('campus.svg'));
const js = ['engine.js','app.js'].map(read).join('\n;\n').replace(/<\/script/gi,'<\\/script');
const file = read('index.html')
  .replaceAll('./mark.svg',svg('mark.svg'))
  .replace('<link rel="stylesheet" href="./styles.css">',()=>'<style>\n'+css+'\n</style>')
  .replace(/\s*<script defer[^>]+><\/script>/g,'')
  .replace('</body>',()=>'<script>\n'+js+'\n</script>\n</body>');
writeFileSync(base+'index.html',file);

