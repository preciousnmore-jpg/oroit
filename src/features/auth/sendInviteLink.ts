// src/features/auth/sendInviteLink.ts
"use client";

import { getAuth, sendSignInLinkToEmail } from "firebase/auth";
import { app } from "@/services/firebaseConfig";

const auth = getAuth(app);

export async function sendInviteLink(studentEmail: string) {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL 
    || (process.env.NEXT_PUBLIC_VERCEL_URL ? `https://${process.env.NEXT_PUBLIC_VERCEL_URL}` : 'http://localhost:3000');

  const actionCodeSettings = {
    url: `${baseUrl}/finish-signup`,
    handleCodeInApp: true,
  };

  await sendSignInLinkToEmail(auth, studentEmail, actionCodeSettings);

  // 나중에 본인 확인용으로 이메일 저장
  window.localStorage.setItem("emailForSignIn", studentEmail);
}
