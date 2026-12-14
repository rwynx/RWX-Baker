(function () {
  const SNS_TABLE_URL = "rwxbaker-assets/data/sns-dialogs.min.json?v=20261214_v2";
  const GENERIC_AVATAR = "rwxbaker-assets/deco/group-channel.webp";

  // speaker id -> window.CHARACTERS key
  const SPEAKER_MAP = {
    sns_chr_0004_pelica: "pelica",
    sns_chr_0005_chen: "chen",
    sns_chr_0006_wolfgd: "wolfgard",
    sns_chr_0007_ikut: "ikut",
    sns_chr_0009_azrila: "azrila",
    sns_chr_0011_seraph: "seraph",
    sns_chr_0012_avywen: "avywenna",
    sns_chr_0013_aglina: "angelina",
    sns_chr_0014_aurora: "aurora",
    sns_chr_0015_lifeng: "lifeng",
    sns_chr_0016_laevat: "laevatain",
    sns_chr_0017_zophiel: "yvonne",
    sns_chr_0017_yvonne: "yvonne",
    sns_chr_0018_dapan: "dapan",
    sns_chr_0019_karin: "karin",
    sns_chr_0020_meurs: "meurs",
    sns_chr_0021_whiten: "whiten",
    sns_chr_0022_bounda: "boundary",
    sns_chr_0023_antal: "antal",
    sns_chr_0024_deepfin: "deepfin",
    sns_chr_0025_ardelia: "ardelia",
    sns_chr_ardelia: "ardelia",
    sns_chr_0026_lastrite: "lastrite",
    sns_chr_0027_tangtang: "tangtang",
    sns_chr_0028_wulfa: "wulfa",
    sns_chr_0029_pograni: "pograni",
    sns_chr_0030_zhuangfy: "zhuangfy",
    sns_chr_0031_mifu: "mifu",
    sns_npc_mifu: "mifu",
    sns_chr_0032_lizhiyan: "lizhiyan",
    sns_chr_0033_camille: "camille",
    sns_chr_0034_typhoea: "typhoeus",
    sns_chr_0035_liino: "liino",
    sns_chr_0036_jsspsi: "si",
    sns_chr_0037_minghe: "argentflow",
    sns_chr_0038_purrchena: "purrche",
    sns_chr_0039_mimino: "mimino",
    sns_chr_0040_sweetpie: "kay",
    sns_chr_angelu_sm1l7m1_01: "npc_angelu",
    sns_chr_xiaona_sm1l7m1_03: "npc_xiaona",
    sns_npc_Alexander: "npc_yalishanda",
    sns_npc_kls_f: "npc_ailaizha",
    sns_npc_aliya: "npc_aliya",
    sns_npc_andrew: "npc_andrew",
    sns_npc_buyuan: "npc_buyuan",
    sns_chat_daniel: "npc_dannier",
    sns_npc_fiona: "npc_fiona",
    sns_npc_geyipu: "npc_geyipu",
    sns_npc_hanfang: "npc_hanfang",
    sns_npc_hatman: "npc_hateman",
    sns_npc_hongbo: "npc_hongbo",
    sns_npc_kelao: "npc_kelao",
    sns_npc_lameng: "npc_lameng",
    sns_npc_liushuyun: "npc_liushuyun",
    sns_chat_roman: "npc_luoman",
    sns_npc_madina: "npc_madina",
    sns_npc_nfm: "npc_nufuman",
    sns_npc_qinjc: "npc_qinjc",
    sns_npc_shenjiaoe: "npc_shenjiaoe",
    sns_npc_weixidong: "npc_weixidong",
    sns_npc_a1m19_littleDoger: "npc_daoqi",
    sns_npc_gm02m28_luojie: "npc_luojie",
    sns_npc_sm2l11m1_luojie: "npc_luojie",
    sns_npc_mutong_c37m3: "npc_muxing"
  };

  // story npcs & group titles from in-game dialogue text
  const DISPLAY_NAME_MAP = {
    sns_npc_yuxiuli: "Auntie Yu",
    sns_npc_auntieTian: "Auntie Tian",
    sns_npc_chenpingan_map02_lv002: "Chen Ping'an",
    sns_npc_m1m73shenchibai: "Shen Chibai",
    sns_npc_muxi: "Mu Xi",
    sns_npc_yanning_e7m4: "Yan Ning",
    sns_npc_zuoguyan_a1m8d3: "Zuo Guyan",
    sns_npc_yueyisheng: "Surgeon Yue",
    sns_npc_kls_m: "UWST Camp Contact",
    sns_npc_dunn: "Dunn",
    sns_npc_kelaiweier: "Klever",
    sns_npc_asheng_sm2l8m1: "Ah Sheng",
    sns_npc_xiaoran_sm2l8m1: "Xiao Ran",
    sns_npc_liu_gm02m12: "Liu Xie",
    sns_npc_linhu: "Lin Hu",
    sns_npc_lunan: "Lu Nan",
    sns_npc_lianxiaowu: "Lian Xiaowu",
    sns_npc_jingjie: "Jing Jie",
    sns_npc_qingwu: "Qing Wu",
    sns_npc_dajiang: "Da Jiang",
    sns_npc_yindong: "Yin Dong",
    sns_npc_f1m32hezhiqi: "He Zhiqi",
    sns_npc_gm02m27_shangjin: "Shang Jin",
    sns_npc_yan_map02_lv008: "Tianshi Yan",
    sns_npc_ailikesongshangmaoy: "Erikssohn Agent",
    sns_npc_ailikesongshangmao: "Erikssohn Agent",
    sns_npc_wannikefu: "Vanikov",
    sns_npc_woerdun: "Walden",
    sns_npc_tiemaozi: "Iron Hat",
    sns_npc_joost: "Joost",
    sns_npc_sartre: "Sartre",
    sns_npc_shaman: "Shaman",
    sns_npc_po: "Po",
    sns_chr_jite: "Jite",
    sns_chr_weila: "Weila",
    sns_npc_Nobody: "Unknown Signal",
    sns_npc_db01m10: "Hub Base Engineer",
    sns_chat_a1m6d6_1: "Wuling Sanitation Office",
    npc_gentleman_rfg_b_05_g01: "Distress Caller",
    sns_chat_f1m7d2_2: "Crowe's Survey Group",
    sns_npc_zhihuibu: "Geological Probe Command",
    sns_chat_group_a1m16_1: "Xiranite Blight Survey",
    sns_chat_group_f1m29d1_1: "Xiranflow Cloudseeder Team",
    sns_chat_group_gm02m12: "Reservoir Recon",
    sns_chat_group_sm2l8m1_1: "Li Feng, Ah Sheng & Xiao Ran",
    sns_chat_heartrepair: "Imager Repair Crew",
    sns_chat_heartrepair_2: "Imager Repair Crew",
    sns_chat_nfm_0_1: "Emergency SOS Channel",
    sns_chat_nfm_l_1: "Watchtower SAR Crew",
    sns_chat_nfm_l_2: "Watchtower SAR Crew",
    sns_chat_sm2l2m3_1: "Mr. Mo Search Party",
    sns_npc_four: "Erikssohn Talks Team",
    sns_npc_huasuo: "Aleksandr, Hartmann & Hans",
    sns_team_qingbozhai: "Qingbo Stockade Crew",
    sns_npc_a1m19_littleDoger: "Lil' Dodge",
    sns_npc_a1m23laiang: "Sergio Leon",
    sns_npc_f1m31hsteacher01: "Tianshi Liu",
    sns_npc_f1m31hsteacher02: "Tianshi Hong",
    sns_npc_gm02m28_luojie: "Roger",
    sns_npc_gm02m28_xifuka: "Sivka",
    sns_npc_mutong_c37m3: "Mu Xing"
  };

  let rawTable = null;
  let dialogEntries = [];
  let activeFilter = "all";
  let searchQuery = "";
  let selectedDialogId = null;
  let branchSelections = {};

  function formatSpeakerName(rawId) {
    if (!rawId) return "Endfield Channel";
    if (DISPLAY_NAME_MAP[rawId]) return DISPLAY_NAME_MAP[rawId];
    let clean = rawId
      .replace(/^sns_(chr|npc|chat|team)_/i, "")
      .replace(/^npc_/i, "")
      .replace(/^\d+_/, "")
      .replace(/_(map\d+|lv\d+|sm\d+\w*|gm\d+\w*|e\d+m\d+|a\d+m\d+\w*|b_\d+_g\d+)$/i, "")
      .replace(/_(e\d+m\d+|a\d+m\d+\w*|sm\d+\w*|gm\d+\w*)$/i, "")
      .replace(/^(db\d+m\d+|f\d+m\d+|m\d+m\d+)/i, "");
    clean = clean.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/_/g, " ").trim();
    if (!clean) return "Endfield Contact";
    return clean.replace(/\b\w/g, (c) => c.toUpperCase());
  }

  function resolveCharacter(rawSpeaker) {
    const chars = window.CHARACTERS || {};
    if (!rawSpeaker || rawSpeaker === "endmin") return null;

    const mappedKey = SPEAKER_MAP[rawSpeaker];
    if (mappedKey && chars[mappedKey]) {
      return chars[mappedKey];
    }

    const lower = rawSpeaker.toLowerCase();
    for (const key of Object.keys(chars)) {
      if (lower.endsWith("_" + key.toLowerCase()) || lower === key.toLowerCase()) {
        return chars[key];
      }
    }

    const dynId = "sns_dyn_" + rawSpeaker.replace(/[^a-zA-Z0-9_]/g, "_").toLowerCase();
    if (!chars[dynId]) {
      const displayName = formatSpeakerName(rawSpeaker);
      chars[dynId] = {
        id: dynId,
        name: displayName,
        avatar: GENERIC_AVATAR,
        isNpc: true,
        isSnsDynamic: true
      };
    }
    return chars[dynId];
  }

  function cleanRichText(raw) {
    if (!raw) return "";
    let out = String(raw);
    out = out.replace(/<image="(sns_emoji_\d+)">/gi, (_, code) => `[emoji:rwxbaker-assets/emoji/${code}.png]`);
    out = out.replace(/<image="([^"]+)">/gi, "[$1]");
    out = out.replace(/<@[^>]+>/g, "").replace(/<\/>/g, "");
    out = out.replace(/\{player\}/gi, "Endmin");
    out = out.replace(/\{F\}([\s\S]*?)\{M\}([\s\S]*)/g, "$1");
    out = out.replace(/\r\n/g, "\n").trim();
    return out;
  }

  function formatDialogLabel(dialogId) {
    let m;
    if ((m = /^sns_topic_chr_.*_(\d+)$/i.exec(dialogId))) {
      const rawNum = Number(m[1]);
      const topicNum = rawNum >= 1000 ? (rawNum % 100) : rawNum;
      return `Operator Topic #${topicNum}`;
    }
    if ((m = /^sns_topic_map(\d+)_lv(\d+)_(\d+)$/i.exec(dialogId))) {
      const region = m[1] === "01" ? "Valley IV" : (m[1] === "02" ? "Wuling" : `Sector ${Number(m[1])}`);
      return `${region} • Area Topic #${m[3]}`;
    }
    if ((m = /^sns_map(\d+)_lv\d+_\d+$/i.exec(dialogId))) {
      const region = m[1] === "01" ? "Valley IV" : (m[1] === "02" ? "Wuling" : `Sector ${Number(m[1])}`);
      return `${region} • Field Chat`;
    }
    if ((m = /^sns_c\d+m\d+_(\d+)$/i.exec(dialogId))) {
      return `Character Story #${m[1]}`;
    }
    if ((m = /^sns_sm\d+l\d+m\d+_(\d+)$/i.exec(dialogId))) {
      return `Side Mission #${m[1]}`;
    }
    if ((m = /^sns_gm\d+m\d+_(\d+)$/i.exec(dialogId))) {
      return `World Event #${m[1]}`;
    }
    if ((m = /^sns_db\d+m\d+_(\d+)$/i.exec(dialogId))) {
      return `Base Dispatch #${m[1]}`;
    }
    if ((m = /^sns_([aefm]\d+m\d+\w*)_(\d+)$/i.exec(dialogId))) {
      return `Story Mission • ${m[1].toUpperCase()}`;
    }
    return "In-Game Chat";
  }

  function renderPreviewTextHtml(text, emojiClass) {
    const cls = emojiClass || "sns-preview-emoji";
    const escaped = String(text || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/\n/g, "<br>");
    return escaped.replace(
      /\[emoji:(rwxbaker-assets\/emoji\/[^\]]+\.png)\]/g,
      `<img src="$1" alt="" class="${cls}">`
    );
  }

  function parseEmojiReactions(rawParams) {
    if (!rawParams) return [];
    try {
      const parsed = JSON.parse(rawParams);
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter((item) => item && item.emojiResPath)
        .map((item) => ({
          emojiSrc: `rwxbaker-assets/emoji/${item.emojiResPath}.png`,
          count: Math.max(1, Number(item.npcCount) || (Array.isArray(item.npcIds) ? item.npcIds.length : 1))
        }));
    } catch (_) {
      return [];
    }
  }

  function buildGraph(dialogObj) {
    const rawNodes = dialogObj.dialogContentData || {};
    const nodes = {};
    const childrenByPre = {};

    Object.keys(rawNodes).forEach((k) => {
      const id = Number(k);
      if (Number.isNaN(id) || id === -1) return;
      const n = rawNodes[k];
      nodes[id] = n;
      const pre = Number(n.preContentId) || 0;
      if (!childrenByPre[pre]) childrenByPre[pre] = [];
      childrenByPre[pre].push(id);
    });

    Object.keys(childrenByPre).forEach((p) => {
      childrenByPre[p].sort((a, b) => a - b);
    });

    return { nodes, childrenByPre };
  }

  function walkDialog(dialogObj, selections) {
    const { nodes, childrenByPre } = buildGraph(dialogObj);
    const roots = childrenByPre[0] || [];
    if (roots.length === 0) return { items: [], messages: [], branchPoints: [] };

    const items = [];
    const messages = [];
    const branchPoints = [];
    const visited = new Set();
    let currId = roots[0];
    let stepIdx = 0;

    while (currId && nodes[currId] && !visited.has(currId)) {
      visited.add(currId);
      const node = nodes[currId];
      const children = childrenByPre[currId] || [];

      if (Array.isArray(node.dialogOptionIds) && node.dialogOptionIds.length > 0 && !node.content && children.length > 0) {
        const chosenIdx = Math.min(selections[currId] || 0, children.length - 1);
        if (children.length > 1) {
          const bp = {
            nodeId: currId,
            selectedIndex: chosenIdx,
            options: children.map((cid, i) => {
              const cn = nodes[cid];
              const preview = cleanRichText(cn ? cn.content : "") || `Option ${i + 1}`;
              return { id: cid, index: i, label: preview };
            })
          };
          branchPoints.push(bp);
          items.push({ kind: "branch", branch: bp });
        }
        currId = children[chosenIdx];
        continue;
      }

      const ct = node.contentType || "Text";
      const spk = node.speaker || "";

      if (ct === "EmojiResult") {
        const rx = parseEmojiReactions(node.contentParams);
        if (rx.length > 0 && messages.length > 0) {
          const prev = messages[messages.length - 1];
          rx.forEach((r) => {
            const existing = prev.reactions.find((x) => x.emojiSrc === r.emojiSrc);
            if (existing) existing.count += r.count;
            else prev.reactions.push({ emojiSrc: r.emojiSrc, count: r.count });
          });
        }
      } else if (ct === "System") {
        const sysText = cleanRichText(node.content).replace(/^\[([^\]]+)\]/, "$1");
        if (sysText) {
          const msg = {
            id: `sns_m_${Date.now()}_${stepIdx++}`,
            sender: "system",
            characterId: null,
            type: "status",
            text: sysText,
            imageSrc: null,
            reactions: []
          };
          messages.push(msg);
          items.push({ kind: "message", msg });
        }
      } else if (ct === "Task") {
        const missionCode = node.linkMissionId || (node.contentParam && node.contentParam[0]) || "Operation";
        const msg = {
          id: `sns_m_${Date.now()}_${stepIdx++}`,
          sender: "system",
          characterId: null,
          type: "mission",
          title: cleanRichText(node.content) || node.missionTitle || `Mission Directive (${missionCode})`,
          location: "Endfield Operations",
          text: "",
          imageSrc: null,
          reactions: []
        };
        messages.push(msg);
        items.push({ kind: "message", msg });
      } else if (ct === "Text" || ct === "Image" || ct === "PRTS") {
        let text = cleanRichText(node.content);
        if (!text && ct === "Image") text = "[Image Attachment]";
        if (!text && ct === "PRTS") text = "[PRTS Archive Entry]";
        if (text) {
          const isOutgoing = spk === "endmin";
          const charObj = isOutgoing ? null : resolveCharacter(spk || dialogObj.chatId);
          const msg = {
            id: `sns_m_${Date.now()}_${stepIdx++}`,
            sender: isOutgoing ? "outgoing" : "incoming",
            characterId: charObj ? charObj.id : null,
            type: "text",
            text,
            imageSrc: null,
            reactions: []
          };
          messages.push(msg);
          items.push({ kind: "message", msg, speakerObj: charObj });
        }
      }

      const nextId = Number(node.nextContentId) || 0;
      if (nextId > 0 && nodes[nextId]) {
        currId = nextId;
      } else if (children.length > 0) {
        currId = children[0];
      } else {
        break;
      }
    }

    return { items, messages, branchPoints };
  }

  function indexTable(table) {
    const entries = [];
    const knownGroupChatIds = new Set([
      "sns_chat_f1m7d2_2", "sns_npc_zhihuibu", "sns_chat_heartrepair", "sns_chat_heartrepair_2",
      "sns_chat_nfm_0_1", "sns_chat_nfm_l_1", "sns_chat_nfm_l_2", "sns_chat_sm2l2m3_1",
      "sns_npc_four", "sns_npc_huasuo", "sns_team_qingbozhai"
    ]);

    Object.keys(table).forEach((dialogId) => {
      if (/^(sns_test|test_sns)/i.test(dialogId)) return;
      const d = table[dialogId];
      if (!d || !d.dialogContentData) return;

      const { nodes, childrenByPre } = buildGraph(d);
      const speakerSet = new Set();
      const firstLines = [];
      let allSearchText = dialogId + " " + (d.chatId || "");
      let hasBranches = false;

      Object.keys(childrenByPre).forEach((p) => {
        if (Number(p) !== 0 && childrenByPre[p].length > 1) hasBranches = true;
      });

      const sortedIds = Object.keys(nodes).map(Number).sort((a, b) => a - b);
      sortedIds.forEach((id) => {
        const n = nodes[id];
        if (n.speaker && n.speaker !== "endmin") speakerSet.add(n.speaker);
        if (n.content) {
          const cleaned = cleanRichText(n.content);
          if (cleaned && firstLines.length < 2) firstLines.push(cleaned);
          allSearchText += " " + cleaned;
        }
      });

      const participants = Array.from(speakerSet).map((s) => resolveCharacter(s)).filter(Boolean);
      const isGroup = participants.length > 1 || /group|team/i.test(d.chatId || "") || knownGroupChatIds.has(d.chatId || "");
      const primaryChar = resolveCharacter(d.chatId) || participants[0] || resolveCharacter("sns_chr_0004_pelica");
      const hasOperator = participants.some((p) => !p.isNpc) || (primaryChar && !primaryChar.isNpc);

      let displayTitle = DISPLAY_NAME_MAP[d.chatId] || (primaryChar ? primaryChar.name : formatSpeakerName(d.chatId));
      if (isGroup && !DISPLAY_NAME_MAP[d.chatId]) {
        const names = participants.slice(0, 3).map((p) => p.name);
        displayTitle = names.length ? names.join(", ") + (participants.length > 3 ? ` +${participants.length - 3}` : "") : formatSpeakerName(d.chatId);
      }

      const label = d.title || formatDialogLabel(dialogId);
      const category = isGroup ? "groups" : (hasOperator ? "operators" : "npcs");
      allSearchText += " " + displayTitle + " " + label + " " + participants.map((p) => p.name).join(" ");

      const walk = walkDialog(d, {});
      if (walk.messages.length === 0) return;

      // if first line is only emoji(s), pair it with line 2 for context
      let snippetRaw = (firstLines[0] || "").replace(/^\[(?!emoji:)([^\]]+)\]/, "$1");
      if (snippetRaw && snippetRaw.replace(/\[emoji:[^\]]+\]/g, "").trim() === "" && firstLines[1]) {
        snippetRaw = snippetRaw + " " + firstLines[1].replace(/^\[(?!emoji:)([^\]]+)\]/, "$1");
      }

      entries.push({
        id: dialogId,
        label,
        chatId: d.chatId || "",
        raw: d,
        title: displayTitle,
        avatar: isGroup ? GENERIC_AVATAR : (primaryChar ? primaryChar.avatar : GENERIC_AVATAR),
        isGroup,
        category,
        hasBranches,
        primaryChar,
        participants,
        msgCount: walk.messages.length,
        snippet: snippetRaw,
        searchBlob: allSearchText.toLowerCase()
      });
    });

    const catRank = { operators: 0, groups: 1, npcs: 2 };
    entries.sort((a, b) => {
      if (catRank[a.category] !== catRank[b.category]) return catRank[a.category] - catRank[b.category];
      return a.title.localeCompare(b.title) || a.id.localeCompare(b.id);
    });
    return entries;
  }

  function injectChannelIntoTerminal(entry, messages, mode) {
    const inputLoadJson = document.getElementById("input-terminal-load-json");
    if (!inputLoadJson) return false;

    let activeUser = "endminf";
    let existingChannels = [];
    let currentActiveId = null;

    try {
      const saved = JSON.parse(localStorage.getItem("rwx_terminal_persistent_state") || "null");
      if (saved && Array.isArray(saved.terminalChannels)) {
        existingChannels = saved.terminalChannels;
        currentActiveId = saved.activeTerminalChannelId || null;
        if (saved.activeUser === "endminf" || saved.activeUser === "endminm" || saved.activeUser === "custom_user") {
          activeUser = saved.activeUser;
        }
      }
    } catch (_) {}

    if (existingChannels.length === 0 && window.RWX_TERMINAL_TEMPLATE && Array.isArray(window.RWX_TERMINAL_TEMPLATE.terminalChannels)) {
      existingChannels = JSON.parse(JSON.stringify(window.RWX_TERMINAL_TEMPLATE.terminalChannels));
      currentActiveId = window.RWX_TERMINAL_TEMPLATE.activeTerminalChannelId || existingChannels[0].id;
    }

    const fallbackCharId = entry.primaryChar ? entry.primaryChar.id : "pelica";
    const normalizedMsgs = messages.map((m) => ({
      ...m,
      characterId: m.sender === "system" ? null : (m.characterId || fallbackCharId)
    }));

    const newChannelId = `sns_${entry.id}_${Date.now()}`;
    const newChannel = {
      id: newChannelId,
      name: entry.title,
      avatar: entry.avatar,
      mode: entry.isGroup ? "group" : "direct",
      characterId: fallbackCharId,
      groupName: entry.isGroup ? entry.title : "",
      groupParticipantIds: entry.isGroup ? entry.participants.map((p) => p.id) : [],
      messages: normalizedMsgs,
      choices: []
    };

    let nextChannels;
    if (mode === "replace-current" && existingChannels.length > 0) {
      const idx = existingChannels.findIndex((c) => c.id === currentActiveId);
      nextChannels = existingChannels.slice();
      nextChannels[idx >= 0 ? idx : 0] = newChannel;
    } else {
      nextChannels = [newChannel, ...existingChannels];
    }

    const payload = {
      app: "RWX Baker",
      mode: "terminal",
      version: "1.2",
      savedAt: new Date().toISOString(),
      activeUser,
      activeTerminalChannelId: newChannelId,
      terminalChannels: nextChannels
    };

    const blob = new Blob([JSON.stringify(payload)], { type: "application/json" });
    const file = new File([blob], `${entry.id}.json`, { type: "application/json" });
    const dt = new DataTransfer();
    dt.items.add(file);
    inputLoadJson.files = dt.files;
    inputLoadJson.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }

  function injectChatIntoClassic(entry, messages) {
    const inputLoadJson = document.getElementById("input-load-json");
    if (!inputLoadJson) return false;

    const fallbackCharId = entry.primaryChar ? entry.primaryChar.id : "pelica";
    const payload = {
      app: "RWX Baker",
      version: "1.0",
      savedAt: new Date().toISOString(),
      activeUser: "endminf",
      activeCharacterId: fallbackCharId,
      conversationMode: entry.isGroup ? "group" : "direct",
      groupParticipantIds: entry.isGroup ? entry.participants.map((p) => p.id) : [],
      groupName: entry.isGroup ? entry.title : "",
      choices: [],
      messages: messages.map((m) => ({
        ...m,
        characterId: m.sender === "system" ? null : (m.characterId || fallbackCharId)
      }))
    };

    const blob = new Blob([JSON.stringify(payload)], { type: "application/json" });
    const file = new File([blob], `${entry.id}.json`, { type: "application/json" });
    const dt = new DataTransfer();
    dt.items.add(file);
    inputLoadJson.files = dt.files;
    inputLoadJson.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }

  function initArchiveLoader() {
    const isTerminal = !!document.getElementById("input-terminal-load-json");
    const targetMount = isTerminal
      ? document.querySelector(".terminal-channels-header-actions")
      : document.querySelector(".backup-controls");

    if (!targetMount) {
      setTimeout(initArchiveLoader, 150);
      return;
    }

    if (!document.getElementById("btn-open-sns-archive")) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.id = "btn-open-sns-archive";
      btn.className = isTerminal ? "sns-archive-trigger-btn" : "backup-btn sns-archive-trigger-btn";
      btn.title = "Import real in-game Endfield Baker chats";
      btn.innerHTML = `<svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 2.5v7.5"/><polyline points="5 7.5 8 10.5 11 7.5"/><path d="M2.5 12.5h11"/></svg><span>IMPORT FROM GAME</span>`;
      targetMount.insertBefore(btn, targetMount.firstChild);

      btn.addEventListener("click", () => openModal(isTerminal));
    }
  }

  function ensureModal(isTerminal) {
    let modal = document.getElementById("sns-archive-modal");
    if (modal) return modal;

    modal = document.createElement("div");
    modal.id = "sns-archive-modal";
    modal.className = "sns-archive-backdrop hidden";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.innerHTML = `
      <div class="sns-archive-card">
        <div class="sns-archive-header">
          <div class="sns-archive-title-wrap">
            <span class="sns-archive-tag">SNS // ARCHIVE</span>
            <h3>IN-GAME BAKER DIALOGS</h3>
            <span class="sns-archive-count" id="sns-archive-count"></span>
          </div>
          <button type="button" id="sns-archive-close" class="transmission-modal-close" aria-label="Close">&times;</button>
        </div>

        <div class="sns-archive-workspace">
          <div class="sns-archive-sidebar">
            <div class="sns-archive-controls">
              <input type="search" id="sns-archive-search" class="transmission-search-input" placeholder="Search character, quote, or ID...">
              <div class="transmission-filter-tabs sns-archive-filters" id="sns-archive-filters">
                <button type="button" class="transmission-filter-btn active" data-filter="all">All</button>
                <button type="button" class="transmission-filter-btn" data-filter="operators">Operators</button>
                <button type="button" class="transmission-filter-btn" data-filter="groups">Groups</button>
                <button type="button" class="transmission-filter-btn" data-filter="npcs">NPCs</button>
              </div>
            </div>
            <div class="sns-archive-list" id="sns-archive-list"></div>
          </div>

          <div class="sns-archive-preview-pane">
            <div class="sns-archive-preview-head" id="sns-archive-preview-head"></div>
            <div class="sns-archive-preview-stream" id="sns-archive-preview-stream"></div>
            <div class="sns-archive-footer">
              <span class="sns-archive-hint">Loaded chats become fully editable in Baker.</span>
              <div class="sns-archive-footer-actions">
                ${isTerminal ? '<button type="button" id="sns-btn-replace" class="transmission-btn-cancel" title="Replace only the currently active channel">REPLACE CURRENT</button>' : ""}
                <button type="button" id="sns-btn-load" class="transmission-btn-submit">${isTerminal ? "ADD AS NEW CHANNEL" : "LOAD INTO STUDIO"}</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    modal.querySelector("#sns-archive-close").addEventListener("click", () => modal.classList.add("hidden"));
    modal.addEventListener("click", (e) => {
      if (e.target === modal) modal.classList.add("hidden");
    });

    const searchInput = modal.querySelector("#sns-archive-search");
    searchInput.addEventListener("input", () => {
      searchQuery = searchInput.value.trim().toLowerCase();
      renderList();
    });

    modal.querySelector("#sns-archive-filters").addEventListener("click", (e) => {
      const btn = e.target.closest(".transmission-filter-btn");
      if (!btn) return;
      activeFilter = btn.dataset.filter || "all";
      modal.querySelectorAll("#sns-archive-filters .transmission-filter-btn").forEach((b) => {
        b.classList.toggle("active", b === btn);
      });
      renderList();
    });

    const doLoad = (mode) => {
      const entry = dialogEntries.find((d) => d.id === selectedDialogId);
      if (!entry) return;
      const walk = walkDialog(entry.raw, branchSelections);
      if (walk.messages.length === 0) return;
      const ok = isTerminal
        ? injectChannelIntoTerminal(entry, walk.messages, mode)
        : injectChatIntoClassic(entry, walk.messages);
      if (ok) {
        modal.classList.add("hidden");
      }
    };

    modal.querySelector("#sns-btn-load").addEventListener("click", () => doLoad("add"));
    const btnReplace = modal.querySelector("#sns-btn-replace");
    if (btnReplace) btnReplace.addEventListener("click", () => doLoad("replace-current"));

    return modal;
  }

  async function openModal(isTerminal) {
    const modal = ensureModal(isTerminal);
    modal.classList.remove("hidden");

    const listEl = modal.querySelector("#sns-archive-list");
    const streamEl = modal.querySelector("#sns-archive-preview-stream");

    if (!rawTable) {
      listEl.innerHTML = '<div class="sns-archive-empty">Loading in-game archive...</div>';
      streamEl.innerHTML = '<div class="sns-archive-empty">Fetching in-game archive...</div>';
      try {
        const res = await fetch(SNS_TABLE_URL);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        rawTable = await res.json();
        dialogEntries = indexTable(rawTable);
      } catch (err) {
        listEl.innerHTML = `<div class="sns-archive-empty">Failed to load ${SNS_TABLE_URL} (${err.message}).<br>Serve via local HTTP server.</div>`;
        streamEl.innerHTML = "";
        return;
      }
    }

    if (!selectedDialogId && dialogEntries.length > 0) {
      selectedDialogId = dialogEntries[0].id;
      branchSelections = {};
    }
    renderList();
    renderPreview();
  }

  function renderList() {
    const listEl = document.getElementById("sns-archive-list");
    const countEl = document.getElementById("sns-archive-count");
    if (!listEl) return;

    const filtered = dialogEntries.filter((entry) => {
      if (activeFilter !== "all" && entry.category !== activeFilter) return false;
      if (searchQuery && !entry.searchBlob.includes(searchQuery)) return false;
      return true;
    });

    if (countEl) countEl.textContent = `${filtered.length} / ${dialogEntries.length} DIALOGS`;

    if (filtered.length === 0) {
      listEl.innerHTML = '<div class="sns-archive-empty">No matching dialogs.</div>';
      return;
    }

    if (!filtered.some((e) => e.id === selectedDialogId)) {
      selectedDialogId = filtered[0].id;
      branchSelections = {};
      renderPreview();
    }

    const frag = document.createDocumentFragment();
    filtered.forEach((entry) => {
      const item = document.createElement("button");
      item.type = "button";
      item.className = "sns-archive-item" + (entry.id === selectedDialogId ? " active" : "");
      item.innerHTML = `
        <img src="${entry.avatar}" alt="" class="sns-archive-item-avatar">
        <div class="sns-archive-item-body">
          <div class="sns-archive-item-top">
            <span class="sns-archive-item-title"></span>
            <span class="sns-archive-item-meta">${entry.msgCount}m</span>
          </div>
          <div class="sns-archive-item-snippet"></div>
          <div class="sns-archive-item-tags">
            <span class="sns-micro-id" title="${entry.id}"></span>
            ${entry.isGroup ? '<span class="sns-micro-badge">GROUP</span>' : ""}
            ${entry.hasBranches ? '<span class="sns-micro-badge branch">CHOICES</span>' : ""}
          </div>
        </div>
      `;
      item.querySelector(".sns-archive-item-title").textContent = entry.title;
      item.querySelector(".sns-archive-item-snippet").innerHTML = renderPreviewTextHtml(entry.snippet, "sns-snippet-emoji");
      item.querySelector(".sns-micro-id").textContent = entry.label;
      item.addEventListener("click", () => {
        selectedDialogId = entry.id;
        branchSelections = {};
        listEl.querySelectorAll(".sns-archive-item.active").forEach((el) => el.classList.remove("active"));
        item.classList.add("active");
        renderPreview();
      });
      frag.appendChild(item);
    });

    listEl.innerHTML = "";
    listEl.appendChild(frag);
  }

  function renderPreview() {
    const headEl = document.getElementById("sns-archive-preview-head");
    const streamEl = document.getElementById("sns-archive-preview-stream");
    if (!headEl || !streamEl) return;

    const entry = dialogEntries.find((d) => d.id === selectedDialogId);
    if (!entry) {
      headEl.innerHTML = "";
      streamEl.innerHTML = '<div class="sns-archive-empty">Select a dialog to preview.</div>';
      return;
    }

    const walk = walkDialog(entry.raw, branchSelections);

    headEl.innerHTML = `
      <div class="sns-preview-head-left">
        <img src="${entry.avatar}" alt="" class="sns-preview-head-avatar">
        <div>
          <div class="sns-preview-head-title"></div>
          <div class="sns-preview-head-sub" title="${entry.id}">${entry.label} &bull; ${entry.isGroup ? "GROUP CHANNEL" : "DIRECT LINK"} &bull; ${walk.messages.length} MESSAGES${walk.branchPoints.length ? ` &bull; ${walk.branchPoints.length} CHOICE${walk.branchPoints.length > 1 ? "S" : ""}` : ""}</div>
        </div>
      </div>
    `;
    headEl.querySelector(".sns-preview-head-title").textContent = entry.title;

    const frag = document.createDocumentFragment();
    walk.items.forEach((item) => {
      if (item.kind === "branch") {
        const bp = item.branch;
        const wrap = document.createElement("div");
        wrap.className = "sns-branch-switcher";
        const lbl = document.createElement("div");
        lbl.className = "sns-branch-label";
        lbl.textContent = `DIALOGUE CHOICE (${bp.selectedIndex + 1}/${bp.options.length})`;
        wrap.appendChild(lbl);

        const optsRow = document.createElement("div");
        optsRow.className = "sns-branch-options";
        bp.options.forEach((opt) => {
          const b = document.createElement("button");
          b.type = "button";
          b.className = "sns-branch-opt-btn" + (opt.index === bp.selectedIndex ? " active" : "");
          b.innerHTML = renderPreviewTextHtml(opt.label, "sns-snippet-emoji");
          b.addEventListener("click", () => {
            branchSelections[bp.nodeId] = opt.index;
            renderPreview();
          });
          optsRow.appendChild(b);
        });
        wrap.appendChild(optsRow);
        frag.appendChild(wrap);
        return;
      }

      const msg = item.msg;
      if (msg.type === "status") {
        const row = document.createElement("div");
        row.className = "sns-preview-status";
        row.textContent = msg.text;
        frag.appendChild(row);
      } else if (msg.type === "mission") {
        const row = document.createElement("div");
        row.className = "sns-preview-mission";
        row.innerHTML = `<span class="sns-preview-mission-tag">MISSION</span><span></span>`;
        row.querySelector("span:last-child").textContent = msg.title;
        frag.appendChild(row);
      } else {
        const row = document.createElement("div");
        row.className = `sns-preview-msg ${msg.sender}`;
        const spkName = msg.sender === "outgoing" ? "Endmin" : (item.speakerObj ? item.speakerObj.name : entry.title);
        row.innerHTML = `
          <div class="sns-preview-sender"></div>
          <div class="sns-preview-bubble">${renderPreviewTextHtml(msg.text)}</div>
        `;
        row.querySelector(".sns-preview-sender").textContent = spkName;
        if (msg.reactions && msg.reactions.length > 0) {
          const rxBar = document.createElement("div");
          rxBar.className = "sns-preview-reactions";
          msg.reactions.forEach((r) => {
            const pill = document.createElement("span");
            pill.className = "sns-preview-rx-pill";
            pill.innerHTML = `<img src="${r.emojiSrc}" alt=""><span>${r.count}</span>`;
            rxBar.appendChild(pill);
          });
          row.appendChild(rxBar);
        }
        frag.appendChild(row);
      }
    });

    streamEl.innerHTML = "";
    streamEl.appendChild(frag);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initArchiveLoader);
  } else {
    initArchiveLoader();
  }
})();
