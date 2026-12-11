/* ============================================================================
   BUILD — renders the site into dist/ for deployment
   ----------------------------------------------------------------------------
   WHICH SITE GETS BUILT
   The repository asks for one of two sites, and it asks by having one of them
   in it:

     stub/index.html present ..... the placeholder is published
     stub/index.html absent ...... the portfolio is published

   So putting the site on hold is adding a directory and taking it off again
   is deleting that directory. Nothing else in the repository changes, so
   nothing else can drift while the placeholder is up.

   WHY THE TWO BUILDS ARE SEPARATE FILES
   The portfolio build renders content.js through app.js and copies the files
   beside it. The placeholder build publishes neither. One renderer per site,
   each with its own file, rather than one renderer with a branch in the
   middle of it — the placeholder is not a variant of the portfolio, it is a
   different site that happens to be published from the same address.

   WHAT THE PLACEHOLDER WITHHOLDS
   content.js, cv.pdf, llms.txt, llms-full.txt, index.md and the social
   preview image all carry the same information the placeholder exists to
   hide, and all of them are reachable by URL. Publishing the placeholder
   beside them would hide the portfolio on the front page and leave it
   published everywhere else.

   USAGE
     npm run build     render dist/
     npm start         render dist/ and serve it on :4321
   ========================================================================= */

import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

if (existsSync(join(ROOT, "stub", "index.html"))) {
  const { buildStub } = await import("./build-stub.mjs");
  buildStub();
} else {
  await import("./build-site.mjs");
}