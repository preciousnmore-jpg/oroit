'use client';

import React, { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { useAuth } from '../../../features/auth/AuthContext';

function ResultContent() {
  const { user } = useAuth();
  const searchParams = useSearchParams();

  // URL 쿼리에서 실제 데이터 가져오기 (student/page.tsx에서 전달)
  const score = Number(searchParams.get('score')) || 0;
  const totalTime = Number(searchParams.get('total')) || 0; // 전체 설정 시간
  const elapsedTime = Number(searchParams.get('elapsed')) || totalTime; // 실제 진행 시간
  const focusTime = Number(searchParams.get('focus')) || 0;
  const timelineStr = searchParams.get('timeline') || '1'; // e.g., '10,-2,5'

  // 가변 길이 블록 파싱 (RLE)
  const blocks = timelineStr.split(',').map(Number);
  const totalBlocks = blocks.reduce((acc, val) => acc + Math.abs(val), 0);
  
  const mockTimeline = blocks.map((val) => {
    const isFocus = val > 0;
    const duration = Math.abs(val);
    const percentage = (duration / totalBlocks) * 100;
    return {
      status: isFocus ? 'on' : 'off',
      width: `${percentage}%`
    };
  });

  // 피드백 메시지 생성
  const getFeedback = (s: number) => {
    if (s >= 90) return '🎉 오늘 집중력이 정말 뛰어났어요! 이 습관을 유지해보세요.';
    if (s >= 70) return '👍 좋은 집중력이에요! 조금만 더 노력하면 90% 이상도 가능할 거예요.';
    if (s >= 50) return '💪 절반 이상 집중했어요. 짧은 휴식을 중간에 넣으면 집중력이 더 올라갈 수 있어요.';
    return '📖 오늘은 집중이 어려웠나 봐요. 내일은 30분 짧게 시작해볼까요?';
  };

  if (!user) return <div style={{ padding: 20 }}>로그인이 필요합니다...</div>;

  return (
    <div style={{ padding: '40px', maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 'bold' }}>세션 결과 리포트</h1>
        <button onClick={() => window.location.href = '/student'} style={{ padding: '8px 16px', background: '#F3F4F6', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>
          대시보드로 돌아가기
        </button>
      </div>

      {/* 요약 점수 카드 */}
      <div style={{ background: '#fff', padding: '30px', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', textAlign: 'center', marginBottom: '30px' }}>
        <p style={{ color: '#6B7280', fontSize: '16px', marginBottom: '10px' }}>오늘의 집중도 (OTR)</p>
        <p style={{ fontSize: '48px', fontWeight: 'bold', color: score >= 70 ? '#2D68FE' : score >= 50 ? '#F59E0B' : '#EF4444', marginBottom: '20px' }}>{score}%</p>
        
        <div style={{ display: 'flex', justifyContent: 'center', gap: '30px', color: '#1F2937' }}>
          <div>
            <p style={{ fontSize: '14px', color: '#6B7280' }}>전체 설정 시간</p>
            <p style={{ fontSize: '20px', fontWeight: 'bold' }}>{totalTime}분</p>
          </div>
          <div>
            <p style={{ fontSize: '14px', color: '#6B7280' }}>오롯이 집중한 시간</p>
            <p style={{ fontSize: '20px', fontWeight: 'bold' }}>{focusTime}분</p>
          </div>
        </div>
      </div>

      {/* 시간 흐름 그래프 */}
      <div style={{ background: '#fff', padding: '30px', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', marginBottom: '30px' }}>
        <h2 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '20px' }}>시간대별 집중 흐름</h2>
        
        <div style={{ display: 'flex', height: '40px', borderRadius: '8px', overflow: 'hidden', marginBottom: '15px' }}>
          {mockTimeline.map((block, idx) => (
            <div 
              key={idx}
              style={{ 
                width: block.width, 
                backgroundColor: block.status === 'on' ? '#10B981' : '#EF4444',
                transition: 'background-color 0.3s'
              }} 
            />
          ))}
        </div>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#6B7280', marginBottom: '10px' }}>
          <span>시작</span>
          <span>절반</span>
          <span>종료</span>
        </div>

        <div style={{ display: 'flex', gap: '16px', fontSize: '13px', color: '#6B7280' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: 12, height: 12, background: '#10B981', borderRadius: '2px', display: 'inline-block' }} />
            집중 (On-Task)
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: 12, height: 12, background: '#EF4444', borderRadius: '2px', display: 'inline-block' }} />
            이탈 (Off-Task)
          </div>
        </div>
      </div>

      {/* 피드백 메시지 */}
      <div style={{ background: '#fff', padding: '24px', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
        <p style={{ fontSize: '15px', color: '#1F2937', fontWeight: '600', marginBottom: '8px' }}>💡 오늘의 피드백</p>
        <p style={{ fontSize: '14px', color: '#6B7280', lineHeight: '1.6' }}>
          {getFeedback(score)}
        </p>
      </div>
    </div>
  );
}

export default function ResultPage() {
  return (
    <Suspense fallback={<div style={{ padding: 40, textAlign: 'center' }}>결과 로딩 중...</div>}>
      <ResultContent />
    </Suspense>
  );
}
