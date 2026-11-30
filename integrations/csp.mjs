// Post-build Content Security Policy.
//
// GitHub Pages can't set response headers, so each built HTML page gets a
// <meta http-equiv="Content-Security-Policy"> as the first child of <head>.
// Every executable inline script is allowed by its SHA-256 hash; nothing else
// inline can run, and scripts only load from this origin. Agents poll
// /defensive-coscaling.md, so the site should never run code it didn't ship.
//
// Styles keep 'unsafe-inline' (two posts use style="" attributes). Adding any
// style hash would silently disable that, so none are added.

import { createHash } from "node:crypto";
import { readFile, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const BASE_DIRECTIVES = [
  "default-src 'self'",
  "img-src 'self' data: https://pbs.twimg.com",
  "font-src 'self' https://fonts.gstatic.com",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "media-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "frame-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
];

const INLINE_SCRIPT = /<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/gi;
const NON_EXECUTABLE = /type\s*=\s*["']?(application\/(ld\+)?json|text\/plain)/i;

async function* htmlFiles(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* htmlFiles(path);
    else if (entry.name.endsWith(".html")) yield path;
  }
}

export function buildPolicy(html) {
  const hashes = new Set();
  for (const [, attrs, body] of html.matchAll(INLINE_SCRIPT)) {
    if (NON_EXECUTABLE.test(attrs)) continue;
    hashes.add(`'sha256-${createHash("sha256").update(body).digest("base64")}'`);
  }
  const scriptSrc = ["script-src 'self'", ...hashes].join(" ");
  return [...BASE_DIRECTIVES, scriptSrc].join("; ");
}

export default function csp() {
  return {
    name: "site-csp",
    hooks: {
      "astro:build:done": async ({ dir, logger }) => {
        let count = 0;
        for await (const file of htmlFiles(fileURLToPath(dir))) {
          const html = await readFile(file, "utf-8");
          if (/http-equiv=["']content-security-policy/i.test(html)) continue;
          const meta = `<meta http-equiv="Content-Security-Policy" content="${buildPolicy(html)}">`;
          const out = html.replace(/<head([^>]*)>/i, `<head$1>${meta}`);
          if (out === html) {
            logger.warn(`No <head> in ${file}; CSP not added`);
            continue;
          }
          await writeFile(file, out);
          count++;
        }
        logger.info(`CSP meta added to ${count} pages`);
      },
    },
  };
}
