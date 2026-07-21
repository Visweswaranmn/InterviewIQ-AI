import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useSpeechRecognition } from './use-speech-recognition';
import { useSpeechSynthesis } from './use-speech-synthesis';

describe('voice feature detection', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('reports speech recognition as unsupported when the API is absent', () => {
    const { result } = renderHook(() => useSpeechRecognition());
    expect(result.current.supported).toBe(false);
  });

  it('detects speech recognition when the constructor exists', () => {
    class FakeRecognition {
      start = vi.fn();
      stop = vi.fn();
      abort = vi.fn();
    }
    vi.stubGlobal('SpeechRecognition', FakeRecognition);
    // The hook reads window.SpeechRecognition.
    (window as unknown as { SpeechRecognition: unknown }).SpeechRecognition =
      FakeRecognition;

    const { result } = renderHook(() => useSpeechRecognition());
    expect(result.current.supported).toBe(true);

    delete (window as unknown as { SpeechRecognition?: unknown }).SpeechRecognition;
  });

  it('reports speech synthesis as unsupported in jsdom', () => {
    const { result } = renderHook(() => useSpeechSynthesis());
    expect(result.current.supported).toBe(false);
  });
});
