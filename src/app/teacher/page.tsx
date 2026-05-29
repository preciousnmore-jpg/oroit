'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../features/auth/AuthContext';
import { sendInviteLink } from '@/features/auth/sendInviteLink';
import { registerStudent, getStudentsByTeacher } from '@/services/firestoreService';

interface StudentRecord {
  id: string;
  email?: string;
  status?: string;
  createdAt?: string;
}

export default function TeacherDashboard() {
  const { user, logout } = useAuth();
  const [studentEmail, setStudentEmail] = useState('');
  const [message, setMessage] = useState('');
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [loadingStudents, setLoadingStudents] = useState(true);

  // 선생님의 학생 목록을 Firestore에서 가져오기
  useEffect(() => {
    if (user) {
      loadStudents();
    }
  }, [user]);

  const loadStudents = async () => {
    if (!user) return;
    setLoadingStudents(true);
    try {
      const list = await getStudentsByTeacher(user.uid);
      setStudents(list as StudentRecord[]);
    } catch (error) {
      console.error("학생 목록 로딩 실패:", error);
    }
    setLoadingStudents(false);
  };

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    try {
      // 1. Firestore에 학생 정보 저장
      await registerStudent(user.uid, studentEmail);
      // 2. Firebase Auth 매직 링크 발송
      await sendInviteLink(studentEmail);
      setMessage(`${studentEmail} 학생에게 초대 메일이 발송되었습니다.`);
      setStudentEmail('');
      // 3. 목록 새로고침
      await loadStudents();
    } catch (error) {
      console.error("학생 등록 실패:", error);
      setMessage("학생 등록에 실패했습니다. 다시 시도해주세요.");
    }
  };

  const handleLogout = async () => {
    await logout();
    window.location.href = '/login';
  };

  if (!user) {
    return <div style={{ padding: 20 }}>로그인이 필요합니다...</div>;
  }

  return (
    <div style={{ padding: '40px', maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 'bold' }}>선생님 대시보드</h1>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button 
            onClick={() => window.location.href = '/teacher/settings'}
            style={{ padding: '8px 16px', background: '#2D68FE', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' }}
          >
            허용 URL 설정
          </button>
          <button 
            onClick={handleLogout}
            style={{ padding: '8px 16px', background: '#F3F4F6', border: 'none', borderRadius: '8px', cursor: 'pointer' }}
          >
            로그아웃
          </button>
        </div>
      </div>

      {/* 학생 등록 카드 */}
      <div style={{ background: '#fff', padding: '24px', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', marginBottom: '30px' }}>
        <h2 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '16px' }}>학생 등록</h2>
        <p style={{ fontSize: '14px', color: '#6B7280', marginBottom: '20px' }}>
          학생의 이메일을 입력하시면 로그인할 수 있는 인증 메일이 발송됩니다.
        </p>
        <form onSubmit={handleAddStudent} style={{ display: 'flex', gap: '10px' }}>
          <input
            type="email"
            value={studentEmail}
            onChange={(e) => setStudentEmail(e.target.value)}
            placeholder="student@example.com"
            required
            style={{ flex: 1, padding: '12px', border: '1px solid #E5E7EB', borderRadius: '8px' }}
          />
          <button type="submit" style={{ padding: '12px 24px', background: '#2D68FE', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>
            등록 및 초대
          </button>
        </form>
        {message && <p style={{ marginTop: '16px', color: '#10B981', fontSize: '14px' }}>{message}</p>}
      </div>

      {/* 등록된 학생 목록 카드 */}
      <div style={{ background: '#fff', padding: '24px', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
        <h2 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '16px' }}>
          등록된 학생 목록 ({students.length}명)
        </h2>

        {loadingStudents ? (
          <div style={{ padding: '20px', textAlign: 'center', color: '#6B7280' }}>로딩 중...</div>
        ) : students.length === 0 ? (
          <div style={{ padding: '20px', textAlign: 'center', color: '#6B7280', background: '#F9FAFB', borderRadius: '8px' }}>
            아직 등록된 학생이 없습니다.
          </div>
        ) : (
          <div style={{ border: '1px solid #E5E7EB', borderRadius: '8px', overflow: 'hidden' }}>
            {students.map((student, idx) => (
              <div key={student.id} style={{ 
                display: 'flex', justifyContent: 'space-between', alignItems: 'center', 
                padding: '16px 20px', borderBottom: idx !== students.length - 1 ? '1px solid #E5E7EB' : 'none',
                background: idx % 2 === 0 ? '#fff' : '#F9FAFB'
              }}>
                <span style={{ fontSize: '15px', color: '#1F2937' }}>{student.email || student.id}</span>
                <span style={{ 
                  padding: '4px 10px', borderRadius: '12px', fontSize: '12px', fontWeight: 'bold',
                  background: student.status === 'active' ? '#D1FAE5' : '#FEF3C7',
                  color: student.status === 'active' ? '#065F46' : '#92400E'
                }}>
                  {student.status === 'active' ? '활성' : '초대 대기'}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
