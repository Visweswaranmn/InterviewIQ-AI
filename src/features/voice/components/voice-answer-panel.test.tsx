import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

// Mock the browser-API hooks so the panel can be tested in jsdom.
const { recognition, recorder } = vi.hoisted(() => ({
  recognition: {
    supported: true,
    listening: false,
    interim: '',
    error: null as string | null,
    start: vi.fn(),
    stop: vi.fn(),
  },
  recorder: {
    supported: true,
    recording: false,
    audioUrl: null as string | null,
    error: null as string | null,
    start: vi.fn(),
    stop: vi.fn(),
    reset: vi.fn(),
  },
}));

vi.mock('../hooks/use-speech-recognition', () => ({
  useSpeechRecognition: () => recognition,
}));
vi.mock('../hooks/use-audio-recorder', () => ({
  useAudioRecorder: () => recorder,
}));

import { VoiceAnswerPanel } from './voice-answer-panel';

describe('VoiceAnswerPanel', () => {
  beforeEach(() => {
    recognition.supported = true;
    recognition.listening = false;
    recorder.audioUrl = null;
    vi.clearAllMocks();
  });

  it('sends a typed answer and clears the field', async () => {
    const onSend = vi.fn();
    render(<VoiceAnswerPanel onSend={onSend} />);
    const box = screen.getByLabelText('Your answer');
    await userEvent.type(box, 'My spoken answer');
    await userEvent.click(screen.getByRole('button', { name: /send answer/i }));
    expect(onSend).toHaveBeenCalledWith('My spoken answer');
    expect(box).toHaveValue('');
  });

  it('shows a record control when speech recognition is supported', () => {
    render(<VoiceAnswerPanel onSend={vi.fn()} />);
    expect(screen.getByRole('button', { name: /record/i })).toBeInTheDocument();
  });

  it('starts recognition and recording when Record is pressed', async () => {
    render(<VoiceAnswerPanel onSend={vi.fn()} />);
    await userEvent.click(screen.getByRole('button', { name: /record/i }));
    expect(recognition.start).toHaveBeenCalled();
    expect(recorder.start).toHaveBeenCalled();
  });

  it('degrades to typing when speech is unsupported', () => {
    recognition.supported = false;
    render(<VoiceAnswerPanel onSend={vi.fn()} />);
    expect(screen.getByText(/isn't supported/i)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /record/i })).not.toBeInTheDocument();
    // Typing + sending still works.
    expect(screen.getByLabelText('Your answer')).toBeInTheDocument();
  });

  it('disables sending while the interviewer responds', () => {
    render(<VoiceAnswerPanel onSend={vi.fn()} disabled />);
    expect(screen.getByRole('button', { name: /send answer/i })).toBeDisabled();
  });
});
