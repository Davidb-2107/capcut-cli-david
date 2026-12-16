#!/usr/bin/env node

import { writeSync } from "node:fs";
import { resolve } from "node:path";
import { cmdBatch } from "./commands/batch-cli.js";
import { cmdCascadeWords } from "./commands/cascade-words-cli.js";
import { cmdCatalogue } from "./commands/catalogue-cli.js";
import {
  cmdAddAudio,
  cmdAddAudioBatch,
  cmdAddEffect,
  cmdAddFilter,
  cmdAddText,
  cmdAddTransition,
  cmdAddVideo,
  cmdAddVideoBatch,
  cmdImportCaptions,
  cmdInit,
} from "./commands/create-cli.js";
import { cmdCut } from "./commands/cut-cli.js";
import { cmdOpacity, cmdSetText, cmdShift, cmdShiftAll, cmdSpeed, cmdTrim, cmdVolume } from "./commands/edit-cli.js";
import { cmdGc } from "./commands/gc-cli.js";
import { cmdInitMeta } from "./commands/init-meta-cli.js";
import {
  cmdExportSrt,
  cmdInfo,
  cmdMaterialDetail,
  cmdMaterials,
  cmdSegmentDetail,
  cmdSegments,
  cmdTexts,
  cmdTracks,
} from "./commands/inspect.js";
import { cmdAddKeyframe, cmdAddKeyframeBatch, cmdKenBurns } from "./commands/keyframe-cli.js";
import { cmdMakePreset } from "./commands/make-preset-cli.js";
import { cmdPsychoBuild } from "./commands/pipeline-cli.js";
import { KINDS_PIPE } from "./commands/query.js";
import { cmdQuery } from "./commands/query-cli.js";
import { cmdRegister } from "./commands/register-cli.js";
import { cmdRemoveSegment } from "./commands/remove-segment-cli.js";
import { cmdRestyle } from "./commands/restyle-cli.js";
import { cmdSyncTimelines } from "./commands/sync-timelines-cli.js";
import { cmdApplyTemplate, cmdSaveTemplate } from "./commands/template-cli.js";
import { cmdUi } from "./commands/ui-cli.js";
import { cmdValidate } from "./commands/validate-cli.js";
import { cmdValidateFix } from "./commands/validate-fix-cli.js";
import { type Draft, LocalDraftStore } from "./draft.js";
import { assertCapCutClosed, WRITE_COMMANDS } from "./utils/capcut-guard.js";
import { die, type Flags, requireArgs } from "./utils/cli.js";

const HELP = `capcut-david — CapCut/JianYing draft CLI (fork of capcut-cli)

Usage: capcut-david <command> <project> [options]

  <project> = path to draft_content.json, draft_info.json, or their parent directory

Global flags:
  -H, --human     Human-readable table output (default: JSON)
  -q, --quiet     No output on success, exit code only (write commands)
      --force     Write even if CapCut is running (skips the open-CapCut guard;
                  CapCut overwrites the draft on close — use only for automation).
                  Env equivalent: CAPCUT_DAVID_FORCE=1
      --drafts <dir>, --projects-root <dir>
                  Aliases: the CapCut projects root (draft folders +
                  root_meta_info.json). Every command accepts either; giving
                  both with different paths is an error.

Overview (start here):
  info       <project>                          Project overview + material summary
  tracks     <project>                          List all tracks
  materials  <project>                          List all material types + counts
  materials  <project> --type <type>            List items of one material type

Browse:
  segments   <project> [--track <type>]         List segments with timing
  texts      <project>                          List all text/subtitle content

Detail (drill into one item):
  segment    <project> <id>                     Full detail for one segment + its material
  material   <project> <id>                     Full detail for one material

Create:
  init       <name> [--template <dir>] [--drafts <dir>] [--width <n> --height <n>]
             Create a new empty draft from template.

Add:
  add-audio  <project> <file> <start> <duration> [--volume <n>] [--track-name <s>]
  add-audio  <project> --batch @items.json
             batch: [{path,start,duration,volume?,trackName?}]
             — ordered segment_ids out; all-or-nothing, one save.
  add-video  <project> <file> <start> <duration> [--track-name <s>]
             Media is copied into <draft>/Resources/ and referenced by a portable
             draftpath token (rename/duplication-safe — orchestrator version gate).
  add-video  <project> --batch @items.json
             batch: [{path,start,duration,width?,height?,volume?,trackName?}]
             — ordered segment_ids out; all-or-nothing, one save.
  add-text   <project> <start> <duration> <text>
              [--font-size <n>] [--color <hex>] [--align <0|1|2>]
              [--x <n>] [--y <n>] [--track-name <s>]
              [--keyword <word> | --keyword-range <s,e>] [--keyword-color <hex>]
              [--keyword-size <n>]
              Keyword highlight: color one word/range (default #FFD600);
              --keyword-size sets the highlighted word's font size (points).
  import-captions <project> <captions.json> [--color <hex>] [--color-cycle <hex,hex,...>]
              [--highlight-color <hex>] [--highlight-size <n>] [--transform-y <n>]
              [--track-name <s>] [--clone-style]
              Batch word/keyword captions from [{text,start,end,hl?,color?,hlSize?}];
              replaces the text track (start/end in microseconds).
              --color-cycle: per-card base color, card i uses cycle[i % n] (overrides --color).
              --highlight-size: default font size for hl spans (per-card hlSize wins).
              --transform-y: clip.transform.y for every rebuilt caption segment
              (vertical position; negatives allowed, e.g. -0.4 = mi-bas).
              --clone-style: keep the target track's existing caption font/stroke/shadow.
  cascade-words <project> <cards.json> --guide-track <name> (--font <name|resource_id> | --clone-style)
              [--track-prefix <name>] [--line-prefix <name>] [--font-size <n>]
              [--color <hex>] [--highlight-color <hex>] [--align <0|1|2>]
              [--alpha-lines]
              [--drafts <dir>] [--font-calibration <file>] [--allow-candidate-calibration]
              Word-by-word sentence build-up (NOT karaoke — words stay on screen once
              revealed, until the full sentence shows). Lines are packed from measured
              font widths: a BASE track (full line text, --color, default
              #FFFFFF) is created as a PLACEMENT GUIDE ONLY and hidden immediately
              (visible=false — never meant to be seen), plus one WORD track per word
              (--highlight-color, default #FFD600, the only visible layer) that starts
              at its own timestamp (cards = [{text,start,end}], microseconds — e.g.
              Shared/narration-alignment build_captions_cli.py --karaoke output), stays
              until the line ends, and is x-offset from measured font prefixes to sit
              over its matching word in the hidden base guide.
              --font resolves a measured font from the catalogue/drafts and writes the
              same font into content.styles[*].font and material mirrors. Without
              --font, --clone-style must clone a readable guide font.
              --alpha-lines is experimental: each word track keeps the complete line,
              sets alpha=0 outside the active word, and leaves transform.x at zero.
              Cards may include an optional zero-based line field to preserve
              pre-chosen line breaks; without it, measured wrapping is used.
              --font-calibration loads a JSON array of validated per-font CapCut
              scales; missing or candidate profiles are rejected before mutation.
              --allow-candidate-calibration is an explicit experimental opt-in for
              testing a candidate profile; it is never implied by --font-calibration.
              --guide-track names the text track already holding the full sentence
              (created via import-captions); its segment is likewise hidden once
              processed — a guide track may hold several sentence segments (repeated
              per-sentence calls), each call consumes and hides the first unhidden one.
              Base tracks are named <line-prefix>-000, ... (default "line"); word tracks
              <track-prefix>-000, ... (default "word", global card index).
  add-effect <project> <resource-id> <name> (<start> <duration> | --full)
              [--value <n>] [--bind <segment-id>]
              Apply a video effect (FX) via its catalogue resource ID.
              --full: whole timeline (start=0, duration=draft.duration).
  add-filter <project> <resource-id> <name> (<start> <duration> | --full) [--value <n>]
              Apply a filter (Filters family, distinct from FX) via its
              catalogue resource ID. --full: whole timeline.
  add-transition <project> <segment-id> <resource-id> <name> [--duration <t>]
              Attach a transition (to the next segment) on a video segment
              via its catalogue resource ID. Default duration: 0.4s.

Style:
  restyle    <project> --preset <preset.json> [--track-name <s>]
              Apply a caption style preset (font/stroke/shadow/size) to every
              caption. Span-aware: keyword-highlight colors + ranges survive.
              Default targets all text tracks; --track-name scopes to one.

Edit:
  set-text   <project> <id> <text>              Change text content
  shift      <project> <id> <offset>            Shift segment timing (e.g. +0.5s, -1s)
  shift-all  <project> <offset> [--track <type>] Shift all segments on a track
  speed      <project> <id> <multiplier>        Set playback speed
  volume     <project> <id> <level>             Set volume (0.0-1.0)
  trim       <project> <id> <start> <duration>  Trim segment (times in seconds)
  opacity    <project> <id> <alpha>             Set opacity (0.0-1.0)
  remove-segment <project> <segment-id>         Remove a segment from its track
              (track dropped when emptied), then sweep the text/video/audio
              materials the removal orphaned (gc's plan — a material still
              referenced by another segment is never deleted).
  export-srt <project>                          Export subtitles to SRT
  batch      <project>                          Run multiple edits from stdin (JSONL)

Keyframes:
  add-keyframe <project> <id> <time> --property <p> --value <v> [--curve <c>]
               Insert/update a keyframe at <time> on <id>.
               Properties: scale_x, scale_y, position_x, position_y, rotation, alpha
               Curves:     linear (default), ease-in, ease-out, ease-in-out
  add-keyframe <project> --batch @entries.json
               batch: [{segment_id,property,keyframes:[{time,value,curve?}]}]
               — one call per {segment_id,property,time,value,curve}; all-or-nothing
               (segment existence checked before any write), one save.
  ken-burns    <project> <id> --from <scale> --to <scale> [--curve <c>]
               Apply a Ken Burns zoom — paired scale_x/scale_y keyframes
               from t=0 to t=segment.duration. Default curve: ease-out.

Templates:
  save-template  <project> <id> <name> --out <path>
  apply-template <project> <template.json> <start> <duration> [text override]
                 [--x <n>] [--y <n>]

Pipeline:
  psycho-build <manifest.yaml> [--out <dir>] [--seed <n>]
               [--register] [--projects-root <dir>]
               Build a complete TikTok-format draft from a YAML manifest
               (images + ken-burns + voice + music + SRT captions).
               --register: also index the draft so it appears in CapCut's UI.

Register:
  register   <draft-dir> [--projects-root <dir>]
               Append a built draft to CapCut's root_meta_info.json so it
               shows up in the CapCut UI. Idempotent.
  init-meta  <project> [--force] [--register] [--projects-root <dir>] [--dry-run]
               Generate a MISSING draft_meta_info.json next to draft_content.json
               (fixes validate's meta.missing). Refuses if one already exists
               (--force to overwrite, writes a .bak first). --register chains
               register. Writes only the sidecar; keep CapCut CLOSED.

Validate:
  validate   <project> [-H] [-q] [--strict] [--id <id>] [--skip <id>]
             [--check-assets] [--check-timelines] [--projects-root <dir>]
             Read-only linter — detects dangling refs, orphans, duplicate ids,
             zero/under/overrun durations, overlaps and canvas sanity BEFORE you
             open CapCut. Never writes. Exit 0 = clean, 2 = problems found,
             1 = tool failure. --strict promotes warnings to the failure code.
             --check-assets/--check-timelines enable the opt-in disk checks.
  validate   <project> --fix [--apply] [--id <id>] [--skip <id>] [--strict]
             Aggregate auto-fixer. DRY-RUN BY DEFAULT: --fix alone previews the
             plan (zero writes); add --apply to write. Maps each fixable finding
             to its fixer and runs them in dependency order: gc (DESTRUCTIVE:
             removes orphan materials) → init-meta → register → sync-timelines
             (always last). Re-validates after applying; exit reflects the
             residual. Refuses on dangling-ref/duplicate-id drafts. --apply
             requires CapCut CLOSED. --id/--skip select which findings to fix.
  sync-timelines <project> [--dry-run] [-H] [-q] [--force]
             Repair a stale CapCut timeline mirror: copy the root
             draft_content.json into every Timelines/<guid>/ (+ template-2.tmp).
             Fixes validate's timelines.divergence. Direction is always
             root → mirror; timestamped backups (…synced-<epoch>.bak) are kept.
             --dry-run reports without writing. Keep CapCut CLOSED (write guard).

Garbage-collect:
  gc         <project> [--dry-run] [-H] [-q] [--force]
             Remove orphan text/video/audio materials (those validate reports as
             orphan_text/orphan_media — e.g. import-captions leftovers). JSON-only:
             never deletes a disk asset. Refuses on a dangling-ref/duplicate-id
             draft. No-op writes nothing. --dry-run previews. Run sync-timelines
             after (the root then diverges from any Timelines/ mirrors).

Catalogue:
  query      <term> [--kind ${KINDS_PIPE}] [--drafts <dir>]
             Search the CapCut drafts library (every draft under the projects
             root) for effects, filters, transitions, fonts, stickers, masks,
             animations and keyframe curves. <term> = case-insensitive
             substring on the item name. Read-only. Results dedupe by
             resource_id (local fonts by name+path) and list from_drafts[].
             JSON (or -H table). Exit 0 even on zero matches;
             2 if the drafts root is missing or all drafts are unreadable.

  catalogue  [--sync] [--add <id> --kind <k> --name <nom>] [--note <texte>]
             [--dry-run] [--kind ${KINDS_PIPE}]
             [--drafts <dir>] [--catalogue <path>]
             Persistent memory of every resource seen in a draft: name +
             resource_id frozen in <vault>/Shared/capcut-catalogue.json (anchor-
             resolved; cwd outside a vault). Where query reads the drafts that
             exist right now, an entry here SURVIVES the deletion of its witness
             draft. Append-only: \`note\` and \`ignored\` are hand-written and never
             rewritten by a sync. Without --sync it only reads. --dry-run reports
             without writing; --kind filters the listing, never the merge.
             --add: enter a resource whose witness draft is gone (nothing to
             harvest, so --sync cannot reach it) — needs --kind and --name;
             --note adds a human note without ever overwriting an existing one.
             Exit 0 (incl. nothing new), 1 usage, 2 unreadable catalogue /
             missing drafts root / write refused.

  make-preset --font <name|resource_id> [--out <file>] [--drafts <dir>]
             Generate a BARE-FONT restyle preset for a font already used in your
             drafts library (the generation cousin of query). Reads the font's
             resource_id / .ttf path / catalogue title from a draft that uses it
             and emits a preset ready for \`restyle --preset\`. --out writes the
             preset file; otherwise it's in the JSON envelope. Read-only. Exit 0
             (incl. no-match / ambiguous), 2 if the drafts root is missing or the
             matched font is local-only (no resource_id), 1 on usage error.

  ui         [--print-path]                     Ouvre la carte des capacités du moteur dans le navigateur
             (page embarquée dans le paquet). --print-path affiche le chemin
             absolu de la page sans l’ouvrir (headless/tests).


Project:
  cut        <project> <start> <end> --out <path>

Navigation: info → tracks/materials → segments → segment <id>
            info → materials --type X → material <id>
Time formats: 1.5s, 500ms, 1:30, +0.5s, -200ms
IDs: first 6+ chars of segment/material ID (prefix match)`;

/** Font-size flag value: a finite number > 0 (NaN/Infinity/zero/negative → die). */
function parseSizeFlag(flag: string, raw: string): number {
  const v = Number(raw);
  if (!Number.isFinite(v) || v <= 0) die(`${flag} must be a positive number (font size in points), got "${raw}"`);
  return v;
}

/** Transform flag value: any finite number — negatives and zero allowed (≠ parseSizeFlag).
    Empty string is rejected explicitly (Number("") === 0 would silently pass). */
function parseFiniteFlag(flag: string, raw: string): number {
  const v = raw.trim() === "" ? Number.NaN : Number(raw);
  if (!Number.isFinite(v)) die(`${flag} must be a finite number, got "${raw}"`);
  return v;
}

function parseFlags(args: string[]): { positional: string[]; flags: Flags } {
  const positional: string[] = [];
  const flags: Flags = { human: false, quiet: false };
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === "-H" || a === "--human") flags.human = true;
    else if (a === "-q" || a === "--quiet") flags.quiet = true;
    else if ((a === "--track" || a === "--type") && i + 1 < args.length) {
      flags.track = args[++i];
    } else if (a === "--out" && i + 1 < args.length) {
      flags.out = args[++i];
    } else if (a === "--font-size" && i + 1 < args.length) {
      flags.fontSize = parseFloat(args[++i]);
    } else if (a === "--color" && i + 1 < args.length) {
      flags.color = args[++i];
    } else if (a === "--color-cycle" && i + 1 < args.length) {
      flags.colorCycle = args[++i]
        .split(",")
        .map((h) => h.trim())
        .filter((h) => h.length > 0);
      if (flags.colorCycle.length === 0) die("--color-cycle requires at least one hex color (e.g. #FF00FF,#00FFFF)");
    } else if (a === "--align" && i + 1 < args.length) {
      flags.align = parseInt(args[++i], 10);
    } else if (a === "--x" && i + 1 < args.length) {
      flags.x = parseFloat(args[++i]);
    } else if (a === "--y" && i + 1 < args.length) {
      flags.y = parseFloat(args[++i]);
    } else if (a === "--width" && i + 1 < args.length) {
      flags.width = parseInt(args[++i], 10);
    } else if (a === "--height" && i + 1 < args.length) {
      flags.height = parseInt(args[++i], 10);
    } else if (a === "--track-name" && i + 1 < args.length) {
      flags.trackName = args[++i];
    } else if (a === "--volume" && i + 1 < args.length) {
      flags.volume = parseFloat(args[++i]);
    } else if (a === "--template" && i + 1 < args.length) {
      flags.template = args[++i];
    } else if (a === "--drafts" || a.startsWith("--drafts=")) {
      // Même garde que --catalogue : sans elle, un `--drafts` en fin de ligne
      // devient un positionnel muet et `catalogue --sync` retombe sur la VRAIE
      // bibliothèque CapCut au lieu du dossier demandé.
      if (a !== "--drafts") die(`--drafts takes a space-separated value (use --drafts <dir>), got "${a}"`);
      if (i + 1 >= args.length || args[i + 1].startsWith("--")) die("--drafts requires a value (e.g. --drafts <dir>)");
      flags.drafts = args[++i];
    } else if (a === "--font" && i + 1 < args.length) {
      flags.font = args[++i];
    } else if (a === "--kind" || a.startsWith("--kind=")) {
      // Même garde que --name : sans elle, --kind=font devenait un positionnel
      // muet — sur query c'est pire qu'un flag perdu : la forme = devient le
      // TERME DE RECHERCHE, donc « zéro résultat, exit 0 », en silence.
      if (a !== "--kind") die(`--kind takes a space-separated value (use --kind <k>), got "${a}"`);
      if (i + 1 >= args.length || args[i + 1].startsWith("--")) die("--kind requires a value (e.g. --kind font)");
      flags.kind = args[++i];
    } else if (a === "--property" && i + 1 < args.length) {
      flags.property = args[++i];
    } else if (a === "--value" && i + 1 < args.length) {
      flags.value = args[++i];
    } else if (a === "--duration" && i + 1 < args.length) {
      flags.duration = args[++i];
    } else if (a === "--curve" && i + 1 < args.length) {
      flags.curve = args[++i];
    } else if (a === "--from" && i + 1 < args.length) {
      flags.from = args[++i];
    } else if (a === "--to" && i + 1 < args.length) {
      flags.to = args[++i];
    } else if (a === "--seed" && i + 1 < args.length) {
      flags.seed = args[++i];
    } else if (a === "--bind" && i + 1 < args.length) {
      flags.bind = args[++i];
    } else if (a === "--register") {
      flags.register = true;
    } else if (a === "--projects-root" && i + 1 < args.length) {
      flags.projectsRoot = args[++i];
    } else if (a === "--keyword" && i + 1 < args.length) {
      flags.keyword = args[++i];
    } else if (a === "--keyword-range" && i + 1 < args.length) {
      flags.keywordRange = args[++i];
    } else if (a === "--keyword-color" && i + 1 < args.length) {
      flags.keywordColor = args[++i];
    } else if (a === "--keyword-size" && i + 1 < args.length) {
      flags.keywordSize = parseSizeFlag(a, args[++i]);
    } else if (a === "--highlight-color" && i + 1 < args.length) {
      flags.highlightColor = args[++i];
    } else if (a === "--highlight-size" && i + 1 < args.length) {
      flags.highlightSize = parseSizeFlag(a, args[++i]);
    } else if (a === "--transform-y" || a.startsWith("--transform-y=")) {
      // Position correctness is the whole point of this flag — refuse the two malformed
      // forms that would otherwise fall through to ignored positionals and silently
      // recenter every caption at y=0 with exit 0.
      if (a !== "--transform-y") die(`--transform-y takes a space-separated value (use --transform-y <n>), got "${a}"`);
      if (i + 1 >= args.length) die("--transform-y requires a value (e.g. --transform-y -0.4)");
      flags.transformY = parseFiniteFlag(a, args[++i]);
    } else if (a === "--clone-style") {
      flags.cloneStyle = true;
    } else if (a === "--guide-track" && i + 1 < args.length) {
      flags.guideTrack = args[++i];
    } else if (a === "--track-prefix" && i + 1 < args.length) {
      flags.trackPrefix = args[++i];
    } else if (a === "--line-prefix" && i + 1 < args.length) {
      flags.linePrefix = args[++i];
    } else if (a === "--alpha-lines") {
      flags.alphaLines = true;
    } else if (a === "--font-calibration" || a.startsWith("--font-calibration=")) {
      if (a !== "--font-calibration")
        die(`--font-calibration takes a space-separated value (use --font-calibration <file>), got "${a}"`);
      if (i + 1 >= args.length || args[i + 1].startsWith("--"))
        die("--font-calibration requires a value (e.g. --font-calibration profiles.json)");
      flags.fontCalibration = args[++i];
    } else if (a === "--allow-candidate-calibration") {
      flags.allowCandidateCalibration = true;
    } else if (a === "--max-chars") {
      die("--max-chars was removed; cascade-words now wraps from the resolved font metrics.");
    } else if (a === "--force") {
      flags.force = true;
    } else if (a === "--strict") {
      flags.strict = true;
    } else if (a === "--check-assets") {
      flags.checkAssets = true;
    } else if (a === "--check-timelines") {
      flags.checkTimelines = true;
    } else if (a === "--dry-run") {
      flags.dryRun = true;
    } else if (a === "--fix") {
      flags.fix = true;
    } else if (a === "--apply") {
      flags.apply = true;
    } else if (a === "--full") {
      flags.full = true;
    } else if (a === "--all") {
      flags.all = true;
      // Même garde de valeur que --catalogue/--drafts : ces trois-là décident
      // CE QUI est écrit dans le catalogue, un flag avalé y mettrait n'importe quoi.
    } else if (a === "--add" || a.startsWith("--add=")) {
      if (a !== "--add") die(`--add takes a space-separated value (use --add <resource_id>), got "${a}"`);
      if (i + 1 >= args.length || args[i + 1].startsWith("--"))
        die("--add requires a resource_id (e.g. --add 7637780179456118024)");
      flags.add = args[++i];
    } else if (a === "--name" || a.startsWith("--name=")) {
      if (a !== "--name") die(`--name takes a space-separated value (use --name <nom>), got "${a}"`);
      if (i + 1 >= args.length || args[i + 1].startsWith("--")) die("--name requires a value (e.g. --name Disco)");
      flags.name = args[++i];
    } else if (a === "--note" || a.startsWith("--note=")) {
      if (a !== "--note") die(`--note takes a space-separated value (use --note "<texte>"), got "${a}"`);
      if (i + 1 >= args.length || args[i + 1].startsWith("--")) die("--note requires a value");
      flags.note = args[++i];
    } else if (a === "--sync") {
      flags.sync = true;
    } else if (a === "--catalogue" || a.startsWith("--catalogue=")) {
      // parseFlags ne rejette pas les flags inconnus : tout ce qui ne matche pas
      // devient un positionnel. Sans ce garde, un --catalogue=<x> serait ignoré
      // et le sync écrirait dans le chemin par défaut résolu par ancre.
      if (a !== "--catalogue") die(`--catalogue takes a space-separated value (use --catalogue <path>), got "${a}"`);
      if (i + 1 >= args.length || args[i + 1].startsWith("--"))
        die("--catalogue requires a value (e.g. --catalogue ./capcut-catalogue.json)");
      flags.catalogue = args[++i];
    } else if (a === "--id" && i + 1 < args.length) {
      if (!flags.ids) flags.ids = [];
      flags.ids.push(args[++i]);
    } else if (a === "--skip" && i + 1 < args.length) {
      if (!flags.skip) flags.skip = [];
      flags.skip.push(args[++i]);
    } else if (a === "--preset" && i + 1 < args.length) {
      flags.preset = args[++i];
    } else if (a === "--batch" && i + 1 < args.length) {
      flags.batch = args[++i];
    } else if (a === "--data-dir" && i + 1 < args.length) {
      flags.dataDir = args[++i];
    } else if (a === "--host" && i + 1 < args.length) {
      flags.host = args[++i];
    } else if (a === "--port" && i + 1 < args.length) {
      const port = Number(args[++i]);
      if (!Number.isInteger(port)) die("--port requires an integer");
      flags.port = port;
    } else if (a === "--open") {
      flags.open = true;
    } else if (a === "--allow-network") {
      flags.allowNetwork = true;
    } else {
      positional.push(a);
    }
  }
  // `--drafts` and `--projects-root` name the same directory, but each command
  // read only one: `register --drafts X` silently wrote into the real CapCut
  // install. Normalise here so every command sees both. Resolved paths are
  // compared so `lib` vs `lib/.` is not a false conflict.
  if (flags.drafts !== undefined && flags.projectsRoot !== undefined) {
    if (resolve(flags.drafts) !== resolve(flags.projectsRoot)) {
      die(
        "--drafts and --projects-root name the same directory, but different values were given " +
          `("${flags.drafts}" vs "${flags.projectsRoot}"). Pass only one.`,
      );
    }
  }
  flags.drafts ??= flags.projectsRoot;
  flags.projectsRoot ??= flags.drafts;
  return { positional, flags };
}

type Context = { positional: string[]; flags: Flags; projectPath: string | undefined };
// biome-ignore lint/suspicious/noConfusingVoidType: existing handlers return void; exit-aware handlers return a number.
type Handler = (ctx: Context) => number | void;
type ProjectContext = Context & { projectPath: string };
// biome-ignore lint/suspicious/noConfusingVoidType: preserve the return types of existing command functions.
type ProjectHandler = (draft: Draft, filePath: string, ctx: ProjectContext) => number | void;

function withDraft(handler: ProjectHandler): Handler {
  return (ctx) => {
    if (!ctx.projectPath) die("Missing project path. Run 'capcut-david --help' for usage.");
    const { draft, filePath } = new LocalDraftStore().load(ctx.projectPath);
    return handler(draft, filePath, { ...ctx, projectPath: ctx.projectPath });
  };
}

const handlers = new Map<string, Handler>([
  ["init", ({ positional, flags }) => cmdInit(positional, flags)],
  ["psycho-build", ({ positional, flags }) => cmdPsychoBuild(positional, flags)],
  ["register", ({ positional, flags }) => cmdRegister(positional, flags)],
  ["init-meta", ({ positional, flags }) => cmdInitMeta(positional, flags)],
  ["query", ({ positional, flags }) => cmdQuery(positional, flags)],
  ["catalogue", ({ flags }) => cmdCatalogue(flags)],
  ["make-preset", ({ flags }) => cmdMakePreset(flags)],
  ["ui", ({ positional }) => cmdUi(positional.includes("--print-path"))],
  ["info", withDraft((draft, _filePath, { flags }) => cmdInfo(draft, flags))],
  ["tracks", withDraft((draft, _filePath, { flags }) => cmdTracks(draft, flags))],
  ["segments", withDraft((draft, _filePath, { flags }) => cmdSegments(draft, flags))],
  ["texts", withDraft((draft, _filePath, { flags }) => cmdTexts(draft, flags))],
  ["materials", withDraft((draft, _filePath, { flags }) => cmdMaterials(draft, flags))],
  ["export-srt", withDraft((draft) => cmdExportSrt(draft))],
  [
    "segment",
    withDraft((draft, _filePath, { positional, flags }) => {
      requireArgs(positional, 3, "capcut-david segment <project> <id>");
      cmdSegmentDetail(draft, positional[2], flags);
    }),
  ],
  [
    "material",
    withDraft((draft, _filePath, { positional, flags }) => {
      requireArgs(positional, 3, "capcut-david material <project> <id>");
      cmdMaterialDetail(draft, positional[2], flags);
    }),
  ],
  [
    "set-text",
    withDraft((draft, filePath, { positional, flags }) => {
      requireArgs(positional, 4, "capcut-david set-text <project> <id> <text>");
      cmdSetText(draft, filePath, positional[2], positional.slice(3).join(" "), flags);
    }),
  ],
  [
    "shift",
    withDraft((draft, filePath, { positional, flags }) => {
      requireArgs(positional, 4, "capcut-david shift <project> <id> <offset>");
      cmdShift(draft, filePath, positional[2], positional[3], flags);
    }),
  ],
  [
    "shift-all",
    withDraft((draft, filePath, { positional, flags }) => {
      requireArgs(positional, 3, "capcut-david shift-all <project> <offset> [--track <type>]");
      cmdShiftAll(draft, filePath, positional[2], flags);
    }),
  ],
  [
    "speed",
    withDraft((draft, filePath, { positional, flags }) => {
      requireArgs(positional, 4, "capcut-david speed <project> <id> <multiplier>");
      cmdSpeed(draft, filePath, positional[2], positional[3], flags);
    }),
  ],
  [
    "volume",
    withDraft((draft, filePath, { positional, flags }) => {
      requireArgs(positional, 4, "capcut-david volume <project> <id> <level>");
      cmdVolume(draft, filePath, positional[2], positional[3], flags);
    }),
  ],
  [
    "trim",
    withDraft((draft, filePath, { positional, flags }) => {
      requireArgs(positional, 5, "capcut-david trim <project> <id> <start> <duration>");
      cmdTrim(draft, filePath, positional[2], positional[3], positional[4], flags);
    }),
  ],
  [
    "opacity",
    withDraft((draft, filePath, { positional, flags }) => {
      requireArgs(positional, 4, "capcut-david opacity <project> <id> <alpha>");
      cmdOpacity(draft, filePath, positional[2], positional[3], flags);
    }),
  ],
  [
    "add-audio",
    withDraft((draft, filePath, { positional, flags }) => {
      if (flags.batch !== undefined) {
        if (positional.length > 2) die("--batch cannot be combined with a positional file");
        cmdAddAudioBatch(draft, filePath, flags);
      } else {
        requireArgs(positional, 5, "capcut-david add-audio <project> <file> <start> <duration>");
        cmdAddAudio(draft, filePath, positional, flags);
      }
    }),
  ],
  [
    "add-video",
    withDraft((draft, filePath, { positional, flags }) => {
      if (flags.batch !== undefined) {
        if (positional.length > 2) die("--batch cannot be combined with a positional file");
        cmdAddVideoBatch(draft, filePath, flags);
      } else {
        requireArgs(positional, 5, "capcut-david add-video <project> <file> <start> <duration>");
        cmdAddVideo(draft, filePath, positional, flags);
      }
    }),
  ],
  [
    "add-text",
    withDraft((draft, filePath, { positional, flags }) => {
      requireArgs(positional, 5, "capcut-david add-text <project> <start> <duration> <text>");
      cmdAddText(draft, filePath, positional, flags);
    }),
  ],
  [
    "import-captions",
    withDraft((draft, filePath, { positional, flags }) => {
      requireArgs(positional, 3, "capcut-david import-captions <project> <captions.json>");
      cmdImportCaptions(draft, filePath, positional, flags);
    }),
  ],
  [
    "cascade-words",
    withDraft((draft, filePath, { positional, flags }) => {
      requireArgs(positional, 3, "capcut-david cascade-words <project> <cards.json> --guide-track <name>");
      cmdCascadeWords(draft, filePath, positional, flags);
    }),
  ],
  [
    "cut",
    withDraft((draft, filePath, { positional, flags }) => {
      requireArgs(positional, 4, "capcut-david cut <project> <start> <end> --out <path>");
      cmdCut(draft, filePath, positional, flags);
    }),
  ],
  [
    "save-template",
    withDraft((draft, _filePath, { positional, flags }) => {
      requireArgs(positional, 4, "capcut-david save-template <project> <id> <name> --out <path>");
      cmdSaveTemplate(draft, positional, flags);
    }),
  ],
  [
    "apply-template",
    withDraft((draft, filePath, { positional, flags }) => {
      requireArgs(positional, 5, "capcut-david apply-template <project> <template.json> <start> <duration>");
      cmdApplyTemplate(draft, filePath, positional, flags);
    }),
  ],
  ["batch", withDraft((draft, filePath, { flags }) => cmdBatch(draft, filePath, flags))],
  [
    "add-keyframe",
    withDraft((draft, filePath, { positional, flags }) => {
      if (flags.batch !== undefined) cmdAddKeyframeBatch(draft, filePath, flags);
      else {
        requireArgs(positional, 4, "capcut-david add-keyframe <project> <id> <time> --property <p> --value <v>");
        cmdAddKeyframe(draft, filePath, positional[2], positional[3], flags.property, flags.value, flags.curve, flags);
      }
    }),
  ],
  [
    "ken-burns",
    withDraft((draft, filePath, { positional, flags }) => {
      requireArgs(positional, 3, "capcut-david ken-burns <project> <id> --from <scale> --to <scale>");
      cmdKenBurns(draft, filePath, positional[2], flags.from, flags.to, flags.curve, flags);
    }),
  ],
  [
    "add-effect",
    withDraft((draft, filePath, { positional, flags }) => {
      requireArgs(
        positional,
        flags.full ? 4 : 6,
        "capcut-david add-effect <project> <resource-id> <name> (<start> <duration> | --full) [--value <n>] [--bind <segment-id>]",
      );
      cmdAddEffect(draft, filePath, positional, flags);
    }),
  ],
  [
    "add-filter",
    withDraft((draft, filePath, { positional, flags }) => {
      requireArgs(
        positional,
        flags.full ? 4 : 6,
        "capcut-david add-filter <project> <resource-id> <name> (<start> <duration> | --full) [--value <n>]",
      );
      cmdAddFilter(draft, filePath, positional, flags);
    }),
  ],
  [
    "add-transition",
    withDraft((draft, filePath, { positional, flags }) => {
      requireArgs(
        positional,
        5,
        "capcut-david add-transition <project> <segment-id> <resource-id> <name> [--duration <t>]",
      );
      cmdAddTransition(draft, filePath, positional, flags);
    }),
  ],
  [
    "restyle",
    withDraft((draft, filePath, { positional, flags }) => {
      requireArgs(positional, 2, "capcut-david restyle <project> --preset <preset.json> [--track-name <name>]");
      cmdRestyle(draft, filePath, positional, flags);
    }),
  ],
  [
    "validate",
    withDraft((draft, filePath, { projectPath, flags }) =>
      flags.fix
        ? cmdValidateFix(draft, filePath, projectPath, flags)
        : cmdValidate(draft, filePath, projectPath, flags),
    ),
  ],
  [
    "sync-timelines",
    withDraft((draft, filePath, { positional, flags }) => cmdSyncTimelines(draft, filePath, positional, flags)),
  ],
  ["gc", withDraft((draft, filePath, { positional, flags }) => cmdGc(draft, filePath, positional, flags))],
  [
    "remove-segment",
    withDraft((draft, filePath, { positional, flags }) => {
      requireArgs(positional, 3, "capcut-david remove-segment <project> <segment-id>");
      cmdRemoveSegment(draft, filePath, positional, flags);
    }),
  ],
]);

function main(): number {
  const raw = process.argv.slice(2);
  if (raw.length === 0 || raw[0] === "--help" || raw[0] === "-h") {
    writeSync(1, `${HELP}\n`);
    return 0;
  }
  const { positional, flags } = parseFlags(raw);
  const cmd = positional[0];
  const ctx: Context = { positional, flags, projectPath: positional[1] };

  // Preflight precedes draft loading, as it did in the switch dispatcher.
  if (WRITE_COMMANDS.has(cmd)) assertCapCutClosed(flags);

  const handler = handlers.get(cmd);
  if (!handler) {
    if (!ctx.projectPath) die("Missing project path. Run 'capcut-david --help' for usage.");
    new LocalDraftStore().load(ctx.projectPath);
    die(`Unknown command: ${cmd}. Run 'capcut-david --help' for usage.`);
  }
  return handler(ctx) ?? 0;
}

try {
  process.exitCode = main();
} catch (e) {
  const msg = e instanceof Error ? e.message : String(e);
  process.stderr.write(`${JSON.stringify({ error: msg })}\n`);
  process.exitCode = 1;
}
