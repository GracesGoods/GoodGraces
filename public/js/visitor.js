import { testVisitors } from './test-visitors.js';

/**
 * Who is visiting. For now this is always a made-up visitor.
 *
 * TO CONNECT LATER: Google One Tap, the saved visitor record, the Gemini name
 * check and the location lookup. All four need the server, because they use keys
 * that must stay off this page. The server's answer replaces the lines below.
 */
export async function getVisitor(config, now) {
  const visitors = testVisitors(now);
  if (!visitors[config.visitor]) {
    console.warn(`No test visitor "${config.visitor}". Choose from: ${Object.keys(visitors).join(', ')}`);
    return visitors.none;
  }
  return visitors[config.visitor];
}
