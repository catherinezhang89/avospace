'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, getAuth, updateProfile } from 'firebase/auth';
import { auth, db } from '@/lib/firebase';
import { doc, setDoc } from "firebase/firestore";

export default function AuthPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLogin, setIsLogin] = useState(true);

  const router = useRouter();

  const handleAuth = async () => {
    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
        alert('Logged in!');
        router.push('/account');
      } else {
        await createUserWithEmailAndPassword(auth, email, password);
        alert('Signed up!');
        if (auth.currentUser != null) {
          await setDoc(doc(db, "users", auth.currentUser.uid), {
            bgColor: "#ffffff",
            kao: "(^ᗜ^)",
            postCount: 0,
            username: email,
            friends: []

          });
        }
        
        router.push('/account');
      }
    } catch (err: any) {
      alert(err.message);
    }
  };

  return (
   <div className="d-flex flex-column align-items-center mt-5" 
   style={{ paddingTop: "140px" }} // move content down
   >
    <h1 className="mb-4 fw-bold" style={{ fontSize: "2.5rem" }}>
      {isLogin ? "Welcome Back" : "Create Account"}
    </h1>

    <div 
      className="d-flex flex-column w-100"
      style={{ maxWidth: "360px" }}
    >
      <input
        className="form-control my-2 rounded-pill shadow-sm border-0 py-2"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        style={{ backgroundColor: "#f5f6f8" }}
      />

      <input
        type="password"
        className="form-control my-2 rounded-pill shadow-sm border-0 py-2"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        style={{ backgroundColor: "#f5f6f8" }}
      />

      <button
        className="btn rounded-pill mt-3 py-2"
        onClick={handleAuth}
        style={{
          backgroundColor: "#4b7f52",
          color: "white",
          fontWeight: "600",
        }}
      >
        {isLogin ? "Login" : "Sign Up"}
      </button>

      <button
        className="btn btn-link mt-3 text-decoration-none"
        onClick={() => setIsLogin(!isLogin)}
        style={{ fontSize: "0.9rem" }}
      >
        {isLogin
          ? "Need to create an account?"
          : "Already have an account?"}
      </button>
    </div>
  </div>

  );
}
