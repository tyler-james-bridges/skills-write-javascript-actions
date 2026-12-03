import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import test from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

function runAction(target, fixture) {
  const directory = mkdtempSync(join(tmpdir(), "joke-action-test-"));
  try {
    let entry = join(root, "src/main.js");
    if (target === "bundle") {
      cpSync(join(root, "dist"), join(directory, "dist"), { recursive: true });
      entry = join(directory, "dist/index.js");
    }
    const output = join(directory, "output");
    writeFileSync(output, "");
    const script = `
      const fixture = ${JSON.stringify(fixture)};
      globalThis.fetch = async () => {
        if (fixture.error) throw new Error(fixture.error);
        return new Response(fixture.body, {
          status: fixture.status ?? 200,
          headers: { "Content-Type": "application/json" },
        });
      };
      await import(${JSON.stringify(pathToFileURL(entry).href)});
    `;
    const result = spawnSync(process.execPath, ["--input-type=module", "--eval", script], {
      cwd: directory,
      env: { ...process.env, GITHUB_OUTPUT: output },
      encoding: "utf8",
      timeout: 10000,
    });
    assert.ifError(result.error);
    return { ...result, output: readFileSync(output, "utf8") };
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}

for (const target of ["source", "bundle"]) {
  test(`${target} preserves a multiline joke in its action output`, () => {
    const joke = "Why did the developer cross the road?\nTo get to the other site.";
    const result = runAction(target, { body: JSON.stringify({ joke }) });
    assert.equal(result.status, 0, result.stderr || result.stdout);
    const output = result.output.match(/^joke<<([^\n]+)\n([\s\S]*)\n\1\n$/);
    assert.ok(output, "The joke output must use a complete GITHUB_OUTPUT record.");
    assert.equal(output[2], joke);
    assert.equal(result.stdout, `${joke}\n`);
  });

  for (const [name, fixture] of [
    ["HTTP failure", { status: 503, body: JSON.stringify({ joke: "Unavailable" }) }],
    ["missing joke", { body: "{}" }],
    ["empty joke", { body: JSON.stringify({ joke: " \n" }) }],
    ["non-string joke", { body: JSON.stringify({ joke: 42 }) }],
    ["invalid JSON", { body: "not JSON" }],
    ["network failure", { error: "Request timed out" }],
  ]) {
    test(`${target} fails without an output for ${name}`, () => {
      const result = runAction(target, fixture);
      assert.equal(result.status, 1, result.stderr || result.stdout);
      assert.match(result.stdout, /::error::/);
      assert.equal(result.output, "");
    });
  }
}
