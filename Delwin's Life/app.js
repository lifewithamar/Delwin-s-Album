/* ==========================================================================
   Delwin — Year One Archival Album Application Logic
   ========================================================================== */

(function initAlbumApp() {
  const { loadState, saveState } = window.AlbumDB;
  const {
    DEFAULT_SETTINGS,
    DEFAULT_MILESTONES,
    DEFAULT_WISHES,
    renderArchivalPlateSVG
  } = window.AlbumData;

  const state = {
    settings: { ...DEFAULT_SETTINGS },
    milestones: [],
    wishes: [],
    migrations: {},
    filter: "all",
    view: "timeline",
    activeLightboxId: null
  };

  let draftPhotoData = null;
  let draftVideoData = null;
  let draftAudioData = null;
  let draftAudioName = null;
  let toastTimer = null;

  const els = {
    headerName: document.getElementById("header-child-name"),
    heroEdition: document.getElementById("hero-edition"),
    heroName: document.getElementById("hero-child-name"),
    heroDedication: document.getElementById("hero-dedication"),
    footerName: document.getElementById("footer-child-name"),
    statBirthdate: document.getElementById("stat-birthdate"),
    statAge: document.getElementById("stat-age"),
    statCount: document.getElementById("stat-count"),
    statDays: document.getElementById("stat-days"),

    albumContainer: document.getElementById("album-container"),
    emptyState: document.getElementById("empty-state"),
    filterPills: Array.from(document.querySelectorAll(".filter-pill")),
    viewButtons: Array.from(document.querySelectorAll(".view-btn")),

    btnAddMilestone: document.getElementById("btn-add-milestone"),
    btnEmptyAdd: document.getElementById("btn-empty-add"),
    btnSettings: document.getElementById("btn-settings"),
    btnExport: document.getElementById("btn-export"),
    inputImport: document.getElementById("input-import"),
    btnPrint: document.getElementById("btn-print"),

    // Wishes
    btnToggleWishForm: document.getElementById("btn-toggle-wish-form"),
    wishForm: document.getElementById("wish-form"),
    btnCancelWish: document.getElementById("btn-cancel-wish"),
    wishesList: document.getElementById("wishes-list"),

    // Lightbox Dialog
    lightbox: document.getElementById("dialog-lightbox"),
    lightboxChapter: document.getElementById("lightbox-chapter"),
    lightboxAge: document.getElementById("lightbox-age"),
    lightboxMedia: document.getElementById("lightbox-media"),
    lightboxDate: document.getElementById("lightbox-date"),
    lightboxTitle: document.getElementById("lightbox-title"),
    lightboxCaption: document.getElementById("lightbox-caption"),
    lightboxAudioWrap: document.getElementById("lightbox-audio-wrap"),
    lightboxAudio: document.getElementById("lightbox-audio"),
    lightboxDetails: document.getElementById("lightbox-details"),
    lightboxCounter: document.getElementById("lightbox-counter"),
    btnLightboxFav: document.getElementById("btn-lightbox-fav"),
    btnLightboxEdit: document.getElementById("btn-lightbox-edit"),
    btnLightboxClose: document.getElementById("btn-lightbox-close"),
    btnLightboxPrev: document.getElementById("btn-lightbox-prev"),
    btnLightboxNext: document.getElementById("btn-lightbox-next"),

    // Editor Dialog
    editorDialog: document.getElementById("dialog-editor"),
    editorTitle: document.getElementById("editor-title"),
    btnEditorClose: document.getElementById("btn-editor-close"),
    btnEditorCancel: document.getElementById("btn-editor-cancel"),
    milestoneForm: document.getElementById("milestone-form"),
    editId: document.getElementById("edit-id"),
    editTitle: document.getElementById("edit-title"),
    editDate: document.getElementById("edit-date"),
    editDetail: document.getElementById("edit-detail"),
    editStory: document.getElementById("edit-story"),
    editPhoto: document.getElementById("edit-photo"),
    photoPreviewWrap: document.getElementById("photo-preview-wrap"),
    photoPreviewImg: document.getElementById("photo-preview-img"),
    photoPreviewVideo: document.getElementById("photo-preview-video"),
    photoPlaceholderText: document.getElementById("photo-placeholder-text"),
    btnRemovePhoto: document.getElementById("btn-remove-photo"),
    editAudio: document.getElementById("edit-audio"),
    audioPreviewWrap: document.getElementById("audio-preview-wrap"),
    audioFileName: document.getElementById("audio-file-name"),
    audioPlaceholderText: document.getElementById("audio-placeholder-text"),
    btnRemoveAudio: document.getElementById("btn-remove-audio"),
    btnDeleteMilestone: document.getElementById("btn-delete-milestone"),

    // Settings Dialog
    settingsDialog: document.getElementById("dialog-settings"),
    settingsForm: document.getElementById("settings-form"),
    btnSettingsClose: document.getElementById("btn-settings-close"),
    btnSettingsCancel: document.getElementById("btn-settings-cancel"),
    btnResetDemo: document.getElementById("btn-reset-demo"),
    settingName: document.getElementById("setting-name"),
    settingBirthdate: document.getElementById("setting-birthdate"),
    settingEdition: document.getElementById("setting-edition"),
    settingDedication: document.getElementById("setting-dedication"),

    toast: document.getElementById("toast")
  };

  /* ------------------------------------------------------------------------
     Date & Age Helpers
     ------------------------------------------------------------------------ */

  function parseISODate(iso) {
    if (!iso) return new Date();
    const [y, m, d] = iso.split("-").map(Number);
    return new Date(y, (m || 1) - 1, d || 1);
  }

  function formatDisplayDate(iso) {
    const dt = parseISODate(iso);
    return dt.toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric"
    });
  }

  function diffDays(startISO, endISO) {
    const a = parseISODate(startISO);
    const b = parseISODate(endISO);
    return Math.round((b - a) / (1000 * 60 * 60 * 24));
  }

  function getElapsedMonths(birthISO, eventISO) {
    const b = parseISODate(birthISO);
    const e = parseISODate(eventISO);
    let months = (e.getFullYear() - b.getFullYear()) * 12 + (e.getMonth() - b.getMonth());
    if (e.getDate() < b.getDate()) months -= 1;
    return Math.max(0, months);
  }

  function getChapterKey(birthISO, eventISO) {
    const months = getElapsedMonths(birthISO, eventISO);
    if (months <= 3) return "0-3";
    if (months <= 6) return "4-6";
    if (months <= 9) return "7-9";
    return "10-12";
  }

  function getChapterLabel(chapterKey) {
    const labels = {
      "0-3": "0–3 Months · The Fourth Trimester",
      "4-6": "4–6 Months · Awakening",
      "7-9": "7–9 Months · Discovery",
      "10-12": "10–12 Months · First Steps"
    };
    return labels[chapterKey] || "Milestone";
  }

  function formatAgeAtDate(birthISO, eventISO) {
    const days = diffDays(birthISO, eventISO);
    if (days <= 0) return "Day One";
    if (days < 14) return `${days} ${days === 1 ? "Day" : "Days"} Old`;
    if (days < 56) {
      const weeks = Math.floor(days / 7);
      return `${weeks} ${weeks === 1 ? "Week" : "Weeks"} Old`;
    }

    const b = parseISODate(birthISO);
    const e = parseISODate(eventISO);
    let years = e.getFullYear() - b.getFullYear();
    let months = e.getMonth() - b.getMonth();
    let remDays = e.getDate() - b.getDate();

    if (remDays < 0) {
      months -= 1;
      const prevMonthDays = new Date(e.getFullYear(), e.getMonth(), 0).getDate();
      remDays += prevMonthDays;
    }
    if (months < 0) {
      years -= 1;
      months += 12;
    }

    if (years >= 1 && months === 0 && remDays === 0) {
      return `${years} ${years === 1 ? "Year" : "Years"} Old`;
    }
    if (years >= 1) {
      return months > 0 ? `${years}y ${months}m Old` : `${years} ${years === 1 ? "Year" : "Years"} Old`;
    }
    if (remDays === 0) {
      return `${months} ${months === 1 ? "Month" : "Months"} Old`;
    }
    return `${months} ${months === 1 ? "Month" : "Months"}, ${remDays}d`;
  }

  function getSortedMilestones() {
    return [...state.milestones].sort((a, b) => a.date.localeCompare(b.date));
  }

  function getFilteredMilestones() {
    const sorted = getSortedMilestones();
    if (state.filter === "all") return sorted;
    if (state.filter === "favorites") return sorted.filter((m) => Boolean(m.favorite));
    return sorted.filter((m) => getChapterKey(state.settings.birthDate, m.date) === state.filter);
  }

  /* ------------------------------------------------------------------------
     Persistence & Notifications
     ------------------------------------------------------------------------ */

  async function persist() {
    await saveState({
      settings: state.settings,
      milestones: state.milestones,
      wishes: state.wishes,
      migrations: state.migrations
    });
  }

  function showToast(message) {
    if (toastTimer) clearTimeout(toastTimer);
    els.toast.textContent = message;
    els.toast.hidden = false;
    toastTimer = setTimeout(() => {
      els.toast.hidden = true;
    }, 3000);
  }

  function runWithViewTransition(updateFn, focusTarget) {
    if (!document.startViewTransition) {
      updateFn();
      if (focusTarget) focusTarget.focus({ preventScroll: true });
      return;
    }
    const transition = document.startViewTransition(() => {
      updateFn();
    });
    if (focusTarget) {
      transition.finished.finally(() => {
        focusTarget.focus({ preventScroll: true });
      });
    }
  }

  /* ------------------------------------------------------------------------
     Rendering
     ------------------------------------------------------------------------ */

  function renderHeaderAndHero() {
    const { childName, birthDate, editionLabel, dedication } = state.settings;
    document.title = `${childName} — Year One`;
    els.headerName.textContent = childName;
    els.heroName.textContent = childName;
    els.footerName.textContent = childName;
    const monogramEl = document.querySelector(".monogram");
    if (monogramEl) {
      monogramEl.textContent = (childName || "D").trim().charAt(0).toUpperCase();
    }
    els.heroEdition.textContent = editionLabel;
    els.heroDedication.textContent = dedication;
    els.statBirthdate.textContent = formatDisplayDate(birthDate);

    const todayISO = new Date().toISOString().slice(0, 10);
    const daysElapsed = Math.max(0, diffDays(birthDate, todayISO));
    els.statAge.textContent = formatAgeAtDate(birthDate, todayISO);
    els.statDays.textContent = `${daysElapsed.toLocaleString()} Days`;

    const count = state.milestones.length;
    els.statCount.textContent = `${count} ${count === 1 ? "Milestone" : "Milestones"}`;
  }

  function createHeartSVG() {
    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("width", "17");
    svg.setAttribute("height", "17");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.6");
    svg.setAttribute("aria-hidden", "true");
    const path = document.createElementNS(svgNS, "path");
    path.setAttribute(
      "d",
      "M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
    );
    svg.appendChild(path);
    return svg;
  }

  function renderAlbum() {
    const list = getFilteredMilestones();
    els.albumContainer.className = state.view === "gallery" ? "album-gallery" : "album-timeline";
    els.albumContainer.replaceChildren();

    if (list.length === 0) {
      els.emptyState.hidden = false;
      return;
    }
    els.emptyState.hidden = true;

    const fragment = document.createDocumentFragment();
    list.forEach((m, idx) => {
      const card = document.createElement("article");
      card.className = "milestone-card";

      // Media mat button
      const mediaBtn = document.createElement("button");
      mediaBtn.type = "button";
      mediaBtn.className = "card-media-trigger";
      mediaBtn.setAttribute("aria-label", `View milestone: ${m.title}`);
      mediaBtn.addEventListener("click", () => openLightbox(m.id));

      const frame = document.createElement("div");
      frame.className = "card-frame";

      if (m.videoData) {
        const video = document.createElement("video");
        video.src = `${m.videoData}#t=0.001`;
        video.preload = "metadata";
        video.muted = true;
        video.playsInline = true;
        video.setAttribute("aria-label", `${m.title} video preview`);
        frame.appendChild(video);

        const videoBadge = document.createElement("span");
        videoBadge.className = "card-video-badge";
        videoBadge.textContent = "Video · Play";
        frame.appendChild(videoBadge);
      } else if (m.photoData) {
        const img = document.createElement("img");
        img.src = m.photoData;
        img.alt = m.title;
        if (m.photoPosition) {
          img.style.objectPosition = m.photoPosition;
        }
        img.loading = idx < 2 ? "eager" : "lazy";
        frame.appendChild(img);
      } else {
        const plateIndex = String(idx + 1).padStart(2, "0");
        frame.innerHTML = renderArchivalPlateSVG(m.motif || "star", plateIndex);
      }

      if (m.audioData) {
        const audioBadge = document.createElement("span");
        audioBadge.className = "card-audio-badge";
        audioBadge.textContent = "Audio Clip";
        frame.appendChild(audioBadge);
      }

      mediaBtn.appendChild(frame);
      card.appendChild(mediaBtn);

      // Copy body
      const body = document.createElement("div");
      body.className = "card-body";

      const topCopy = document.createElement("div");
      const metaRow = document.createElement("div");
      metaRow.className = "card-meta-row";

      const dateGroup = document.createElement("div");
      dateGroup.className = "card-date-group";

      const timeEl = document.createElement("time");
      timeEl.dateTime = m.date;
      timeEl.textContent = formatDisplayDate(m.date);

      const dot = document.createElement("span");
      dot.setAttribute("aria-hidden", "true");
      dot.textContent = "·";

      const ageEl = document.createElement("span");
      ageEl.className = "card-age";
      ageEl.textContent = formatAgeAtDate(state.settings.birthDate, m.date);

      dateGroup.append(timeEl, dot, ageEl);
      metaRow.appendChild(dateGroup);

      const titleH2 = document.createElement("h2");
      titleH2.className = "card-title";
      const titleBtn = document.createElement("button");
      titleBtn.type = "button";
      titleBtn.className = "card-title-btn";
      titleBtn.textContent = m.title;
      titleBtn.addEventListener("click", () => openLightbox(m.id));
      titleH2.appendChild(titleBtn);

      const storyP = document.createElement("p");
      storyP.className = "card-story";
      storyP.textContent = m.story;

      topCopy.append(metaRow, titleH2, storyP);

      // Card footer
      const footer = document.createElement("div");
      footer.className = "card-footer";

      if (m.detail) {
        const detailSpan = document.createElement("span");
        detailSpan.className = "card-detail-tag";
        detailSpan.textContent = m.detail;
        footer.appendChild(detailSpan);
      }

      const actions = document.createElement("div");
      actions.className = "card-actions";

      const favBtn = document.createElement("button");
      favBtn.type = "button";
      favBtn.className = "fav-btn";
      favBtn.setAttribute("aria-pressed", String(Boolean(m.favorite)));
      favBtn.setAttribute(
        "aria-label",
        m.favorite ? `Remove ${m.title} from treasured` : `Mark ${m.title} as treasured`
      );
      favBtn.appendChild(createHeartSVG());
      favBtn.addEventListener("click", () => toggleFavorite(m.id));

      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "btn-link";
      editBtn.textContent = m.photoData || m.videoData ? "Edit" : "Add Media";
      editBtn.addEventListener("click", () => openEditor(m.id));

      actions.append(favBtn, editBtn);
      footer.appendChild(actions);

      body.append(topCopy, footer);
      card.appendChild(body);
      fragment.appendChild(card);
    });

    els.albumContainer.appendChild(fragment);
  }

  function renderWishes() {
    els.wishesList.replaceChildren();
    const fragment = document.createDocumentFragment();

    state.wishes.forEach((wish) => {
      const card = document.createElement("article");
      card.className = "wish-card";

      const quote = document.createElement("blockquote");
      quote.className = "wish-quote";
      quote.textContent = `“${wish.message}”`;

      const meta = document.createElement("div");
      meta.className = "wish-meta";

      const who = document.createElement("div");
      const author = document.createElement("span");
      author.className = "wish-author";
      author.textContent = wish.author;
      who.appendChild(author);

      if (wish.relation) {
        const rel = document.createElement("span");
        rel.textContent = ` · ${wish.relation}`;
        who.appendChild(rel);
      }

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "btn-link danger-link";
      delBtn.textContent = "Remove";
      delBtn.setAttribute("aria-label", `Remove note from ${wish.author}`);
      delBtn.addEventListener("click", async () => {
        state.wishes = state.wishes.filter((w) => w.id !== wish.id);
        await persist();
        renderWishes();
        showToast("Note removed");
      });

      meta.append(who, delBtn);
      card.append(quote, meta);
      fragment.appendChild(card);
    });

    els.wishesList.appendChild(fragment);
  }

  function renderAll() {
    renderHeaderAndHero();
    renderAlbum();
    renderWishes();
  }

  /* ------------------------------------------------------------------------
     Milestone Actions & Lightbox
     ------------------------------------------------------------------------ */

  async function toggleFavorite(id) {
    const item = state.milestones.find((m) => m.id === id);
    if (!item) return;
    item.favorite = !item.favorite;
    await persist();
    renderAlbum();
    if (state.activeLightboxId === id && els.lightbox.open) {
      els.btnLightboxFav.setAttribute("aria-pressed", String(Boolean(item.favorite)));
    }
  }

  function populateLightbox(id) {
    const list = getFilteredMilestones();
    const idx = list.findIndex((m) => m.id === id);
    const m = idx >= 0 ? list[idx] : getSortedMilestones().find((item) => item.id === id);
    if (!m) return;

    state.activeLightboxId = m.id;
    const chapterKey = getChapterKey(state.settings.birthDate, m.date);
    els.lightboxChapter.textContent = getChapterLabel(chapterKey);
    els.lightboxAge.textContent = formatAgeAtDate(state.settings.birthDate, m.date);
    els.lightboxDate.textContent = formatDisplayDate(m.date);
    els.lightboxTitle.textContent = m.title;
    els.lightboxCaption.textContent = m.story;

    els.btnLightboxFav.setAttribute("aria-pressed", String(Boolean(m.favorite)));

    els.lightboxMedia.querySelectorAll("video").forEach((v) => v.pause());
    els.lightboxMedia.replaceChildren();
    if (m.videoData) {
      const video = document.createElement("video");
      video.src = m.videoData;
      video.controls = true;
      video.playsInline = true;
      video.preload = "metadata";
      els.lightboxMedia.appendChild(video);
    } else if (m.photoData) {
      const img = document.createElement("img");
      img.src = m.photoData;
      img.alt = m.title;
      els.lightboxMedia.appendChild(img);
    } else {
      const plateNum = String(Math.max(1, idx + 1)).padStart(2, "0");
      els.lightboxMedia.innerHTML = renderArchivalPlateSVG(m.motif || "star", plateNum);
    }

    if (m.audioData) {
      els.lightboxAudioWrap.hidden = false;
      els.lightboxAudio.src = m.audioData;
    } else {
      els.lightboxAudioWrap.hidden = true;
      els.lightboxAudio.pause();
      els.lightboxAudio.removeAttribute("src");
    }

    if (m.detail) {
      els.lightboxDetails.hidden = false;
      els.lightboxDetails.textContent = m.detail;
    } else {
      els.lightboxDetails.hidden = true;
    }

    const total = list.length || 1;
    const displayPos = idx >= 0 ? idx + 1 : 1;
    els.lightboxCounter.textContent = `${displayPos} of ${total}`;
    els.btnLightboxPrev.disabled = total <= 1;
    els.btnLightboxNext.disabled = total <= 1;
  }

  function openLightbox(id) {
    populateLightbox(id);
    if (!els.lightbox.open) {
      els.lightbox.showModal();
    }
  }

  function stepLightbox(direction) {
    const list = getFilteredMilestones();
    if (list.length <= 1) return;
    const currentIdx = list.findIndex((m) => m.id === state.activeLightboxId);
    const nextIdx = (currentIdx + direction + list.length) % list.length;
    populateLightbox(list[nextIdx].id);
  }

  /* ------------------------------------------------------------------------
     Editor Modal & Media Compression
     ------------------------------------------------------------------------ */

  function setMediaDraft(photoUrl, videoUrl) {
    draftPhotoData = photoUrl || null;
    draftVideoData = videoUrl || null;
    if (draftVideoData) {
      els.photoPreviewImg.hidden = true;
      els.photoPreviewImg.removeAttribute("src");
      els.photoPreviewVideo.src = `${draftVideoData}#t=0.001`;
      els.photoPreviewVideo.hidden = false;
      els.photoPreviewWrap.hidden = false;
      els.photoPlaceholderText.hidden = true;
    } else if (draftPhotoData) {
      els.photoPreviewVideo.pause();
      els.photoPreviewVideo.hidden = true;
      els.photoPreviewVideo.removeAttribute("src");
      els.photoPreviewImg.src = draftPhotoData;
      els.photoPreviewImg.hidden = false;
      els.photoPreviewWrap.hidden = false;
      els.photoPlaceholderText.hidden = true;
    } else {
      els.photoPreviewVideo.pause();
      els.photoPreviewVideo.hidden = true;
      els.photoPreviewVideo.removeAttribute("src");
      els.photoPreviewImg.hidden = true;
      els.photoPreviewImg.removeAttribute("src");
      els.photoPreviewWrap.hidden = true;
      els.photoPlaceholderText.hidden = false;
      els.editPhoto.value = "";
    }
  }

  function setAudioDraft(dataUrl, fileName) {
    draftAudioData = dataUrl;
    draftAudioName = fileName || "Audio attached";
    if (dataUrl) {
      els.audioFileName.textContent = draftAudioName;
      els.audioPreviewWrap.hidden = false;
      els.audioPlaceholderText.hidden = true;
    } else {
      els.audioPreviewWrap.hidden = true;
      els.audioPlaceholderText.hidden = false;
      els.editAudio.value = "";
    }
  }

  function openEditor(id = null) {
    const existing = id ? state.milestones.find((m) => m.id === id) : null;
    els.milestoneForm.reset();

    if (existing) {
      els.editorTitle.textContent = "Edit Milestone";
      els.editId.value = existing.id;
      els.editTitle.value = existing.title;
      els.editDate.value = existing.date;
      els.editDetail.value = existing.detail || "";
      els.editStory.value = existing.story;
      els.btnDeleteMilestone.hidden = false;
      setMediaDraft(existing.photoData || null, existing.videoData || null);
      setAudioDraft(existing.audioData || null, existing.audioName || "Voice clip");
    } else {
      els.editorTitle.textContent = "Record a Milestone";
      els.editId.value = "";
      els.editDate.value = new Date().toISOString().slice(0, 10);
      els.btnDeleteMilestone.hidden = true;
      setMediaDraft(null, null);
      setAudioDraft(null, null);
    }

    els.editorDialog.showModal();
  }

  function compressImageFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Could not read image"));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error("Invalid image file"));
        img.onload = () => {
          const maxEdge = 1600;
          let { width, height } = img;
          if (width > maxEdge || height > maxEdge) {
            if (width >= height) {
              height = Math.round((height * maxEdge) / width);
              width = maxEdge;
            } else {
              width = Math.round((width * maxEdge) / height);
              height = maxEdge;
            }
          }
          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL("image/jpeg", 0.86));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function readFileAsDataURL(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error("Could not read file"));
      reader.readAsDataURL(file);
    });
  }

  /* ------------------------------------------------------------------------
     Dialog Light-Dismiss Fallback (Safari / older browsers without closedby)
     ------------------------------------------------------------------------ */

  function installDialogLightDismissFallback() {
    if ("closedBy" in HTMLDialogElement.prototype) return;
    const isOutside = (e, dialog) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    for (const dialog of document.querySelectorAll('dialog[closedby="any"]')) {
      let pressedOutside = false;
      dialog.addEventListener("pointerdown", (e) => {
        pressedOutside = isOutside(e, dialog);
      });
      dialog.addEventListener("pointerup", (e) => {
        if (pressedOutside && isOutside(e, dialog)) dialog.close();
      });
    }
  }

  /* ------------------------------------------------------------------------
     Event Wiring
     ------------------------------------------------------------------------ */

  function bindEvents() {
    installDialogLightDismissFallback();

    // Filter pills
    els.filterPills.forEach((pill) => {
      pill.addEventListener("click", () => {
        const nextFilter = pill.dataset.filter;
        if (nextFilter === state.filter) return;
        state.filter = nextFilter;
        els.filterPills.forEach((p) => {
          const active = p.dataset.filter === nextFilter;
          p.classList.toggle("is-active", active);
          p.setAttribute("aria-pressed", String(active));
        });
        runWithViewTransition(() => renderAlbum());
      });
    });

    // View toggle
    els.viewButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextView = btn.dataset.view;
        if (nextView === state.view) return;
        state.view = nextView;
        els.viewButtons.forEach((b) => {
          const active = b.dataset.view === nextView;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", String(active));
        });
        runWithViewTransition(() => renderAlbum(), els.albumContainer);
      });
    });

    // Add buttons
    els.btnAddMilestone.addEventListener("click", () => openEditor(null));
    els.btnEmptyAdd.addEventListener("click", () => openEditor(null));

    // Lightbox controls
    els.btnLightboxClose.addEventListener("click", () => els.lightbox.close());
    els.btnLightboxPrev.addEventListener("click", () => stepLightbox(-1));
    els.btnLightboxNext.addEventListener("click", () => stepLightbox(1));
    els.btnLightboxFav.addEventListener("click", () => {
      if (state.activeLightboxId) toggleFavorite(state.activeLightboxId);
    });
    els.btnLightboxEdit.addEventListener("click", () => {
      const id = state.activeLightboxId;
      els.lightbox.close();
      if (id) openEditor(id);
    });
    els.lightbox.addEventListener("close", () => {
      els.lightboxMedia.querySelectorAll("video").forEach((v) => v.pause());
      els.lightboxAudio.pause();
      els.lightbox.returnValue = "";
    });
    els.lightbox.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        stepLightbox(-1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        stepLightbox(1);
      }
    });

    // Editor controls
    els.btnEditorClose.addEventListener("click", () => els.editorDialog.close());
    els.btnEditorCancel.addEventListener("click", () => els.editorDialog.close());
    els.editorDialog.addEventListener("close", () => {
      els.photoPreviewVideo.pause();
      els.editorDialog.returnValue = "";
    });

    els.editPhoto.addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        if (file.type.startsWith("video/")) {
          if (file.size > 25 * 1024 * 1024) {
            showToast("Please choose a video clip under 25 MB.");
            els.editPhoto.value = "";
            return;
          }
          const videoUrl = await readFileAsDataURL(file);
          setMediaDraft(null, videoUrl);
        } else {
          const compressed = await compressImageFile(file);
          setMediaDraft(compressed, null);
        }
      } catch {
        showToast("Could not load that media file.");
      }
    });
    els.btnRemovePhoto.addEventListener("click", () => setMediaDraft(null, null));

    els.editAudio.addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      if (file.size > 8 * 1024 * 1024) {
        showToast("Please choose an audio clip under 8 MB.");
        els.editAudio.value = "";
        return;
      }
      try {
        const dataUrl = await readFileAsDataURL(file);
        setAudioDraft(dataUrl, file.name);
      } catch {
        showToast("Could not load that audio clip.");
      }
    });
    els.btnRemoveAudio.addEventListener("click", () => setAudioDraft(null, null));

    els.milestoneForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const id = els.editId.value.trim();
      const motifs = ["star", "sun", "wave", "orbit", "arch", "path", "steps", "candle"];

      const payload = {
        id: id || `m-${Date.now()}`,
        title: els.editTitle.value.trim(),
        date: els.editDate.value,
        detail: els.editDetail.value.trim(),
        story: els.editStory.value.trim(),
        photoData: draftPhotoData,
        videoData: draftVideoData,
        userClearedPhoto: !draftPhotoData && !draftVideoData,
        audioData: draftAudioData,
        audioName: draftAudioName
      };

      if (id) {
        const idx = state.milestones.findIndex((m) => m.id === id);
        if (idx >= 0) {
          state.milestones[idx] = { ...state.milestones[idx], ...payload };
        }
        showToast("Milestone updated");
      } else {
        payload.motif = motifs[state.milestones.length % motifs.length];
        payload.favorite = false;
        state.milestones.push(payload);
        showToast("Milestone added to the album");
      }

      await persist();
      els.editorDialog.close();
      renderAll();
    });

    els.btnDeleteMilestone.addEventListener("click", async () => {
      const id = els.editId.value.trim();
      if (!id) return;
      state.milestones = state.milestones.filter((m) => m.id !== id);
      await persist();
      els.editorDialog.close();
      renderAll();
      showToast("Milestone removed");
    });

    // Settings dialog
    els.btnSettings.addEventListener("click", () => {
      els.settingName.value = state.settings.childName;
      els.settingBirthdate.value = state.settings.birthDate;
      els.settingEdition.value = state.settings.editionLabel;
      els.settingDedication.value = state.settings.dedication;
      els.settingsDialog.showModal();
    });
    els.btnSettingsClose.addEventListener("click", () => els.settingsDialog.close());
    els.btnSettingsCancel.addEventListener("click", () => els.settingsDialog.close());
    els.settingsDialog.addEventListener("close", () => {
      els.settingsDialog.returnValue = "";
    });
    els.settingsForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      state.settings = {
        childName: els.settingName.value.trim() || "Delwin",
        birthDate: els.settingBirthdate.value || "2025-12-14",
        editionLabel: els.settingEdition.value.trim() || DEFAULT_SETTINGS.editionLabel,
        dedication: els.settingDedication.value.trim() || DEFAULT_SETTINGS.dedication
      };
      await persist();
      els.settingsDialog.close();
      renderAll();
      showToast("Album details updated");
    });

    els.btnResetDemo.addEventListener("click", async () => {
      state.settings = { ...DEFAULT_SETTINGS };
      state.milestones = DEFAULT_MILESTONES.map((m) => ({ ...m }));
      state.wishes = DEFAULT_WISHES.map((w) => ({ ...w }));
      await persist();
      els.settingsDialog.close();
      renderAll();
      showToast("Restored default milestones");
    });

    // Wishes form
    els.btnToggleWishForm.addEventListener("click", () => {
      const isHidden = els.wishForm.hidden;
      els.wishForm.hidden = !isHidden;
      els.btnToggleWishForm.setAttribute("aria-expanded", String(isHidden));
      if (isHidden) {
        document.getElementById("wish-author")?.focus();
      }
    });
    els.btnCancelWish.addEventListener("click", () => {
      els.wishForm.hidden = true;
      els.btnToggleWishForm.setAttribute("aria-expanded", "false");
    });
    els.wishForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const author = document.getElementById("wish-author").value.trim();
      const relation = document.getElementById("wish-relation").value.trim();
      const message = document.getElementById("wish-message").value.trim();
      if (!author || !message) return;

      state.wishes.unshift({
        id: `w-${Date.now()}`,
        author,
        relation,
        message
      });
      await persist();
      els.wishForm.reset();
      els.wishForm.hidden = true;
      els.btnToggleWishForm.setAttribute("aria-expanded", "false");
      renderWishes();
      showToast("Birthday note saved");
    });

    // Export / Import / Print
    els.btnExport.addEventListener("click", () => {
      const payload = {
        exportedAt: new Date().toISOString(),
        settings: state.settings,
        milestones: state.milestones,
        wishes: state.wishes
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      const slug = (state.settings.childName || "album").toLowerCase().replace(/[^a-z0-9]+/g, "-");
      a.download = `${slug}-year-one-album.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast("Keepsake backup downloaded");
    });

    els.inputImport.addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        const parsed = JSON.parse(text);
        if (!Array.isArray(parsed.milestones)) {
          throw new Error("Invalid backup");
        }
        state.settings = { ...DEFAULT_SETTINGS, ...(parsed.settings || {}) };
        state.milestones = parsed.milestones;
        state.wishes = Array.isArray(parsed.wishes) ? parsed.wishes : [];
        await persist();
        renderAll();
        showToast("Album restored from backup");
      } catch {
        showToast("Could not read that backup file.");
      } finally {
        els.inputImport.value = "";
      }
    });

    els.btnPrint.addEventListener("click", () => window.print());
  }

  /* ------------------------------------------------------------------------
     Bootstrap
     ------------------------------------------------------------------------ */

  async function boot() {
    const saved = await loadState();
    if (saved && Array.isArray(saved.milestones)) {
      state.settings = { ...DEFAULT_SETTINGS, ...(saved.settings || {}) };
      state.migrations = { ...(saved.migrations || {}) };
      const defaultsById = new Map(DEFAULT_MILESTONES.map((m) => [m.id, m]));
      let migrated = false;
      let loadedMilestones = saved.milestones;

      if (!state.migrations.removedSmileV1) {
        loadedMilestones = loadedMilestones.filter((m) => m.id !== "m-smile");
        state.migrations.removedSmileV1 = true;
        migrated = true;
      }

      if (!state.migrations.renamedRollToCrawlV1) {
        loadedMilestones = loadedMilestones.map((m) =>
          m.id === "m-roll" && (m.title === "Rolling Over Solo" || m.title === "First time Crawling")
            ? { ...m, title: "First Time Crawling" }
            : m
        );
        state.migrations.renamedRollToCrawlV1 = true;
        migrated = true;
      }

      state.milestones = loadedMilestones.map((m) => {
        const def = defaultsById.get(m.id);
        if (m.id === "m-sit" && m.videoData === "assets/sitting-tall.mp4" && def?.videoData) {
          migrated = true;
          return { ...m, videoData: def.videoData };
        }
        if (def && (def.photoData || def.videoData) && !m.photoData && !m.videoData && !m.userClearedPhoto) {
          migrated = true;
          return {
            ...m,
            photoData: def.photoData || null,
            videoData: def.videoData || null,
            photoPosition: m.photoPosition || def.photoPosition || null
          };
        }
        return m;
      });
      state.wishes = Array.isArray(saved.wishes) ? saved.wishes : [];
      if (migrated) await persist();
    } else {
      state.settings = { ...DEFAULT_SETTINGS };
      state.milestones = DEFAULT_MILESTONES.map((m) => ({ ...m }));
      state.wishes = DEFAULT_WISHES.map((w) => ({ ...w }));
      state.migrations = { removedSmileV1: true, renamedRollToCrawlV1: true };
      await persist();
    }
    bindEvents();
    renderAll();
  }

  boot();
})();
