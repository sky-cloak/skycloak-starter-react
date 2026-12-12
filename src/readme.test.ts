import { expect, it } from "vitest";
import readme from "../README.md?raw";

const repository = "sky-cloak/skycloak-starter-react";

it("points readers to the starter on GitHub to use the template", () => {
  expect(readme).toContain(`[GitHub](https://github.com/${repository})`);
  expect(readme).toContain("**Use this template**");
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
  import.meta.glob(["../**", "!../node_modules/**", "!../dist/**", "!../.git/**"]),
).map((file) => file.replace(/^\.\.\//, ""));

it("only links to files that exist", () => {
  const links = [...readme.matchAll(/\[[^\]]*\]\(([^)\s]+)\)/g)]
    .map(([, href = ""]) => href)
    .filter((href) => !/^([a-z][a-z0-9+.-]*:|#|\/\/)/i.test(href));
  expect(links).toContain("AGENTS.md");
  for (const href of links) {
    const path = decodeURIComponent(href.split(/[#?]/)[0] ?? "").replace(/^\.\//, "");
    expect(files, `${href} is missing`).toContain(path);
  }
});
