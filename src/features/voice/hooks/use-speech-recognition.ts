import { useCallback, useEffect, useRef, useState } from 'react';

function getRecognition(): SpeechRecognitionConstructor | undefined {
  if (typeof window === 'undefined') return undefined;
  return window.SpeechRecognition ?? window.webkitSpeechRecognition;
}

interface UseSpeechRecognitionOptions {
  /** Called with each newly finalized chunk of transcript. */
  onFinalTranscript?: (text: string) => void;
}

/**
 * Speech-to-text via the Web Speech API. Exposes the interim (in-progress)
 * transcript live, and streams finalized chunks to `onFinalTranscript` so the
 * caller owns the authoritative answer text (and can edit it).
 */
export function useSpeechRecognition({
  onFinalTranscript,
}: UseSpeechRecognitionOptions = {}) {
  const Recognition = getRecognition();
  const supported = Boolean(Recognition);

  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const callbackRef = useRef(onFinalTranscript);
  callbackRef.current = onFinalTranscript;

  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState('');
  const [error, setError] = useState<string | null>(null);

  const stop = useCallback(() => {
    recognitionRef.current?.stop();
  }, []);

  const start = useCallback(() => {
    if (!Recognition || recognitionRef.current) return;
    setError(null);
    setInterim('');

    const recognition = new Recognition();
    recognition.lang = 'en-US';
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onresult = (event) => {
      let interimText = '';
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const result = event.results[i]!;
        const text = result[0]?.transcript ?? '';
        if (result.isFinal) {
          callbackRef.current?.(text.trim());
        } else {
          interimText += text;
        }
      }
      setInterim(interimText);
    };
    recognition.onerror = (event) => {
      setError(
        event.error === 'not-allowed'
          ? 'Microphone access was blocked.'
          : 'Speech recognition error. Try again.',
      );
    };
    recognition.onend = () => {
      setListening(false);
      setInterim('');
      recognitionRef.current = null;
    };

    recognitionRef.current = recognition;
    recognition.start();
    setListening(true);
  }, [Recognition]);

  // Clean up if the component unmounts mid-listen.
  useEffect(() => () => recognitionRef.current?.abort(), []);

  return { start, stop, listening, interim, error, supported };
}
