// Pure helpers for reusing a decoded mono channel buffer instead of cloning
// it. A 3-hour 16 kHz float32 recording is already ~659 MiB; an extra
// getChannelData().slice() copy would push the decode stage over the 768 MiB
// preflight budget while the AudioBuffer is still live.
//
// Relative imports here deliberately (see note at top of ./settings.ts).

/** True when `channel` already owns a standalone ArrayBuffer covering every sample. */
export function canReuseMonoChannel(channel: Float32Array): channel is Float32Array<ArrayBuffer> {
  return (
    channel.buffer instanceof ArrayBuffer &&
    channel.byteOffset === 0 &&
    channel.byteLength === channel.buffer.byteLength
  );
}

/**
 * Returns the channel samples without allocating a second full-duration copy
 * when the view already owns its buffer. Falls back to slice() for views into
 * a larger or shared buffer.
 */
export function reuseOrCopyMonoChannel(channel: Float32Array): Float32Array<ArrayBuffer> {
  if (canReuseMonoChannel(channel)) return channel;
  return channel.slice() as Float32Array<ArrayBuffer>;
}
