'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../features/auth/AuthContext';
import { saveTeacherSettings, getTeacherSettings } from '../../../services/firestoreService';

const DEFAULT_URLS = [
  'primary.ebs.co.kr',
  'mbest.co.kr',
  'megastudy.net',
  'mimacstudy.com',
  'etoos.com'
];

export default function SettingsPage() {
  const { user } = useAuth();
  const [allowedUrls, setAllowedUrls] = useState<string[]>(DEFAULT_URLS);
  const [newUrl, setNewUrl] = useState('');

  useEffect(() => {
    if (user) {
      getTeacherSettings(user.uid).then(urls => {
        if (urls) {
          setAllowedUrls(urls);
        }
      });
    }
  }, [user]);

  const handleAddUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newUrl.trim() && !allowedUrls.includes(newUrl.trim())) {
      const updatedUrls = [...allowedUrls, newUrl.trim()];
      setAllowedUrls(updatedUrls);
      setNewUrl('');
      if (user) {
        await saveTeacherSettings(user.uid, updatedUrls);
      }
    }
  };

  const handleRemoveUrl = async (urlToRemove: string) => {
    const updatedUrls = allowedUrls.filter(url => url !== urlToRemove);
    setAllowedUrls(updatedUrls);
    if (user) {
      await saveTeacherSettings(user.uid, updatedUrls);
    }
  };

  const handleReset = async () => {
    setAllowedUrls(DEFAULT_URLS);
    if (user) {
      await saveTeacherSettings(user.uid, DEFAULT_URLS);
    }
  };

  if (!user) return <div style={{ padding: 20 }}>로그인이 필요합니다...</div>;

  return (
    <div style={{ padding: '40px', maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 'bold' }}>허용 URL 관리</h1>
        <button onClick={() => window.location.href = '/teacher'} style={{ padding: '8px 16px', background: '#F3F4F6', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>
          대시보드로 돌아가기
        </button>
      </div>

      <div style={{ background: '#fff', padding: '30px', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
        <p style={{ color: '#6B7280', fontSize: '14px', marginBottom: '20px' }}>
          선생님이 등록한 학생들에게 공통으로 적용되는 학습 전용 URL 목록입니다. 이 목록에 없는 사이트로 이동하면 '자리 비움(Off-Task)'으로 간주됩니다.
        </p>

        <form onSubmit={handleAddUrl} style={{ display: 'flex', gap: '10px', marginBottom: '30px' }}>
          <input
            type="text"
            value={newUrl}
            onChange={(e) => setNewUrl(e.target.value)}
            placeholder="예: www.google.com"
            style={{ flex: 1, padding: '12px', border: '1px solid #E5E7EB', borderRadius: '8px' }}
          />
          <button type="submit" style={{ padding: '12px 24px', background: '#2D68FE', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>
            URL 추가
          </button>
        </form>

        <div style={{ border: '1px solid #E5E7EB', borderRadius: '8px', overflow: 'hidden' }}>
          {allowedUrls.map((url, idx) => (
            <div key={idx} style={{ 
              display: 'flex', justifyContent: 'space-between', alignItems: 'center', 
              padding: '16px 20px', borderBottom: idx !== allowedUrls.length - 1 ? '1px solid #E5E7EB' : 'none',
              background: idx % 2 === 0 ? '#fff' : '#F9FAFB'
            }}>
              <span style={{ fontSize: '15px', color: '#1F2937' }}>{url}</span>
              <button 
                onClick={() => handleRemoveUrl(url)}
                style={{ padding: '6px 12px', background: '#FEE2E2', color: '#EF4444', border: 'none', borderRadius: '6px', fontSize: '12px', cursor: 'pointer', fontWeight: 'bold' }}
              >
                삭제
              </button>
            </div>
          ))}
          {allowedUrls.length === 0 && (
            <div style={{ padding: '30px', textAlign: 'center', color: '#6B7280' }}>등록된 URL이 없습니다.</div>
          )}
        </div>

        <div style={{ marginTop: '20px', textAlign: 'right' }}>
          <button onClick={handleReset} style={{ color: '#6B7280', background: 'none', border: 'none', textDecoration: 'underline', cursor: 'pointer', fontSize: '14px' }}>
            기본 목록으로 초기화
          </button>
        </div>
      </div>
    </div>
  );
}
