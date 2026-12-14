/* ============================================================================
   BUILD — the placeholder site
   ----------------------------------------------------------------------------
   WHAT THIS PUBLISHES
   One page: a line of text saying the site is coming back. It stands in for
   the portfolio while stub/index.html exists at the repository root, and it
   stands in for it rather than joining it.

   WHAT IT DOES NOT PUBLISH
   The portfolio is not in this folder, and neither is the page-shaped copy of
   it: not content.js, not llms.txt, not index.md, not the social preview
   image. A placeholder with the portfolio one URL away is not a placeholder.

   THE CV IS DELIBERATELY KEPT
   /cv.pdf stays at its usual address while the site is on hold. A CV is
   something a person is handed a link to, and a link handed out before the
   site went quiet has to keep working: the redirect to a placeholder is a
   broken CV to whoever sits on the other end of it. It is a document, not the
   front page, and the front page is what the placeholder replaces.

   WHY THE ICONS STAY
   The favicon and the touch icon are the site's own mark, and a browser tab
   with no icon in it looks like a broken page rather than a deliberate one.

   WHAT COMES BACK
   Deleting the stub/ directory from the repository root. The next build
   renders the portfolio, and every file withheld above returns with it.

   USAGE
     npm run build     renders dist/ — the portfolio, or this, whichever the
                       repository asks for
   ========================================================================= */

import {
  readFileSync,
  writeFileSync,
  mkdirSync,
  rmSync,
  existsSync,
  cpSync,
  readdirSync,
} from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { checkNodeVersion } from "./check-node.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DIST = join(ROOT, "dist");
const STUB = join(ROOT, "stub");

/* The icons the browser asks for unprompted. The social preview image stays
   out: it carries the role and the numbers, which is what the stub is here to
   withhold. */
const ICONS = ["favicon.ico", "apple-touch-icon.png"];

/* The stub builds the same tree the portfolio build does — dist/ is emptied
   either way, so a file withheld by one build is not left over from the
   other. */
checkNodeVersion();

export function buildStub() {
  rmSync(DIST, { recursive: true, force: true });
  mkdirSync(DIST, { recursive: true });

  /* One copy path, so a destination directory is created once here instead of
     before every copy. */
  const publish = (from, to) => {
    mkdirSync(dirname(to), { recursive: true });
    cpSync(from, to);
  };

  publish(join(STUB, "index.html"), join(DIST, "index.html"));
  if (existsSync(join(STUB, "404.html"))) {
    publish(join(STUB, "404.html"), join(DIST, "404.html"));
  }

  /* The domain name Pages serves the site under. Without it the site answers
     on the .github.io address and the custom domain goes quiet. */
  publish(join(ROOT, "CNAME"), join(DIST, "CNAME"));

  /* The CV, at the address it has always had. The workflow refuses to publish
     one older than its markdown, so a stale PDF cannot reach a reader from
     here either. */
  publish(join(ROOT, "cv.pdf"), join(DIST, "cv.pdf"));

  for (const icon of ICONS) {
    publish(join(ROOT, "assets", icon), join(DIST, "assets", icon));
  }

  /* No sitemap: the page is noindex, and a sitemap would list a URL that
     asks not to be indexed. The page carries the noindex tag itself, so
     crawling stays open — a crawler turned away at robots.txt would never
     get to read the tag. */
  writeFileSync(
    join(DIST, "robots.txt"),
    `# arthurka.eu
User-agent: *
Allow: /
Disallow: /404.html
`
  );

  /* What a crawler reads: the body text, with the style and script blocks
     taken out first — the CSS between the tags is not text a reader sees. */
  const html = readFileSync(join(DIST, "index.html"), "utf8");
  const body = /<body[^>]*>([\s\S]*)<\/body>/i.exec(html)?.[1] ?? html;
  const text = body
    .replace(/<(style|script)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  /* The count is read back off dist/ so it cannot disagree with what is
     actually there. */
  const count = readdirSync(DIST, { recursive: true, withFileTypes: true }).filter(
    (entry) => entry.isFile()
  ).length;

  console.log(`  built    dist/`);
  console.log(`           stub · ${count} files · nothing else published`);
  console.log(`           ${text.length} characters of crawler-visible text`);
}