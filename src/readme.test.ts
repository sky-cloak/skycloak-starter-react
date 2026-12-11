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
