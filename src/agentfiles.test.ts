import { expect, it } from "vitest";
import agents from "../AGENTS.md?raw";
import claude from "../CLAUDE.md?raw";

it("keeps AGENTS.md nonempty", () => {
  expect(agents.trim()).not.toBe("");
});

it("keeps CLAUDE.md as a single link to AGENTS.md", () => {
  expect(claude.trim()).toBe("See [AGENTS.md](AGENTS.md).");
});
