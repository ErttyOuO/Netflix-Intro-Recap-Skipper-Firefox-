# Changelog

## 2.2.18 - 2026-12-19

- Compact the skip notice to one row. After undoing an opening skip, offer a manual skip of the learned duration from the current playback position.
- Finish playback before advancing and wait for the native end-screen button after the daily quiz and results close.

## 2.2.17 - 2026-12-18

- Move Netflix quick settings to the bottom controls beside subtitles. Open the panel above the gear and adapt to player resizing and control remounts.

## 2.2.16 - 2026-12-17

- Show a three-second undo button after an automatic opening or ending seek on Bahamut. Undo restores the previous playback position, cancels pending advancement and prevents another skip of the same segment.

## 2.2.15 - 2026-12-17

- Add configurable remaining-time and post-credit playback durations for Bahamut, plus independent automatic advancement at playback end.
- Cancel stale countdowns after seeking, prevent repeat ending matches after saving, and guard Netflix episode actions against repeated control creation.

- Stop automatic intro matching for the current Bahamut episode when the viewer saves an intro they already skipped. Preserve playback progress while learning the selected segment.
- Discard learning prompts from an earlier seek after the viewer seeks again or switches episodes, and clear accumulated match votes at each seek.

## 2.2.14 - 2026-12-12

- Ignore stale skip decisions after seeking or switching episodes on Bahamut. Improve narrow popup layout.

## 2.2.13

### Release
- Corrected the extension version identifier to 2.2.13 to avoid reusing the previous release number.
- No runtime behavior changes from v2.2.12; the 3-second Bahamut Next Episode countdown and interaction cancellation remain unchanged.

## 2.2.12

### Added
- Added a 3-second countdown to the in-player Next Episode button shown after a learned ending is skipped while post-ending content remains.
- Moving the pointer inside the video or pressing inside the video cancels auto-advance while keeping the button available for manual use.

### Changed
- The near-end path now uses a 3-second countdown and attempts to click the site's native Next Episode control before falling back to the video-end seek.
- Preserved the existing 10-second remaining-content threshold, saved ending targets, multi-frame matching, and learning profile format.

### Safety
- Countdown timers and interaction listeners are cleared when the button is removed, the episode changes, or the player is unbound.
- No new permissions, network requests, or storage keys.

## 1.2.1

### Fixed
- Fixed an intermittent Next Episode miss when Netflix pre-renders the Post-play button while an ancestor is still hidden.
- Hidden candidate controls now observe their own element plus the bounded ancestor chain up to the Netflix watch root for `class`, `style`, `aria-hidden`, `aria-disabled`, and `disabled` changes.
- Added finite single-element visibility rechecks for hidden candidates, with a longer window for Next Episode because Netflix can pre-render Post-play UI well before revealing it.
- Candidate watcher cleanup now clears all retry timers and disconnects observers when the control is handled, removed, or expires.

### Safety / performance
- No `setInterval`, document-wide retry scan, or continuous RAF loop was added.
- Delayed rechecks only inspect the already-known candidate element; they do not call `document.querySelectorAll`.
- No new permissions, network requests, fuzzy text matching, or Netflix private APIs.

## 1.2.0

### Added
- Added Player Quick Settings directly inside Netflix `/watch/` pages.
- Added five in-player toggles matching the Firefox popup settings.
- Added Shadow DOM style isolation for the player settings UI.
- Added a native-anchor-first placement strategy using `[data-uia="control-flag"]` with a safe player-overlay fallback.
- Added player settings i18n strings for Traditional Chinese and English.
- Added quick-settings mount diagnostics to the popup status message response.

### Changed
- Popup and Player Quick Settings now explicitly share the same `browser.storage.local` setting keys.
- SPA navigation and DOM rebuild handling now also keeps the quick settings UI single-mounted.
- Fullscreen changes trigger one event-driven placement refresh; no animation loop or interval is used.
- Updated documentation and release test checklist for the new player UI.

### Safety / performance
- No new permissions.
- No new external API/network requests.
- No `setInterval`, continuous `requestAnimationFrame`, or high-frequency polling added.
- No fuzzy text matching added for auto-click actions.

## 1.1.0

### Changed
- Replaced 500ms document polling with event-driven DOM handling.
- Added SPA-aware `/watch/` activation behavior.
- Added stable per-action cooldowns to reduce duplicate clicks after Netflix re-renders.
- Restricted Next Episode handling to explicit Netflix selectors instead of text matching.
- Added selector fallbacks for intro/recap controls.
- Reordered Toastify before the content script so notification code is always available when needed.
- Removed the unused background script and greeting message handler.
- Converted manifest and popup strings to Firefox i18n.

### Added
- Optional Continue Playing / Still Watching handling, disabled by default.
- Toast notification setting.
- Popup playback status and per-tab session action count.
- `PRIVACY.md` and `TEST_CHECKLIST.md`.

## 1.0.2
- Previous release baseline.
