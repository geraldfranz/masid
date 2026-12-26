/** Milliseconds. Key movement and the shake length live in src/styles. */
export const TIMINGS = {
  beforePattern: 600,
  /** The tapped key turns red first, then the whole board. */
  wrongSpread: 80,
  mistake: 640,
  beforeReplay: 300,
};

/** After a mistake the pattern flashes again, for a share of its normal time. */
export const REPLAY = { share: 0.35, minMs: 250 };

export const LIVES = 3;
