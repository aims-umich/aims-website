/** The angle shown by the still image and the first live frame. */
export const REST_ANGLE = 150;

/**
 * The one input to the hero scene. Degrees: 0 = absorber facing the core,
 * 180 = facing away. Until a visitor takes over, the scene moves it by itself.
 */
export function createDrum() {
  let angle = REST_ANGLE;
  let taken = false;
  let redraw = () => {};
  return {
    angle: () => angle,
    isTaken: () => taken,
    /** Moved by the scene's own cycle. */
    drift(next: number) {
      angle = next;
    },
    /** Moved by the visitor, who keeps control from then on. */
    take(next: number) {
      taken = true;
      angle = Math.min(180, Math.max(0, next));
      redraw();
    },
    /** Called after a change, for when nothing else is asking for frames. */
    onTake(callback: () => void) {
      redraw = callback;
    },
  };
}

export type Drum = ReturnType<typeof createDrum>;
