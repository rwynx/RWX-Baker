#!/usr/bin/env python3
"""
Extract and sync newly released Operator & NPC round avatar PNGs directly from
Arknights: Endfield's local client via endfield_research_kit's AnimeStudio.CLI.

How it works (~15s total, zero full-game media scan):
  1. Dumps tiny `manifest.hgmmap` (~0.5s) from Endfield_Data.
  2. Decodes `manifest.hgmmap` (~9s) to locate the exact AssetBundle(s) containing
     `ui/sprites/charroundicon/*.png` (all round operator & NPC portraits).
  3. Dumps ONLY those bundle(s) (~1s) and converts their Texture2D assets to PNG (~3s).
  4. Compares released Characters (`CharacterTable.json`) & active SNS NPCs
     (`SNSChatTable.json` + `SNSDialogTable.json`) against `rwxbaker-assets/avatars/`:
       - Skips unreleased/leaked operators not yet in CharacterTable.json.
       - Skips generic placeholder icons (single/group/channel/staff).
       - Copies any genuinely new PNGs straight into `avatars/operator/` or `avatars/npc/`.
       - Prints ready-to-paste entries for `characters.js` & `sns-archive.js`, or confirms
         there are no new portraits to add.

Usage:
    python scripts/sync-avatars.py [--dry-run] [--game-root PATH]
"""

from __future__ import annotations

import argparse
import json
import os
import re
import shutil
import struct
import subprocess
import sys
import tempfile
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
KIT_ROOT = REPO_ROOT / "_rwxbaker-raw-assets" / "endfield_research_kit"
TABLE_DIR = KIT_ROOT / "export_full" / "game" / "Table"
ANIMESTUDIO_CLI = (
    KIT_ROOT
    / "tools"
    / "AnimeStudio"
    / "AnimeStudio.CLI"
    / "bin"
    / "Release"
    / "net9.0-windows"
    / "AnimeStudio.CLI.exe"
)
PATHS_BAT = KIT_ROOT / "endfield_paths.bat"

OP_AVATAR_DIR = REPO_ROOT / "rwxbaker-assets" / "avatars" / "operator"
NPC_AVATAR_DIR = REPO_ROOT / "rwxbaker-assets" / "avatars" / "npc"
CHARACTERS_JS = REPO_ROOT / "rwxbaker-js" / "characters.js"
ARCHIVE_JS = REPO_ROOT / "rwxbaker-js" / "sns-archive.js"

# Generic default / placeholder NPC icons that should NOT be imported as unique portraits
GENERIC_ICONS = {
    "icon_sns_npc_single",
    "icon_sns_npc_single_a",
    "icon_sns_npc_group",
    "icon_sns_npc_group_a",
    "icon_sns_npc_channel",
    "icon_sns_npc_channel_a",
    "icon_sns_npc_staff_01",
    "icon_npc_single",
    "icon_npc_single_a",
    "icon_npc_group",
    "icon_npc_group_a",
    "icon_npc_channel",
    "icon_npc_channel_a",
    "icon_npc_staff_01",
    "icon_round_sns_endfield_group_a",
}

# Known operator filename aliases already present in rwxbaker-assets/avatars/operator/
OPERATOR_ICON_ALIASES = {
    "icon_round_chr_0036_jsspsi": "icon_round_chr_si",
    "icon_round_chr_0037_minghe": "icon_round_chr_argentflow",
    "icon_round_chr_0039_mimino": "icon_round_chr_mimino",
    "icon_round_chr_0040_sweetpie": "icon_round_chr_kay",
    "icon_round_chr_0038_purrchena": "icon_round_chr_0038_purrche",
}

# User-side Endministrator IDs (already handled as User avatars)
ENDMIN_IDS = {"chr_0002_endminm", "chr_0003_endminf", "chr_9000_endmin"}


def read_default_game_root() -> Path:
    if os.environ.get("ENDFIELD_GAME_ROOT"):
        return Path(os.environ["ENDFIELD_GAME_ROOT"])
    if PATHS_BAT.is_file():
        text = PATHS_BAT.read_text(encoding="utf-8", errors="ignore")
        m = re.search(r'ENDFIELD_GAME_ROOT=([^"\r\n]+)', text)
        if m:
            return Path(m.group(1).strip())
    return Path(r"D:\Program Files\Endfield Game\Endfield_Data")


def resolve_text(obj, i18n: dict[str, str]) -> str:
    if isinstance(obj, dict):
        if obj.get("text"):
            return str(obj["text"])
        tid = str(obj.get("id", 0))
        if tid != "0" and tid in i18n:
            return i18n[tid]
    elif isinstance(obj, str):
        return obj
    return ""


def run_cli(args: list[str], label: str) -> None:
    env = dict(os.environ)
    env["DOTNET_ROLL_FORWARD"] = "Major"
    res = subprocess.run([str(ANIMESTUDIO_CLI), *args], env=env, capture_output=True, text=True)
    if res.returncode != 0:
        print(res.stdout)
        print(res.stderr, file=sys.stderr)
        raise RuntimeError(f"AnimeStudio CLI failed during {label} (exit {res.returncode})")


def find_charroundicon_bundles(manifest_path: Path) -> list[str]:
    sys.path.insert(0, str(KIT_ROOT))
    import brotli
    from scripts.game_data.bundle_manifest import parse_decompressed_bundle_manifest

    decoded = brotli.decompress(manifest_path.read_bytes())
    parsed = parse_decompressed_bundle_manifest(decoded)
    tmap = {t.name: t for t in parsed.tables}
    data = memoryview(decoded)
    payload = data[parsed.variable_region.payload_offset:parsed.variable_region.footer_offset]

    arr = tmap["fixed-width-48"]
    bundle_names: list[str] = []
    for i in range(arr.row_count):
        off = arr.offset + i * 48
        name_ptr = struct.unpack_from("<I", data, off + 4)[0]
        nlen = struct.unpack_from("<I", payload, name_ptr)[0]
        bundle_names.append(payload[name_ptr + 4:name_ptr + 4 + nlen].tobytes().decode("utf-16-le"))

    atbl = tmap["fixed-width-32"]
    cap = atbl.row_count
    val_start = atbl.offset + cap * 8
    rows = [
        (
            struct.unpack_from("<I", data, val_start + i * 24 + 8)[0],
            struct.unpack_from("<I", data, val_start + i * 24 + 12)[0],
        )
        for i in range(cap)
    ]
    rows.sort()

    bundles: set[str] = set()
    for pptr, bidx in rows:
        plen = struct.unpack_from("<I", payload, pptr)[0]
        pstr = brotli.decompress(payload[pptr + 4:pptr + 4 + plen]).decode("utf-16-le").lower()
        if "/charroundicon/" in pstr and pstr.endswith(".png"):
            bundles.add(bundle_names[bidx])

    return sorted(bundles)


def normalize_npc_filename(icon_stem: str) -> str:
    low = icon_stem.lower()
    if low.startswith("icon_sns_npc_"):
        return "icon_npc_" + low[len("icon_sns_npc_"):]
    return low


def main() -> int:
    parser = argparse.ArgumentParser(description="Sync new Operator & NPC round avatar PNGs from Endfield_Data")
    parser.add_argument("--dry-run", action="store_true", help="Report new avatars without copying files")
    parser.add_argument("--game-root", type=Path, default=None, help="Override Endfield_Data directory")
    args = parser.parse_args()

    game_root = args.game_root or read_default_game_root()
    if not game_root.is_dir():
        print(f"[ERROR] Endfield_Data not found: {game_root}", file=sys.stderr)
        return 1
    if not ANIMESTUDIO_CLI.is_file():
        print(f"[ERROR] AnimeStudio.CLI.exe not found: {ANIMESTUDIO_CLI}", file=sys.stderr)
        return 1
    if not (TABLE_DIR / "CharacterTable.json").is_file() or not (TABLE_DIR / "SNSChatTable.json").is_file():
        print("[ERROR] Extracted Table JSONs not found. Run Update-SNS-Dialogs first.", file=sys.stderr)
        return 1

    i18n = json.loads((TABLE_DIR / "I18nTextTable_EN.json").read_text(encoding="utf-8"))
    char_table = json.loads((TABLE_DIR / "CharacterTable.json").read_text(encoding="utf-8"))
    sns_chats = json.loads((TABLE_DIR / "SNSChatTable.json").read_text(encoding="utf-8"))
    sns_dialogs = json.loads((TABLE_DIR / "SNSDialogTable.json").read_text(encoding="utf-8"))

    # Released playable operator IDs & EN names
    released_ops: dict[str, str] = {}
    for cid, crow in char_table.items():
        if cid in ENDMIN_IDS:
            continue
        released_ops[cid.lower()] = resolve_text(crow.get("name"), i18n) or cid

    # Active chatIds & speakers referenced by non-test SNS dialogs
    active_sns_ids: set[str] = set()
    for did, d in sns_dialogs.items():
        if did.startswith("sns_test_") or did.startswith("test_sns_"):
            continue
        if d.get("chatId"):
            active_sns_ids.add(d["chatId"])
        for n in d.get("dialogContentData", {}).values():
            spk = n.get("speaker")
            if spk and spk != "endmin":
                active_sns_ids.add(spk)

    # Map icon stem -> list of (chatId, enName) for active SNS contacts
    active_npc_icons: dict[str, list[tuple[str, str]]] = {}
    generic_only_contacts: list[tuple[str, str, str]] = []
    for cid in sorted(active_sns_ids):
        c = sns_chats.get(cid)
        if not isinstance(c, dict):
            continue
        icon = str(c.get("icon") or "").lower().strip()
        en_name = resolve_text(c.get("name"), i18n) or cid
        if not icon or icon in GENERIC_ICONS:
            generic_only_contacts.append((cid, en_name, icon or "<none>"))
            continue
        if icon.startswith("icon_round_chr_"):
            continue
        active_npc_icons.setdefault(icon, []).append((cid, en_name))

    existing_ops = {p.stem.lower() for p in OP_AVATAR_DIR.glob("*.png")}
    existing_npcs = {p.stem.lower() for p in NPC_AVATAR_DIR.glob("*.png")}

    persistent = game_root / "Persistent"
    streaming = game_root / "StreamingAssets"
    primary = persistent if persistent.is_dir() else streaming

    with tempfile.TemporaryDirectory(prefix="rwx_avatar_sync_") as tmp:
        tmp_path = Path(tmp)
        bm_out = tmp_path / "manifest"
        ab_out = tmp_path / "bundles"
        png_out = tmp_path / "pngs"
        bm_out.mkdir()
        ab_out.mkdir()
        png_out.mkdir()

        print("[1/3] Dumping manifest.hgmmap...")
        dump_args = ["dump", "-s", str(primary), "-b", "bundle-manifest", "-o", str(bm_out)]
        if primary == persistent and streaming.is_dir():
            dump_args.extend(["--fallback-assets", str(streaming)])
        run_cli(dump_args, "manifest dump")

        manifests = list(bm_out.rglob("manifest.hgmmap"))
        if not manifests:
            print("[ERROR] manifest.hgmmap was not extracted.", file=sys.stderr)
            return 1

        print("[2/3] Locating charroundicon bundle(s)...")
        bundles = find_charroundicon_bundles(manifests[0])
        if not bundles:
            print("[WARN] No charroundicon bundles found in manifest.")
            return 1
        print(f"      Found {len(bundles)} bundle(s): {', '.join(bundles)}")

        print("[3/3] Extracting round avatar PNGs...")
        regex = "|".join(re.escape(Path(b).stem) for b in bundles)
        ab_args = [
            "dump",
            "-s", str(primary),
            "-b", "bundle",
            "-b", "initial-bundle",
            "--file-regex", regex,
            "-o", str(ab_out),
        ]
        if primary == persistent and streaming.is_dir():
            ab_args.extend(["--fallback-assets", str(streaming)])
        run_cli(ab_args, "bundle dump")

        run_cli(
            [
                str(ab_out),
                str(png_out),
                "--game", "ArknightsEndfield",
                "--logger_flags", "Warning", "Error",
                "--group_assets", "ByType",
                "--export_type", "Convert",
                "--types", "Texture2D",
            ],
            "Texture2D convert",
        )

        # Index all extracted Texture2D PNGs by clean lowercase stem
        extracted: dict[str, Path] = {}
        for png in sorted(png_out.rglob("*.png")):
            clean_stem = re.sub(r"_p[0-9A-Fa-f]{16}$", "", png.stem).lower()
            extracted[clean_stem] = png

        new_ops: list[tuple[str, str, Path, Path]] = []
        skipped_unreleased: list[str] = []
        new_npcs: list[tuple[str, list[tuple[str, str]], Path, Path]] = []

        # Check Operator round avatars (only released operators in CharacterTable.json!)
        for stem, src_path in sorted(extracted.items()):
            if not stem.startswith("icon_round_chr_"):
                continue
            chr_id = stem[len("icon_round_"):]  # e.g. chr_0036_jsspsi
            if chr_id in ENDMIN_IDS:
                continue
            if chr_id not in released_ops:
                skipped_unreleased.append(stem)
                continue
            alias = OPERATOR_ICON_ALIASES.get(stem, stem)
            if stem in existing_ops or alias in existing_ops:
                continue
            dest = OP_AVATAR_DIR / f"{stem}.png"
            new_ops.append((chr_id, released_ops[chr_id], src_path, dest))

        # Check active SNS NPC round avatars
        for icon_stem, contacts in sorted(active_npc_icons.items()):
            if icon_stem not in extracted:
                continue
            norm_stem = normalize_npc_filename(icon_stem)
            if norm_stem in existing_npcs or icon_stem in existing_npcs:
                continue
            dest = NPC_AVATAR_DIR / f"{norm_stem}.png"
            new_npcs.append((norm_stem, contacts, extracted[icon_stem], dest))

        print("")
        if not new_ops and not new_npcs:
            print("[OK] No new operator or NPC avatar portraits found.")
            print("     All released operators & unique-portrait NPCs already have avatars;")
            print("     remaining story NPCs use the game's default generic icon.")
        else:
            if new_ops:
                print(f"[NEW OPERATORS] Found {len(new_ops)} new released operator avatar(s):")
                for chr_id, en_name, src, dest in new_ops:
                    action = "WOULD COPY" if args.dry_run else "COPIED"
                    if not args.dry_run:
                        shutil.copy2(src, dest)
                    print(f"  + [{action}] {en_name} ({chr_id}) -> rwxbaker-assets/avatars/operator/{dest.name}")

            if new_npcs:
                print(f"\n[NEW NPCs] Found {len(new_npcs)} new unique NPC avatar(s):")
                for norm_stem, contacts, src, dest in new_npcs:
                    names = ", ".join(f"{nm} ({cid})" for cid, nm in contacts)
                    action = "WOULD COPY" if args.dry_run else "COPIED"
                    if not args.dry_run:
                        shutil.copy2(src, dest)
                    print(f"  + [{action}] {names} -> rwxbaker-assets/avatars/npc/{dest.name}")

            print("\n--- Suggested wiring snippets ---")
            for chr_id, en_name, _, dest in new_ops:
                short_key = chr_id.split("_")[-1]
                print(
                    f'  characters.js : {short_key}: {{ id: "{short_key}", name: "{en_name}", '
                    f'avatar: "rwxbaker-assets/avatars/operator/{dest.name}", isNpc: false }},'
                )
                print(f'  sns-archive.js: sns_{chr_id}: "{short_key}",')
            for norm_stem, contacts, _, dest in new_npcs:
                npc_key = "npc_" + norm_stem.replace("icon_npc_", "").removesuffix("_01")
                en_name = contacts[0][1]
                print(
                    f'  characters.js : {npc_key}: {{ id: "{npc_key}", name: "{en_name}", '
                    f'avatar: "rwxbaker-assets/avatars/npc/{dest.name}", isNpc: true }},'
                )
                for cid, _ in contacts:
                    print(f'  sns-archive.js: {cid}: "{npc_key}",')

        if skipped_unreleased:
            print(
                f"\n[INFO] Skipped {len(skipped_unreleased)} unreleased/unlisted operator portrait(s) "
                f"not yet in CharacterTable.json."
            )

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
