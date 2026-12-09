// Pure presentation adapter: converts landmark entities to module draw options.
// No gameplay mutation, no random, no DOM.

import { drawLungLandmark } from './lung-landmarks.js';

export const DEFAULT_TRIAL_DURATION = 18;

// Bottom-center anchors chosen per kind:
// - spring +24: old pool was centered on l.y; 64px prop bottoms at +24, top at -40,
//   leaving the name at y-55 above the prop.
// - trial +14: matches the old platform bottom (+14); 56px prop tops at -42,
//   name baseline -44 stays above; progress bar at +34 stays below.
// - encounter +9: matches the old box bottom (+9); 60px prop tops at -51,
//   name baseline -55 stays above.
export const LUNG_ANCHORS = Object.freeze({
  spring: 24,
  trial: 14,
  encounter: 9
});

export function isLungLandmark(kind) {
  return kind === 'spring' || kind === 'trial' || kind === 'encounter';
}

export function normalizeTrialProgress(progress, duration) {
  const total = Number.isFinite(duration) && duration > 0 ? duration : DEFAULT_TRIAL_DURATION;
  const elapsed = Number.isFinite(progress) ? progress : 0;
  return Math.max(0, Math.min(1, elapsed / total));
}

export function lungLandmarkOptions(landmark, time) {
  const kind = landmark.kind;
  const completed = landmark.completed === true;
  const active = completed ? false : landmark.active === true;
  const x = Math.round(Number.isFinite(landmark.x) ? landmark.x : 0);
  const y = Math.round((Number.isFinite(landmark.y) ? landmark.y : 0) + (LUNG_ANCHORS[kind] || 0));
  const progress = kind === 'trial'
    ? normalizeTrialProgress(landmark.progress, landmark.duration)
    : 0;

  return {
    kind,
    x,
    y,
    time: Number.isFinite(time) ? time : 0,
    completed,
    active,
    progress
  };
}

export function drawLungLandmarkEntity(ctx, landmark, time) {
  if (!isLungLandmark(landmark?.kind)) return false;
  drawLungLandmark(ctx, lungLandmarkOptions(landmark, time));
  return true;
}
