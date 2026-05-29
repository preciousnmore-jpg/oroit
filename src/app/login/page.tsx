'use client';

import React, { useState, useEffect } from 'react';
import styles from './page.module.css';
import { useAuth } from '../../features/auth/AuthContext';

export default function LoginPage() {
  const [activeTab, setActiveTab] = useState<'teacher' | 'student'>('teacher');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const { loginWithGoogle, sendStudentMagicLink } = useAuth();
  
  // Handle Magic Link sign-in on component mount
  useEffect(() => {
    import('firebase/auth').then(({ isSignInWithEmailLink, signInWithEmailLink }) => {
      import('../../services/firebaseConfig').then(({ auth }) => {
        if (isSignInWithEmailLink(auth, window.location.href)) {
          let emailForSignIn = window.localStorage.getItem('emailForSignIn');
          if (!emailForSignIn) {
            emailForSignIn = window.prompt('보안을 위해 이메일을 다시 입력해주세요.');
          }
          if (emailForSignIn) {
            signInWithEmailLink(auth, emailForSignIn, window.location.href)
              .then((result) => {
                window.localStorage.removeItem('emailForSignIn');
                window.location.href = '/student'; // Redirect to student dashboard
              })
              .catch((error) => {
                setMessage('인증에 실패했습니다. 링크가 만료되었을 수 있습니다.');
              });
          }
        }
      });
    });
  }, []);

  const handleGoogleLogin = async () => {
    setMessage('구글 로그인 시도 중...');
    try {
      await loginWithGoogle();
      window.location.href = '/teacher'; // Redirect to teacher dashboard
    } catch (err) {
      setMessage('구글 로그인에 실패했습니다.');
    }
  };

  const handleMagicLink = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await sendStudentMagicLink(email);
      setMessage('인증 메일이 발송되었습니다. 메일함을 확인해주세요.');
    } catch (err) {
      setMessage('메일 발송에 실패했습니다.');
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.loginBox}>
        <h1 className={styles.title}>오로잇 (Oroit)</h1>
        <p className={styles.subtitle}>오롯이 집중한 시간이 쌓입니다.</p>

        <div className={styles.tabs}>
          <button 
            className={`${styles.tab} ${activeTab === 'teacher' ? styles.tabActive : ''}`}
            onClick={() => setActiveTab('teacher')}
          >
            선생님/학부모
          </button>
          <button 
            className={`${styles.tab} ${activeTab === 'student' ? styles.tabActive : ''}`}
            onClick={() => setActiveTab('student')}
          >
            학생
          </button>
        </div>

        {activeTab === 'teacher' ? (
          <div>
            <button className={`${styles.button} ${styles.buttonOutline}`} onClick={handleGoogleLogin}>
              Google 계정으로 시작하기
            </button>
            <div style={{ margin: '20px 0', fontSize: '13px', color: '#6B7280' }}>또는</div>
            <form onSubmit={(e) => e.preventDefault()}>
              <div className={styles.inputGroup}>
                <label className={styles.label}>이메일</label>
                <input type="email" className={styles.input} placeholder="teacher@example.com" />
              </div>
              <button className={styles.button} type="submit">이메일로 계속하기</button>
            </form>
          </div>
        ) : (
          <form onSubmit={handleMagicLink}>
            <p style={{ fontSize: '14px', marginBottom: '20px', color: '#6B7280', textAlign: 'left' }}>
              선생님이 등록하신 이메일을 입력하시면 로그인 인증 링크를 보내드립니다.
            </p>
            <div className={styles.inputGroup}>
              <label className={styles.label}>학생 이메일</label>
              <input 
                type="email" 
                className={styles.input} 
                placeholder="student@example.com" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <button className={styles.button} type="submit">인증 메일 받기</button>
            {message && <p className={styles.message}>{message}</p>}
          </form>
        )}
      </div>
    </div>
  );
}
