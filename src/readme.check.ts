import { expect, it } from "vitest";
import readme from "../README.md?raw";

const repository = "sky-cloak/skycloak-starter-react";

it("links directly to the template creation form", () => {
  expect(readme).toContain(`[Use this template](https://github.com/${repository}/generate)`);
});

it.each([
  ["Lovable", "lovable.dev"],
  ["Bolt", "bolt.new"],
  ["v0", "v0.app"],
  ["Replit", "replit.com"],
])("points the %s import link to the starter", (tool, host) => {
  const [, href = ""] = readme.match(new RegExp(`\\[${tool}\\]\\(([^)]+)\\)`)) ?? [];
  expect(href.startsWith(`https://${host}/`)).toBe(true);
  expect(decodeURIComponent(href)).toContain(repository);
});

// Keys only: the globs are never loaded, they list the files that exist.
const files = Object.keys(
  import.meta.glob(["../**", "!../node_modules/**", "!../dist/**", "!../.git/**"], {
    exhaustive: true,
  }),
).map((file) => file.replace(/^\.\.\//, ""));

function localLinks(markdown: string) {
  // Read reference destinations at their definitions, once per label.
  const inline = /\[[^\]\n]*\]\(\s*(?:<([^>\n]+)>|([^\s)]+))(?:\s+(?:"[^"]*"|'[^']*'|\([^)]*\)))?\s*\)/g;
  const definition = /^ {0,3}\[[^\]\n]+\]:[ \t]*(?:<([^>\n]+)>|(\S+))/gm;
  return [...markdown.matchAll(inline), ...markdown.matchAll(definition)]
    .map(([, angle, bare]) => angle ?? bare ?? "")
    .filter((href) => !/^([a-z][a-z0-9+.-]*:|#|\/\/)/i.test(href));
}

function targetExists(href: string, paths: string[]) {
  const path = decodeURIComponent(href.split(/[#?]/)[0] ?? "").replace(/^\.\//, "");
  const directory = path.endsWith("/") ? path : path + "/";
  return paths.some((file) => file === path || file.startsWith(directory));
}

it("only links to files and directories that exist", () => {
  const links = localLinks(readme);
  expect(links).toContain("AGENTS.md");
  for (const href of links) {
    expect(targetExists(href, files), `${href} is missing`).toBe(true);
  }
});

it("lists dotfiles and files in hidden directories", () => {
  expect(files).toContain(".gitignore");
  expect(files).toContain(".github/workflows/ci.yml");
  expect(files.some((file) => /^(node_modules|dist|\.git)\//.test(file))).toBe(false);
});

it.each([
  "[link](PATH)",
  '[link](PATH "a title")',
  "[link](<PATH>)",
  "[link](<PATH> 'a title')",
  "[link][ref]\n\n[ref]: PATH",
])("checks local targets in %s", (format) => {
  const paths = [".example", ".docs/guide.md", "src/main.ts"];
  const check = (path: string) =>
    localLinks(format.replace("PATH", path)).map((href) => targetExists(href, paths));

  for (const path of [".example", ".docs/guide.md", "src", "src/", "./src/ma%69n.ts?q=1#top"]) {
    expect(check(path), path).toEqual([true]);
  }
  for (const path of [".missing", ".docs/missing.md", "sr", "missing/", "src/main.ts/"]) {
    expect(check(path), path).toEqual([false]);
  }
  for (const path of ["https://example.org", "//example.org", "mailto:me@example.org", "#top"]) {
    expect(check(path), path).toEqual([]);
  }
});

it("keeps spaces inside angle brackets", () => {
  expect(localLinks('[guide](<my guide.md> "Guide")')).toEqual(["my guide.md"]);
});

it("pins every workflow action to a full commit SHA", () => {
  const workflows = import.meta.glob<string>("../.github/workflows/*.{yml,yaml}", {
    query: "?raw",
    import: "default",
    eager: true,
  });
  const actions = Object.values(workflows).flatMap((workflow) =>
    [...workflow.matchAll(/^\s*(?:-\s+)?uses:\s*["']?([^\s"'#]+)/gm)].map(([, action = ""]) => action),
  );
  expect(actions.length).toBeGreaterThan(0);
  for (const action of actions.filter((action) => !action.startsWith("./"))) {
    expect(action).toMatch(/@[0-9a-f]{40}$/);
  }
});
