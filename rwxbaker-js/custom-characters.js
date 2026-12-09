/**
 * rwx baker @ rwyn - custom chars & circular avatar cropper
 */
(function () {
  const CHARS_STORAGE_KEY = "rwx_custom_characters_v1";
  const USER_STORAGE_KEY = "rwx_custom_user_v1";
  const DEFAULT_CHAR_AVATAR = "rwxbaker-assets/deco/group-channel.webp";
  const DEFAULT_USER_AVATAR = "rwxbaker-assets/avatars/operator/icon_round_chr_0003_endminf.png";
  const STAGE_SIZE = 220;
  const EXPORT_SIZE = 192;

  let customCharacters = {};
  let customUser = null;

  function loadFromStorage() {
    try {
      const rawChars = localStorage.getItem(CHARS_STORAGE_KEY);
      if (rawChars) {
        const parsed = JSON.parse(rawChars);
        if (parsed && typeof parsed === "object") {
          customCharacters = parsed;
        }
      }
    } catch (_) {
      customCharacters = {};
    }

    try {
      const rawUser = localStorage.getItem(USER_STORAGE_KEY);
      if (rawUser) {
        const parsedUser = JSON.parse(rawUser);
        if (parsedUser && parsedUser.name && parsedUser.avatar) {
          customUser = {
            id: "custom_user",
            name: String(parsedUser.name),
            avatar: String(parsedUser.avatar),
            isCustom: true
          };
        }
      }
    } catch (_) {
      customUser = null;
    }

    syncRegistries();
  }

  function persistCharacters() {
    try {
      localStorage.setItem(CHARS_STORAGE_KEY, JSON.stringify(customCharacters));
    } catch (e) {
      console.warn("RWX Custom: storage write failed", e);
    }
  }

  function persistUser() {
    try {
      if (customUser) {
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(customUser));
      } else {
        localStorage.removeItem(USER_STORAGE_KEY);
      }
    } catch (e) {
      console.warn("RWX Custom: user storage write failed", e);
    }
  }

  function syncRegistries() {
    if (window.CHARACTERS) {
      Object.keys(window.CHARACTERS).forEach((id) => {
        if (window.CHARACTERS[id] && window.CHARACTERS[id].isCustom && !customCharacters[id]) {
          delete window.CHARACTERS[id];
        }
      });
      Object.values(customCharacters).forEach((char) => {
        window.CHARACTERS[char.id] = {
          id: char.id,
          name: char.name,
          avatar: char.avatar || DEFAULT_CHAR_AVATAR,
          isNpc: false,
          isCustom: true
        };
      });
    }

    if (window.USERS) {
      if (customUser) {
        window.USERS.custom_user = {
          id: "custom_user",
          name: customUser.name,
          avatar: customUser.avatar || DEFAULT_USER_AVATAR,
          isCustom: true
        };
      } else {
        delete window.USERS.custom_user;
      }
    }
  }

  function getCustomCharactersList() {
    return Object.values(customCharacters);
  }

  function saveCustomCharacter(payload) {
    const cleanName = String(payload.name || "").trim().slice(0, 36);
    if (!cleanName) return null;
    const id = payload.id && customCharacters[payload.id]
      ? payload.id
      : ("custom_" + Date.now() + "_" + Math.floor(Math.random() * 1000));
    const entry = {
      id,
      name: cleanName,
      avatar: payload.avatar || DEFAULT_CHAR_AVATAR,
      isNpc: false,
      isCustom: true
    };
    customCharacters[id] = entry;
    persistCharacters();
    syncRegistries();
    return window.CHARACTERS ? window.CHARACTERS[id] : entry;
  }

  function deleteCustomCharacter(id) {
    if (!id || !customCharacters[id]) return false;
    delete customCharacters[id];
    persistCharacters();
    syncRegistries();
    return true;
  }

  function getCustomUser() {
    return customUser;
  }

  function saveCustomUser(payload) {
    const cleanName = String(payload.name || "").trim().slice(0, 36);
    if (!cleanName) return null;
    customUser = {
      id: "custom_user",
      name: cleanName,
      avatar: payload.avatar || DEFAULT_USER_AVATAR,
      isCustom: true
    };
    persistUser();
    syncRegistries();
    return window.USERS ? window.USERS.custom_user : customUser;
  }

  function clearCustomUser() {
    customUser = null;
    persistUser();
    syncRegistries();
  }

  function exportCustomData() {
    return {
      customCharacters: JSON.parse(JSON.stringify(customCharacters)),
      customUser: customUser ? JSON.parse(JSON.stringify(customUser)) : null
    };
  }

  function importCustomData(data) {
    if (!data || typeof data !== "object") return;
    let changedChars = false;
    if (data.customCharacters && typeof data.customCharacters === "object") {
      Object.values(data.customCharacters).forEach((c) => {
        if (c && c.id && c.name && c.avatar) {
          customCharacters[c.id] = {
            id: String(c.id),
            name: String(c.name).slice(0, 36),
            avatar: String(c.avatar),
            isNpc: false,
            isCustom: true
          };
          changedChars = true;
        }
      });
    }
    if (changedChars) persistCharacters();

    if (data.customUser && data.customUser.name && data.customUser.avatar) {
      customUser = {
        id: "custom_user",
        name: String(data.customUser.name).slice(0, 36),
        avatar: String(data.customUser.avatar),
        isCustom: true
      };
      persistUser();
    }
    syncRegistries();
  }

  // circular cropper modal
  let modalEl = null;
  let activeOpts = null;
  let cropState = {
    img: null,
    existingAvatar: null,
    hasNewImage: false,
    baseScale: 1,
    zoom: 1,
    offsetX: 0,
    offsetY: 0,
    dragging: false,
    dragStartX: 0,
    dragStartY: 0,
    dragOriginX: 0,
    dragOriginY: 0
  };

  function ensureModal() {
    if (modalEl) return modalEl;

    const wrap = document.createElement("div");
    wrap.id = "rwx-custom-char-modal";
    wrap.className = "rwx-custom-modal-backdrop hidden";
    wrap.setAttribute("role", "dialog");
    wrap.setAttribute("aria-modal", "true");
    wrap.setAttribute("aria-hidden", "true");

    wrap.innerHTML = `
      <div class="rwx-custom-modal-card">
        <div class="rwx-custom-modal-header">
          <div class="rwx-custom-modal-title-wrap">
            <span class="rwx-custom-modal-tag">CUSTOM // UNIT</span>
            <h3 id="rwx-custom-modal-title">CREATE CUSTOM CHARACTER</h3>
          </div>
          <button type="button" id="rwx-custom-close" class="rwx-custom-close-btn" aria-label="Close">&times;</button>
        </div>

        <div class="rwx-custom-modal-body">
          <div class="rwx-custom-field">
            <label class="rwx-custom-label" for="rwx-custom-name-input">DISPLAY NAME</label>
            <input type="text" id="rwx-custom-name-input" class="rwx-custom-text-input" maxlength="36" placeholder="e.g. Doctor, Kal'tsit, or your OC..." autocomplete="off">
          </div>

          <div class="rwx-custom-cropper-block">
            <div class="rwx-custom-cropper-head">
              <span class="rwx-custom-label">PROFILE PICTURE (DRAG &amp; ZOOM TO FIT)</span>
              <div class="rwx-custom-upload-actions">
                <label class="rwx-custom-file-btn" for="rwx-custom-file-input">UPLOAD IMAGE</label>
                <input type="file" id="rwx-custom-file-input" accept="image/*" class="rwx-custom-file-hidden">
                <button type="button" id="rwx-custom-reset-img" class="rwx-custom-mini-btn" title="Reset to default avatar">RESET</button>
              </div>
            </div>

            <div class="rwx-custom-stage-row">
              <div class="rwx-custom-stage-wrap" id="rwx-custom-dropzone" title="Drag image to reposition, scroll to zoom, or drop/paste an image">
                <canvas id="rwx-custom-crop-canvas" width="${STAGE_SIZE}" height="${STAGE_SIZE}"></canvas>
                <div class="rwx-custom-stage-hint" id="rwx-custom-stage-hint">Click UPLOAD, drop an image, or press Ctrl+V</div>
              </div>

              <div class="rwx-custom-side-preview">
                <span class="rwx-custom-mini-label">IN-CHAT PREVIEW</span>
                <div class="rwx-custom-chat-preview-ring">
                  <canvas id="rwx-custom-mini-canvas" width="96" height="96"></canvas>
                </div>
                <span class="rwx-custom-preview-name" id="rwx-custom-preview-name">Custom Unit</span>

                <div class="rwx-custom-zoom-box">
                  <div class="rwx-custom-zoom-row">
                    <span class="rwx-custom-mini-label">ZOOM</span>
                    <span class="rwx-custom-zoom-val" id="rwx-custom-zoom-val">1.00x</span>
                  </div>
                  <input type="range" id="rwx-custom-zoom-slider" class="rwx-custom-zoom-slider" min="1" max="3.5" step="0.02" value="1" disabled>
                  <button type="button" id="rwx-custom-center-btn" class="rwx-custom-mini-btn full" disabled>RE-CENTER</button>
                </div>
              </div>
            </div>
          </div>

          <div class="rwx-custom-error hidden" id="rwx-custom-error"></div>
        </div>

        <div class="rwx-custom-modal-footer">
          <button type="button" id="rwx-custom-delete-btn" class="rwx-custom-btn-danger hidden">DELETE</button>
          <div class="rwx-custom-footer-right">
            <button type="button" id="rwx-custom-cancel-btn" class="rwx-custom-btn-cancel">CANCEL</button>
            <button type="button" id="rwx-custom-save-btn" class="rwx-custom-btn-save">SAVE CHARACTER</button>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(wrap);
    modalEl = wrap;
    bindModalEvents();
    return modalEl;
  }

  function clampOffsets() {
    if (!cropState.img) return;
    const drawW = cropState.img.naturalWidth * cropState.baseScale * cropState.zoom;
    const drawH = cropState.img.naturalHeight * cropState.baseScale * cropState.zoom;
    const maxX = Math.max(0, (drawW - STAGE_SIZE) / 2);
    const maxY = Math.max(0, (drawH - STAGE_SIZE) / 2);
    cropState.offsetX = Math.max(-maxX, Math.min(maxX, cropState.offsetX));
    cropState.offsetY = Math.max(-maxY, Math.min(maxY, cropState.offsetY));
  }

  function drawCroppedToContext(ctx, size, img) {
    ctx.clearRect(0, 0, size, size);
    const radius = (size / 2) * 0.96;
    const cx = size / 2;
    const cy = size / 2;
    const diam = radius * 2;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();

    if (img) {
      const ratio = diam / STAGE_SIZE;
      const scale = cropState.baseScale * cropState.zoom * ratio;
      const drawW = img.naturalWidth * scale;
      const drawH = img.naturalHeight * scale;
      const dx = cx - drawW / 2 + cropState.offsetX * ratio;
      const dy = cy - drawH / 2 + cropState.offsetY * ratio;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, dx, dy, drawW, drawH);
    }
    ctx.restore();

    if (img) {
      ctx.save();
      ctx.globalCompositeOperation = "destination-in";
      const grad = ctx.createRadialGradient(cx, cy, radius * 0.66, cx, cy, radius);
      grad.addColorStop(0, "rgba(0, 0, 0, 1)");
      grad.addColorStop(0.55, "rgba(0, 0, 0, 0.82)");
      grad.addColorStop(0.85, "rgba(0, 0, 0, 0.28)");
      grad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, size, size);
      ctx.restore();
    }
  }

  function renderStage() {
    if (!modalEl) return;
    const canvas = modalEl.querySelector("#rwx-custom-crop-canvas");
    const miniCanvas = modalEl.querySelector("#rwx-custom-mini-canvas");
    const hint = modalEl.querySelector("#rwx-custom-stage-hint");
    const zoomSlider = modalEl.querySelector("#rwx-custom-zoom-slider");
    const zoomVal = modalEl.querySelector("#rwx-custom-zoom-val");
    const centerBtn = modalEl.querySelector("#rwx-custom-center-btn");
    if (!canvas || !miniCanvas) return;

    const ctx = canvas.getContext("2d");
    const miniCtx = miniCanvas.getContext("2d");
    ctx.clearRect(0, 0, STAGE_SIZE, STAGE_SIZE);
    miniCtx.clearRect(0, 0, 96, 96);

    // Subtle dark grid backdrop
    ctx.fillStyle = "#101116";
    ctx.fillRect(0, 0, STAGE_SIZE, STAGE_SIZE);

    const activeImg = cropState.img;
    if (activeImg && activeImg.complete && activeImg.naturalWidth > 0) {
      clampOffsets();
      const scale = cropState.baseScale * cropState.zoom;
      const drawW = activeImg.naturalWidth * scale;
      const drawH = activeImg.naturalHeight * scale;
      const dx = (STAGE_SIZE - drawW) / 2 + cropState.offsetX;
      const dy = (STAGE_SIZE - drawH) / 2 + cropState.offsetY;

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(activeImg, dx, dy, drawW, drawH);

      // Darken corners outside circular avatar crop
      ctx.save();
      ctx.fillStyle = "rgba(8, 9, 13, 0.72)";
      ctx.beginPath();
      ctx.rect(0, 0, STAGE_SIZE, STAGE_SIZE);
      ctx.arc(STAGE_SIZE / 2, STAGE_SIZE / 2, STAGE_SIZE / 2 - 4, 0, Math.PI * 2, true);
      ctx.fill("evenodd");
      ctx.restore();

      // Crisp Endfield circular crop guide ring
      ctx.save();
      ctx.strokeStyle = "rgba(208, 255, 0, 0.85)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(STAGE_SIZE / 2, STAGE_SIZE / 2, STAGE_SIZE / 2 - 4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      drawCroppedToContext(miniCtx, 96, activeImg);
    } else if (cropState.existingAvatar) {
      const fallbackImg = new Image();
      fallbackImg.onload = () => {
        if (!cropState.img) {
          ctx.clearRect(0, 0, STAGE_SIZE, STAGE_SIZE);
          ctx.fillStyle = "#101116";
          ctx.fillRect(0, 0, STAGE_SIZE, STAGE_SIZE);
          const pad = 24;
          ctx.drawImage(fallbackImg, pad, pad, STAGE_SIZE - pad * 2, STAGE_SIZE - pad * 2);
          ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
          ctx.setLineDash([5, 5]);
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(STAGE_SIZE / 2, STAGE_SIZE / 2, STAGE_SIZE / 2 - 6, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);

          miniCtx.clearRect(0, 0, 96, 96);
          miniCtx.save();
          miniCtx.beginPath();
          miniCtx.arc(48, 48, 48, 0, Math.PI * 2);
          miniCtx.clip();
          miniCtx.drawImage(fallbackImg, 0, 0, 96, 96);
          miniCtx.restore();
        }
      };
      fallbackImg.src = cropState.existingAvatar;
    }

    const canManipulate = Boolean(cropState.img && cropState.hasNewImage);
    if (hint) hint.classList.toggle("hidden", canManipulate);
    if (zoomSlider) {
      zoomSlider.disabled = !canManipulate;
      zoomSlider.value = String(cropState.zoom);
    }
    if (zoomVal) zoomVal.textContent = `${cropState.zoom.toFixed(2)}x`;
    if (centerBtn) centerBtn.disabled = !canManipulate;
    canvas.style.cursor = canManipulate ? (cropState.dragging ? "grabbing" : "grab") : "pointer";
  }

  function loadImageFile(file) {
    if (!file || !file.type || !file.type.startsWith("image/")) {
      showError("Please choose a valid image file (PNG, JPG, WEBP, GIF).");
      return;
    }
    hideError();
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const minDim = Math.min(img.naturalWidth, img.naturalHeight) || 1;
        cropState.img = img;
        cropState.hasNewImage = true;
        cropState.baseScale = STAGE_SIZE / minDim;
        cropState.zoom = 1;
        cropState.offsetX = 0;
        cropState.offsetY = 0;
        renderStage();
      };
      img.onerror = () => showError("Could not read that image file.");
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  function exportAvatarDataUrl() {
    if (!cropState.img || !cropState.hasNewImage) {
      return cropState.existingAvatar;
    }
    const out = document.createElement("canvas");
    out.width = EXPORT_SIZE;
    out.height = EXPORT_SIZE;
    const ctx = out.getContext("2d");
    drawCroppedToContext(ctx, EXPORT_SIZE, cropState.img);
    return out.toDataURL("image/png");
  }

  function showError(msg) {
    if (!modalEl) return;
    const el = modalEl.querySelector("#rwx-custom-error");
    if (el) {
      el.textContent = msg;
      el.classList.remove("hidden");
    }
  }

  function hideError() {
    if (!modalEl) return;
    const el = modalEl.querySelector("#rwx-custom-error");
    if (el) {
      el.textContent = "";
      el.classList.add("hidden");
    }
  }

  function closeModal() {
    if (!modalEl) return;
    modalEl.classList.add("hidden");
    modalEl.setAttribute("aria-hidden", "true");
    cropState.dragging = false;
    activeOpts = null;
  }

  function bindModalEvents() {
    const closeBtn = modalEl.querySelector("#rwx-custom-close");
    const cancelBtn = modalEl.querySelector("#rwx-custom-cancel-btn");
    const saveBtn = modalEl.querySelector("#rwx-custom-save-btn");
    const deleteBtn = modalEl.querySelector("#rwx-custom-delete-btn");
    const nameInput = modalEl.querySelector("#rwx-custom-name-input");
    const previewName = modalEl.querySelector("#rwx-custom-preview-name");
    const fileInput = modalEl.querySelector("#rwx-custom-file-input");
    const resetImgBtn = modalEl.querySelector("#rwx-custom-reset-img");
    const zoomSlider = modalEl.querySelector("#rwx-custom-zoom-slider");
    const centerBtn = modalEl.querySelector("#rwx-custom-center-btn");
    const canvas = modalEl.querySelector("#rwx-custom-crop-canvas");
    const dropzone = modalEl.querySelector("#rwx-custom-dropzone");

    closeBtn.addEventListener("click", closeModal);
    cancelBtn.addEventListener("click", closeModal);
    modalEl.addEventListener("click", (e) => {
      if (e.target === modalEl) closeModal();
    });

    nameInput.addEventListener("input", () => {
      hideError();
      const val = nameInput.value.trim();
      previewName.textContent = val || (activeOpts && activeOpts.mode === "user" ? "Custom User" : "Custom Unit");
    });

    nameInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        saveBtn.click();
      }
    });

    fileInput.addEventListener("change", (e) => {
      if (e.target.files && e.target.files[0]) {
        loadImageFile(e.target.files[0]);
      }
      fileInput.value = "";
    });

    resetImgBtn.addEventListener("click", () => {
      cropState.img = null;
      cropState.hasNewImage = false;
      cropState.zoom = 1;
      cropState.offsetX = 0;
      cropState.offsetY = 0;
      cropState.existingAvatar = (activeOpts && activeOpts.mode === "user") ? DEFAULT_USER_AVATAR : DEFAULT_CHAR_AVATAR;
      renderStage();
    });

    zoomSlider.addEventListener("input", () => {
      cropState.zoom = parseFloat(zoomSlider.value) || 1;
      renderStage();
    });

    centerBtn.addEventListener("click", () => {
      cropState.zoom = 1;
      cropState.offsetX = 0;
      cropState.offsetY = 0;
      renderStage();
    });

    // Click empty stage to open file picker
    canvas.addEventListener("click", () => {
      if (!cropState.hasNewImage) {
        fileInput.click();
      }
    });

    // Pointer pan (mouse + touch)
    canvas.addEventListener("pointerdown", (e) => {
      if (!cropState.hasNewImage || !cropState.img) return;
      cropState.dragging = true;
      cropState.dragStartX = e.clientX;
      cropState.dragStartY = e.clientY;
      cropState.dragOriginX = cropState.offsetX;
      cropState.dragOriginY = cropState.offsetY;
      canvas.setPointerCapture(e.pointerId);
      renderStage();
    });

    canvas.addEventListener("pointermove", (e) => {
      if (!cropState.dragging) return;
      const rect = canvas.getBoundingClientRect();
      const scaleRatio = STAGE_SIZE / (rect.width || STAGE_SIZE);
      cropState.offsetX = cropState.dragOriginX + (e.clientX - cropState.dragStartX) * scaleRatio;
      cropState.offsetY = cropState.dragOriginY + (e.clientY - cropState.dragStartY) * scaleRatio;
      renderStage();
    });

    const endDrag = () => {
      if (!cropState.dragging) return;
      cropState.dragging = false;
      renderStage();
    };
    canvas.addEventListener("pointerup", endDrag);
    canvas.addEventListener("pointercancel", endDrag);

    // Wheel zoom on cropper
    canvas.addEventListener("wheel", (e) => {
      if (!cropState.hasNewImage || !cropState.img) return;
      e.preventDefault();
      const step = e.deltaY < 0 ? 0.1 : -0.1;
      cropState.zoom = Math.max(1, Math.min(3.5, cropState.zoom + step));
      renderStage();
    }, { passive: false });

    // Drag-and-drop image file onto cropper
    dropzone.addEventListener("dragover", (e) => {
      e.preventDefault();
      e.stopPropagation();
      dropzone.classList.add("is-dragover");
    });
    dropzone.addEventListener("dragleave", () => {
      dropzone.classList.remove("is-dragover");
    });
    dropzone.addEventListener("drop", (e) => {
      e.preventDefault();
      e.stopPropagation();
      dropzone.classList.remove("is-dragover");
      const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (file) loadImageFile(file);
    });

    // Clipboard paste while modal is open
    window.addEventListener("paste", (e) => {
      if (!modalEl || modalEl.classList.contains("hidden")) return;
      const items = e.clipboardData && e.clipboardData.items;
      if (!items) return;
      for (let i = 0; i < items.length; i++) {
        if (items[i].type && items[i].type.startsWith("image/")) {
          const f = items[i].getAsFile();
          if (f) {
            e.preventDefault();
            loadImageFile(f);
            break;
          }
        }
      }
    });

    window.addEventListener("keydown", (e) => {
      if (modalEl && !modalEl.classList.contains("hidden") && e.key === "Escape") {
        e.stopPropagation();
        closeModal();
      }
    });

    saveBtn.addEventListener("click", () => {
      if (!activeOpts) return;
      const name = nameInput.value.trim();
      if (!name) {
        showError("Please enter a display name.");
        nameInput.focus();
        return;
      }
      const avatar = exportAvatarDataUrl();
      if (activeOpts.mode === "user") {
        const saved = saveCustomUser({ name, avatar });
        const cb = activeOpts.onSave;
        closeModal();
        if (typeof cb === "function") cb(saved);
      } else {
        const saved = saveCustomCharacter({ id: activeOpts.editId || null, name, avatar });
        const cb = activeOpts.onSave;
        closeModal();
        if (typeof cb === "function") cb(saved);
      }
    });

    deleteBtn.addEventListener("click", () => {
      if (!activeOpts) return;
      if (activeOpts.mode === "user") {
        clearCustomUser();
        const cb = activeOpts.onDelete;
        closeModal();
        if (typeof cb === "function") cb("custom_user");
      } else if (activeOpts.editId) {
        const id = activeOpts.editId;
        deleteCustomCharacter(id);
        const cb = activeOpts.onDelete;
        closeModal();
        if (typeof cb === "function") cb(id);
      }
    });
  }

  function openModal(opts) {
    ensureModal();
    activeOpts = opts || { mode: "character" };
    hideError();

    const titleEl = modalEl.querySelector("#rwx-custom-modal-title");
    const tagEl = modalEl.querySelector(".rwx-custom-modal-tag");
    const nameInput = modalEl.querySelector("#rwx-custom-name-input");
    const previewName = modalEl.querySelector("#rwx-custom-preview-name");
    const saveBtn = modalEl.querySelector("#rwx-custom-save-btn");
    const deleteBtn = modalEl.querySelector("#rwx-custom-delete-btn");

    cropState.img = null;
    cropState.hasNewImage = false;
    cropState.zoom = 1;
    cropState.offsetX = 0;
    cropState.offsetY = 0;

    if (activeOpts.mode === "user") {
      const existing = getCustomUser();
      tagEl.textContent = "TX // CUSTOM USER";
      titleEl.textContent = existing ? "EDIT CUSTOM USER" : "CUSTOM USER PROFILE";
      nameInput.placeholder = "e.g. Endmin, Doctor, or your name...";
      nameInput.value = existing ? existing.name : "";
      previewName.textContent = existing ? existing.name : "Custom User";
      cropState.existingAvatar = existing ? existing.avatar : DEFAULT_USER_AVATAR;
      saveBtn.textContent = "SAVE USER";
      deleteBtn.textContent = "RESET TO ENDMIN";
      deleteBtn.classList.toggle("hidden", !existing);
    } else {
      const existing = activeOpts.editId ? customCharacters[activeOpts.editId] : null;
      tagEl.textContent = "CUSTOM // UNIT";
      titleEl.textContent = existing ? "EDIT CUSTOM CHARACTER" : "CREATE CUSTOM CHARACTER";
      nameInput.placeholder = "e.g. Doctor, Kal'tsit, or your OC...";
      nameInput.value = existing ? existing.name : "";
      previewName.textContent = existing ? existing.name : "Custom Unit";
      cropState.existingAvatar = existing ? existing.avatar : DEFAULT_CHAR_AVATAR;
      saveBtn.textContent = existing ? "SAVE CHANGES" : "SAVE & SELECT";
      deleteBtn.textContent = "DELETE";
      deleteBtn.classList.toggle("hidden", !existing);
    }

    renderStage();
    modalEl.classList.remove("hidden");
    modalEl.setAttribute("aria-hidden", "false");
    setTimeout(() => nameInput.focus(), 40);
  }

  loadFromStorage();

  window.RWXCustomCharacters = {
    loadFromStorage,
    syncRegistries,
    getCustomCharactersList,
    saveCustomCharacter,
    deleteCustomCharacter,
    getCustomUser,
    saveCustomUser,
    clearCustomUser,
    exportCustomData,
    importCustomData,
    openModal
  };
})();
