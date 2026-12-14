#!/usr/bin/env python3
"""
Sync RWX Baker's minified in-game SNS dialogue archive from endfield_research_kit's
extracted TableCfg JSONs:
  - SNSDialogTable.json
  - SNSDialogTopicTable.json (official EN topic titles)
  - TextTable.json           (official EN mission titles for dialogs & Task cards)
  - SNSChatTable.json        (official EN speaker/chat names for unmapped-ID audit)
  - I18nTextTable_EN.json

Automatically bumps cache-busters (?v=...) in sns-archive.js, index.html, classic.html
and updates the dialog count in README.md whenever sns-dialogs.min.json changes.

Usage:
    python scripts/sync-sns-dialogs.py [--force-bump]
"""

from __future__ import annotations

import datetime
import json
import re
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
DEFAULT_TABLE_DIR = (
    REPO_ROOT
    / "_rwxbaker-raw-assets"
    / "endfield_research_kit"
    / "export_full"
    / "game"
    / "Table"
)
OUTPUT_FILE = REPO_ROOT / "rwxbaker-assets" / "data" / "sns-dialogs.min.json"
ARCHIVE_JS_FILE = REPO_ROOT / "rwxbaker-js" / "sns-archive.js"
INDEX_HTML_FILE = REPO_ROOT / "index.html"
CLASSIC_HTML_FILE = REPO_ROOT / "classic.html"
README_FILE = REPO_ROOT / "README.md"

CONTENT_TYPE_MAP = {
    1: None,
    2: "Image",
    3: "Sticker",
    4: "Video",
    5: "Voice",
    6: "Item",
    7: "System",
    8: "Card",
    9: "EmojiResult",
    10: "PRTS",
    11: "Vote",
    12: "Task",
}


def resolve_text(obj, i18n: dict[str, str]) -> str:
    if isinstance(obj, dict):
        text = obj.get("text")
        if text:
            return str(text)
        tid = str(obj.get("id", 0))
        if tid != "0" and tid in i18n:
            return i18n[tid]
    elif isinstance(obj, str):
        return obj
    return ""


def build_topic_title_map(table_dir: Path, i18n: dict[str, str]) -> dict[str, str]:
    topic_path = table_dir / "SNSDialogTopicTable.json"
    if not topic_path.is_file():
        return {}
    topics = json.loads(topic_path.read_text(encoding="utf-8"))
    out: dict[str, str] = {}
    for trow in topics.values():
        if not isinstance(trow, dict):
            continue
        tname = resolve_text(trow.get("topicName"), i18n).strip()
        if not tname:
            continue
        for did in trow.get("includeDialogIds") or []:
            out[str(did)] = tname
    return out


def build_mission_title_map(table_dir: Path, i18n: dict[str, str]) -> dict[str, str]:
    text_path = table_dir / "TextTable.json"
    if not text_path.is_file():
        return {}
    txt = json.loads(text_path.read_text(encoding="utf-8"))
    out: dict[str, str] = {}
    for key, val in txt.items():
        if not key.endswith("_name"):
            continue
        en = resolve_text(val, i18n).strip()
        if en:
            out[key[:-5].lower()] = en
    return out


def convert_dialog(
    did: str,
    raw_dialog: dict,
    i18n: dict[str, str],
    topic_titles: dict[str, str],
    mission_titles: dict[str, str],
) -> dict:
    out_nodes: dict[str, dict] = {}
    for nid, n in raw_dialog.get("dialogContentData", {}).items():
        if str(nid) == "-1":
            continue
        node: dict = {}
        txt = resolve_text(n.get("content"), i18n)
        if txt:
            node["content"] = txt
        ct = CONTENT_TYPE_MAP.get(n.get("contentType"))
        if ct:
            node["contentType"] = ct
        if n.get("speaker"):
            node["speaker"] = n["speaker"]
        if n.get("preContentId", 0) > 0:
            node["preContentId"] = n["preContentId"]
        if n.get("nextContentId", 0) > 0:
            node["nextContentId"] = n["nextContentId"]
        if n.get("contentParam"):
            node["contentParam"] = n["contentParam"]
        if n.get("contentParams"):
            node["contentParams"] = n["contentParams"]
        if n.get("dialogOptionIds"):
            node["dialogOptionIds"] = n["dialogOptionIds"]
        if n.get("linkMissionId"):
            node["linkMissionId"] = n["linkMissionId"]
        if ct == "Task":
            mid = (n.get("linkMissionId") or (n.get("contentParam") or [""])[0] or "").lower()
            mtitle = mission_titles.get(mid)
            if mtitle:
                node["missionTitle"] = mtitle
        out_nodes[str(nid)] = node

    entry: dict = {
        "chatId": raw_dialog.get("chatId", ""),
        "dialogContentData": out_nodes,
    }

    title = topic_titles.get(did)
    if not title:
        m = re.match(r"^sns_([a-z0-9]+?)_\d+$", did, re.I)
        if m:
            title = mission_titles.get(m.group(1).lower())
    if title:
        entry["title"] = title

    return entry


def next_version_stamp(current_text: str, pattern: str) -> str:
    today = datetime.date.today().strftime("%Y%m%d")
    m = re.search(pattern, current_text)
    if m and m.group(1).startswith(today + "_v"):
        try:
            ver = int(m.group(1).split("_v", 1)[1]) + 1
            return f"{today}_v{ver}"
        except ValueError:
            pass
    return f"{today}_v1"


def bump_cache_busters(dialog_count: int) -> None:
    if ARCHIVE_JS_FILE.is_file():
        js = ARCHIVE_JS_FILE.read_text(encoding="utf-8")
        json_ver = next_version_stamp(js, r"sns-dialogs\.min\.json\?v=([0-9a-zA-Z_]+)")
        new_js = re.sub(
            r"sns-dialogs\.min\.json(?:\?v=[0-9a-zA-Z_]+)?",
            f"sns-dialogs.min.json?v={json_ver}",
            js,
            count=1,
        )
        if new_js != js:
            ARCHIVE_JS_FILE.write_text(new_js, encoding="utf-8")
            print(f"Bumped sns-dialogs.min.json cache-buster -> ?v={json_ver}")

    script_ver = None
    for html_file in (INDEX_HTML_FILE, CLASSIC_HTML_FILE):
        if not html_file.is_file():
            continue
        html = html_file.read_text(encoding="utf-8")
        if script_ver is None:
            script_ver = next_version_stamp(html, r"sns-archive\.js\?v=([0-9a-zA-Z_]+)")
        new_html = re.sub(
            r"sns-archive\.js(?:\?v=[0-9a-zA-Z_]+)?",
            f"sns-archive.js?v={script_ver}",
            html,
        )
        if new_html != html:
            html_file.write_text(new_html, encoding="utf-8")
            print(f"Bumped {html_file.name} sns-archive.js -> ?v={script_ver}")

    if README_FILE.is_file():
        rd = README_FILE.read_text(encoding="utf-8")
        rounded = (dialog_count // 10) * 10
        new_rd = re.sub(
            r"\(\d+\+ Real In-Game Dialogues\)",
            f"({rounded}+ Real In-Game Dialogues)",
            rd,
            count=1,
        )
        new_rd = re.sub(
            r"\*\*\d+ real in-game operator, group, and NPC dialogues\*\*",
            f"**{dialog_count} real in-game operator, group, and NPC dialogues**",
            new_rd,
            count=1,
        )
        if new_rd != rd:
            README_FILE.write_text(new_rd, encoding="utf-8")
            print(f"Updated README.md dialog count -> {dialog_count} ({rounded}+)")


def report_unmapped_ids(table_dir: Path, dialogs: dict[str, dict], i18n: dict[str, str]) -> None:
    if not ARCHIVE_JS_FILE.is_file():
        return
    archive_js = ARCHIVE_JS_FILE.read_text(encoding="utf-8")
    chat_path = table_dir / "SNSChatTable.json"
    chats = json.loads(chat_path.read_text(encoding="utf-8")) if chat_path.is_file() else {}

    all_ids: set[str] = set()
    for d in dialogs.values():
        if d.get("chatId"):
            all_ids.add(d["chatId"])
        for n in d.get("dialogContentData", {}).values():
            spk = n.get("speaker")
            if spk and spk != "endmin":
                all_ids.add(spk)

    unmapped = sorted(x for x in all_ids if x not in archive_js)
    if not unmapped:
        print("Speaker/chat mapping check: all IDs are mapped in sns-archive.js!")
        return

    print(f"\n[NOTICE] {len(unmapped)} speaker/chat ID(s) not yet explicitly mapped in sns-archive.js:")
    for cid in unmapped:
        c = chats.get(cid, {})
        en_name = resolve_text(c.get("name"), i18n) if isinstance(c, dict) else ""
        icon = c.get("icon", "") if isinstance(c, dict) else ""
        print(f"  - {cid} | EN: {en_name!r} | icon: {icon}")


def main() -> int:
    force_bump = "--force-bump" in sys.argv[1:]
    pos_args = [a for a in sys.argv[1:] if not a.startswith("--")]
    table_dir = Path(pos_args[0]) if pos_args else DEFAULT_TABLE_DIR
    dialog_path = table_dir / "SNSDialogTable.json"
    i18n_path = table_dir / "I18nTextTable_EN.json"

    if not dialog_path.is_file() or not i18n_path.is_file():
        print(f"Missing table files under {table_dir}", file=sys.stderr)
        return 1

    raw_dialogs = json.loads(dialog_path.read_text(encoding="utf-8"))
    i18n = json.loads(i18n_path.read_text(encoding="utf-8"))
    topic_titles = build_topic_title_map(table_dir, i18n)
    mission_titles = build_mission_title_map(table_dir, i18n)

    out: dict[str, dict] = {}
    titled = 0
    for did in sorted(raw_dialogs.keys()):
        if did.startswith("sns_test_") or did.startswith("test_sns_"):
            continue
        entry = convert_dialog(did, raw_dialogs[did], i18n, topic_titles, mission_titles)
        if "title" in entry:
            titled += 1
        out[did] = entry

    new_payload = json.dumps(out, ensure_ascii=False, separators=(",", ":"))
    old_payload = OUTPUT_FILE.read_text(encoding="utf-8") if OUTPUT_FILE.is_file() else ""
    changed = new_payload != old_payload

    if changed:
        OUTPUT_FILE.write_text(new_payload, encoding="utf-8")
        print(
            f"Wrote {len(out)} dialogs ({titled} with official EN titles, "
            f"{OUTPUT_FILE.stat().st_size:,} bytes) -> {OUTPUT_FILE}"
        )
    else:
        print(f"No content changes ({len(out)} dialogs already up to date).")

    if changed or force_bump:
        bump_cache_busters(len(out))
    else:
        print("Cache-busters unchanged (run with --force-bump to bump anyway).")

    report_unmapped_ids(table_dir, out, i18n)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
