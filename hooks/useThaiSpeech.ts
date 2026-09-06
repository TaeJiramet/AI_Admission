'use client';

import { useState, useEffect, useCallback, useRef } from 'react';

/**
 * Thai TTS hook with server-side gTTS audio generation.
 *
 * Primary:  POST /api/tts → gTTS (Google Translate free TTS) → new Audio().play()
 * Fallback: window.speechSynthesis with lang='th-TH' if server fails
 */
export function useThaiSpeech() {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [ttsError, setTtsError] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const mountedRef = useRef(true);

  // Track mounted state
  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  // ─── Stop any playing audio ───
  const stopAudio = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    if (mountedRef.current) setIsSpeaking(false);
  }, []);

  // ─── Server-side TTS (gTTS) ───
  const speakServer = useCallback(async (text: string): Promise<boolean> => {
    try {
      stopAudio();

      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });

      if (!res.ok) {
        console.warn('[useThaiSpeech] Server TTS failed:', res.status);
        return false;
      }

      const blob = await res.blob();
      if (blob.size === 0) return false;

      const audioUrl = URL.createObjectURL(blob);
      const audio = new Audio(audioUrl);
      audioRef.current = audio;

      return new Promise((resolve) => {
        audio.onplay = () => {
          if (mountedRef.current) setIsSpeaking(true);
        };

        audio.onended = () => {
          URL.revokeObjectURL(audioUrl);
          if (mountedRef.current) {
            setIsSpeaking(false);
            audioRef.current = null;
          }
          resolve(true);
        };

        audio.onerror = () => {
          URL.revokeObjectURL(audioUrl);
          if (mountedRef.current) {
            setIsSpeaking(false);
            audioRef.current = null;
          }
          resolve(false);
        };

        // Attempt to play — may fail if autoplay is blocked
        audio.play().catch(() => {
          URL.revokeObjectURL(audioUrl);
          if (mountedRef.current) {
            setIsSpeaking(false);
            audioRef.current = null;
          }
          resolve(false);
        });
      });
    } catch (err) {
      console.warn('[useThaiSpeech] Server TTS error:', err);
      return false;
    }
  }, [stopAudio]);

  // ─── Web Speech API fallback ───
  const speakFallback = useCallback((text: string): Promise<boolean> => {
    return new Promise((resolve) => {
      if (typeof window === 'undefined' || !window.speechSynthesis) {
        resolve(false);
        return;
      }

      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'th-TH';
      utterance.rate = 1.0;
      utterance.pitch = 1.0;

      // Strict Thai voice filter
      const voices = window.speechSynthesis.getVoices();
      const thaiVoice = voices.find((v) => v.lang.includes('th') || v.lang.includes('TH'));
      if (thaiVoice) {
        utterance.voice = thaiVoice;
        console.log('[useThaiSpeech] Fallback voice:', thaiVoice.name);
      } else {
        utterance.voice = null;
        console.log('[useThaiSpeech] Fallback voice: Default System th-TH');
      }

      utterance.onstart = () => {
        if (mountedRef.current) setIsSpeaking(true);
      };

      utterance.onend = () => {
        if (mountedRef.current) setIsSpeaking(false);
        resolve(true);
      };

      utterance.onerror = (event) => {
        if (mountedRef.current) setIsSpeaking(false);
        if (event.error === 'canceled') {
          resolve(true);
          return;
        }
        resolve(false);
      };

      try {
        window.speechSynthesis.resume();
        window.speechSynthesis.speak(utterance);
      } catch {
        if (mountedRef.current) setIsSpeaking(false);
        resolve(false);
      }
    });
  }, []);

  // ─── Main speak function ───
  const speak = useCallback(async (text: string): Promise<{ autoplayBlocked?: boolean }> => {
    setTtsError(null);
    stopAudio();

    // 1) Try server-side gTTS first
    const serverOk = await speakServer(text);
    if (serverOk) return {};

    // 2) Fallback to Web Speech API
    console.log('[useThaiSpeech] Server TTS ไม่สำเร็จ — ใช้ Web Speech API แทน');
    const fallbackOk = await speakFallback(text);
    if (fallbackOk) return {};

    // 3) Both failed
    if (mountedRef.current) {
      setTtsError('ไม่สามารถอ่านเสียงคำถามได้ กรุณาลองกดฟังอีกครั้ง');
    }
    return { autoplayBlocked: true };
  }, [stopAudio, speakServer, speakFallback]);

  // Cleanup on unmount
  useEffect(() => {
    return () => stopAudio();
  }, [stopAudio]);

  return { speak, cancel: stopAudio, isSpeaking, ttsError };
}
