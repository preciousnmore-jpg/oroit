'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../features/auth/AuthContext';
import { useSessionTracker } from '../../features/session/useSessionTracker';
import SessionPopup from '../../components/SessionPopup';
import { saveSessionResult, getStudentInfo, getTeacherSettings } from '@/services/firestoreService';
import { useRouter } from 'next/navigation';

// window에 content.js가 주입하는 전역 변수 타입
declare global {
  interface Window {
    __OROIT_EXTENSION_INSTALLED__?: boolean;
  }
}

// 크롬 확장 설치 안내 컴포넌트
function ExtensionInstallGuide() {
  return (
    <div style={{
      background: 'linear-gradient(135deg, #EFF6FF 0%, #F0FDF4 100%)',
      border: '1px solid #BFDBFE',
      borderRadius: '16px',
      padding: '40px',
      textAlign: 'center',
      maxWidth: '560px',
      margin: '0 auto',
    }}>
      {/* 아이콘 */}
      <div style={{
        width: 72, height: 72, borderRadius: '50%',
        background: 'linear-gradient(135deg, #2D68FE, #10B981)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        margin: '0 auto 24px',
        fontSize: 36,
      }}>
        🔌
      </div>

      <h2 style={{ fontSize: '22px', fontWeight: 'bold', color: '#1E3A5F', marginBottom: '12px' }}>
        Oroit 확장 프로그램이 필요합니다
      </h2>
      <p style={{ color: '#4B5563', lineHeight: 1.7, marginBottom: '32px' }}>
        집중 세션 중 <strong>인강 사이트</strong>를 다른 탭에서 시청해도<br />
        집중으로 인정받으려면 크롬 확장 프로그램을 설치해야 합니다.
      </p>

      {/* 설치 단계 */}
      <div style={{ textAlign: 'left', background: '#fff', borderRadius: '12px', padding: '24px', marginBottom: '28px' }}>
        <p style={{ fontWeight: 'bold', color: '#374151', marginBottom: '16px', fontSize: '15px' }}>
          📋 설치 방법 (개발자 모드)
        </p>
        {[
          { step: '1', text: '아래 버튼을 눌러 확장 폴더를 다운로드하세요.' },
          { step: '2', text: '크롬 주소창에 chrome://extensions/ 을 입력하세요.' },
          { step: '3', text: '우측 상단 "개발자 모드" 토글을 켜세요.' },
          { step: '4', text: '"압축 해제된 확장 프로그램을 로드합니다" 클릭 후 다운받은 폴더를 선택하세요.' },
          { step: '5', text: '설치 완료 후 이 페이지를 새로 고침하세요.' },
        ].map(({ step, text }) => (
          <div key={step} style={{ display: 'flex', gap: '12px', marginBottom: '12px', alignItems: 'flex-start' }}>
            <span style={{
              minWidth: 28, height: 28, borderRadius: '50%',
              background: '#2D68FE', color: '#fff',
              fontSize: '13px', fontWeight: 'bold',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>{step}</span>
            <span style={{ color: '#374151', lineHeight: 1.6, fontSize: '14px', paddingTop: 4 }}>{text}</span>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
        <a
          href="chrome://extensions/"
          target="_blank"
          rel="noreferrer"
          onClick={(e) => {
            e.preventDefault();
            // chrome:// URL은 직접 복사 안내
            navigator.clipboard.writeText('chrome://extensions/');
            alert('chrome://extensions/ 주소를 클립보드에 복사했습니다!\n크롬 주소창에 붙여넣기 하세요.');
          }}
          style={{
            padding: '12px 24px',
            background: '#2D68FE', color: '#fff',
            borderRadius: '8px', fontWeight: 'bold',
            textDecoration: 'none', fontSize: '14px',
            cursor: 'pointer',
          }}
        >
          확장 관리 페이지 주소 복사
        </a>
        <button
          onClick={() => window.location.reload()}
          style={{
            padding: '12px 24px',
            background: 'transparent', color: '#2D68FE',
            border: '1px solid #2D68FE',
            borderRadius: '8px', fontWeight: 'bold',
            fontSize: '14px', cursor: 'pointer',
          }}
        >
          설치 완료 — 새로 고침
        </button>
      </div>
    </div>
  );
}

export default function StudentDashboard() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [playTime, setPlayTime] = useState<number>(60); // 기본 1시간 (60분)
  const [isSessionActive, setIsSessionActive] = useState(false);
  const [showPopup, setShowPopup] = useState(false);
  const [offTaskCount, setOffTaskCount] = useState(0);
  const [isExtensionInstalled, setIsExtensionInstalled] = useState<boolean | null>(null);
  const [allowedUrls, setAllowedUrls] = useState<string[]>(['ebsi.co.kr', 'megastudy.net', 'etoos.com']);

  // 선생님이 설정한 허용 URL 불러오기
  useEffect(() => {
    if (user && user.email) {
      getStudentInfo(user.email).then(student => {
        if (student && student.teacherId) {
          getTeacherSettings(student.teacherId).then(urls => {
            if (urls) {
              setAllowedUrls(urls);
            }
          });
        }
      });
    }
  }, [user]);

  // 크롬 확장 설치 여부 감지
  useEffect(() => {
    // content.js가 이미 주입된 경우 (동기적으로 감지)
    if (window.__OROIT_EXTENSION_INSTALLED__) {
      setIsExtensionInstalled(true);
      return;
    }

    // content.js가 나중에 주입되는 경우를 대비해 이벤트 대기 (최대 1.5초)
    const handleExtensionReady = () => {
      setIsExtensionInstalled(true);
    };
    window.addEventListener('OROIT_EXTENSION_READY', handleExtensionReady);

    const timeout = setTimeout(() => {
      if (!window.__OROIT_EXTENSION_INSTALLED__) {
        setIsExtensionInstalled(false);
      }
    }, 1500);

    return () => {
      window.removeEventListener('OROIT_EXTENSION_READY', handleExtensionReady);
      clearTimeout(timeout);
    };
  }, []);

  // 세션 엔진 가동
  const { sessionState, otrScore, totalSeconds, onTaskSeconds, timelineStr } = useSessionTracker({
    allowedUrls: allowedUrls,
    maxIdleTimeMs: 60000, // 60초 (팝업이 뜨는 기준)
    checkIntervalMs: 5000 // 5초
  });

  // sessionState가 off-task로 변하면 팝업 띄우기
  React.useEffect(() => {
    if (isSessionActive && sessionState === 'off-task') {
      setShowPopup(true);
      setOffTaskCount(prev => prev + 1);
    } else {
      setShowPopup(false);
    }
  }, [sessionState, isSessionActive]);

  const handleConfirm = () => {
    setShowPopup(false);
  };

  const handleAway = () => {
    setShowPopup(false);
  };

  const timeOptions = [30, 40, 50, 60, 70, 80, 90, 100, 110, 120]; // 30분 ~ 2시간

  const handleStartSession = () => {
    setOffTaskCount(0);
    setIsSessionActive(true);
  };

  const handleEndSession = async () => {
    setIsSessionActive(false);

    // Firestore에 세션 결과 저장
    if (user) {
      try {
        const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
        await saveSessionResult({
          studentUid: user.uid,
          date: today,
          playTimeSetting: playTime,
          totalSeconds,
          onTaskSeconds,
          otrScore,
          offTaskCount,
        });
      } catch (error) {
        console.error("세션 결과 저장 실패:", error);
      }
    }

    // 가변 길이 블록(연속 시간 병합) 방식 적용 (RLE 압축)
    let rleTimeline: (number)[] = [];
    if (!timelineStr) {
      rleTimeline = [1];
    } else {
      let count = 1;
      let currentChar = timelineStr[0];
      for (let i = 1; i < timelineStr.length; i++) {
        if (timelineStr[i] === currentChar) {
          count++;
        } else {
          rleTimeline.push(currentChar === '1' ? count : -count);
          currentChar = timelineStr[i];
          count = 1;
        }
      }
      rleTimeline.push(currentChar === '1' ? count : -count);
    }
    const compressedTimeline = rleTimeline.join(',');

    // 결과 화면으로 이동
    router.push(`/student/result?score=${otrScore}&total=${playTime}&elapsed=${Math.round(totalSeconds/60)}&focus=${Math.round(onTaskSeconds/60)}&timeline=${compressedTimeline}`);
  };

  if (!user) return <div style={{ padding: 20 }}>로그인이 필요합니다...</div>;

  return (
    <div style={{ padding: '40px', maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 'bold' }}>학생 대시보드</h1>
        <button onClick={logout} style={{ padding: '8px 16px', background: '#F3F4F6', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>
          로그아웃
        </button>
      </div>

      {!isSessionActive ? (
        <>
          {/* 확장 감지 중 (로딩) */}
          {isExtensionInstalled === null && (
            <div style={{ textAlign: 'center', color: '#9CA3AF', padding: '40px' }}>
              확장 프로그램 확인 중...
            </div>
          )}

          {/* 확장 미설치: 안내 UI */}
          {isExtensionInstalled === false && (
            <ExtensionInstallGuide />
          )}

          {/* 확장 설치됨: 세션 시작 UI */}
          {isExtensionInstalled === true && (
            <div style={{ background: '#fff', padding: '30px', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', textAlign: 'center' }}>
              {/* 확장 설치 확인 배지 */}
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: '6px',
                background: '#F0FDF4', border: '1px solid #A7F3D0',
                borderRadius: '20px', padding: '6px 14px',
                fontSize: '13px', color: '#065F46', marginBottom: '20px',
              }}>
                ✅ Oroit 확장 프로그램 연결됨
              </div>

              <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '20px' }}>집중 세션 설정</h2>
              <p style={{ color: '#6B7280', marginBottom: '30px' }}>오늘 얼마나 집중할까요?</p>

              <select
                value={playTime}
                onChange={(e) => setPlayTime(Number(e.target.value))}
                style={{ padding: '12px', fontSize: '16px', borderRadius: '8px', border: '1px solid #E5E7EB', marginBottom: '30px', width: '200px' }}
              >
                {timeOptions.map(time => (
                  <option key={time} value={time}>
                    {time >= 60 ? `${Math.floor(time/60)}시간 ${time%60 > 0 ? time%60+'분' : ''}` : `${time}분`}
                  </option>
                ))}
              </select>
              <br />
              <button
                onClick={handleStartSession}
                style={{ padding: '16px 40px', background: '#2D68FE', color: 'white', border: 'none', borderRadius: '8px', fontSize: '18px', fontWeight: 'bold', cursor: 'pointer' }}
              >
                집중 시작하기
              </button>
            </div>
          )}
        </>
      ) : (
        <div style={{ background: '#fff', padding: '40px', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', textAlign: 'center', position: 'relative' }}>
          <div style={{ position: 'absolute', top: 20, right: 20, display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{
              width: 12, height: 12, borderRadius: '50%',
              background: sessionState === 'on-task' ? '#10B981' : '#EF4444',
              boxShadow: sessionState === 'on-task' ? '0 0 10px #10B981' : '0 0 10px #EF4444'
            }} />
            <span style={{ fontSize: '14px', fontWeight: 'bold', color: sessionState === 'on-task' ? '#10B981' : '#EF4444' }}>
              {sessionState === 'on-task' ? '집중 중 (On-Task)' : '자리 비움 (Off-Task)'}
            </span>
          </div>

          <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '30px' }}>집중 세션 진행 중...</h2>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '40px', marginBottom: '40px' }}>
            <div>
              <p style={{ color: '#6B7280', fontSize: '14px', marginBottom: '8px' }}>현재 OTR (집중도)</p>
              <p style={{ fontSize: '36px', fontWeight: 'bold', color: '#2D68FE' }}>{otrScore}%</p>
            </div>
            <div>
              <p style={{ color: '#6B7280', fontSize: '14px', marginBottom: '8px' }}>진행 시간</p>
              <p style={{ fontSize: '36px', fontWeight: 'bold' }}>{Math.floor(totalSeconds / 60)}분 {Math.floor(totalSeconds % 60)}초</p>
            </div>
          </div>

          <button
            onClick={handleEndSession}
            style={{ padding: '12px 30px', background: 'transparent', color: '#EF4444', border: '1px solid #EF4444', borderRadius: '8px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer' }}
          >
            세션 종료하기
          </button>
        </div>
      )}

      <SessionPopup
        isOpen={showPopup}
        onConfirm={handleConfirm}
        onAway={handleAway}
      />
    </div>
  );
}
