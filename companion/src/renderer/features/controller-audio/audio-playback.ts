// Plays the speaker test tone and the live microphone monitor through the
// bridge's Windows audio endpoints, found by matching device labels.
import testSpeakerToneUrl from '../../assets/test-speaker-tone-silence-tail.mp3';
import {
  bridgeAudioInputLabelScore,
  bridgeAudioOutputLabelScore,
  isBridgeAudioDeviceLabel
} from './audio-endpoint-matching';
import {
  BRIDGE_AUDIO_ENDPOINT_UNAVAILABLE,
  BRIDGE_MIC_ENDPOINT_UNAVAILABLE,
  TEST_SPEAKER_ENDPOINT_ATTEMPTS,
  TEST_SPEAKER_ENDPOINT_RETRY_MS,
  TEST_SPEAKER_ENDPOINT_VERIFY_MS,
  TEST_SPEAKER_PREROLL_MS
} from './model';

type SinkSelectableAudio = HTMLAudioElement & {
  setSinkId?: (sinkId: string) => Promise<void>;
  sinkId?: string;
};

export function bridgeAudioOutputScore(device: MediaDeviceInfo): number {
  return bridgeAudioOutputLabelScore(device.label);
}

export function bridgeAudioInputScore(device: MediaDeviceInfo): number {
  return bridgeAudioInputLabelScore(device.label);
}

export async function findBridgeAudioOutputIdOnce(): Promise<string | null> {
  if (!navigator.mediaDevices?.enumerateDevices) {
    return null;
  }

  try {
    const devices = await navigator.mediaDevices.enumerateDevices();
    const outputs = devices.filter((device) => (
      device.kind === 'audiooutput'
      && isBridgeAudioDeviceLabel(device.label)
      && device.deviceId
      && device.deviceId !== 'default'
      && device.deviceId !== 'communications'
    ));
    outputs.sort((left, right) => bridgeAudioOutputScore(right) - bridgeAudioOutputScore(left));
    const output = outputs[0];
    return output?.deviceId ?? null;
  } catch {
    return null;
  }
}

export async function findBridgeAudioInputIdOnce(): Promise<string | null> {
  if (!navigator.mediaDevices?.enumerateDevices) {
    return null;
  }

  try {
    const devices = await navigator.mediaDevices.enumerateDevices();
    const inputs = devices.filter((device) => (
      device.kind === 'audioinput'
      && isBridgeAudioDeviceLabel(device.label)
      && !/raw\s*pcm/i.test(device.label)
      && device.deviceId
      && device.deviceId !== 'default'
      && device.deviceId !== 'communications'
    ));
    inputs.sort((left, right) => bridgeAudioInputScore(right) - bridgeAudioInputScore(left));
    const input = inputs[0];
    return input?.deviceId ?? null;
  } catch {
    return null;
  }
}

export async function unlockMediaDeviceLabels(): Promise<boolean> {
  if (!navigator.mediaDevices?.getUserMedia) {
    return false;
  }

  let permissionStream: MediaStream | null = null;
  try {
    permissionStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
    return true;
  } catch {
    return false;
  } finally {
    permissionStream?.getTracks().forEach((track) => track.stop());
  }
}

export async function findBridgeAudioInputId(): Promise<string | null> {
  let inputId = await findBridgeAudioInputIdOnce();
  if (inputId || !navigator.mediaDevices?.getUserMedia) {
    return inputId;
  }

  if (!await unlockMediaDeviceLabels()) {
    return null;
  }

  inputId = await findBridgeAudioInputIdOnce();
  return inputId;
}

export function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

export function writeAscii(view: DataView, offset: number, value: string): void {
  for (let index = 0; index < value.length; index += 1) {
    view.setUint8(offset + index, value.charCodeAt(index));
  }
}

let speakerPrerollSilenceUrl: string | null = null;

export function getSpeakerPrerollSilenceUrl(): string {
  if (speakerPrerollSilenceUrl) {
    return speakerPrerollSilenceUrl;
  }

  const sampleRate = 48000;
  const channels = 2;
  const bytesPerSample = 2;
  const frames = Math.round((sampleRate * TEST_SPEAKER_PREROLL_MS) / 1000);
  const dataSize = frames * channels * bytesPerSample;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  writeAscii(view, 0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeAscii(view, 8, 'WAVE');
  writeAscii(view, 12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, channels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * channels * bytesPerSample, true);
  view.setUint16(32, channels * bytesPerSample, true);
  view.setUint16(34, bytesPerSample * 8, true);
  writeAscii(view, 36, 'data');
  view.setUint32(40, dataSize, true);

  speakerPrerollSilenceUrl = URL.createObjectURL(new Blob([buffer], { type: 'audio/wav' }));
  return speakerPrerollSilenceUrl;
}

export async function findBridgeAudioOutputId(attempts = 1): Promise<string | null> {
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    const sinkId = await findBridgeAudioOutputIdOnce();
    if (sinkId) {
      return sinkId;
    }
    if (attempt + 1 < attempts) {
      await delay(TEST_SPEAKER_ENDPOINT_RETRY_MS);
    }
  }
  if (await unlockMediaDeviceLabels()) {
    for (let attempt = 0; attempt < attempts; attempt += 1) {
      const sinkId = await findBridgeAudioOutputIdOnce();
      if (sinkId) {
        return sinkId;
      }
      if (attempt + 1 < attempts) {
        await delay(TEST_SPEAKER_ENDPOINT_RETRY_MS);
      }
    }
  }
  return null;
}

let speakerToneAudio: SinkSelectableAudio | null = null;
let speakerToneSinkId: string | null = null;

export function resetSpeakerToneAudio(): void {
  if (speakerToneAudio) {
    try {
      speakerToneAudio.pause();
      speakerToneAudio.removeAttribute('src');
      speakerToneAudio.load();
    } catch {
      // Ignore teardown races while Windows is removing the audio endpoint.
    }
  }
  speakerToneAudio = null;
  speakerToneSinkId = null;
}

export async function playSpeakerAudioSource(sourceUrl: string): Promise<void> {
  const sinkId = await findBridgeAudioOutputId(TEST_SPEAKER_ENDPOINT_ATTEMPTS);
  if (!sinkId) {
    throw new Error(BRIDGE_AUDIO_ENDPOINT_UNAVAILABLE);
  }

  // Reuse the persistent Audio element if the endpoint hasn't changed.
  // This keeps the WASAPI session alive so the firmware audio pipeline stays warm.
  if (!speakerToneAudio || speakerToneSinkId !== sinkId) {
    const audio = new Audio() as SinkSelectableAudio;
    audio.volume = 1;
    if (!audio.setSinkId) {
      throw new Error(BRIDGE_AUDIO_ENDPOINT_UNAVAILABLE);
    }
    try {
      await audio.setSinkId(sinkId);
    } catch {
      throw new Error(BRIDGE_AUDIO_ENDPOINT_UNAVAILABLE);
    }
    if (audio.sinkId !== undefined && audio.sinkId !== sinkId) {
      throw new Error(BRIDGE_AUDIO_ENDPOINT_UNAVAILABLE);
    }
    speakerToneAudio = audio;
    speakerToneSinkId = sinkId;
  }

  const audio = speakerToneAudio;
  audio.src = sourceUrl;
  audio.currentTime = 0;

  await new Promise<void>((resolve, reject) => {
    let settled = false;
    const mediaDevices = navigator.mediaDevices;
    const fail = (error: Error) => {
      if (settled) {
        return;
      }
      settled = true;
      cleanup();
      reject(error);
    };
    const finish = () => {
      if (settled) {
        return;
      }
      settled = true;
      cleanup();
      resolve();
    };
    const verifySink = () => {
      void (async () => {
        const currentSinkId = await findBridgeAudioOutputIdOnce();
        if (
          currentSinkId !== sinkId
          || (audio.sinkId !== undefined && audio.sinkId !== sinkId)
        ) {
          resetSpeakerToneAudio();
          fail(new Error(BRIDGE_AUDIO_ENDPOINT_UNAVAILABLE));
        }
      })();
    };
    const verifyTimer = window.setInterval(verifySink, TEST_SPEAKER_ENDPOINT_VERIFY_MS);
    function cleanup() {
      window.clearInterval(verifyTimer);
      audio.removeEventListener('ended', finish);
      audio.removeEventListener('error', onAudioError);
      mediaDevices?.removeEventListener?.('devicechange', verifySink);
    }
    function onAudioError() {
      fail(new Error('Speaker test audio playback failed.'));
    }

    audio.addEventListener('ended', finish, { once: true });
    audio.addEventListener('error', onAudioError, { once: true });
    mediaDevices?.addEventListener?.('devicechange', verifySink);
    audio.play().then(verifySink).catch((error: unknown) => {
      fail(error instanceof Error ? error : new Error('Speaker test audio playback failed.'));
    });
  });
}

export async function playSpeakerToneFile(): Promise<void> {
  await playSpeakerAudioSource(getSpeakerPrerollSilenceUrl());
  await delay(25);
  await playSpeakerAudioSource(testSpeakerToneUrl);
}

let micListenAudio: HTMLAudioElement | null = null;
let micListenStream: MediaStream | null = null;
let micListenTimer: number | null = null;
let micListenResolve: (() => void) | null = null;
let micListenRaf: number | null = null;
let micListenContext: AudioContext | null = null;
let micListenMeterStream: MediaStream | null = null;
let micListenReader: ReadableStreamDefaultReader<unknown> | null = null;

type RawAudioDataFrame = {
  readonly format?: string | null;
  readonly allocationSize: (options: { planeIndex: number }) => number;
  readonly copyTo: (destination: BufferSource, options: { planeIndex: number }) => void;
  readonly close: () => void;
};

type TrackProcessorCtor = new (init: { track: MediaStreamTrack }) => {
  readonly readable: ReadableStream<RawAudioDataFrame>;
};

function extractAudioDataLevel(audioData: RawAudioDataFrame): number {
  const byteLength = audioData.allocationSize({ planeIndex: 0 });
  if (byteLength <= 0) return 0;
  const buffer = new ArrayBuffer(byteLength);
  audioData.copyTo(buffer, { planeIndex: 0 });
  const fmt = audioData.format ?? 'f32';
  let sumSquares = 0;
  let peak = 0;
  let count = 0;
  if (fmt.startsWith('f32')) {
    const view = new Float32Array(buffer);
    count = view.length;
    for (let i = 0; i < count; i += 1) {
      const s = Math.abs(view[i]);
      sumSquares += s * s;
      if (s > peak) peak = s;
    }
  } else if (fmt.startsWith('s16')) {
    const view = new Int16Array(buffer);
    count = view.length;
    for (let i = 0; i < count; i += 1) {
      const s = Math.abs(view[i]) / 32768;
      sumSquares += s * s;
      if (s > peak) peak = s;
    }
  } else if (fmt.startsWith('s32')) {
    const view = new Int32Array(buffer);
    count = view.length;
    for (let i = 0; i < count; i += 1) {
      const s = Math.abs(view[i]) / 2147483648;
      sumSquares += s * s;
      if (s > peak) peak = s;
    }
  } else if (fmt.startsWith('u8')) {
    const view = new Uint8Array(buffer);
    count = view.length;
    for (let i = 0; i < count; i += 1) {
      const s = Math.abs(view[i] - 128) / 128;
      sumSquares += s * s;
      if (s > peak) peak = s;
    }
  }
  if (count === 0) return 0;
  const rms = Math.sqrt(sumSquares / count);
  return Math.min(1, Math.max(Math.pow(rms * 18, 0.55), Math.pow(peak * 8, 0.65)));
}

export function stopMicLiveListen(): void {
  if (micListenReader) {
    void micListenReader.cancel().catch(() => {});
    micListenReader = null;
  }
  if (micListenRaf !== null) {
    window.cancelAnimationFrame(micListenRaf);
    micListenRaf = null;
  }
  if (micListenContext) {
    void micListenContext.close().catch(() => {});
    micListenContext = null;
  }
  micListenMeterStream?.getTracks().forEach((track) => track.stop());
  micListenMeterStream = null;
  if (micListenTimer !== null) {
    window.clearTimeout(micListenTimer);
  }
  micListenTimer = null;
  if (micListenAudio) {
    try {
      micListenAudio.pause();
      micListenAudio.srcObject = null;
    } catch {
      // Ignore teardown races while the mic endpoint is closing.
    }
  }
  micListenAudio = null;
  micListenStream?.getTracks().forEach((track) => track.stop());
  micListenStream = null;
  const resolve = micListenResolve;
  micListenResolve = null;
  resolve?.();
}

export async function openBridgeMicStream(): Promise<MediaStream> {
  if (!navigator.mediaDevices?.getUserMedia) {
    throw new Error(BRIDGE_MIC_ENDPOINT_UNAVAILABLE);
  }

  const inputId = await findBridgeAudioInputId();
  if (!inputId) {
    throw new Error(BRIDGE_MIC_ENDPOINT_UNAVAILABLE);
  }

  return navigator.mediaDevices.getUserMedia({
    audio: {
      deviceId: { exact: inputId },
      echoCancellation: false,
      noiseSuppression: false,
      autoGainControl: false
    },
    video: false
  });
}

export async function playMicLiveListen(durationMs: number, onLevel?: (level: number) => void): Promise<void> {
  stopMicLiveListen();
  const stream = await openBridgeMicStream();
  const audio = new Audio();
  audio.srcObject = stream;
  audio.volume = 1;
  micListenAudio = audio;
  micListenStream = stream;

  try {
    await audio.play();
  } catch (error) {
    stopMicLiveListen();
    throw error;
  }

  if (onLevel) {
    const meterStream = stream.clone();
    micListenMeterStream = meterStream;
    const meterTrack = meterStream.getAudioTracks()[0];
    const Processor = (globalThis as unknown as { MediaStreamTrackProcessor?: TrackProcessorCtor }).MediaStreamTrackProcessor;

    if (meterTrack && typeof Processor === 'function') {
      try {
        const processor = new Processor({ track: meterTrack });
        const reader = processor.readable.getReader();
        micListenReader = reader as ReadableStreamDefaultReader<unknown>;
        let smoothed = 0;
        let lastEmitMs = 0;
        void (async () => {
          try {
            while (micListenReader === (reader as unknown)) {
              const { value, done } = await reader.read();
              if (done || !value) break;
              let raw = 0;
              try {
                raw = extractAudioDataLevel(value);
              } finally {
                value.close();
              }
              smoothed = raw > smoothed ? raw : smoothed * 0.78 + raw * 0.22;
              const now = performance.now();
              if (now - lastEmitMs >= 32) {
                lastEmitMs = now;
                onLevel(smoothed);
              }
            }
          } catch {
            // Reader cancelled or stream ended.
          }
        })();
      } catch {
        // Fall through to AudioContext if MediaStreamTrackProcessor failed.
      }
    }

    if (!micListenReader && meterTrack && typeof AudioContext !== 'undefined') {
      try {
        const trackSampleRate = meterTrack.getSettings?.().sampleRate;
        const ctx = trackSampleRate ? new AudioContext({ sampleRate: trackSampleRate }) : new AudioContext();
        if (ctx.state === 'suspended') {
          await ctx.resume();
        }
        micListenContext = ctx;
        const source = ctx.createMediaStreamSource(meterStream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 256;
        analyser.smoothingTimeConstant = 0.35;
        const silentGain = ctx.createGain();
        silentGain.gain.value = 0;
        source.connect(analyser);
        analyser.connect(silentGain);
        silentGain.connect(ctx.destination);
        const timeData = new Float32Array(analyser.fftSize);
        let smoothed = 0;
        const tick = () => {
          if (!micListenContext) return;
          analyser.getFloatTimeDomainData(timeData);
          let sumSquares = 0;
          let peak = 0;
          for (let i = 0; i < timeData.length; i += 1) {
            const sample = Math.abs(timeData[i]);
            sumSquares += sample * sample;
            if (sample > peak) peak = sample;
          }
          const rms = Math.sqrt(sumSquares / timeData.length);
          const raw = Math.min(1, Math.max(Math.pow(rms * 18, 0.55), Math.pow(peak * 8, 0.65)));
          smoothed = raw > smoothed ? raw : smoothed * 0.78 + raw * 0.22;
          onLevel(smoothed);
          micListenRaf = window.requestAnimationFrame(tick);
        };
        micListenRaf = window.requestAnimationFrame(tick);
      } catch {
        // Ignore analyser setup failures; audio playback still works.
      }
    }
  }

  await new Promise<void>((resolve) => {
    micListenResolve = resolve;
    micListenTimer = window.setTimeout(stopMicLiveListen, durationMs);
  });
}
