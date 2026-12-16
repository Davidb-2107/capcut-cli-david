// Regression guard: `--drafts` and `--projects-root` name the same directory
// (the CapCut projects root holding root_meta_info.json and the draft folders).
//
// They were introduced separately, for different commands, and each was silently
// ignored by the commands reading the other one — with exit 0 either way:
//
//   query    --projects-root X  → scanned the platform-default root and
//                                 reported "nothing found"
//   register --drafts X         → wrote root_meta_info.json into the
//                                 platform-default CapCut install, not into X
//
// The second one is the dangerous one: it mutates a real CapCut installation
// while reporting success. These tests pin both directions.
//
// SAFETY: every test that can reach the platform-default root redirects
// HOME / USERPROFILE / LOCALAPPDATA to a throwaway directory, so a regression
// fails an assertion instead of writing into the developer's own CapCut.

import { ok, strictEqual } from "node:assert";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { runCli } from "./helpers/spawn-cli.mjs";

function tmp(t, prefix) {
  const dir = mkdtempSync(join(tmpdir(), prefix));
  t.after(() => {
    try {
      rmSync(dir, { recursive: true, force: true });
    } catch {}
  });
  return dir;
}

// A library holding one draft with one named catalogue font, so `query --all`
// has something to find (or to fail to find).
function makeLibrary(t) {
  const lib = join(tmp(t, "capcut-alias-lib-"), "lib");
  const draftDir = join(lib, "DraftOne");
  mkdirSync(draftDir, { recursive: true });
  writeFileSync(
    join(draftDir, "draft_content.json"),
    JSON.stringify({
      id: "D1",
      name: "n",
      duration: 1,
      fps: 30,
      canvas_config: { width: 1, height: 1, ratio: "9:16" },
      tracks: [],
      materials: {
        texts: [
          {
            type: "text",
            font_title: "AliasFont",
            font_resource_id: "999001",
            font_source_platform: 1,
            font_path: "C:/cache/effect/999001/h/AliasFont.ttf",
            fonts: [
              {
                id: "999001",
                resource_id: "999001",
                category_id: "preset",
                category_name: "Presets",
                source_platform: 1,
                path: "C:/cache/effect/999001/h/AliasFont.ttf",
                effect_id: "999001",
                title: "AliasFont",
                request_id: "REQ",
              },
            ],
          },
        ],
      },
    }),
    "utf-8",
  );
  return lib;
}

// A draft directory `register` accepts, plus a redirected home so the
// platform-default root resolves inside the temp tree.
function makeDraftAndFakeHome(t) {
  const base = tmp(t, "capcut-alias-reg-");
  const draftDir = join(base, "MyDraft");
  mkdirSync(draftDir, { recursive: true });
  writeFileSync(
    join(draftDir, "draft_meta_info.json"),
    JSON.stringify({ draft_id: "ALIAS-DRAFT-1", draft_name: "MyDraft" }),
    "utf-8",
  );
  writeFileSync(join(draftDir, "draft_content.json"), JSON.stringify({ id: "ALIAS-DRAFT-1", tracks: [] }), "utf-8");

  const fakeHome = join(base, "fakehome");
  mkdirSync(fakeHome, { recursive: true });
  // Cover win32 (LOCALAPPDATA/USERPROFILE), darwin+linux (HOME).
  const env = { HOME: fakeHome, USERPROFILE: fakeHome, LOCALAPPDATA: fakeHome };
  return { draftDir, fakeHome, env };
}

// Any root_meta_info.json anywhere under the fake home means the default root
// was used. Recursive so it stays platform-agnostic (the per-platform default
// path differs on win32 / darwin / linux).
function findRootMeta(dir) {
  const hits = [];
  const walk = (d) => {
    let entries;
    try {
      entries = readdirSync(d, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries) {
      const p = join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.name === "root_meta_info.json") hits.push(p);
    }
  };
  walk(dir);
  return hits;
}

// --- query: the read-only direction -----------------------------------------

test("query: --projects-root is honoured (was silently ignored → empty result)", (t) => {
  const lib = makeLibrary(t);
  const r = runCli(["query", "--all", "--projects-root", lib]);
  strictEqual(r.status, 0, r.stderr);
  ok(
    JSON.stringify(r.json).includes("AliasFont"),
    `--projects-root must select the library, got: ${JSON.stringify(r.json)}`,
  );
});

test("query: --drafts still works (no regression)", (t) => {
  const lib = makeLibrary(t);
  const r = runCli(["query", "--all", "--drafts", lib]);
  strictEqual(r.status, 0, r.stderr);
  ok(JSON.stringify(r.json).includes("AliasFont"), `--drafts must select the library, got: ${JSON.stringify(r.json)}`);
});

// --- register: the writing direction ----------------------------------------

test("register: --drafts writes into the given dir, never the platform default", (t) => {
  const { draftDir, fakeHome, env } = makeDraftAndFakeHome(t);
  const intended = join(tmp(t, "capcut-alias-intended-"), "lib");
  mkdirSync(intended, { recursive: true });

  const r = runCli(["register", draftDir, "--drafts", intended], { env });
  strictEqual(r.status, 0, r.stderr);

  ok(existsSync(join(intended, "root_meta_info.json")), "--drafts must be the target of root_meta_info.json");
  strictEqual(
    findRootMeta(fakeHome).length,
    0,
    `--drafts must not write to the platform-default root, found: ${findRootMeta(fakeHome).join(", ")}`,
  );
});

test("register: --projects-root still works (no regression)", (t) => {
  const { draftDir, fakeHome, env } = makeDraftAndFakeHome(t);
  const intended = join(tmp(t, "capcut-alias-intended2-"), "lib");
  mkdirSync(intended, { recursive: true });

  const r = runCli(["register", draftDir, "--projects-root", intended], { env });
  strictEqual(r.status, 0, r.stderr);

  ok(existsSync(join(intended, "root_meta_info.json")), "--projects-root must be the target");
  strictEqual(findRootMeta(fakeHome).length, 0, "must not fall back to the platform-default root");
});

// --- conflict handling ------------------------------------------------------

test("both flags with different values → exit 1 naming both (no silent precedence)", (t) => {
  const lib = makeLibrary(t);
  const other = join(tmp(t, "capcut-alias-other-"), "lib");
  mkdirSync(other, { recursive: true });

  const r = runCli(["query", "--all", "--drafts", lib, "--projects-root", other]);
  strictEqual(r.status, 1, `expected a usage error, got status ${r.status}: ${r.stdout}`);
  ok(/--drafts/.test(r.stderr) && /--projects-root/.test(r.stderr), `error must name both flags: ${r.stderr}`);
});

test("both flags, same directory spelled differently → no false conflict", (t) => {
  const lib = makeLibrary(t);
  // `lib` and `lib/` + `.` resolve to the same directory; the guard compares
  // resolved paths so this must NOT be read as a conflict.
  const r = runCli(["query", "--all", "--drafts", lib, "--projects-root", `${lib}${"/."}`]);
  strictEqual(r.status, 0, `expected success, got: ${r.stderr}`);
  ok(JSON.stringify(r.json).includes("AliasFont"), "the shared directory must still be scanned");
});
