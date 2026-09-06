'use client';

import { useState, useEffect, useRef, useCallback } from 'react';

export const useSpeechToText = () => {
  const [liveSpeechText, setLiveSpeechText] = useState('');
  const [isMicOn, setIsMicOn] = useState(false);
  const [isSupported, setIsSupported] = useState(true);
  const [speechError, setSpeechError] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);
  const isMicActiveRef = useRef(false);
  const accumulatedTextRef = useRef('');

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setIsSupported(false);
      setSpeechError('เบราว์เซอร์นี้ไม่รองรับการแปลงเสียงเป็นข้อความ แนะนำให้ใช้ Google Chrome หรือ Microsoft Edge');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'th-TH';

    recognition.onstart = () => {
      setIsMicOn(true);
      setSpeechError(null);
    };

    recognition.onresult = (event: any) => {
      let interimTranscript = '';
      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        const transcriptChunk = event.results[index][0].transcript;
        if (event.results[index].isFinal) accumulatedTextRef.current += `${transcriptChunk} `;
        else interimTranscript += transcriptChunk;
      }
      setLiveSpeechText(accumulatedTextRef.current + interimTranscript);
    };

    recognition.onerror = (event: any) => {
      const code = event?.error || 'unknown';
      const messages: Record<string, string> = {
        'not-allowed': 'ไม่ได้รับสิทธิ์ใช้ไมโครโฟน กรุณาอนุญาตไมโครโฟนในแถบที่อยู่ของเบราว์เซอร์',
        'service-not-allowed': 'เบราว์เซอร์ไม่อนุญาตบริการแปลงเสียงเป็นข้อความ',
        'audio-capture': 'ไม่พบไมโครโฟนหรือไมโครโฟนกำลังถูกใช้งานโดยโปรแกรมอื่น',
        network: 'เชื่อมต่อบริการแปลงเสียงไม่สำเร็จ กรุณาตรวจสอบอินเทอร์เน็ต',
        'language-not-supported': 'เบราว์เซอร์ไม่รองรับการแปลงเสียงภาษาไทย',
      };
      if (code !== 'no-speech' && code !== 'aborted') setSpeechError(messages[code] || `ระบบแปลงเสียงขัดข้อง (${code})`);
      if (['not-allowed', 'service-not-allowed', 'audio-capture'].includes(code)) {
        isMicActiveRef.current = false;
        setIsMicOn(false);
      }
    };

    recognition.onend = () => {
      if (!isMicActiveRef.current) {
        setIsMicOn(false);
        return;
      }
      window.setTimeout(() => {
        if (!isMicActiveRef.current) return;
        try { recognition.start(); } catch (error) { console.warn('Reco restart error:', error); }
      }, 250);
    };

    recognitionRef.current = recognition;
    return () => {
      isMicActiveRef.current = false;
      recognition.abort?.();
    };
  }, []);

  const toggleMic = useCallback(() => {
    const recognition = recognitionRef.current;
    if (!recognition) {
      setSpeechError('เบราว์เซอร์นี้ไม่รองรับการแปลงเสียงเป็นข้อความ แนะนำให้ใช้ Google Chrome หรือ Microsoft Edge');
      return;
    }

    if (!isMicActiveRef.current) {
      try {
        isMicActiveRef.current = true;
        setSpeechError(null);
        recognition.start();
      } catch (error) {
        isMicActiveRef.current = false;
        setIsMicOn(false);
        setSpeechError('เริ่มไมโครโฟนไม่สำเร็จ กรุณาอนุญาตการใช้ไมโครโฟนแล้วลองใหม่');
        console.warn('Start recognition failed:', error);
      }
    } else {
      isMicActiveRef.current = false;
      setIsMicOn(false);
      recognition.stop();
    }
  }, []);

  const resetSpeech = useCallback(() => {
    setLiveSpeechText('');
    accumulatedTextRef.current = '';
  }, []);

  return { liveSpeechText, setLiveSpeechText, isMicOn, isSupported, speechError, toggleMic, resetSpeech };
};
