export function createPluckedStringSamples(midi, duration, sampleRate, random = Math.random) {
  const frameCount = Math.floor(duration * sampleRate);
  if (!Number.isFinite(midi) || frameCount < 1 || !Number.isFinite(sampleRate) || sampleRate <= 0) {
    throw new RangeError('A valid pitch, duration, and sample rate are required.');
  }

  const frequency = 440 * (2 ** ((midi - 69) / 12));
  const delayLength = Math.max(2, Math.round(sampleRate / frequency));
  const string = new Float32Array(delayLength);
  const samples = new Float32Array(frameCount);

  for (let index = 0; index < delayLength; index += 1) {
    string[index] = random() * 2 - 1;
  }

  const attackLength = Math.max(1, Math.round(sampleRate * 0.004));
  let cursor = 0;
  for (let index = 0; index < frameCount; index += 1) {
    const next = (cursor + 1) % delayLength;
    const filtered = (string[cursor] + string[next]) * 0.5;
    string[cursor] = filtered * 0.9997;
    cursor = next;

    const attack = Math.min(1, (index + 1) / attackLength);
    const decay = Math.exp(-2.4 * index / frameCount);
    samples[index] = filtered * attack * decay;
  }

  return samples;
}
