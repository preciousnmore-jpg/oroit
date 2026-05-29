'use client';

import { useState, useEffect, useRef } from 'react';

// OTR: On-Task Ratio (집중 상태)
export type SessionState = 'on-task' | 'off-task';

interface TrackerConfig {
  allowedUrls: string[];
  maxIdleTimeMs?: number; // 기본 60초 (60000ms)
  checkIntervalMs?: number; // 기본 5초 (5000ms)
}

// window에 주입된 크롬 확장 전역 변수 타입 선언
declare global {
  interface Window {
    __OROIT_EXTENSION_INSTALLED__?: boolean;
    __OROIT_BRIDGE_INITIALIZED__?: boolean;
  }
}

export function useSessionTracker(config: TrackerConfig) {
  const [sessionState, setSessionState] = useState<SessionState>('on-task');
  const [otrScore, setOtrScore] = useState<number>(100);
  const [totalSeconds, setTotalSeconds] = useState(0);
  const [onTaskSeconds, setOnTaskSeconds] = useState(0);
  const [timelineStr, setTimelineStr] = useState<string>('');

  const lastActivityTime = useRef<number>(Date.now());
  const isVisible = useRef<boolean>(true);
  const isWindowFocused = useRef<boolean>(true);

  // 크롬 확장으로부터 전달받는 현재 활성 탭 URL 상태
  const activeTabUrl = useRef<string>('');
  const activeTabIsAllowed = useRef<boolean>(false);

  // 1. 이벤트 리스너 부착 (마우스, 키보드)
  useEffect(() => {
    const handleActivity = () => {
      lastActivityTime.current = Date.now();
    };

    window.addEventListener('mousemove', handleActivity);
    window.addEventListener('keydown', handleActivity);
    window.addEventListener('scroll', handleActivity);
    window.addEventListener('click', handleActivity);

    return () => {
      window.removeEventListener('mousemove', handleActivity);
      window.removeEventListener('keydown', handleActivity);
      window.removeEventListener('scroll', handleActivity);
      window.removeEventListener('click', handleActivity);
    };
  }, []);

  // 2. 탭 가시성 및 브라우저 포커스 리스너
  useEffect(() => {
    const handleVisibilityChange = () => {
      isVisible.current = document.visibilityState === 'visible';
    };

    const handleFocus = () => { isWindowFocused.current = true; };
    const handleBlur = () => { isWindowFocused.current = false; };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleFocus);
    window.addEventListener('blur', handleBlur);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleFocus);
      window.removeEventListener('blur', handleBlur);
    };
  }, []);

  // 3. 크롬 확장으로부터 활성 탭 URL 수신
  //    content.js가 window.dispatchEvent('OROIT_ACTIVE_TAB_URL')로 발행하는 이벤트 수신
  useEffect(() => {
    const handleActiveTabUrl = (event: Event) => {
      const customEvent = event as CustomEvent<{ url: string; isAllowed: boolean }>;
      activeTabUrl.current = customEvent.detail.url;
      activeTabIsAllowed.current = customEvent.detail.isAllowed;
    };

    window.addEventListener('OROIT_ACTIVE_TAB_URL', handleActiveTabUrl);

    return () => {
      window.removeEventListener('OROIT_ACTIVE_TAB_URL', handleActiveTabUrl);
    };
  }, []);

  // 4. 타이머 기반 주기적 상태 체크 (핵심 집중 판정 로직)
  useEffect(() => {
    const checkInterval = config.checkIntervalMs || 5000;
    const maxIdleTime = config.maxIdleTimeMs || 60000;

    const intervalId = setInterval(() => {
      setTotalSeconds((prev) => prev + (checkInterval / 1000));

      const now = Date.now();
      const timeSinceLastActivity = now - lastActivityTime.current;
      const isIdle = timeSinceLastActivity > maxIdleTime;

      // ── 핵심 집중 판정 로직 (3가지 시나리오) ──────────────────────────
      //
      // [시나리오 A] Oroit 탭이 활성화(Visible) + 마우스/키보드 활동 있음
      //   → 무조건 집중
      //
      // [시나리오 B] 다른 탭을 보고 있는데, 그 URL이 허용 학습 URL
      //   → 인강 시청 모드: 마우스 미동작 규칙 무시하고 집중으로 처리
      //   (크롬 확장이 설치된 경우에만 작동)
      //
      // [시나리오 C] 다른 탭을 보거나, 마우스 60초 미동작
      //   → 이탈(off-task)
      // ──────────────────────────────────────────────────────────────────

      const isOroitTabActive = isVisible.current && isWindowFocused.current;

      // 시나리오 B: 다른 탭이 허용 URL (크롬 확장 연동 시)
      const isOnAllowedTab =
        !isOroitTabActive && activeTabIsAllowed.current;

      // 시나리오 A: Oroit 탭 활성화 + 활동 있음
      const isActiveAndNotIdle = isOroitTabActive && !isIdle;

      const isOnTask = isActiveAndNotIdle || isOnAllowedTab;

      const newState: SessionState = isOnTask ? 'on-task' : 'off-task';
      setSessionState(newState);

      if (isOnTask) {
        setOnTaskSeconds((prev) => prev + (checkInterval / 1000));
        setTimelineStr((prev) => prev + '1');
      } else {
        setTimelineStr((prev) => prev + '0');
      }
    }, checkInterval);

    return () => clearInterval(intervalId);
  }, [config.checkIntervalMs, config.maxIdleTimeMs]);

  // 5. OTR 점수 계산
  useEffect(() => {
    if (totalSeconds > 0) {
      setOtrScore(Math.round((onTaskSeconds / totalSeconds) * 100));
    }
  }, [totalSeconds, onTaskSeconds]);

  return { sessionState, otrScore, totalSeconds, onTaskSeconds, timelineStr };
}
