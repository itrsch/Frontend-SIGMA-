import { useEffect, useRef, useState } from 'react';

function savedSoundPreference(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function useNotificationSound(userId, criticalAlarmActive) {
  const key = `sigma:notification-sound:${userId}`;
  const [preference, setPreference] = useState(() => savedSoundPreference(key));
  const enabled = preference === 'on';
  const latest = useRef(null);
  const audio = useRef(null);
  const tone = useRef(null);

  useEffect(() => {
    if (!enabled) return;

    function unlock() {
      if (audio.current?.state === 'running') return;
      try {
        audio.current ??= new AudioContext();
        void audio.current.resume().catch(() => {});
      } catch {
        // Audio can be unavailable in a managed browser.
      }
    }

    window.addEventListener('pointerup', unlock);
    window.addEventListener('keydown', unlock);
    return () => {
      window.removeEventListener('pointerup', unlock);
      window.removeEventListener('keydown', unlock);
      const context = audio.current;
      audio.current = null;
      if (context) void context.close().catch(() => {});
    };
  }, [enabled]);

  useEffect(() => {
    if (criticalAlarmActive) tone.current?.stop();
  }, [criticalAlarmActive]);

  function play() {
    const context = audio.current;
    if (context?.state !== 'running' || criticalAlarmActive || !document.hasFocus()) return;

    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const start = context.currentTime;
    oscillator.frequency.setValueAtTime(660, start);
    oscillator.frequency.setValueAtTime(880, start + 0.075);
    gain.gain.setValueAtTime(0.001, start);
    gain.gain.exponentialRampToValueAtTime(0.12, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.18);
    oscillator.connect(gain).connect(context.destination);
    oscillator.onended = () => {
      oscillator.disconnect();
      gain.disconnect();
      if (tone.current === oscillator) tone.current = null;
    };
    tone.current?.stop();
    tone.current = oscillator;
    oscillator.start(start);
    oscillator.stop(start + 0.18);
  }

  function chooseSound(next) {
    const value = next ? 'on' : 'off';
    latest.current = null;
    setPreference(value);
    try {
      localStorage.setItem(key, value);
    } catch {
      // The preference remains in effect for this session.
    }
    if (next) {
      try {
        audio.current ??= new AudioContext();
        void audio.current.resume().then(play).catch(() => {});
      } catch {
        // The notification list remains usable without audio.
      }
    }
  }

  function checkNewItems(items) {
    const previous = latest.current;
    const next = previous
      ? { timestamp: previous.timestamp, ids: new Set(previous.ids) }
      : { timestamp: -Infinity, ids: new Set() };
    let hasNewItems = false;
    for (const { id, created_at } of items) {
      const timestamp = Date.parse(created_at);
      if (!Number.isFinite(timestamp) || !id) continue;
      if (previous && (timestamp > previous.timestamp ||
        (timestamp === previous.timestamp && !previous.ids.has(id)))) {
        hasNewItems = true;
      }
      if (timestamp > next.timestamp) {
        next.timestamp = timestamp;
        next.ids.clear();
      }
      if (timestamp === next.timestamp) next.ids.add(id);
    }
    latest.current = next;
    if (hasNewItems) play();
  }

  return { enabled, hasPreference: preference !== null, chooseSound, checkNewItems };
}
