const STORAGE_KEY = "huishan-clay-workshop";
const WORKS_STORAGE_KEY = "huishan-clay-workshop-saved-works";
const STORY_READ_KEY = "huishan-storybook-read-v2";
const STORY_PROGRESS_KEY = "huishan-storybook-progress-v1";
const DRYING_DURATION = 5000;
const TRIM_SEGMENTS = 96;
const STORY_PAGES = [
  "惠山山乡",
  "溪边与田间",
  "树下听故事",
  "花枝与月亮",
  "村外的脚印",
  "林间的角兽",
  "奔跑的鸡鸭与山羊",
  "打开院门",
  "村落里的大角兽",
  "张开双手的大阿福",
  "走向树林",
  "与角兽相遇",
  "大阿福的笑声",
  "捂住耳朵的角兽",
  "村边的角兽",
  "大阿福抱着小兽",
  "村口相迎",
  "田野里的说笑声",
  "好日子又回来啦",
  "大阿福的由来",
].map((title, index) => {
  const number = String(index + 1).padStart(2, "0");
  const revision = ["06", "08", "10"].includes(number) ? "final2" : "final1";
  return {
    image: `assets/story-page-${number}.webp?v=${revision}`,
    lite: `assets/story-page-${number}-lite.webp?v=${revision}`,
    audio: index < 17 ? `assets/story-audio-${number}.${index < 9 ? "mp3" : "wav"}` : null,
    title,
  };
});
const storyImagePreloads = new Map();

function loadStoryImage(source, priority = "high") {
  return new Promise((resolve) => {
    const image = new Image();
    image.fetchPriority = priority;
    const timeout = setTimeout(() => {
      image.removeAttribute("src");
      resolve(null);
    }, 6000);
    image.onload = image.onerror = () => {
      clearTimeout(timeout);
      resolve(image.naturalWidth ? image : null);
    };
    image.src = source;
  });
}

function preloadStoryImage(pageIndex) {
  const { image: source, lite } = STORY_PAGES[pageIndex];
  if (!storyImagePreloads.has(source)) {
    const ready = loadStoryImage(lite).then(async (image) => {
      if (!image) image = await loadStoryImage(source);
      if (!image && storyImagePreloads.get(source) === ready) storyImagePreloads.delete(source);
      return image;
    });
    storyImagePreloads.set(source, ready);
  }
  return storyImagePreloads.get(source);
}

const stages = [
  { name: "揉泥" },
  { name: "翻模" },
  { name: "脱模修整" },
  { name: "晾干" },
  { name: "上色", image: "assets/clay-figure-dry.webp" },
];

const paintParts = {
  head: {
    label: "脸部",
    variants: [{ color: "#efb9a9", colorLabel: "肤色", asset: "新建文件夹/脸带手.png" }],
  },
  clothes: {
    label: "衣服",
    variants: [
      { color: "#315f9f", colorLabel: "靛蓝色", asset: "新建文件夹/衣服.png" },
      { color: "#f2aa18", colorLabel: "黄色", asset: "新建文件夹/衣服橙色.png" },
      { color: "#ef7fa5", colorLabel: "粉色", asset: "新建文件夹/衣服粉色.png" },
    ],
  },
  fish: {
    label: "怀抱物",
    variants: [{ color: "#25a879", colorLabel: "绿色", asset: "新建文件夹/怀抱物1.png" }],
  },
  pants: {
    label: "裤子和鞋子",
    variants: [
      { color: "#e63c33", colorLabel: "红色", asset: "新建文件夹/裤子1.png" },
      { color: "#171717", colorLabel: "黑色", asset: "新建文件夹/黑色裤子.png" },
      { color: "#a8d6c2", colorLabel: "绿色", asset: "新建文件夹/绿色裤子.png" },
    ],
  },
};

const paintPatterns = [
  { label: "团花纹", asset: "新建文件夹/新建文件夹/花纹1.png" },
  { label: "团鹤纹", asset: "新建文件夹/新建文件夹/团鹤纹路1.png" },
  { label: "福字纹", asset: "新建文件夹/新建文件夹/寿纹1.png" },
];

const CLOTHES_MASK_ASSET = "新建文件夹/衣服部分.png";
const CLOTHES_MASK_SOURCE = "assets/paint-clothes-custom.webp";
const PAINT_PREPARED_ASSETS = {
  "新建文件夹/脸带手.png": "assets/paint-head.webp",
  "新建文件夹/衣服.png": "assets/paint-clothes-blue.webp",
  "新建文件夹/衣服橙色.png": "assets/paint-clothes-yellow.webp",
  "新建文件夹/衣服粉色.png": "assets/paint-clothes-pink.webp",
  "新建文件夹/怀抱物1.png": "assets/paint-fish.webp",
  "新建文件夹/裤子1.png": "assets/paint-pants-red.webp",
  "新建文件夹/黑色裤子.png": "assets/paint-pants-black.webp",
  "新建文件夹/绿色裤子.png": "assets/paint-pants-green.webp",
  "新建文件夹/新建文件夹/花纹1.png": "assets/paint-pattern-flower.webp",
  "新建文件夹/新建文件夹/团鹤纹路1.png": "assets/paint-pattern-crane.webp",
  "新建文件夹/新建文件夹/寿纹1.png": "assets/paint-pattern-longevity.webp",
};
const PAINT_MASK_ASSETS = {
  head: "assets/paint-mask-head.webp",
  clothes: "assets/paint-mask-clothes.webp",
  fish: "assets/paint-mask-fish.webp",
  pants: "assets/paint-mask-pants.webp",
};

const defaultState = {
  stage: 0,
  progress: [0, 0, 0, 0, 0],
  color: "#b6533f",
  pattern: "如意纹",
  prop: "平安结",
  eyes: false,
  molding: { step: 0, fill: [0, 0, 0, 0] },
  trimTool: "",
  trimSegments: Array(TRIM_SEGMENTS).fill(false),
  selectedPaintPart: "head",
  paintSelections: {
    head: "新建文件夹/脸带手.png",
    clothes: "新建文件夹/衣服.png",
    fish: "新建文件夹/怀抱物1.png",
    pants: "新建文件夹/裤子1.png",
  },
  paintAreas: { head: "", clothes: "", fish: "", pants: "" },
  paintPattern: "",
  clothesColor: "#315f9f",
};

let state = loadState();
let history = [];
let savedWorks = loadSavedWorks();
let toastTimer;
let paintAssetsReady = false;
let paintAssetsFailed = false;
let paintAssetsPromise = null;
const paintHitMasks = {};
const paintPreparedAssets = { ...PAINT_PREPARED_ASSETS };
let paintDropPending = false;
let clothesMaskPixels = null;
let clothesMaskWidth = 0;
let clothesMaskHeight = 0;
let clothesTintUrl = "";

const $ = (selector) => document.querySelector(selector);
const introScreen = $("#introScreen");
const homeScene = $("#homeScene");
const homeGazePoster = $(".home-gaze-frame");
const homeMusic = $("#homeMusic");
const homeMusicButton = $("#homeMusicButton");
const homeMusicPanel = $("#homeMusicPanel");
const homeMusicVolume = $("#homeMusicVolume");
const workshopShell = $("#workshopShell");
const storybookView = $("#storybookView");
const storyCompleteDialog = $("#storyCompleteDialog");
const storybookNext = $("#storybookNext");
const storybookAudio = $("#storybookAudio");
const storyTurnSound = new Audio();
const storybookListen = $("#storybookListen");
const stageImage = $("#stageImage");
const figureWrap = $("#figureWrap");
const paintWash = $("#paintWash");
const figurePattern = $("#figurePattern");
const figureProp = $("#figureProp");
const eyePoint = $("#eyePoint");
const paintAssetLayers = $("#paintAssetLayers");
let storyPageIndex = -1;
let storyTargetIndex = -1;
let storyRequest = 0;
let storyAnimation;
let storyResumeIndex = null;
const storyReadPages = new Set();
let storyAudioIndex = -1;
let storyPlayRequest = 0;
try {
  const legacyComplete = localStorage.getItem(STORY_READ_KEY) === "true";
  let progress;
  try { progress = JSON.parse(localStorage.getItem(STORY_PROGRESS_KEY)); } catch (_) {}
  if (Array.isArray(progress?.read)) {
    progress.read.filter(isStoryPage).forEach((index) => storyReadPages.add(index));
    if (storyReadPages.has(progress.last)) storyResumeIndex = progress.last;
  }
  if (legacyComplete) {
    // The previous edition ended on page 17.
    for (let index = 0; index < 17; index++) storyReadPages.add(index);
    if (storyReadPages.size === 17) storyResumeIndex = 16;
  }
} catch (_) {
  // Reading can still be completed when browser storage is unavailable.
}
let storyFinished = storyReadPages.size === STORY_PAGES.length;
let storyFinishPage = -1;
const firstStoryPage = storyFinished ? 0 : storyResumeIndex ?? 0;
preloadStoryImage(firstStoryPage);
if (isStoryPage(firstStoryPage + 1)) preloadStoryImage(firstStoryPage + 1);

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!saved) return structuredClone(defaultState);
    const savedProgress = Array.isArray(saved.progress) ? saved.progress : [];
    const loaded = {
      ...structuredClone(defaultState),
      ...saved,
      progress: defaultState.progress.map((fallback, index) => Number.isFinite(savedProgress[index]) ? savedProgress[index] : fallback),
    };
    for (let index = 0; index < loaded.stage; index += 1) loaded.progress[index] = 100;
    // 旧存档按四个方向保存翻模和修整，新版记录每一段泥边。
    if (!saved.molding) {
      const step = loaded.progress[1] >= 100 || saved.backMoldAligned ? 3 : saved.clayFilled ? 2 : saved.moldPlaced ? 1 : 0;
      const fill = ["up", "right", "down", "left"].map(key => step >= 2 ? 1 : (saved.moldFill?.[key] || 0) / 100);
      loaded.molding = { step, fill };
    }
    if (saved.trimSegments?.length !== TRIM_SEGMENTS) {
      const zones = ["top", "right", "bottom", "left"];
      const size = TRIM_SEGMENTS / zones.length;
      loaded.trimSegments = Array.from({ length: TRIM_SEGMENTS }, (_, i) => {
        const pos = (i + size / 2) % TRIM_SEGMENTS;
        const percent = saved.trimZones?.[zones[Math.floor(pos / size)]] ?? loaded.progress[2];
        return loaded.progress[2] >= 100 || pos % size < Math.round(percent * size / 100);
      });
    }
    if (saved.dryingDone) loaded.progress[3] = 100;
    if (saved.paintAreas === undefined) loaded.progress[4] = 0;
    return loaded;
  } catch {
    return structuredClone(defaultState);
  }
}

function saveState(showMessage = false) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    if (showMessage) showToast("浏览器无法保存进度，请在本次体验中继续制作");
    return;
  }
  if (showMessage) showToast("进度已保存到这台设备");
}

function loadSavedWorks() {
  try {
    const saved = JSON.parse(localStorage.getItem(WORKS_STORAGE_KEY));
    return Array.isArray(saved) ? saved.filter((work) => work?.thumbnail).slice(0, 12) : [];
  } catch {
    return [];
  }
}

function saveWorks(works) {
  localStorage.setItem(WORKS_STORAGE_KEY, JSON.stringify(works));
  savedWorks = works;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>'"]/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "'": "&#39;",
    '"': "&quot;",
  })[character]);
}

function showExperienceView(view) {
  $("#completionCard").close();
  ["#paintErrorDialog", "#worksHistory"].forEach((selector) => {
    const overlay = $(selector);
    if (overlay) overlay.hidden = true;
  });
  if (view !== "storybook") {
    closeStorybookToc();
    stopStoryReading();
    storyTurnSound.pause();
    storyRequest += 1;
    storyAnimation?.cancel();
  }
  introScreen.hidden = true;
  introScreen.classList.remove("is-leaving");
  homeScene.hidden = view !== "home";
  if (view === "home") {
    playHomeMusic();
    preloadHomeGazeFrames();
    queueHomeGaze();
  } else {
    homeMusic.pause();
    setHomeMusicPanel(false);
  }
  workshopShell.hidden = view !== "workshop";
  storybookView.hidden = view !== "storybook";
  document.body.dataset.view = view;
  if (view === "workshop") {
    for (const [kind, sound] of Object.entries(craftSounds)) {
      if (!sound.src) sound.src = `assets/craft-${kind}.mp3`;
    }
    render();
  } else {
    for (const sound of Object.values(craftSounds)) sound.pause();
    setCraftPanel(false);
    if (activeCraft !== null) {
      leaveCraft();
      saveState();
    }
  }
  syncCraftMusic();
}

// The sequence runs from looking left to looking right. The middle frame is the poster.
const HOME_GAZE_CENTER = 5;
const homeGazeFrames = new Map();
const homeGazeMotion = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
let gazeFramesRequested = false;
let activeGazeFrame;
let targetGazeFrame = HOME_GAZE_CENTER;
let gazeFrameRequest = 0;

function updateHomeGaze() {
  gazeFrameRequest = 0;
  if (homeScene.hidden) return;
  const frame = homeGazeMotion.matches ? homeGazeFrames.get(targetGazeFrame) : undefined;
  if ((!frame && targetGazeFrame !== HOME_GAZE_CENTER && homeGazeMotion.matches) || frame === activeGazeFrame) return;
  if (activeGazeFrame) activeGazeFrame.hidden = true;
  if (frame) frame.hidden = false;
  activeGazeFrame = frame;
}

function queueHomeGaze() {
  if (!gazeFrameRequest) gazeFrameRequest = requestAnimationFrame(updateHomeGaze);
}

function preloadHomeGazeFrames() {
  if (homeScene.hidden || !homeGazeMotion.matches || gazeFramesRequested) return;
  gazeFramesRequested = true;
  for (const index of [0, 10, 3, 7, 1, 9, 4, 6, 2, 8]) {
    const frame = new Image();
    frame.className = homeGazePoster.className;
    frame.alt = "";
    frame.hidden = true;
    frame.fetchPriority = "low";
    frame.src = `assets/home-look-${index}.webp`;
    frame.decode().then(() => {
      homeGazePoster.after(frame);
      homeGazeFrames.set(index, frame);
      if (targetGazeFrame === index) queueHomeGaze();
    }).catch(() => {});
  }
}

homeScene.addEventListener("pointermove", (event) => {
  if (event.pointerType !== "mouse" || !homeGazeMotion.matches) return;
  const index = Math.round(Math.max(0, Math.min(1, event.clientX / Math.max(1, innerWidth - 1))) * 10);
  if (index === targetGazeFrame) return;
  targetGazeFrame = index;
  queueHomeGaze();
}, { passive: true });
homeGazeMotion.addEventListener("change", () => {
  preloadHomeGazeFrames();
  queueHomeGaze();
});

function playHomeMusic() {
  if (homeMusicVolume.valueAsNumber > 0 && homeMusic.paused) homeMusic.play().catch(() => {});
}

function setHomeMusicPanel(open) {
  homeMusicPanel.hidden = !open;
  homeMusicButton.setAttribute("aria-expanded", String(open));
}

function updateHomeMusicVolume() {
  const volume = homeMusicVolume.valueAsNumber;
  homeMusic.volume = volume / 100;
  homeMusic.muted = volume === 0;
  $("#homeMusicValue").value = `${volume}%`;
  homeMusicVolume.setAttribute("aria-valuetext", `${volume}%`);
  if (!homeScene.hidden) playHomeMusic();
}

homeMusicButton.addEventListener("click", () => {
  setHomeMusicPanel(homeMusicPanel.hidden);
  if (!homeMusicPanel.hidden) homeMusicVolume.focus();
  playHomeMusic();
});
homeMusicVolume.addEventListener("input", updateHomeMusicVolume);
document.addEventListener("click", (event) => {
  if (!homeMusicPanel.hidden && !event.target.closest("#homeMusicControls")) setHomeMusicPanel(false);
});
updateHomeMusicVolume();

function enterHomeFromIntro() {
  if (introScreen.classList.contains("is-leaving")) return;
  homeScene.hidden = false;
  playHomeMusic();
  document.body.dataset.view = "home";
  introScreen.classList.add("is-leaving");
  window.setTimeout(() => {
    introScreen.hidden = true;
    introScreen.classList.remove("is-leaving");
    $("#openStorybook").focus();
    if (!homeScene.hidden) preloadHomeGazeFrames();
  }, 760);
}

function applyStoryPage(image) {
  const page = STORY_PAGES[storyPageIndex];
  const currentImage = $("#storybookImage");
  if (image !== currentImage) {
    image.id = "storybookImage";
    currentImage.replaceWith(image);
  }
  image.alt = `${page.title}绘本插图`;
  $("#storybookPage").hidden = false;
  $("#storybookCounter").textContent = `${storyPageIndex + 1} / ${STORY_PAGES.length}`;
}

function isStoryPage(index) {
  return Number.isInteger(index) && index >= 0 && index < STORY_PAGES.length;
}

function saveStoryProgress(index) {
  storyResumeIndex = index;
  storyReadPages.add(index);
  storyFinished = storyReadPages.size === STORY_PAGES.length;
  try {
    localStorage.setItem(STORY_PROGRESS_KEY, JSON.stringify({ last: index, read: [...storyReadPages] }));
    if (storyFinished) localStorage.setItem(STORY_READ_KEY, "true");
  } catch (_) {
    // Keep the progress in memory when local storage is unavailable.
  }
}

function updateStoryEntry() {
  const resume = !storyFinished && storyResumeIndex !== null;
  homeScene.dataset.reading = storyFinished ? "complete" : resume ? "in-progress" : "new";
  $("#storyEntryLabel").textContent = storyFinished ? "再次阅读" : resume ? "继续阅读" : "翻阅绘本";
  $("#storyEntryDetail").textContent = resume ? `上次读到第 ${storyResumeIndex + 1} 页` : "读一读大阿福的故事";
  $("#workshopEntryDetail").textContent = storyFinished ? "亲手制作大阿福" : "读完故事就能制作哦";
}

function renderStoryProgress() {
  const remaining = STORY_PAGES.length - storyReadPages.size;
  $("#storybookReadCount").textContent = `已读 ${storyReadPages.size} / ${STORY_PAGES.length}`;
  $("#storybookDots").querySelectorAll("[data-story-page]").forEach((button, index) => {
    const read = storyReadPages.has(index);
    button.dataset.read = String(read);
    button.querySelector(".storybook-toc-state").textContent = read ? "✓ 已读" : "未读";
    button.classList.toggle("active", index === storyPageIndex);
    if (index === storyPageIndex) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  });
  const needsCatchUp = remaining > 0 && storyReadPages.has(STORY_PAGES.length - 1) && storyPageIndex >= 0;
  $("#storybookProgress").hidden = !needsCatchUp;
  $("#storybookProgressMessage").textContent = needsCatchUp ? `还有 ${remaining} 页故事没看哦` : "";
  $("#storybookCatchUp").hidden = !needsCatchUp;
  updateStoryEntry();
}

function applyStoryNavigation() {
  $("#storybookPrev").disabled = storyTargetIndex <= 0;
  const settling = storyPageIndex < 0 || storyTargetIndex !== storyPageIndex || Boolean(storyAnimation);
  const canFinish = !settling && storyFinished && storyPageIndex === storyFinishPage;
  storybookNext.disabled = storyPageIndex < 0 || storyTargetIndex === STORY_PAGES.length - 1;
  storybookNext.hidden = canFinish;
  $("#storybookFinish").hidden = !canFinish;
  const hasAudio = Boolean(STORY_PAGES[storyPageIndex]?.audio);
  storybookListen.disabled = settling || !hasAudio;
  if (!settling) $("#storybookListenLabel").textContent = hasAudio ? "朗读本页" : "暂无朗读";
  $("#storybookCatchUp").disabled = settling;
}

$("#storybookDots").innerHTML = STORY_PAGES.map((page, index) => (
  `<button class="storybook-toc-item" data-story-page="${index}" type="button">
    <span>${String(index + 1).padStart(2, "0")}</span><b>${page.title}</b><span class="storybook-toc-state"></span>
  </button>`
)).join("");
updateStoryEntry();

function showStoryPlayback(state = "stopped") {
  const playing = state === "playing";
  $("#storybookListenLabel").textContent = playing ? "暂停朗读" : state === "paused" ? "继续朗读" : "朗读本页";
  storybookListen.classList.toggle("is-playing", playing);
  $("[data-story-speaker]").hidden = playing;
  $("[data-story-pause]").hidden = !playing;
}

function stopStoryReading() {
  storyPlayRequest += 1;
  storybookAudio.pause();
  if (storyAudioIndex !== -1) storybookAudio.currentTime = 0;
  storyAudioIndex = -1;
  showStoryPlayback();
}

async function toggleStoryReading() {
  const request = ++storyPlayRequest;
  $("#storybookStatus").textContent = "";
  if (!storybookAudio.paused) {
    storybookAudio.pause();
    showStoryPlayback("paused");
    return;
  }
  if (storyAudioIndex !== storyPageIndex) {
    storyAudioIndex = storyPageIndex;
    storybookAudio.src = STORY_PAGES[storyPageIndex].audio;
  }
  try {
    await storybookAudio.play();
    if (request === storyPlayRequest) showStoryPlayback("playing");
  } catch (_) {
    if (request !== storyPlayRequest) return;
    stopStoryReading();
    $("#storybookStatus").textContent = "朗读暂时播不出来，请再点一次。";
  }
}

function showStoryInvite() {
  if (!storyFinished || storyCompleteDialog.open || storybookView.hidden) return;
  stopStoryReading();
  closeStorybookToc();
  storyCompleteDialog.returnValue = "";
  storyCompleteDialog.showModal();
}

function closeStorybookToc() {
  $("#storybookToc").hidden = true;
  $("#storybookTocButton").setAttribute("aria-expanded", "false");
}

function copyStorySpread(page) {
  const copy = page.cloneNode(true);
  copy.removeAttribute("id");
  copy.querySelectorAll("[id]").forEach((element) => element.removeAttribute("id"));
  return copy;
}

function animateStoryTurn(page, previous, forward) {
  const turn = document.createElement("div");
  turn.className = `storybook-turn ${forward ? "is-forward" : "is-backward"}`;
  turn.setAttribute("aria-hidden", "true");
  turn.innerHTML = `
    <div class="storybook-turn-rest"></div>
    <div class="storybook-turn-leaf">
      <div class="storybook-turn-face storybook-turn-front"></div>
      <div class="storybook-turn-face storybook-turn-back"></div>
    </div>`;
  turn.querySelector(".storybook-turn-rest").append(previous);
  turn.querySelector(".storybook-turn-front").append(previous.cloneNode(true));
  turn.querySelector(".storybook-turn-back").append(copyStorySpread(page));
  page.after(turn);

  const leaf = turn.querySelector(".storybook-turn-leaf");
  const animation = leaf.animate([
    { transform: "rotateY(0deg)" },
    { transform: `rotateY(${forward ? -180 : 180}deg)` },
  ], { duration: 420, easing: "cubic-bezier(.44,.10,.31,1)", fill: "forwards" });
  storyAnimation = animation;
  function cleanUp() {
    turn.remove();
    if (storyAnimation === animation) storyAnimation = undefined;
  }
  animation.finished.then(cleanUp, cleanUp);
  return animation.finished;
}

async function turnStoryPage(nextPage, { resume = false } = {}) {
  if (!isStoryPage(nextPage) || nextPage === storyTargetIndex) return;
  const request = ++storyRequest;
  const status = $("#storybookStatus");
  const loading = $("#storybookLoading");
  const retry = $("#storybookRetry");
  const resumeNote = $("#storybookResume");
  stopStoryReading();
  storyTargetIndex = nextPage;
  status.textContent = "";
  retry.hidden = true;
  resumeNote.hidden = true;
  applyStoryNavigation();
  if (nextPage === storyPageIndex) return;

  const message = `正在打开第 ${nextPage + 1} 页…`;
  loading.hidden = storyPageIndex >= 0;
  loading.textContent = message;
  const waiting = setTimeout(() => {
    if (request === storyRequest && storyPageIndex >= 0) status.textContent = message;
  }, 350);
  const image = await preloadStoryImage(nextPage);
  clearTimeout(waiting);
  if (request !== storyRequest) return;
  loading.hidden = true;
  status.textContent = "";
  if (!image) {
    storyTargetIndex = storyPageIndex;
    applyStoryNavigation();
    loading.textContent = `第 ${nextPage + 1} 页还没打开`;
    loading.hidden = storyPageIndex >= 0;
    retry.textContent = `重新加载第 ${nextPage + 1} 页`;
    retry.hidden = false;
    retry.onclick = () => turnStoryPage(nextPage, { resume });
    return;
  }

  await storyAnimation?.finished.catch(() => {});
  if (request !== storyRequest) return;

  const page = $("#storybookPage");
  const forward = nextPage > storyPageIndex;
  const turning = storyPageIndex >= 0;
  const motion = turning && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const previous = motion ? copyStorySpread(page) : null;
  storyPageIndex = nextPage;
  applyStoryPage(image);
  resumeNote.hidden = !resume;
  if (resume) resumeNote.textContent = `接着上次读 · 第 ${nextPage + 1} 页`;
  renderStoryProgress();
  preloadAdjacentStoryPages();
  if (turning && !document.hidden && craftEffects.valueAsNumber > 0) {
    storyTurnSound.volume = .25 * craftEffects.valueAsNumber / 100;
    storyTurnSound.currentTime = 0;
    storyTurnSound.play().catch(() => {});
  }
  if (previous) {
    const animation = animateStoryTurn(page, previous, forward);
    applyStoryNavigation();
    try {
      await animation;
    } catch (_) {
      return;
    }
  }
  if (storybookView.hidden || storyPageIndex !== nextPage) return;
  const wasFinished = storyFinished;
  saveStoryProgress(nextPage);
  renderStoryProgress();
  const onLastPage = nextPage === STORY_PAGES.length - 1;
  storyFinishPage = storyFinished && (!wasFinished || onLastPage) ? nextPage : -1;
  applyStoryNavigation();
  if (image.src.endsWith(STORY_PAGES[nextPage].lite) &&
      image.naturalWidth < $("#storybookBook").clientWidth * devicePixelRatio && !navigator.connection?.saveData) {
    setTimeout(async () => {
      if (request !== storyRequest) return;
      const source = STORY_PAGES[nextPage].image;
      const full = await loadStoryImage(source, "low");
      if (!full || request !== storyRequest) return;
      storyImagePreloads.set(source, Promise.resolve(full));
      applyStoryPage(full);
    }, 1200);
  }
}

function preloadAdjacentStoryPages() {
  const adjacent = STORY_PAGES.slice(Math.max(0, storyPageIndex - 2), storyPageIndex + 3);
  for (const source of storyImagePreloads.keys()) {
    if (!adjacent.some((page) => page.image === source)) storyImagePreloads.delete(source);
  }
  for (const index of [storyPageIndex + 1, storyPageIndex + 2, storyPageIndex - 1]) {
    if (isStoryPage(index)) preloadStoryImage(index);
  }
}

function renderWorksHistory() {
  const grid = $("#worksHistoryGrid");
  if (!savedWorks.length) {
    grid.innerHTML = '<div class="works-history-empty"><span>泥</span><h3>还没有保存的作品</h3><p>完成上色后点击“保存我的作品卡”，大阿福就会出现在这里。</p></div>';
    return;
  }
  grid.innerHTML = savedWorks.map((work) => {
    const date = new Date(work.createdAt);
    const dateLabel = Number.isNaN(date.getTime()) ? "已保存" : date.toLocaleString("zh-CN", {
      year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit",
    });
    return `<article class="works-history-card">
      <img src="${work.thumbnail}" alt="${escapeHtml(work.name)}的大阿福作品" />
      <div class="works-history-copy">
        <time datetime="${escapeHtml(work.createdAt)}">${escapeHtml(dateLabel)}</time>
        <h3>${escapeHtml(work.name)}</h3>
        <p>${escapeHtml(work.wish)}</p>
        <small>制作者 · ${escapeHtml(work.maker)}</small>
      </div>
    </article>`;
  }).join("");
}

const award = $("#completionCard");
const artwork = $("#completionFigure");
let awardTimer;
let awardSoundTimer;
let awardId;

async function showAward() {
  const next = $("#nextButton");
  if (next.disabled || award.open) return;
  next.disabled = true;
  const project = state;
  try {
    const sources = [stages[4].image, ...Array.from(paintAssetLayers.querySelectorAll("img"), image => image.src)];
    const layers = await Promise.all(sources.map(loadPaintImage));
    if (state !== project || state.stage !== 4 || workshopShell.hidden) return;
    const ctx = artwork.getContext("2d");
    ctx.clearRect(0, 0, artwork.width, artwork.height);
    for (const image of layers) ctx.drawImage(image, 0, 0, artwork.width, artwork.height);
    const now = new Date();
    awardId = String(now.getTime());
    $("#workDate").dateTime = now.toISOString();
    $("#workDate").textContent = now.toLocaleDateString("zh-CN", { year: "numeric", month: "long", day: "numeric" });
    $("#awardStatus").textContent = "";
    const from = stageImage.getBoundingClientRect();
    award.classList.add("celebrating");
    award.showModal();
    syncCraftMusic();
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    awardSoundTimer = setTimeout(() => {
      if (award.open) playCraftSound("award");
    }, reduced ? 0 : 500);
    if (!reduced) {
      const to = artwork.getBoundingClientRect();
      artwork.animate([
        { transform: `translate(${from.x + from.width/2 - to.x - to.width/2}px,${from.y + from.height/2 - to.y - to.height/2}px) scale(${from.width/to.width})` },
        { transform: "none" }
      ], { duration: 1200, easing: "ease-in-out" });
      for (let i = 0; i < 14; i++) {
        const star = document.createElement("i");
        const angle = i * Math.PI / 7;
        star.textContent = i % 3 ? "✦" : "✧";
        star.setAttribute("aria-hidden", "true");
        star.style.cssText = `left:${46 + Math.cos(angle)*55}%;top:${46 + Math.sin(angle)*50}%;animation-delay:${.45 + i%4*.15}s;font-size:${18+i%4*6}px`;
        artwork.after(star);
      }
    }
    awardTimer = setTimeout(() => {
      award.querySelectorAll("i").forEach(star => star.remove());
      award.classList.remove("celebrating");
      $("#closeCompletion").focus({ preventScroll: true });
    }, reduced ? 600 : 3400);
  } catch (error) {
    console.error(error);
    showToast("作品暂时没能显示，请再试一次");
  } finally {
    next.disabled = false;
  }
}

function downloadCertificate(name, maker) {
  const canvas = document.createElement("canvas");
  canvas.width = 1800;
  canvas.height = 1060;
  const ctx = canvas.getContext("2d");
  ctx.scale(2, 2);
  ctx.fillStyle = "#fff6df";
  ctx.fillRect(0, 0, 900, 530);
  ctx.strokeStyle = "#b27635";
  for (const m of [12, 16, 25]) ctx.strokeRect(m, m, 900 - 2*m, 530 - 2*m);
  ctx.drawImage(artwork, 60, 83, 290, 362);
  ctx.textAlign = "center";
  function print(text, y, size, x = 612, ink = "#662d1a") {
    ctx.fillStyle = ink;
    ctx.font = `bold ${size}px KaiTi, serif`;
    ctx.fillText(text, x, y, 445);
  }
  print("━　作品证书　━", 94, 18);
  print($("#awardTitle").textContent, 155, 40, 612, "#a12e18");
  print("恭喜你！你用自己的双手，", 212, 21);
  print("做出了属于你的惠山泥人大阿福。", 248, 21);
  [name, maker, $("#workDate").textContent].forEach((value, i) => {
    const y = 315 + i * 57;
    print(["作品名称", "小小制作者", "制作日期"][i], y, 20, 450);
    print(value, y, 22, 682);
    ctx.fillRect(538, y + 10, 286, 1);
  });
  ctx.strokeStyle = "#b33722";
  ctx.strokeRect(307, 390, 62, 62);
  print("惠山", 416, 24, 338, "#b33722");
  print("泥人", 444, 24, 338, "#b33722");
  const link = document.createElement("a");
  link.download = name + "-大阿福作品证书.png";
  link.href = canvas.toDataURL();
  link.click();
}

function snapshot() {
  const serialized = JSON.stringify(state);
  if (history.at(-1) === serialized) return;
  history.push(serialized);
}

function updateState(mutator) {
  const previousStage = state.stage;
  snapshot();
  mutator();
  if (state.stage !== previousStage) history = [];
  saveState();
  render();
}

function restartProject() {
  leaveCraft();
  state = structuredClone(defaultState);
  history = [];
  $("#completionCard").close();
  ["#paintErrorDialog", "#worksHistory"].forEach((selector) => {
    $(selector).hidden = true;
  });
  saveState();
  render();
}

function currentStage() { return stages[state.stage]; }

function normalizePaintState() {
  state.paintAreas = Object.fromEntries(Object.entries(paintParts).map(([part, config]) => {
    const savedAsset = part === "head" && state.paintAreas?.[part] === "新建文件夹/脸部.png"
      ? config.variants[0].asset
      : state.paintAreas?.[part];
    const validAsset = config.variants.some((variant) => variant.asset === savedAsset)
      || (part === "clothes" && savedAsset === CLOTHES_MASK_ASSET);
    return [part, validAsset ? savedAsset : ""];
  }));
  state.paintSelections = Object.fromEntries(Object.entries(paintParts).map(([part, config]) => {
    const savedAsset = part === "head" && state.paintSelections?.[part] === "新建文件夹/脸部.png"
      ? config.variants[0].asset
      : state.paintSelections?.[part];
    return [part, config.variants.some((variant) => variant.asset === savedAsset) ? savedAsset : config.variants[0].asset];
  }));
  if (!paintParts[state.selectedPaintPart]) state.selectedPaintPart = "head";
  if (!paintPatterns.some((pattern) => pattern.asset === state.paintPattern)) state.paintPattern = "";
  if (!/^#[0-9a-f]{6}$/i.test(state.clothesColor || "")) state.clothesColor = defaultState.clothesColor;
  const paintedCount = Object.values(state.paintAreas).filter(Boolean).length;
  state.progress[4] = paintedCount * 20 + (state.paintPattern ? 20 : 0);
}

async function loadPaintImage(source) {
  const image = new Image();
  let timeout;
  image.src = location.protocol === "file:" ? (window.paintLocalAssets?.[source] || source) : source;
  try {
    await Promise.race([
      image.decode(),
      new Promise((_, reject) => {
        timeout = setTimeout(() => {
          image.removeAttribute("src");
          reject(new Error(`上色素材加载超时：${source}`));
        }, 8000);
      }),
    ]);
    return image;
  } finally {
    clearTimeout(timeout);
  }
}

function hexToRgb(color) {
  return {
    red: parseInt(color.slice(1, 3), 16),
    green: parseInt(color.slice(3, 5), 16),
    blue: parseInt(color.slice(5, 7), 16),
  };
}

async function prepareClothesTint(color) {
  if (!clothesMaskPixels) {
    const image = await loadPaintImage(CLOTHES_MASK_SOURCE);
    const mask = document.createElement("canvas");
    mask.width = clothesMaskWidth = image.naturalWidth;
    mask.height = clothesMaskHeight = image.naturalHeight;
    const context = mask.getContext("2d", { willReadFrequently: true });
    context.drawImage(image, 0, 0);
    clothesMaskPixels = context.getImageData(0, 0, mask.width, mask.height).data;
  }
  const canvas = document.createElement("canvas");
  canvas.width = clothesMaskWidth;
  canvas.height = clothesMaskHeight;
  const context = canvas.getContext("2d");
  const pixels = new ImageData(new Uint8ClampedArray(clothesMaskPixels), clothesMaskWidth, clothesMaskHeight);
  const tint = hexToRgb(color);
  for (let pixel = 0; pixel < pixels.data.length; pixel += 4) {
    if (pixels.data[pixel + 3] < 24) continue;
    const luminance = pixels.data[pixel] * .2126 + pixels.data[pixel + 1] * .7152 + pixels.data[pixel + 2] * .0722;
    const shade = Math.max(.2, Math.min(1.22, luminance / 185));
    pixels.data[pixel] = Math.min(255, Math.round(tint.red * shade));
    pixels.data[pixel + 1] = Math.min(255, Math.round(tint.green * shade));
    pixels.data[pixel + 2] = Math.min(255, Math.round(tint.blue * shade));
  }
  context.putImageData(pixels, 0, 0);
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("无法生成衣服颜色");
  if (clothesTintUrl) URL.revokeObjectURL(clothesTintUrl);
  clothesTintUrl = URL.createObjectURL(blob);
  paintPreparedAssets[CLOTHES_MASK_ASSET] = clothesTintUrl;
}

async function preparePaintAssets() {
  try {
    if (location.protocol === "file:" && !window.paintLocalAssets) {
      await new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = "paint-local-assets.js";
        script.onload = resolve;
        script.onerror = reject;
        document.head.append(script);
      });
    }
    const masks = Object.entries(PAINT_MASK_ASSETS).map(async ([part, source]) => {
      if (paintHitMasks[part]) return;
      const image = await loadPaintImage(source);
      const canvas = document.createElement("canvas");
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      const context = canvas.getContext("2d", { willReadFrequently: true });
      context.drawImage(image, 0, 0);
      const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
      const alpha = new Uint8ClampedArray(canvas.width * canvas.height);
      for (let pixel = 3, index = 0; pixel < pixels.length; pixel += 4, index += 1) {
        alpha[index] = pixels[pixel];
      }
      paintHitMasks[part] = { width: canvas.width, height: canvas.height, alpha };
    });
    await Promise.all([loadPaintImage(stages[4].image), ...masks]);
    if (state.paintAreas.clothes === CLOTHES_MASK_ASSET) await prepareClothesTint(state.clothesColor);
  } catch (error) {
    console.error(error);
    paintAssetsFailed = true;
    if (state.stage === 4) renderOptions();
    return;
  }
  paintAssetsReady = true;
  if (state.stage === 4) {
    if (stageImage.complete && !stageImage.naturalWidth) stageImage.src = stages[4].image;
    render();
  }
}

function ensurePaintAssets() {
  if (paintAssetsReady) return Promise.resolve();
  if (!paintAssetsFailed && !paintAssetsPromise) {
    paintAssetsPromise = preparePaintAssets().finally(() => {
      if (!paintAssetsReady) paintAssetsPromise = null;
    });
  }
  return paintAssetsPromise;
}

function renderOptions() {
  if (state.stage !== 4) return;
  const group = $("#optionGroup");
  const hint = $("#paintHint");
  if (paintAssetsFailed) {
    hint.textContent = "上色素材加载失败";
    group.innerHTML = '<button type="button" data-retry-paint>重新加载</button>';
    return;
  }

  const colorsComplete = Object.values(state.paintAreas).every(Boolean);
  hint.textContent = "把颜色拖到对应部位";
  if (!paintAssetsReady) hint.textContent = "正在准备颜料…";
  else if (state.paintPattern) hint.textContent = "大阿福穿好新衣啦！";
  else if (colorsComplete) hint.textContent = "把纹样拖到衣服上吧！";

  const rows = Object.entries(paintParts).map(([part, config]) => {
    const selected = state.paintAreas[part];
    const swatches = config.variants.map(({ asset, color, colorLabel }) => {
      return `<button class="paint-direct-swatch" type="button" data-paint-swatch="${part}" data-paint-asset="${asset}"
        style="--swatch:${color}" aria-label="按住拖动${colorLabel}到${config.label}" title="${colorLabel}"
        aria-pressed="${selected === asset}" ${paintAssetsReady ? "" : "disabled"}>
        <i class="paint-color-dot"></i><span>${colorLabel}</span>
      </button>`;
    });
    if (part === "clothes") {
      swatches.push(`<label class="clothes-palette-control ${selected === CLOTHES_MASK_ASSET ? "applied" : ""}" style="--swatch:${state.clothesColor}" title="自定义衣服颜色">
        <input type="color" value="${state.clothesColor}" data-clothes-palette aria-label="自定义衣服颜色" ${paintAssetsReady ? "" : "disabled"} />
        <span>自选</span>
      </label>`);
    }
    return `<div class="paint-direct-row ${selected ? "done" : ""}">
      <b>${config.label}</b>
      <div class="paint-direct-colors">${swatches.join("")}</div>
    </div>`;
  });
  const patterns = paintPatterns.map(({ asset, label }) => `
    <button class="paint-direct-swatch" type="button" data-pattern-swatch data-pattern-asset="${asset}"
      aria-label="按住拖动${label}到衣服" title="${label}"
      aria-pressed="${state.paintPattern === asset}" ${paintAssetsReady && colorsComplete ? "" : "disabled"}>
      <i class="pattern-preview" style="background-image:url('${paintPreparedAssets[asset]}')" aria-hidden="true"></i><span>${label}</span>
    </button>`);
  group.innerHTML = rows.join("") + `
    <div class="paint-direct-row patterns">
      <b>纹样${colorsComplete ? "" : '<span class="lock"> · 待解锁</span>'}</b>
      <div class="paint-direct-colors">${patterns.join("")}</div>
      ${colorsComplete ? "" : "<small>四个部位上色后解锁</small>"}
    </div>`;
}

function renderPaintRegions() {
  const active = state.stage === 4;
  paintAssetLayers.hidden = !active;
  paintAssetLayers.classList.toggle("assets-ready", paintAssetsReady);
  figureWrap.classList.toggle("painting-size", active);
  if (!active) return;

  paintAssetLayers.querySelectorAll("[data-paint-layer]").forEach((layer) => {
    const part = layer.dataset.paintLayer;
    const asset = state.paintAreas[part];
    const preparedAsset = paintPreparedAssets[asset];
    const image = layer.querySelector("img");
    if (preparedAsset && image.getAttribute("src") !== preparedAsset) image.src = preparedAsset;
    layer.classList.toggle("visible", Boolean(preparedAsset));
  });
  const patternLayer = paintAssetLayers.querySelector("[data-paint-pattern-layer]");
  const preparedPattern = paintPreparedAssets[state.paintPattern];
  const patternImage = patternLayer.querySelector("img");
  if (preparedPattern && patternImage.getAttribute("src") !== preparedPattern) patternImage.src = preparedPattern;
  patternLayer.classList.toggle("visible", Boolean(state.paintPattern));
}

const craft = $("#craft");
const craftNext = $("#craft .next");
const craftRestart = $("#craft .restart");
const craftPanels = [...craft.querySelectorAll(".craft-step")];
const craftSteps = [createKneading, createMolding, createTrimming, createDrying]
  .map((create, index) => create(craftPanels[index]));
let activeCraft = null;
setupPaintLesson($("#afu-paint-class"));

function loadCraftImages(panel, priority = "auto") {
  for (const image of panel.querySelectorAll("[data-src]")) {
    image.fetchPriority = priority;
    image.setAttribute(image.localName === "image" ? "href" : "src", image.dataset.src);
    image.removeAttribute("data-src");
  }
}

const craftSounds = {
  success: new Audio(), error: new Audio(), award: new Audio(),
  knead: new Audio(), scrape: new Audio(), wind: new Audio(),
};
const craftLevels = { success: .38, error: .27, award: .42, knead: 1, scrape: .4, wind: .22 };
const craftEffects = $("#craftEffectsLevel");
const craftMusic = $("#craftMusicLevel");
const craftPanel = $("#craftSoundPanel");
const soundButton = $("#soundButton");
const craftTune = [64,67,69,0,72,69,67,64,62,0,64,67,62,0,60,0,57,60,64,67,69,0,67,64,62,64,60,57,55,0,60,0];
let musicContext, musicGain, musicTimer;
let musicBeat = 0;

function playCraftBeat() {
  const t = musicContext.currentTime + .01;
  function pluck(note, amplitude, duration) {
    for (const [harmonic, strength] of [[1, 1], [2, .26], [3, .09]]) {
      const osc = musicContext.createOscillator();
      const gain = musicContext.createGain();
      osc.frequency.value = 440 * 2 ** ((note - 69) / 12) * harmonic;
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(amplitude * strength, t + .018);
      gain.gain.exponentialRampToValueAtTime(.00001, t + duration / Math.sqrt(harmonic));
      osc.connect(gain).connect(musicGain);
      osc.start(t);
      osc.stop(t + duration);
    }
  }
  if (musicBeat % 4 === 0) pluck([48,45,43,48,45,41,43,48][musicBeat / 4], .14, 3.2);
  if (craftTune[musicBeat]) pluck(craftTune[musicBeat], .19, 2.2);
  musicBeat = (musicBeat + 1) % craftTune.length;
}

function syncCraftMusic() {
  const volume = workshopShell.hidden || document.hidden || award.open ? 0 : craftMusic.valueAsNumber / 100;
  if (!volume) {
    clearInterval(musicTimer);
    musicTimer = null;
    if (musicGain) musicGain.gain.setTargetAtTime(0, musicContext.currentTime, .04);
    return;
  }
  if (!window.AudioContext) return;
  if (!musicContext) {
    musicContext = new AudioContext();
    musicGain = musicContext.createGain();
    musicGain.gain.value = 0;
    musicGain.connect(musicContext.destination);
  }
  if (musicContext.state === "suspended") musicContext.resume().catch(() => {});
  musicGain.gain.setTargetAtTime(volume, musicContext.currentTime, .025);
  if (!musicTimer) {
    playCraftBeat();
    musicTimer = setInterval(playCraftBeat, 430);
  }
}

function setEffectLevel(kind, envelope = 1) {
  const sound = craftSounds[kind];
  sound.envelope = envelope;
  sound.volume = craftLevels[kind] * envelope * (craftEffects.valueAsNumber / 100);
  sound.muted = craftEffects.valueAsNumber === 0;
}
craftSounds.knead.loop = craftSounds.scrape.loop = true;
let lastCraftError = -Infinity;

function playCraftSound(kind) {
  if (workshopShell.hidden || document.hidden) return;
  const sound = craftSounds[kind];
  if (kind === "error") {
    const now = performance.now();
    if (now - lastCraftError < 1000) return;
    lastCraftError = now;
  }
  sound.currentTime = 0;
  sound.play().catch(() => {});
}

let motionSound;
let motionIdle;
let motionFade;

function stopMotionSound() {
  clearTimeout(motionIdle);
  cancelAnimationFrame(motionFade);
  motionSound?.pause();
  motionSound = null;
}

function fadeMotionSound() {
  clearTimeout(motionIdle);
  if (!motionSound) return;
  cancelAnimationFrame(motionFade);
  const start = performance.now();
  const volume = motionSound.envelope;
  const kind = motionSound === craftSounds.knead ? "knead" : "scrape";
  function fade(now) {
    setEffectLevel(kind, volume * (1 - Math.min(1, Math.max(0, now - start) / 85)));
    if (motionSound.envelope > 0) motionFade = requestAnimationFrame(fade);
    else stopMotionSound();
  }
  motionFade = requestAnimationFrame(fade);
}

function playMotionSound(kind) {
  if (document.hidden || workshopShell.hidden) return;
  const sound = craftSounds[kind];
  if (motionSound !== sound) stopMotionSound();
  motionSound = sound;
  clearTimeout(motionIdle);
  cancelAnimationFrame(motionFade);
  setEffectLevel(kind);
  if (sound.paused) sound.play().catch(() => {});
  motionIdle = setTimeout(fadeMotionSound, 130);
}

document.addEventListener("visibilitychange", () => {
  syncCraftMusic();
  if (document.hidden) stopMotionSound();
});

function leaveCraft() {
  if (activeCraft === null) return;
  craftSteps[activeCraft].leave();
  stopMotionSound();
  craftPanels[activeCraft].hidden = true;
  activeCraft = null;
}

function showCraft(index) {
  const painting = index === 4;
  $("#afu-paint").hidden = !painting;
  craftNext.parentElement.hidden = painting;
  if (activeCraft === index) return;
  $("#craft header span").textContent = "第" + "一二三四五"[index] + "步";
  $("#craft h2").textContent = stages[index].name;
  $("#craft ol").innerHTML = stages.map(({ name }, i) => {
    const label = `<b>${i < index ? "✓" : i + 1}</b>${name}`;
    if (i < index) return `<li><button type="button" data-stage="${i}">${label}</button></li>`;
    return `<li ${i === index ? 'aria-current="step"' : ""}>${label}</li>`;
  }).join("");
  if (painting) return;
  activeCraft = index;
  const panel = craftPanels[index];
  loadCraftImages(panel);
  panel.hidden = false;
  craftRestart.onclick = craftSteps[index].restart;
  craftSteps[index].enter();
  if (index === 3) ensurePaintAssets();
  else loadCraftImages(craftPanels[index + 1], "low");
}

function render() {
  if (activeCraft !== state.stage) leaveCraft();
  showCraft(state.stage);
  if (state.stage !== 4) return;

  normalizePaintState();
  const stage = currentStage();
  const progress = state.progress[4];
  $("#progressBar").style.width = `${progress}%`;
  $("#progressBar").parentElement.setAttribute("aria-valuenow", progress);
  $("#progressText").textContent = `${progress}%`;
  $("#nextButton").classList.toggle("ready", progress === 100 && paintAssetsReady);
  $("#undoButton").disabled = history.length === 0;
  if (stageImage.getAttribute("src") !== stage.image) stageImage.src = stage.image;
  stageImage.alt = "上色阶段的惠山泥人制作素材";
  figureWrap.classList.toggle("active", progress > 0 && progress < 100);
  paintWash.classList.remove("is-on");
  figurePattern.textContent = state.pattern.replace("纹", "");
  figurePattern.classList.remove("is-on");
  figurePattern.style.setProperty("--pattern-color", state.color);
  figureProp.textContent = state.prop === "小灯笼" ? "🏮" : state.prop === "莲花" ? "✿" : "结";
  figureProp.classList.remove("is-on");
  eyePoint.hidden = true;
  renderPaintRegions();
  renderOptions();
  if (!workshopShell.hidden) ensurePaintAssets();
}

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
}

function completeCurrentStage() {
  if (state.stage < 4) {
    if (!craftNext.disabled) updateState(() => { state.stage += 1; });
    return;
  }
  if (!paintAssetsReady || paintDropPending) return;
  if (state.progress[4] < 100) {
    const paintedCount = Object.values(state.paintAreas).filter(Boolean).length;
    showToast(paintedCount < 4 ? "请先完成脸部、衣服、怀抱物和裤鞋上色" : "请最后选择一个纹样并拖到衣服区域");
    return;
  }
  showAward();
}

function goPrevious() {
  if (state.stage === 0) { showToast("已经是第一步了"); return; }
  updateState(() => { state.stage -= 1; });
}

function revisitStage(event) {
  const button = event.target.closest("[data-stage]");
  if (!button) return;
  updateState(() => { state.stage = Number(button.dataset.stage); });
}

$("#craft ol").addEventListener("click", revisitStage);
craftNext.addEventListener("click", completeCurrentStage);
$("#nextButton").addEventListener("click", completeCurrentStage);
$("#prevButton").addEventListener("click", goPrevious);
introScreen.addEventListener("click", enterHomeFromIntro);
$("#openStorybook").addEventListener("click", () => {
  if (!storyTurnSound.src) storyTurnSound.src = "assets/story-turn.mp3";
  const resume = !storyFinished && storyResumeIndex !== null;
  storyPageIndex = -1;
  storyTargetIndex = -1;
  $("#storybookPage").hidden = true;
  $("#storybookCounter").textContent = "";
  $("#storybookResume").textContent = "";
  closeStorybookToc();
  showExperienceView("storybook");
  storybookView.scrollTop = 0;
  renderStoryProgress();
  turnStoryPage(resume ? storyResumeIndex : 0, { resume });
  $("#storybookHome").focus();
});
const storyRequiredDialog = $("#storyRequiredDialog");
$("#openWorkshop").addEventListener("click", () => {
  if (storyFinished) {
    showExperienceView("workshop");
    return;
  }
  storyRequiredDialog.returnValue = "";
  storyRequiredDialog.showModal();
});
storyRequiredDialog.addEventListener("close", () => {
  if (storyRequiredDialog.returnValue === "read") {
    $("#openStorybook").click();
  }
});
$("#storybookHome").addEventListener("click", () => {
  closeStorybookToc();
  showExperienceView("home");
  $("#openStorybook").focus();
});
$("#storybookPrev").addEventListener("click", () => turnStoryPage(storyTargetIndex - 1));
storybookNext.addEventListener("click", () => turnStoryPage(storyTargetIndex + 1));
$("#storybookFinish").addEventListener("click", showStoryInvite);
storybookListen.addEventListener("click", toggleStoryReading);
storybookAudio.addEventListener("ended", stopStoryReading);
$("#storybookCatchUp").addEventListener("click", async () => {
  closeStorybookToc();
  await turnStoryPage(STORY_PAGES.findIndex((_, index) => !storyReadPages.has(index)));
  if (!storybookView.hidden && !storyCompleteDialog.open) {
    const next = $("#storybookCatchUp");
    (next.hidden ? storybookListen : next).focus();
  }
});
storyCompleteDialog.addEventListener("close", () => {
  if (storyCompleteDialog.returnValue === "make") {
    showExperienceView("workshop");
    $("#homeButton").focus();
  } else if (storyCompleteDialog.returnValue === "later") {
    showExperienceView("home");
    $("#openWorkshop").focus();
  }
});
$("#storybookTocButton").addEventListener("click", () => {
  const toc = $("#storybookToc");
  toc.hidden = !toc.hidden;
  $("#storybookTocButton").setAttribute("aria-expanded", String(!toc.hidden));
  if (!toc.hidden) (toc.querySelector("[aria-current='page']") || toc.querySelector("button")).focus();
});
$("#storybookDots").addEventListener("click", (event) => {
  const dot = event.target.closest("[data-story-page]");
  if (!dot) return;
  closeStorybookToc();
  $("#storybookTocButton").focus();
  turnStoryPage(Number(dot.dataset.storyPage));
});
$("#saveButton").addEventListener("click", () => saveState(true));
$("#worksHistoryButton").addEventListener("click", () => {
  renderWorksHistory();
  $("#worksHistory").hidden = false;
});
$("#closeWorksHistory").addEventListener("click", () => {
  $("#worksHistory").hidden = true;
  $("#worksHistoryButton").focus();
});
const remakeDialog = $("#storyCompleteDialog").cloneNode(true);
remakeDialog.id = "remakeDialog";
remakeDialog.querySelectorAll("[id]").forEach((element) => {
  const oldId = element.id;
  const newId = `remake-${oldId}`;
  element.id = newId;
  remakeDialog.querySelectorAll("*").forEach((child) => {
    for (const attribute of [...child.attributes]) {
      const value = attribute.value.replaceAll(`url(#${oldId})`, `url(#${newId})`);
      child.setAttribute(attribute.name, value === `#${oldId}` ? `#${newId}` : value);
    }
  });
});
remakeDialog.removeAttribute("aria-labelledby");
remakeDialog.removeAttribute("aria-describedby");
remakeDialog.setAttribute("aria-label", "想重新制作吗？");
remakeDialog.querySelector("h2").textContent = "想重新制作吗？";
const remakeMessage = remakeDialog.querySelector(".heading").nextElementSibling;
remakeMessage.innerHTML = "<p>小朋友，重新制作就要从揉泥开始啦，</p><p>之前的制作进度也会清空哦！</p>";
const remakeButtons = remakeDialog.querySelectorAll("form button");
remakeButtons[0].textContent = "继续制作";
remakeButtons[0].value = "continue";
remakeButtons[0].autofocus = true;
remakeButtons[1].textContent = "从头开始";
remakeButtons[1].value = "make";
remakeButtons[1].autofocus = false;
document.body.append(remakeDialog);
$("#resetButton").addEventListener("click", () => { remakeDialog.returnValue = ""; remakeDialog.showModal(); });
remakeDialog.addEventListener("close", () => {
  if (remakeDialog.returnValue === "make") restartProject();
  $("#resetButton").focus();
});
$("#homeButton").addEventListener("click", () => showExperienceView("home"));
function setCraftPanel(open) {
  craftPanel.hidden = !open;
  soundButton.setAttribute("aria-expanded", String(open));
}

soundButton.addEventListener("click", () => setCraftPanel(craftPanel.hidden));
document.addEventListener("pointerdown", event => {
  if (!craftPanel.hidden && !event.target.closest("#craftSoundControls")) setCraftPanel(false);
});
$("#craftSoundControls").addEventListener("focusout", event => {
  if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setCraftPanel(false);
});

for (const slider of [craftMusic, craftEffects]) {
  const row = slider.parentElement;
  const mute = row.querySelector("button");
  const key = "huishan-" + slider.id;
  let last = slider.valueAsNumber;
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved?.last > 0 && saved.last <= 100) {
      last = saved.last;
      slider.value = saved.muted ? 0 : last;
    }
  } catch {}
  function applyLevel() {
    const value = slider.valueAsNumber;
    if (value) last = value;
    mute.setAttribute("aria-pressed", String(!value));
    row.querySelector("output").value = value + "%";
    slider.style.setProperty("--level", value + "%");
    if (slider === craftMusic) syncCraftMusic();
    else for (const kind of Object.keys(craftSounds)) setEffectLevel(kind, craftSounds[kind].envelope);
  }
  function saveLevel() {
    const muted = !slider.valueAsNumber;
    try { localStorage.setItem(key, JSON.stringify({ last, muted })); } catch {}
    if (slider === craftEffects && !muted) playCraftSound("success");
  }
  slider.addEventListener("input", applyLevel);
  slider.addEventListener("change", saveLevel);
  mute.addEventListener("click", () => {
    slider.value = slider.valueAsNumber ? 0 : last;
    applyLevel();
    saveLevel();
  });
  applyLevel();
}

$("#exportButton").addEventListener("click", () => {
  const data = {
    title: "我的大阿福",
    paintAreas: state.paintAreas,
    progress: state.progress,
    exportedAt: new Date().toISOString(),
  };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "我的大阿福-制作记录.json";
  link.click();
  URL.revokeObjectURL(link.href);
  showToast("制作记录已导出");
});

$("#undoButton").addEventListener("click", async () => {
  if (paintDropPending) return;
  if (!history.length) { showToast("当前步骤暂无可撤销操作"); return; }
  const previousState = JSON.parse(history.at(-1));
  if (previousState.stage !== state.stage) {
    history = [];
    render();
    showToast("当前步骤暂无可撤销操作");
    return;
  }
  if (previousState.paintAreas.clothes === CLOTHES_MASK_ASSET && previousState.clothesColor !== state.clothesColor) {
    paintDropPending = true;
    $("#undoButton").disabled = true;
    try {
      await prepareClothesTint(previousState.clothesColor);
    } catch (error) {
      console.error(error);
      showToast("恢复衣服颜色失败，请再试一次");
      return;
    } finally {
      paintDropPending = false;
      $("#undoButton").disabled = history.length === 0;
    }
    if (!history.length || state.stage !== previousState.stage) return;
  }
  history.pop();
  state = previousState;
  saveState();
  render();
  showToast(`已撤销“${currentStage().name}”中的上一步操作`);
});

let paintDrag = null;

function rawPaintMaskHit(part, clientX, clientY) {
  const mask = paintHitMasks[part];
  if (!mask) return false;
  const rect = figureWrap.getBoundingClientRect();
  const x = (clientX - rect.left) / rect.width;
  const y = (clientY - rect.top) / rect.height;
  if (x < 0 || x > 1 || y < 0 || y > 1) return false;

  const sourceX = Math.round(x * (mask.width - 1));
  const sourceY = Math.round(y * (mask.height - 1));
  const radius = Math.max(2, Math.round(mask.width / 220));
  for (let offsetY = -radius; offsetY <= radius; offsetY += 2) {
    for (let offsetX = -radius; offsetX <= radius; offsetX += 2) {
      const sampleX = sourceX + offsetX;
      const sampleY = sourceY + offsetY;
      if (sampleX < 0 || sampleX >= mask.width || sampleY < 0 || sampleY >= mask.height) continue;
      if (mask.alpha[sampleY * mask.width + sampleX] > 32) return true;
    }
  }
  return false;
}

function paintPartAt(x, y, preferredPart) {
  if (preferredPart && rawPaintMaskHit(preferredPart, x, y)) return preferredPart;
  return Object.keys(paintParts).find((part) => rawPaintMaskHit(part, x, y)) || "";
}

function clearPaintDragPreview() {
  paintAssetLayers.querySelectorAll(".drag-preview").forEach((layer) => layer.classList.remove("drag-preview"));
}

function movePaintGhost(event) {
  if (!paintDrag) return;
  if (Math.hypot(event.clientX - paintDrag.startX, event.clientY - paintDrag.startY) >= 8) {
    paintDrag.moved = true;
    paintDrag.ghost.classList.add("active");
  }
  paintDrag.ghost.style.left = `${event.clientX}px`;
  paintDrag.ghost.style.top = `${event.clientY}px`;
  const targetPart = paintPartAt(event.clientX, event.clientY, paintDrag.part);
  paintDrag.ghost.classList.toggle("valid", targetPart === paintDrag.part);
  paintDrag.ghost.classList.toggle("invalid", Boolean(targetPart) && targetPart !== paintDrag.part);
}

function showPaintError(part, droppedPart, colorLabel) {
  const source = paintParts[part];
  const target = droppedPart ? paintParts[droppedPart]?.label : "泥人轮廓外";
  $("#paintErrorCopy").textContent = target
    ? `“${colorLabel}”不能放在“${target}”。请把它拖到“${source.label}”区域。`
    : `没有找到上色区域，请把“${colorLabel}”拖到“${source.label}”轮廓内。`;
  $("#paintErrorDialog").hidden = false;
  $("#closePaintErrorDialog").focus();
}

function showPatternError() {
  $("#paintErrorCopy").textContent = "请将纹样添加到衣服处。";
  $("#paintErrorDialog").hidden = false;
  $("#closePaintErrorDialog").focus();
}

async function endPaintDrag(event, canceled = false) {
  if (!paintDrag || event.pointerId !== paintDrag.pointerId) return;
  const { kind, part, variant, ghost, button, startX, startY, moved } = paintDrag;
  const wasDragged = moved || Math.hypot(event.clientX - startX, event.clientY - startY) >= 8;
  const targetPart = wasDragged ? paintPartAt(event.clientX, event.clientY, part) : "";
  paintDrag = null;
  clearPaintDragPreview();
  button.classList.remove("dragging");
  ghost.remove();
  document.body.classList.remove("paint-dragging");
  if (canceled || !wasDragged) { renderPaintRegions(); return; }
  if (targetPart === part) {
    paintDropPending = true;
    const project = state;
    try {
      await loadPaintImage(paintPreparedAssets[variant.asset]);
    } catch (error) {
      console.error(error);
      if (state === project && state.stage === 4 && !workshopShell.hidden) {
        renderPaintRegions();
        showToast("这款素材暂时加载失败，请再拖一次");
      }
      return;
    } finally {
      paintDropPending = false;
    }
    if (state !== project || state.stage !== 4 || workshopShell.hidden) return;
    if (kind === "pattern") {
      if (!state.paintPattern) playCraftSound("success");
      updateState(() => { state.paintPattern = variant.asset; });
      return;
    }
    if (!state.paintAreas[part]) playCraftSound("success");
    updateState(() => {
      state.selectedPaintPart = part;
      state.paintSelections[part] = variant.asset;
      state.paintAreas[part] = variant.asset;
    });
    if (state.progress[4] < 80) $("#paintHint").textContent = `${paintParts[part].label}涂好啦！`;
    return;
  }
  renderPaintRegions();
  playCraftSound("error");
  if (kind === "pattern") showPatternError();
  else showPaintError(part, targetPart, variant.colorLabel);
}

$("#optionGroup").addEventListener("click", (event) => {
  if (!event.target.closest("[data-retry-paint]")) return;
  paintAssetsFailed = false;
  renderOptions();
  ensurePaintAssets();
});

$("#optionGroup").addEventListener("change", async (event) => {
  const picker = event.target.closest("[data-clothes-palette]");
  if (!picker || picker.disabled || !paintAssetsReady || state.stage !== 4 || paintDropPending) return;
  const color = picker.value.toLowerCase();
  picker.disabled = true;
  paintDropPending = true;
  try {
    await prepareClothesTint(color);
    if (!state.paintAreas.clothes && state.stage === 4) playCraftSound("success");
    updateState(() => {
      state.clothesColor = color;
      state.selectedPaintPart = "clothes";
      state.paintAreas.clothes = CLOTHES_MASK_ASSET;
    });
    if (state.progress[4] < 80) $("#paintHint").textContent = "衣服换好颜色啦！";
  } catch (error) {
    console.error(error);
    picker.disabled = false;
    showToast("衣服颜色生成失败，请重新选择");
  } finally {
    paintDropPending = false;
  }
});

$("#optionGroup").addEventListener("pointerdown", (event) => {
  const button = event.target.closest("[data-paint-swatch], [data-pattern-swatch]");
  if (!button || button.disabled || !paintAssetsReady || state.stage !== 4 || paintDrag || paintDropPending) return;
  const isPattern = button.hasAttribute("data-pattern-swatch");
  const kind = isPattern ? "pattern" : "color";
  const part = isPattern ? "clothes" : button.dataset.paintSwatch;
  const variant = isPattern
    ? paintPatterns.find((item) => item.asset === button.dataset.patternAsset)
    : paintParts[part]?.variants.find((item) => item.asset === button.dataset.paintAsset);
  if (!variant) return;
  const ghost = document.createElement("div");
  ghost.className = "paint-drag-ghost";
  ghost.style.setProperty("--swatch", button.style.getPropertyValue("--swatch"));
  ghost.append(button.querySelector("i").cloneNode(), button.querySelector("span").cloneNode(true));
  document.body.append(ghost);
  paintDrag = {
    kind,
    part,
    variant,
    pointerId: event.pointerId,
    ghost,
    button,
    startX: event.clientX,
    startY: event.clientY,
    moved: false,
  };
  const layer = paintAssetLayers.querySelector(isPattern ? "[data-paint-pattern-layer]" : `[data-paint-layer="${part}"]`);
  const image = layer?.querySelector("img");
  const previewAsset = variant.asset;
  if (image && paintPreparedAssets[previewAsset]) image.src = paintPreparedAssets[previewAsset];
  layer?.classList.add("drag-preview");
  button.classList.add("dragging");
  document.body.classList.add("paint-dragging");
  button.setPointerCapture?.(event.pointerId);
  movePaintGhost(event);
  event.preventDefault();
});

document.addEventListener("pointermove", (event) => {
  if (!paintDrag || event.pointerId !== paintDrag.pointerId) return;
  movePaintGhost(event);
});
document.addEventListener("pointerup", (event) => endPaintDrag(event));
document.addEventListener("pointercancel", (event) => endPaintDrag(event, true));

$("#closePaintErrorDialog").addEventListener("click", () => {
  $("#paintErrorDialog").hidden = true;
  $("[data-paint-swatch], [data-pattern-swatch]")?.focus();
});

function createKneading(root) {
  const get = selector => root.querySelector(selector);
  const lump = get(".lump"),
    frames = [...lump.children],
    helper = get(".helper"),
    speech = get(".speech");
  const bar = get("[role=progressbar]"),
    output = get("output"),
    restart = craftRestart,
    next = craftNext;
  const dialog = get("dialog"),
    teach = get(".teach"),
    cue = get(".cue");
  let progress = 0,
    grip = null,
    idle,
    lessonTimers = [],
    seenTip = false;
  function showFrames() {
    const at = progress * .06;
    const first = Math.floor(at), last = Math.ceil(at);
    if (frames[first].naturalWidth && frames[last].naturalWidth) {
      frames.forEach((frame, i) => frame.style.opacity = Math.max(0, 1 - Math.abs(at - i)));
    } else {
      // 慢网下先保留已加载的泥团，等目标帧就绪再切换。
      const ready = frames.findLastIndex((frame, i) => i <= first && frame.naturalWidth);
      const fallback = ready < 0 ? frames.findIndex(frame => frame.naturalWidth) : ready;
      frames.forEach((frame, i) => frame.style.opacity = i === fallback ? 1 : 0);
    }
  }
  frames.forEach(frame => frame.addEventListener("load", showFrames));
  function render() {
    const value = Math.floor(progress);
    showFrames();
    bar.firstElementChild.style.width = value + "%";
    bar.setAttribute("aria-valuenow", value);
    output.textContent = value + "%";
    restart.disabled = progress === 0;
    next.disabled = progress < 100;
    const line = (progress === 100 ? ["泥团揉好啦！", "下一步去翻模。"] : progress >= 76 ? ["再揉一揉，", "就快好啦！"] : progress >= 38 ? ["揉一揉，挤出", "泥里的小气泡！"] : progress > 0 ? ["对啦！", "继续来回揉。"] : ["按住泥团，", "来回揉一揉吧！"]).join("\n");
    if (speech.textContent !== line) speech.textContent = line;
  }
  function remind() {
    clearTimeout(idle);
    if (root.hidden || progress >= 100 || dialog.open || grip || seenTip) return;
    idle = setTimeout(() => {
      seenTip = true;
      helper.classList.add("nudge");
      speech.textContent = ["想看我怎么揉？", "点点我吧！"].join("\n");
    }, 10000);
  }
  function release() {
    if (!grip) return;
    const id = grip.id;
    grip = null;
    if (lump.hasPointerCapture(id)) lump.releasePointerCapture(id);
    lump.classList.remove("pressed");
    fadeMotionSound();
    save();
    remind();
  }
  function add(n) {
    if (progress === 100 || n <= 0) return;
    progress = Math.min(progress + n, 100);
    render();
    if (progress === 100) {
      stopMotionSound();
      playCraftSound("success");
      release();
    } else playMotionSound("knead");
  }
  lump.onpointerdown = e => {
    if (e.button !== 0 || progress === 100 || grip || dialog.open) return;
    const r = lump.getBoundingClientRect();
    if (Math.hypot((e.clientX - r.left - r.width / 2) / (.48 * r.width), (e.clientY - r.top - r.height / 2) / (.37 * r.height)) > 1) return;
    clearTimeout(idle);
    helper.classList.remove("nudge");
    grip = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      width: r.width
    };
    lump.setPointerCapture(e.pointerId);
    lump.style.setProperty("--shift", "0px");
    lump.style.setProperty("--tilt", "0deg");
    lump.classList.add("pressed");
    if (progress === 0) speech.textContent = "按住别松手，来回揉一揉。";
  };
  lump.onpointermove = e => {
    if (grip?.id !== e.pointerId) return;
    const dx = e.clientX - grip.x,
      dy = e.clientY - grip.y;
    grip.x = e.clientX;
    grip.y = e.clientY;
    const shift = Math.min(7, Math.max(-7, dx));
    lump.style.setProperty("--shift", shift + "px");
    lump.style.setProperty("--tilt", -shift * .65 + "deg");
    add(Math.hypot(dx, dy) * 50 / grip.width);
  };
  for (const name of ["pointerup", "pointercancel", "lostpointercapture"]) {
    lump.addEventListener(name, e => {
      if (grip?.id === e.pointerId) release();
    });
  }
  lump.onkeydown = e => {
    if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
      e.preventDefault();
      add(8);
      save();
      remind();
    }
  };
  lump.onclick = e => {
    if (!e.detail) {
      add(8);
      save();
      remind();
    }
  };
  function reset() {
    release();
    stopMotionSound();
    progress = 0;
    seenTip = false;
    helper.classList.remove("nudge");
    render();
    save();
    remind();
  }
  function stopLesson() {
    lessonTimers.forEach(clearTimeout);
    lessonTimers = [];
    teach.classList.remove("running");
  }
  function lesson() {
    stopLesson();
    void teach.offsetWidth;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      cue.textContent = "按住泥团，左右来回揉，再松开手。";
      return;
    }
    teach.classList.add("running");
    cue.textContent = "先按住泥团";
    for (const [ms, line] of [[800, "按住不松手，左右来回揉"], [3880, "松开手，换你来试试！"]]) {
      lessonTimers.push(setTimeout(() => cue.textContent = line, ms));
    }
  }
  helper.onclick = () => {
    release();
    clearTimeout(idle);
    dialog.showModal();
    lesson();
  };
  get(".replay").onclick = lesson;
  get(".close").onclick = get(".try").onclick = () => dialog.close();
  dialog.onclose = () => {
    stopLesson();
    render();
    remind();
  };
  function save() {
    state.progress[0] = progress;
    saveState();
  }
  return {
    restart: reset,
    enter() {
      progress = state.progress[0];
      seenTip = false;
      helper.classList.remove("nudge");
      render();
      remind();
    },
    leave() {
      release();
      clearTimeout(idle);
    }
  };
}

function createMolding(root) {
  const get = selector => root.querySelector(selector);
  const board = get(".work"),
    mould = get(".mould"),
    push = get(".push"),
    clay = get(".clay"),
    back = get(".back");
  const helper = get(".helper"),
    speech = get(".speech"),
    bar = get("[role=progressbar]"),
    dialog = get("dialog");
  const lesson = get(".teach"),
    again = get(".replay"),
    go = get(".try"),
    next = craftNext,
    reset = craftRestart;
  const directions = ["上", "右", "下", "左"];
  const prompts = [["按住泥团，", "拖进模具里吧！"], ["按住中间的泥，", "向四周推满吧！"], ["拖动背面模具，", "对齐小孔盖上。"], ["合好啦！", "大阿福成形了！"]];
  const tutorial = ["按住泥团，拖到模具中间再松手", "从中间向四个方向推开", "把背面模具拖过来，对齐后松手"];
  let step = 0,
    fill = [0, 0, 0, 0],
    drag = null,
    idle,
    miss = false;
  function say(a, b) {
    speech.textContent = [a, b].join("\n");
  }
  function help() {
    const left = directions.filter((d, i) => fill[i] < 1);
    if (step === 1 && left.length < 4 && left.length > 0) say("还差" + left.join("、") + "，", "再推一推！");else say(...prompts[step]);
  }
  function remind() {
    clearTimeout(idle);
    helper.classList.remove("nudge");
    if (root.hidden || step === 3 || dialog.open || drag) return;
    idle = setTimeout(() => {
      helper.classList.add("nudge");
      say(["泥团怎么放？", "泥要怎么推？", "模具怎么合？"][step], "点我看示范吧！");
    }, 10000);
  }
  function draw() {
    const [u, r, d, l] = fill;
    const rect = get("#afu-reach rect");
    rect.setAttribute("x", 117 - 60 * l);
    rect.setAttribute("y", 117 - 77 * u);
    rect.setAttribute("width", 66 + 60 * (r + l));
    rect.setAttribute("height", 66 + 77 * (u + d));
    Array.from(push.children).forEach((a, i) => a.hidden = fill[i] >= 1);
    const value = step === 0 ? 0 : step === 3 ? 100 : 50 + Math.floor(25 * (u + r + d + l) / 4);
    bar.firstElementChild.style.width = value + "%";
    bar.setAttribute("aria-valuenow", value);
    get("output").textContent = value + "%";
  }
  function show() {
    board.dataset.step = step;
    clay.hidden = step !== 0;
    push.hidden = step !== 1;
    get(".fill").toggleAttribute("hidden", step === 0);
    back.hidden = step < 2;
    back.disabled = step === 3;
    back.classList.toggle("closed", step === 3);
    reset.disabled = step === 0 && !miss;
    next.disabled = step !== 3;
    draw();
    help();
    remind();
  }
  function advance() {
    step++;
    if (step === 1 || step === 2) playCraftSound("success");
    miss = false;
    show();
    save();
    if (step === 3 && !matchMedia("(prefers-reduced-motion:reduce)").matches) {
      const x = board.clientWidth / 4;
      for (const item of [mould, back]) item.animate([{
        translate: -x + "px 0"
      }, {
        translate: "0px 0"
      }], {
        duration: 380,
        easing: "ease-out"
      });
    }
  }
  function begin(e) {
    if (drag || e.button !== 0 || dialog.open || step === 3) return;
    const piece = e.currentTarget;
    const r = piece.getBoundingClientRect(),
      t = mould.getBoundingClientRect();
    drag = {
      piece,
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      tx: t.left + t.width / 2 - r.left - r.width / 2,
      ty: t.top + t.height / 2 - r.top - r.height / 2,
      size: t.width,
      start: [...fill],
      near: false
    };
    piece.setPointerCapture(e.pointerId);
    piece.classList.add("moving");
    remind();
    help();
  }
  function move(e) {
    if (drag?.id !== e.pointerId) return;
    const g = drag,
      dx = e.clientX - g.x,
      dy = e.clientY - g.y;
    if (g.piece === push) {
      const axis = Math.abs(dx) > Math.abs(dy) ? dx > 0 ? 1 : 3 : dy > 0 ? 2 : 0;
      const travel = Math.max(Math.abs(dx), Math.abs(dy));
      if (travel < 3) return;
      const amount = (travel - 3) / (g.size * (axis % 2 ? .19 : .265));
      const old = fill[axis];
      fill[axis] = Math.min(1, Math.max(old, g.start[axis] + amount));
      if (fill[axis] !== old) {
        draw();
        if (fill[axis] === 1) help();
      }
      if (fill.every(v => v === 1)) say("填满啦！", "可以松手了。");
      return;
    }
    const near = Math.hypot(dx - g.tx, dy - g.ty) < g.size * (step === 0 ? .33 : .25);
    if (g.near !== near) {
      board.classList.toggle("ready", near);
      if (near) say("对准啦！", "现在松开手。");else help();
      g.near = near;
    }
    g.piece.style.setProperty("--move", (near ? g.tx : dx) + "px");
    g.piece.style.setProperty("--lift", (near ? g.ty : dy) + "px");
  }
  function stop(cancel) {
    if (!drag) return;
    const g = drag;
    drag = null;
    const p = g.piece;
    if (p.hasPointerCapture(g.id)) p.releasePointerCapture(g.id);
    board.classList.remove("ready");
    p.classList.remove("moving");
    p.style.removeProperty("--move");
    p.style.removeProperty("--lift");
    if (cancel) {
      fill = g.start;
      show();
      return;
    }
    if (p === push) {
      if (fill.every(v => v === 1)) advance();else {
        draw();
        help();
        remind();
        save();
      }
    } else if (g.near) advance();else {
      if (p === clay && g.moved) playCraftSound("error");
      miss = true;
      reset.disabled = false;
      say("再试试，", step === 0 ? "把泥拖到中间。" : "把小孔对齐。");
      remind();
    }
  }
  for (const p of [clay, push, back]) {
    p.onpointerdown = begin;
    p.onpointermove = move;
    p.onpointerup = e => {
      if (drag?.id === e.pointerId) {
        drag.moved = Math.hypot(e.clientX - drag.x, e.clientY - drag.y) >= 8;
        move(e);
        stop(false);
      }
    };
    p.onlostpointercapture = p.onpointercancel = e => {
      if (drag?.id === e.pointerId) stop(true);
    };
    p.onclick = e => {
      if (e.detail !== 0 || drag || p.hidden || p.disabled || dialog.open) return;
      if (p === push) spread(fill.findIndex(v => v < 1));else advance();
    };
  }
  function spread(i) {
    if (i < 0 || step !== 1 || drag) return;
    fill[i] = 1;
    if (fill.every(v => v === 1)) advance();else {
      draw();
      help();
      remind();
      save();
    }
  }
  push.onkeydown = e => {
    const i = ["ArrowUp", "ArrowRight", "ArrowDown", "ArrowLeft"].indexOf(e.key);
    if (i !== -1) {
      e.preventDefault();
      spread(i);
    }
  };
  function startOver() {
    stop(true);
    fill = [0, 0, 0, 0];
    step = 0;
    miss = false;
    show();
    save();
  }
  function play() {
    const i = Math.min(step, 2);
    lesson.classList.remove("running");
    lesson.dataset.act = i;
    get(".cue").textContent = tutorial[i];
    get("#mold-lesson-name").textContent = ["跟阿福放泥团", "跟阿福推开泥团", "跟阿福合模"][i];
    void lesson.offsetWidth;
    lesson.classList.add("running");
  }
  helper.onclick = () => {
    stop(true);
    clearTimeout(idle);
    dialog.showModal();
    play();
  };
  again.onclick = play;
  go.onclick = get(".close").onclick = () => dialog.close();
  dialog.onclose = () => {
    lesson.classList.remove("running");
    help();
    remind();
  };
  function save() {
    state.molding = {
      step,
      fill: [...fill]
    };
    state.progress[1] = Number(bar.getAttribute("aria-valuenow"));
    saveState();
  }
  return {
    restart: startOver,
    enter() {
      step = state.molding.step;
      fill = [...state.molding.fill];
      miss = false;
      show();
    },
    leave() {
      stop(true);
      clearTimeout(idle);
    }
  };
}

function createTrimming(root) {
  const get = selector => root.querySelector(selector);
  const work = get(".work"),
    tool = get(".tool"),
    cut = get(".cut"),
    tip = get(".tip");
  const helper = get(".helper"),
    speech = get(".speech"),
    bar = get("[role=progressbar]"),
    again = craftRestart,
    next = craftNext;
  const dialog = get("dialog"),
    teach = get(".teach"),
    replay = get(".replay"),
    go = get(".try");
  const outline = get("#trim-outline"),
    N = TRIM_SEGMENTS,
    length = outline.getTotalLength();
  const points = Array.from({
    length: N
  }, (_, i) => outline.getPointAtLength(length * i / N));
  const outside = points.map(p => [182 + (p.x - 182) * 2, 232 + (p.y - 232) * 2].join(" "));
  let step = 1,
    done = Array(N).fill(false),
    count = 0,
    drag = null,
    idle,
    frame;
  const prompts = [null, ["看到泥边了吗？", "点左边的木刮刀。"], ["沿着橙色虚线，", "慢慢刮一圈吧！"], ["边缘光滑啦，", "可以去晾干了！"]];
  function say(a, b) {
    speech.textContent = [a, b].join("\n");
  }
  function hint() {
    if (step === 2 && count > 0) {
      const p = points[done.findIndex(n => !n)];
      const where = p.y < 124 ? "上面" : p.y > 336 ? "下面" : p.x > 182 ? "右边" : "左边";
      say(count < 72 ? "继续沿虚线刮，" : "还有一点泥边，", "试试刮" + where + "吧！");
    } else say(...prompts[step]);
  }
  function remind() {
    clearTimeout(idle);
    helper.classList.remove("nudge");
    if (root.hidden || step === 3 || drag || dialog.open) return;
    idle = setTimeout(() => {
      helper.classList.add("nudge");
      say([null, "用什么来修整？", "怎么刮泥边？"][step], "点我看示范吧！");
    }, 10000);
  }
  function meter(v) {
    bar.setAttribute("aria-valuenow", v);
    bar.firstElementChild.style.width = v + "%";
    get("output").textContent = v + "%";
  }
  function draw() {
    let fringe = "",
      guide = "";
    for (let i = 0; i < N; i++) {
      if (done[i]) continue;
      const j = (i + 1) % N;
      if (i === 0 || done[i - 1]) {
        fringe += "M182 232L" + outside[i] + " ";
        guide += "M" + points[i].x + " " + points[i].y;
      }
      fringe += "L" + outside[j] + " ";
      if (j === 0 || done[j]) fringe += "Z";
      guide += "L" + points[j].x + " " + points[j].y;
    }
    get(".extra").setAttribute("d", fringe);
    get(".guideEdge").setAttribute("d", guide);
    get(".guideLine").setAttribute("d", guide);
    meter(Math.floor(100 * count / N));
  }
  function render() {
    work.dataset.step = step;
    tool.hidden = step === 3;
    tool.setAttribute("aria-pressed", step === 2);
    cut.hidden = step !== 2;
    again.disabled = step === 1;
    next.disabled = step !== 3;
    get(".art").setAttribute("aria-label", step === 3 ? "修整好的大阿福" : "边缘带有多余泥土的大阿福");
    draw();
    hint();
    remind();
  }
  function change(s) {
    if (s !== 2) stopMotionSound();
    if (s === 3 && step !== 3) playCraftSound("success");
    step = s;
    render();
    save();
  }
  function release() {
    if (!drag) return;
    const g = drag;
    drag = null;
    if (g.node.hasPointerCapture(g.id)) g.node.releasePointerCapture(g.id);
    fadeMotionSound();
    tip.setAttribute("visibility", "hidden");
  }
  function reset() {
    release();
    done.fill(false);
    count = 0;
    change(1);
  }
  function begin(e) {
    if (e.button !== 0 || drag || dialog.open) return;
    const node = e.currentTarget;
    drag = {
      node,
      id: e.pointerId,
      r: node.getBoundingClientRect(),
      before: count
    };
    node.setPointerCapture(e.pointerId);
    remind();
    say("沿着虚线走，", "松手也能接着刮。");
    drag.last = local(e);
  }
  function local(e) {
    const r = drag.r;
    return {
      x: (e.clientX - r.left) * 365 / r.width,
      y: (e.clientY - r.top) * 456 / r.height
    };
  }
  function mark(i) {
    i = (i + N) % N;
    if (!done[i]) {
      done[i] = true;
      count++;
    }
  }
  function shave(p) {
    let best = Infinity,
      index = 0;
    for (let i = 0; i < N; i++) {
      const d = (points[i].x - p.x) ** 2 + (points[i].y - p.y) ** 2;
      if (d < best) {
        index = i;
        best = d;
      }
    }
    if (best > 39 * 39) {
      tip.setAttribute("visibility", "hidden");
      return;
    }
    for (let k = -2; k <= 2; k++) mark(index + k);
    tip.setAttribute("visibility", "visible");
    tip.setAttribute("transform", "translate(" + points[index].x + " " + points[index].y + ")");
  }
  function update(e) {
    if (drag?.id !== e.pointerId) return;
    const p = local(e),
      a = drag.last;
    const distance = Math.hypot(p.x - a.x, p.y - a.y);
    if (distance < 2) return;
    const pieces = Math.min(90, Math.ceil(distance / 7)),
      prior = count;
    for (let i = 0; i <= pieces; i++) shave({
      x: a.x + (p.x - a.x) * i / pieces,
      y: a.y + (p.y - a.y) * i / pieces
    });
    drag.last = p;
    if (count === prior) return;
    for (let i = 0; i < N; i++) if (!done[i] && done[(i + N - 1) % N] && (done[(i + 1) % N] || done[(i + 2) % N])) mark(i);
    if (count >= N - 2) {
      done.fill(true);
      count = N;
      release();
      change(3);
    } else {
      playMotionSound("scrape");
      draw();
    }
  }
  function end(e, cancel = false) {
    if (drag?.id !== e.pointerId) return;
    if (!cancel) update(e);
    if (!drag) return;
    const g = drag;
    release();
    if (g.before === count) say("找找橙色虚线，", "按住沿线滑动。");else {
      hint();
      save();
    }
    remind();
  }
  cut.onpointerdown = begin;
  cut.onpointermove = update;
  cut.onpointerup = e => end(e);
  cut.onpointercancel = cut.onlostpointercapture = e => end(e, true);
  tool.onclick = () => {
    if (drag) return;
    if (step === 1) change(2);
    if (step === 2) {
      hint();
      cut.focus({
        preventScroll: true
      });
    }
  };
  function along() {
    if (step !== 2 || drag) return;
    for (let i = 0; i < 6 && count < N; i++) mark(done.indexOf(false));
    if (count < N) playMotionSound("scrape");
    change(count === N ? 3 : 2);
  }
  cut.onkeydown = e => {
    if (e.key.startsWith("Arrow")) {
      e.preventDefault();
      along();
    }
  };
  cut.onclick = e => {
    if (e.detail === 0) along();
  };
  const titles = [null, "选一把木刮刀", "跟阿福修泥边"];
  const cues = [null, "点一下木刮刀，准备修整", "按住沿虚线滑动，刮掉多余的泥"];
  function stop() {
    cancelAnimationFrame(frame);
    teach.classList.remove("running");
  }
  function play() {
    stop();
    const act = Math.min(step, 2);
    teach.dataset.act = act;
    get("#trim-lesson-name").textContent = titles[act];
    get(".cue").textContent = cues[act];
    void teach.offsetWidth;
    teach.classList.add("running");
    if (act !== 2) return;
    const shape = get("#trim-icon"),
      blade = get(".sampleBlade"),
      total = shape.getTotalLength();
    const start = performance.now(),
      reduced = matchMedia("(prefers-reduced-motion:reduce)").matches;
    function tick(t) {
      const progress = reduced ? .18 : Math.min(1, Math.max(0, (t - start - 260) / 3980));
      const p = shape.getPointAtLength(total * progress);
      blade.style.transform = "translate(" + p.x + "px," + p.y + "px)";
      if (!reduced && progress < 1) frame = requestAnimationFrame(tick);
    }
    tick(start);
  }
  helper.onclick = () => {
    if (drag) return;
    clearTimeout(idle);
    dialog.showModal();
    play();
  };
  replay.onclick = play;
  go.onclick = get(".close").onclick = () => dialog.close();
  dialog.onclose = () => {
    stop();
    hint();
    remind();
  };
  function save() {
    state.trimTool = step === 1 ? "" : "scraper";
    state.trimSegments = [...done];
    state.progress[2] = Math.floor(100 * count / N);
    saveState();
  }
  return {
    restart: reset,
    enter() {
      done = [...state.trimSegments];
      count = done.filter(Boolean).length;
      step = count === N ? 3 : state.trimTool === "scraper" || count ? 2 : 1;
      render();
    },
    leave() {
      if (drag) save();
      clearTimeout(idle);
      stop();
      release();
    }
  };
}

function createDrying(root) {
  const get = selector => root.querySelector(selector);
  const wet = get(".wet"),
    dry = get(".dry"),
    work = get(".work");
  const dialog = get("dialog"),
    helper = get(".helper"),
    speech = get(".speech"),
    track = get(".track");
  const restart = craftRestart,
    next = craftNext,
    go = get(".try"),
    range = get("input");
  const duration = DRYING_DURATION;
  let elapsed = 0,
    stamp = 0,
    frame = 0,
    phase = -1;
  for (let i = 0; i < 18; i++) {
    const dot = document.createElement("i");
    dot.style.cssText = "left:" + i * 37 % 99 + "%;top:" + i * 23 % 89 + "%;width:" + (2 + i % 4) + "px;aspect-ratio:1;animation-delay:-" + i * .31 + "s";
    get(".dust").append(dot);
  }
  const lines = [["看，泥坯还是", "深灰色的。"], ["水分慢慢散去，", "颜色变浅啦！"], ["晾干啦！", "可以去上色了！"]];
  function paint() {
    const ratio = elapsed / duration;
    const fade = ratio * ratio * (3 - 2 * ratio);
    const done = ratio === 1;
    wet.style.opacity = 1 - fade;
    dry.style.opacity = fade;
    track.firstElementChild.style.transform = "scaleX(" + ratio + ")";
    track.setAttribute("aria-valuenow", Math.floor(100 * ratio));
    get("output").textContent = done ? "100%" : (Math.ceil((duration - elapsed) / 100) / 10).toFixed(1) + " 秒";
    const current = done ? 2 : ratio > .4 ? 1 : 0;
    if (current !== phase) {
      phase = current;
      speech.textContent = lines[phase].join("\n");
      root.classList.toggle("done", done);
      helper.classList.toggle("nudge", done);
      get(".label").textContent = done ? "晾干完成" : "自然晾干中";
      next.disabled = !done;
      work.setAttribute("aria-label", done ? "晾干的浅灰色大阿福" : "正在晾干的泥坯");
    }
  }
  function syncWind() {
    const wind = craftSounds.wind;
    if (!frame || !Number.isFinite(wind.duration)) return;
    wind.playbackRate = wind.duration * 1000 / duration;
    wind.currentTime = wind.duration * elapsed / duration;
    wind.play().catch(() => {});
  }
  function pause() {
    craftSounds.wind.pause();
    cancelAnimationFrame(frame);
    frame = 0;
    work.classList.remove("active");
  }
  function tick(t) {
    elapsed = Math.min(duration, elapsed + Math.max(0, t - stamp));
    setEffectLevel("wind", Math.min(1, elapsed / 450, (duration - elapsed) / 650));
    stamp = t;
    paint();
    state.progress[3] = Math.floor(100 * elapsed / duration);
    if (elapsed === duration) {
      pause();
      playCraftSound("success");
      saveState();
    } else frame = requestAnimationFrame(tick);
  }
  function resume() {
    if (root.hidden || document.hidden || dialog.open || elapsed >= duration || frame) return;
    stamp = performance.now();
    work.classList.add("active");
    frame = requestAnimationFrame(tick);
    const wind = craftSounds.wind;
    setEffectLevel("wind", 0);
    if (wind.readyState >= 1) syncWind();
    else wind.addEventListener("loadedmetadata", syncWind, { once: true });
  }
  function start() {
    pause();
    elapsed = 0;
    state.progress[3] = 0;
    paint();
    saveState();
    resume();
  }
  function slide() {
    const value = range.valueAsNumber;
    get(".split").style.setProperty("--slide", value + "%");
    range.setAttribute("aria-valuetext", "晾干前占 " + value + "%");
  }
  range.oninput = slide;
  range.onpointerdown = e => {
    const image = get(".portraits").getBoundingClientRect();
    const offset = Math.abs(e.clientX - image.left - image.width * range.valueAsNumber / 100) < 19 ? e.clientX - image.left - image.width * range.valueAsNumber / 100 : 0;
    const move = ev => {
      range.value = 100 * (ev.clientX - image.left - offset) / image.width;
      slide();
    };
    e.preventDefault();
    range.setPointerCapture(e.pointerId);
    move(e);
    range.onpointermove = move;
    range.onlostpointercapture = () => range.onpointermove = null;
  };
  helper.onclick = () => {
    pause();
    go.textContent = elapsed === duration ? "知道啦" : "继续晾干";
    get(".replay").textContent = "重看变化";
    range.value = 50;
    slide();
    dialog.showModal();
  };
  get(".replay").onclick = () => {
    dialog.close();
    start();
  };
  go.onclick = get(".close").onclick = () => dialog.close();
  dialog.onclose = resume;
  document.addEventListener("visibilitychange", () => {
    if (root.hidden) return;
    if (document.hidden) {
      pause();
      saveState();
    } else resume();
  });
  return {
    restart: start,
    enter() {
      phase = -1;
      elapsed = state.progress[3] * duration / 100;
      get(".before").src = wet.src;
      get(".after").src = dry.src;
      restart.disabled = false;
      paint();
      Promise.allSettled([wet.decode(), dry.decode()]).then(resume);
    },
    leave() {
      pause();
    }
  };
}

function setupPaintLesson(root) {
  const get = s => root.querySelector(s),
    all = s => [...root.querySelectorAll(s)];
  const chapters = [["脸部", "肤色", "#efb9a9", "head", "按住右边的「肤色」，拖到阿福的脸上再松手。"], ["衣服", "自定义颜色", "#ef7fa5", "pink", "点「自定义颜色」，选好颜色并确认，阿福的衣服就换色啦！"], ["最后添加纹样", "团花纹", "#d95a70", "flower", "四个部位都涂好后，把喜欢的纹样拖到衣服上，再松手。"]];
  const entry = $("#afu-paint .entry"),
    lesson = get(".lesson"),
    scene = get(".scene"),
    gesture = get(".gesture");
  let chapter = 0;
  function play() {
    const [part, label, swatch, layer, copy] = chapters[chapter],
      picker = chapter === 1;
    scene.getAnimations({
      subtree: true
    }).forEach(a => a.cancel());
    all(".choices button").forEach((b, i) => b.setAttribute("aria-pressed", i === chapter));
    get(".explain").textContent = copy;
    get(".part b").textContent = part;
    get(".part span").textContent = chapter === 2 ? "已解锁" : picker ? "已上色" : "待上色";
    get(".swatch span").textContent = get(".ghost span").textContent = label;
    scene.style.setProperty("--swatch", swatch);
    get(".pick").hidden = get(".chips").hidden = !picker;
    get(".ghost").hidden = get(".swatch").hidden = picker;
    const shown = [[], ["head", "blue"], ["head", "blue", "fish", "black"]][chapter];
    const target = get("[data-id=" + layer + "]");
    all("[data-id]").forEach(el => el.hidden = !shown.includes(el.dataset.id) && el !== target);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = scene.getBoundingClientRect();
    function center(el, x = .5, y = .5) {
      const r = el.getBoundingClientRect();
      return {
        transform: "translate(" + (r.left - box.left + x * r.width) + "px," + (r.top - box.top + y * r.height) + "px)"
      };
    }
    const from = center(get(picker ? ".pick i" : ".swatch")),
      to = picker ? center(get(".chips i:last-child")) : center(get(".doll"), chapter ? .135 : .5, chapter ? .55 : .28);
    const timing = {
      duration: 3600,
      fill: "both"
    };
    gesture.animate([{
      ...from,
      opacity: 0
    }, {
      ...from,
      opacity: 1,
      offset: .12
    }, {
      ...from,
      opacity: 1,
      offset: .32,
      easing: "ease-in-out"
    }, {
      ...to,
      opacity: 1,
      offset: .68
    }, {
      ...to,
      opacity: 0,
      offset: .78
    }, {
      ...to,
      opacity: 0
    }], timing);
    target.animate([{
      opacity: 0
    }, {
      opacity: 0,
      offset: .7
    }, {
      opacity: 1,
      offset: .82
    }, {
      opacity: 1
    }], timing);
    if (picker) get(".pick i").animate([{
      background: "#315f9f"
    }, {
      background: "#315f9f",
      offset: .7
    }, {
      background: swatch,
      offset: .82
    }, {
      background: swatch
    }], timing);
  }
  all(".choices button").forEach((b, i) => b.onclick = () => {
    chapter = i;
    play();
  });
  get(".again").onclick = play;
  entry.onclick = () => {
    loadCraftImages(root);
    lesson.showModal();
    play();
  };
  get(".back").onclick = get(".close").onclick = () => lesson.close();
  lesson.onclose = () => scene.getAnimations({
    subtree: true
  }).forEach(a => a.cancel());
}

stageImage.addEventListener("dragstart", (event) => event.preventDefault());

award.addEventListener("close", () => {
  syncCraftMusic();
  clearTimeout(awardTimer);
  clearTimeout(awardSoundTimer);
  craftSounds.award.pause();
  award.querySelectorAll("i").forEach(star => star.remove());
  award.classList.remove("celebrating");
});
$("#closeCompletion").addEventListener("click", () => award.close());
$("#makeAnother").addEventListener("click", () => {
  $("#workName").value = "福气满满";
  $("#makerName").value = "";
  restartProject();
});
award.addEventListener("input", () => { $("#awardStatus").textContent = ""; });
$("#finishButton").addEventListener("click", () => {
  const name = $("#workName").value.trim() || "我的大阿福";
  const maker = $("#makerName").value.trim() || "小小传承人";
  const status = $("#awardStatus");
  try {
    downloadCertificate(name, maker);
  } catch (error) {
    console.error(error);
    status.textContent = "证书生成失败，请再试一次";
    return;
  }
  try {
    const thumbnail = document.createElement("canvas");
    thumbnail.width = 280;
    thumbnail.height = 350;
    thumbnail.getContext("2d").drawImage(artwork, 0, 0, 280, 350);
    const work = {
      id: awardId, name, maker, wish: $("#awardTitle").textContent,
      createdAt: $("#workDate").dateTime,
      thumbnail: thumbnail.toDataURL("image/webp", .82),
    };
    saveWorks([work, ...savedWorks.filter(item => item.id !== awardId)].slice(0, 12));
    status.textContent = "已加入作品记录，证书已开始下载";
  } catch (error) {
    console.error(error);
    status.textContent = "证书已开始下载，本机记录未保存";
  }
});

document.addEventListener("keydown", (event) => {
  if (!craftPanel.hidden) {
    if (event.key === "Escape") {
      setCraftPanel(false);
      soundButton.focus();
    }
    return;
  }
  if (storyCompleteDialog.open) return;
  if (event.key === "Escape" && !homeMusicPanel.hidden) {
    setHomeMusicPanel(false);
    homeMusicButton.focus();
    return;
  }
  if (event.key === "Escape" && !storybookView.hidden) {
    if (!$("#storybookToc").hidden) {
      closeStorybookToc();
      $("#storybookTocButton").focus();
      return;
    }
    showExperienceView("home");
    $("#openStorybook").focus();
    return;
  }
  if (!storybookView.hidden) {
    if (event.key === "ArrowRight" && !storybookNext.disabled) storybookNext.click();
    if (event.key === "ArrowLeft") $("#storybookPrev").click();
    return;
  }
  if (workshopShell.hidden || event.defaultPrevented || workshopShell.querySelector("dialog[open]")) return;
  if (event.key === "Escape" && !$("#worksHistory").hidden) {
    $("#worksHistory").hidden = true;
    return;
  }
  if (!$("#worksHistory").hidden || !$("#paintErrorDialog").hidden || event.target.matches("input, textarea")) return;
  if (event.key === "ArrowRight") completeCurrentStage();
  if (event.key === "ArrowLeft") goPrevious();
  if (event.key.toLowerCase() === "s") saveState(true);
});
