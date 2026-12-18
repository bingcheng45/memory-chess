/**
 * Runs `task` once the browser has painted the next frame. A tap that swaps the whole screen (Start round, Done, Try
 * again) otherwise holds its own paint until React has built and laid out the new screen, which on a mid-range phone
 * takes 200ms or more, and that wait is what Interaction to Next Paint measures. The frame callback runs before the
 * paint and the timeout after it, so the tap's own feedback is on screen first.
 */
export function afterNextPaint(task: () => void): void {
  if (typeof requestAnimationFrame !== "function") {
    setTimeout(task, 0);
    return;
  }
  requestAnimationFrame(() => setTimeout(task, 0));
}
