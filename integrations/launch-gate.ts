// Runs before every build. Bad content stops the build in any mode, with a
// message that names the file, the entry and the field. In live mode, anything
// still unconfirmed stops the build and is printed as a plain list.
import type { AstroIntegration } from 'astro';
import { loadContent } from '../src/lib/load-content.ts';
import { collectIssues, formatReport } from '../src/lib/launch-check.ts';

export default function launchGate(): AstroIntegration {
  return {
    name: 'ipel-launch-gate',
    hooks: {
      'astro:config:setup': ({ command, logger }) => {
        const { content, errors } = loadContent();
        if (!content) {
          throw new Error(`The content files have problems:\n${errors.map((e) => `  - ${e}`).join('\n')}`);
        }
        if (command !== 'build') return;
        const issues = collectIssues(content);
        if (content.site.mode === 'live' && issues.blockers.length) {
          throw new Error(`Live build stopped.\n\n${formatReport(issues, 'live')}`);
        }
        logger.info(`mode: ${content.site.mode}, ${issues.blockers.length} item(s) to confirm before launch`);
      },
    },
  };
}
