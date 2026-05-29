'use client';

import React from 'react';

interface SessionPopupProps {
  isOpen: boolean;
  onConfirm: () => void; // 네, 보고 있어요
  onAway: () => void;    // 잠깐 자리 비웠어요
}

export default function SessionPopup({ isOpen, onConfirm, onAway }: SessionPopupProps) {
  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex',
      justifyContent: 'center', alignItems: 'center', zIndex: 1000
    }}>
      <div style={{
        background: 'white', padding: '30px', borderRadius: '12px',
        width: '400px', textAlign: 'center', boxShadow: '0 10px 25px rgba(0,0,0,0.2)'
      }}>
        <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '16px', color: '#1F2937' }}>
          지금 화면을 보고 계신가요?
        </h3>
        <p style={{ fontSize: '14px', color: '#6B7280', marginBottom: '24px' }}>
          일정 시간 동안 활동이 감지되지 않았습니다. 자리를 비우셨다면 아래 버튼을 눌러주세요.
        </p>
        
        <div style={{ display: 'flex', gap: '10px' }}>
          <button 
            onClick={onConfirm}
            style={{ flex: 1, padding: '12px', background: '#2D68FE', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}
          >
            네, 보고 있어요
          </button>
          <button 
            onClick={onAway}
            style={{ flex: 1, padding: '12px', background: 'transparent', color: '#EF4444', border: '1px solid #EF4444', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}
          >
            잠깐 자리 비웠어요
          </button>
        </div>
      </div>
    </div>
  );
}
