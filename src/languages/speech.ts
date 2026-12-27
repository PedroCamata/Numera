export function isSpeechSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance !== 'undefined'
  );
}

export function speakWord(
  text: string,
  lang: string,
  rate = 0.92
): boolean {
  if (!isSpeechSupported()) return false;

  try {
    const synth = window.speechSynthesis;
    synth.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = rate;
    utterance.pitch = 1.0;

    const voices = synth.getVoices();
    const langPrefix = lang.split('-')[0].toLowerCase();
    const preferred =
      voices.find((v) => v.lang.toLowerCase() === lang.toLowerCase()) ??
      voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix));
    if (preferred) {
      utterance.voice = preferred;
    }

    synth.speak(utterance);
    return true;
  } catch {
    return false;
  }
}

export function speakSequence(
  sentences: string[],
  lang: string,
  rate = 0.92,
  onEnd?: () => void
): () => void {
  if (!isSpeechSupported() || sentences.length === 0) {
    onEnd?.();
    return () => {};
  }

  let cancelled = false;
  const synth = window.speechSynthesis;
  const voices = synth.getVoices();
  const langPrefix = lang.split('-')[0].toLowerCase();
  const preferred =
    voices.find((v) => v.lang.toLowerCase() === lang.toLowerCase()) ??
    voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix));

  try {
    synth.cancel();
  } catch {
    // Ignore
  }

  const speakNext = (index: number) => {
    if (cancelled || index >= sentences.length) {
      if (!cancelled) onEnd?.();
      return;
    }

    const text = sentences[index].trim();
    if (!text) {
      speakNext(index + 1);
      return;
    }

    try {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang;
      utterance.rate = rate;
      utterance.pitch = 1.0;
      if (preferred) {
        utterance.voice = preferred;
      }
      utterance.onend = () => speakNext(index + 1);
      utterance.onerror = () => {
        if (!cancelled) onEnd?.();
      };
      synth.speak(utterance);
    } catch {
      if (!cancelled) onEnd?.();
    }
  };

  speakNext(0);

  return () => {
    cancelled = true;
    stopSpeech();
  };
}

export function stopSpeech(): void {
  if (!isSpeechSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore
  }
}
