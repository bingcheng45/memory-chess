import { afterNextPaint } from "@/lib/utils/afterNextPaint";

describe("afterNextPaint", () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it("waits for the next frame and then for the task after it, so the frame paints first", () => {
    const frames: FrameRequestCallback[] = [];
    jest.spyOn(window, "requestAnimationFrame").mockImplementation((callback) => frames.push(callback));
    const task = jest.fn();

    afterNextPaint(task);
    jest.runOnlyPendingTimers();
    expect(task).not.toHaveBeenCalled();

    frames.forEach((frame) => frame(0));
    expect(task).not.toHaveBeenCalled();

    jest.runOnlyPendingTimers();
    expect(task).toHaveBeenCalledTimes(1);
  });

  it("falls back to a timeout where there are no animation frames", () => {
    const original = window.requestAnimationFrame;
    // @ts-expect-error -- simulating a runtime without the API
    delete window.requestAnimationFrame;
    const task = jest.fn();

    try {
      afterNextPaint(task);
      expect(task).not.toHaveBeenCalled();
      jest.runOnlyPendingTimers();
      expect(task).toHaveBeenCalledTimes(1);
    } finally {
      window.requestAnimationFrame = original;
    }
  });
});
