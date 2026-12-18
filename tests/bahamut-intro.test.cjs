const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { test } = require("node:test");
const { runInNewContext } = require("node:vm");

const source = readFileSync(process.env.BAHAMUT_TEST_SCRIPT ||
  join(__dirname, "../sites/bahamut/content.js"), "utf8");
const fingerprint = "10".repeat(72);
const pixels = new Uint8ClampedArray(16 * 9 * 4);
for (let index = 0; index < pixels.length; index += 8) pixels.fill(255, index, index + 4);

function setup({ learned = false, waitForStorage } = {}) {
  const location = new URL("https://ani.gamer.com.tw/animeVideo.php?sn=1");
  const video = new EventTarget();
  let currentTime = 120;
  const writes = [];
  Object.assign(video, {
    duration: 1440, readyState: 4, videoWidth: 640, videoHeight: 360,
    paused: false, seeking: false, isConnected: true,
    pause() { this.paused = true; },
    async play() { this.paused = false; },
    requestVideoFrameCallback(callback) { queueMicrotask(callback); }
  });
  Object.defineProperty(video, "currentTime", {
    get: () => currentTime,
    set(time) {
      writes.push(time);
      currentTime = time;
      queueMicrotask(() => video.dispatchEvent(new Event("seeked")));
    }
  });

  const saved = { introProfiles: {}, outroProfiles: {} };
  if (learned) {
    saved.introProfiles["title:Show"] = { profiles: [{
      id: "existing", profileSchemaVersion: 2, duration: 90,
      anchors: [0, 1.2, 2.4].map((offsetSeconds) => ({ offsetSeconds, fingerprint }))
    }] };
  }
  const playedPrompts = [];
  const document = {
    title: "Show",
    querySelector: () => null,
    querySelectorAll: () => [],
    dispatchEvent() {},
    body: { appendChild() {} },
    createElement(tag) {
      if (tag === "canvas") return {
        getContext: () => ({ drawImage() {}, getImageData: () => ({ data: pixels }) }),
        toDataURL: () => "data:image/jpeg;base64,AA=="
      };
      return { setAttribute() {}, classList: { add() {} } };
    }
  };
  const sandbox = {
    browser: { storage: { local: {
      async get(defaults) {
        await waitForStorage?.(defaults);
        return structuredClone(Object.fromEntries(Object.entries(defaults).map(([key, value]) => [key, saved[key] ?? value])));
      },
      async set(values) { Object.assign(saved, structuredClone(values)); }
    } } },
    document, location, video, performance, console, CustomEvent, playedPrompts,
    HTMLMediaElement: { HAVE_CURRENT_DATA: 2 },
    setTimeout: (_callback, delay) => delay,
    clearTimeout() {},
    setInterval: (_callback, delay) => delay,
    clearInterval() {},
    requestAnimationFrame() {}
  };
  const hook = `
    activeVideo = video;
    showCandidateCard = (candidate) => playedPrompts.push(candidate);
    globalThis.testApi = {
      saveCandidate, identifyWork, maybeAutoSkipIntro, resetMatcherForNavigation,
      desiredFrameSampleInterval, getLearningStatus, handleSeeking, finalizeSeekSession,
      getOutroCountdownPlan, readSeconds, settings, maybeAutoSkipOutro, handleEnded, tryEndedAdvance,
      trackEpisode() { lastEpisodeKey = identifyWork().episodeKey; },
      setPlaybackCandidate(candidate) { activeCandidate = candidate; },
      setSeekSession(session) { seekSession = session; }
    };
  `;
  assert.match(source, /  init\(\);/);
  runInNewContext(source.replace("  init();", hook), sandbox);
  const api = sandbox.testApi;
  const frame = { fingerprint, mediaTime: 10, previewDataUrl: "data:image/jpeg;base64,AA==", width: 240, height: 135 };
  const candidate = { kind: "intro", work: api.identifyWork(), fromTime: 10, toTime: 100, duration: 90, frame };
  return { api, video, candidate, frame, location, saved, writes, playedPrompts };
}

test("saving the first opening keeps playback progress, stops matching, and lets the next episode use the profile", async () => {
  const { api, video, candidate, frame, location, saved, writes } = setup();
  assert.equal((await api.saveCandidate(candidate)).ok, true);
  assert.equal(saved.introProfiles[candidate.work.key].profiles.length, 1);
  assert.equal(video.currentTime, 120);
  assert.equal(video.paused, false);
  assert.equal(candidate.endFrame.mediaTime, 100);
  assert.equal(api.desiredFrameSampleInterval(), 1000);

  location.hash = "#player";
  api.resetMatcherForNavigation();
  const seekCount = writes.length;
  await api.maybeAutoSkipIntro(frame);
  assert.equal(writes.length, seekCount);
  assert.equal((await api.getLearningStatus()).autoSkipPerformedThisEpisode, false);

  location.search = "?sn=2";
  api.resetMatcherForNavigation();
  video.currentTime = 10;
  await api.maybeAutoSkipIntro(frame);
  assert.equal(video.currentTime, 100);
  await api.maybeAutoSkipIntro(frame);
  assert.equal(video.currentTime, 100);
  assert.equal((await api.getLearningStatus()).autoSkipPerformedThisEpisode, true);
});

test("an existing profile cannot jump while the opening candidate is being edited", async () => {
  const { api, video, candidate, frame, saved } = setup({ learned: true });
  api.setPlaybackCandidate(candidate);
  await api.maybeAutoSkipIntro(frame);
  assert.equal(video.currentTime, 120);
  assert.equal((await api.saveCandidate(candidate, "replace", 0)).ok, true);
  api.setPlaybackCandidate(null);
  await api.maybeAutoSkipIntro(frame);
  assert.equal(video.currentTime, 120);
  assert.equal(saved.introProfiles[candidate.work.key].profiles.length, 1);
});

test("saving from a paused start preview returns to the chosen end and stays paused", async () => {
  const { api, video, candidate } = setup();
  video.currentTime = candidate.fromTime;
  video.pause();
  assert.equal((await api.saveCandidate(candidate)).ok, true);
  assert.equal(video.currentTime, candidate.toTime);
  assert.equal(video.paused, true);
});

test("a match waiting for storage is discarded when the viewer saves an opening", async () => {
  const read = Promise.withResolvers();
  let firstRead = true;
  const { api, video, candidate, frame } = setup({ learned: true, waitForStorage(defaults) {
    if (firstRead && "introProfiles" in defaults) {
      firstRead = false;
      return read.promise;
    }
  } });
  const match = api.maybeAutoSkipIntro(frame);
  candidate.learnedAnchors = [0, 1.2, 2.4].map((offsetSeconds) => ({ offsetSeconds, fingerprint }));
  assert.equal((await api.saveCandidate(candidate)).ok, true);
  read.resolve();
  await match;
  assert.equal(video.currentTime, 120);
});

test("an opening prompt waiting for storage is discarded after switching episodes", async () => {
  const read = Promise.withResolvers();
  const { api, candidate, frame, location, playedPrompts } = setup({
    waitForStorage: (defaults) => "introProfiles" in defaults ? read.promise : undefined
  });
  api.setSeekSession({ ...candidate, frame });
  const prompt = api.finalizeSeekSession();
  location.search = "?sn=2";
  read.resolve();
  await prompt;
  assert.equal(playedPrompts.length, 0);
});

test("an opening prompt waiting for storage is discarded after seeking again", async () => {
  const read = Promise.withResolvers();
  const { api, candidate, video, playedPrompts } = setup({
    waitForStorage: (defaults) => "introProfiles" in defaults ? read.promise : undefined
  });
  api.setSeekSession(candidate);
  const prompt = api.finalizeSeekSession();
  api.handleSeeking({ currentTarget: video });
  read.resolve();
  await prompt;
  assert.equal(playedPrompts.length, 0);
});

test("the remaining-time threshold is inclusive and accepts zero", () => {
  const { api } = setup();
  assert.equal(api.getOutroCountdownPlan(1410, 1440).mode, "next");
  assert.equal(api.getOutroCountdownPlan(1409.9, 1440).mode, "skip");
  api.settings.outroThreshold = 0;
  assert.equal(api.getOutroCountdownPlan(1439, 1440).mode, "skip");
  assert.equal(api.getOutroCountdownPlan(1440, 1440).mode, "next");
  assert.equal(api.getOutroCountdownPlan(1440, NaN).mode, "skip");
  assert.equal(api.readSeconds("outroPreview", 0), 0);
  assert.equal(api.readSeconds("outroPreview", 600), 600);
  for (const value of [-1, 601, 0.5, null, "3"]) {
    assert.equal(api.readSeconds("outroPreview", value), 10);
  }
});

test("saving an ending preserves progress and suppresses a repeat match until the next episode", async () => {
  const { api, video, candidate, frame, location } = setup();
  video.currentTime = 1305;
  Object.assign(candidate, { kind: "outro", fromTime: 1210, toTime: 1300 });
  frame.mediaTime = 1210;
  assert.equal((await api.saveCandidate(candidate)).ok, true);
  assert.equal(video.currentTime, 1305);
  await api.maybeAutoSkipOutro(frame);
  assert.equal(api.desiredFrameSampleInterval(), null);
  location.search = "?sn=2";
  api.resetMatcherForNavigation();
  assert.equal(api.desiredFrameSampleInterval(), 180);
});

test("only a visible native control can advance after playback ends, once per episode", () => {
  const { api, video, location } = setup();
  let clicks = 0;
  let visible = false;
  const control = {
    getClientRects: () => [1],
    closest: () => null,
    checkVisibility: () => visible,
    getAttribute: () => "Next episode",
    matches: () => false,
    click() { clicks++; }
  };
  video.closest = () => ({ querySelectorAll: () => [control] });
  api.trackEpisode();
  video.ended = true;
  api.handleEnded();
  assert.equal(clicks, 0);
  visible = true;
  api.tryEndedAdvance();
  api.handleEnded();
  api.tryEndedAdvance();
  assert.equal(clicks, 1);
  location.search = "?sn=2";
  api.resetMatcherForNavigation();
  api.trackEpisode();
  api.settings.advanceOnEnd = false;
  api.handleEnded();
  assert.equal(clicks, 1);
  api.settings.advanceOnEnd = true;
  api.tryEndedAdvance();
  assert.equal(clicks, 2);
});
