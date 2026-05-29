// src/app/finish-signup/page.tsx
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getAuth, isSignInWithEmailLink, signInWithEmailLink } from "firebase/auth";
import { app } from "@/services/firebaseConfig";
import { activateStudent } from "@/services/firestoreService";

const auth = getAuth(app);

export default function FinishSignUpPage() {
  const router = useRouter();
  const [status, setStatus] = useState<'processing' | 'error'>('processing');

  useEffect(() => {
    if (!isSignInWithEmailLink(auth, window.location.href)) {
      setStatus('error');
      return;
    }

    let email = window.localStorage.getItem("emailForSignIn");

    if (!email) {
      // 다른 기기에서 링크 열었을 때
      email = window.prompt("가입에 사용한 이메일을 입력해주세요");
    }

    if (!email) {
      setStatus('error');
      return;
    }

    signInWithEmailLink(auth, email, window.location.href)
      .then(async () => {
        window.localStorage.removeItem("emailForSignIn");
        // Firestore에서 학생 상태를 active로 변경
        await activateStudent(email as string);
        router.push("/student"); // 가입 완료 → 학생 대시보드로
      })
      .catch((error) => {
        console.error("로그인 실패:", error);
        setStatus('error');
      });
  }, [router]);

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', background: '#F9FAFB' }}>
      <div style={{ background: 'white', padding: '40px', borderRadius: '12px', textAlign: 'center', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
        {status === 'processing' ? (
          <>
            <p style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '10px' }}>로그인 처리 중입니다...</p>
            <p style={{ fontSize: '14px', color: '#6B7280' }}>잠시만 기다려주세요.</p>
          </>
        ) : (
          <>
            <p style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '10px', color: '#EF4444' }}>인증에 실패했습니다</p>
            <p style={{ fontSize: '14px', color: '#6B7280', marginBottom: '20px' }}>링크가 만료되었거나 유효하지 않습니다.</p>
            <button 
              onClick={() => router.push('/login')}
              style={{ padding: '10px 20px', background: '#2D68FE', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' }}
            >
              로그인 페이지로 이동
            </button>
          </>
        )}
      </div>
    </div>
  );
}
