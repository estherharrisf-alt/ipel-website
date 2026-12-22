// npm run launch:check
// Prints what still has to be confirmed before going live. In preview mode it
// never fails; in live mode it exits with an error while anything blocks.
import { loadContent } from '../src/lib/load-content.ts';
import { collectIssues, formatReport } from '../src/lib/launch-check.ts';

const { content, errors } = loadContent();
if (!content) {
  console.error('The content files have problems:\n' + errors.map((e) => `  - ${e}`).join('\n'));
  process.exit(1);
}

const issues = collectIssues(content);
console.log(formatReport(issues, content.site.mode));
if (content.site.mode === 'live' && issues.blockers.length) process.exit(1);
