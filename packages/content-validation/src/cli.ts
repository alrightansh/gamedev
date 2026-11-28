import { loadContentFromDisk } from './index';

const { defs, issues } = loadContentFromDisk();
const counts = Object.entries(defs).map(([k, v]) => `${k}=${Object.keys(v).length}`).join(' ');
if (issues.length) {
  for (const i of issues) console.error(`ERROR ${i.where}: ${i.message}`);
  console.error(`\ncontent validation failed: ${issues.length} issue(s)`);
  process.exit(1);
}
console.log(`content valid (${counts})`);
