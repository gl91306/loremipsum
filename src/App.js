/*
Single-file React app (App.jsx) — Minimalistic "lorem ipsum" landing + Firebase auth + Firestore demo
- TailwindCSS utility classes used for styling (assumes Tailwind is configured in the project)
- Paste your Firebase config in the firebaseConfig object below
- Uses Firebase v9 modular SDK

How to use:
1. Create a React project (Vite / CRA). Add Tailwind if you want the styling to work.
2. Install firebase: npm i firebase
3. Replace firebaseConfig values with your own project keys.
4. Put this code in src/App.jsx and start the app.

This file contains:
- App: landing page, modal auth (login/register), minimal logo SVG
- firebase init & helpers
- Dashboard: minimal, shows how to read/write Firestore and sign out
*/

import React, { useEffect, useState } from "react";
import { initializeApp } from "firebase/app";
import {
  getAuth,
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import {
  getFirestore,
  doc,
  setDoc,
  collection,
  addDoc,
  getDocs,
  query,
  where,
  orderBy,
} from "firebase/firestore";

/* ====== FIREBASE CONFIG - replace with your own ====== */
const firebaseConfig = {
  apiKey: process.env.REACT_APP_API_KEY,
  authDomain: process.env.REACT_APP_AUTH_DOMAIN,
  projectId: process.env.REACT_APP_PROJECT_ID,
  storageBucket: process.env.REACT_APP_STORAGE_BUCKET,
  messagingSenderId: process.env.REACT_APP_MESSAGING_SENDER_ID,
  appId: process.env.REACT_APP_APP_ID,
  measurementId: process.env.REACT_APP_MEASUREMENT_ID
};
/* ==================================================== */

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

/* --- Minimal SVG logo component --- */
function Logo({ className = "w-8 h-8" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <rect x="2" y="6" width="20" height="12" rx="2" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="8" cy="12" r="1.6" fill="currentColor" />
      <circle cx="12" cy="12" r="1.6" fill="currentColor" />
      <circle cx="16" cy="12" r="1.6" fill="currentColor" />
    </svg>
  );
}

/* --- Landing / App --- */
export default function App() {
  const [user, setUser] = useState(null);
  const [authOpen, setAuthOpen] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
    });
    return unsub;
  }, []);

  if (user) {
    return <Dashboard user={user} onSignOut={() => signOut(auth)} />;
  }

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col">
      <header className="flex items-center justify-between px-6 py-5 border-b">
        <div className="flex items-center gap-3">
          <Logo className="w-10 h-10 text-slate-800" />
          <div className="text-lg font-semibold">lorem ipsum</div>
        </div>

        <div>
          <button
            onClick={() => setAuthOpen(true)}
            className="px-4 py-2 rounded-md border text-sm hover:bg-slate-50"
          >
            Login / Register
          </button>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-8">
        <div className="max-w-3xl text-center">
          <h1 className="text-4xl font-extrabold mb-4">Lorem ipsum</h1>
          <p className="text-slate-600 mb-6">The site will be filled with lorem ipsum — this is the most basic, minimal landing page.</p>

          <div className="prose mx-auto text-left">
            <p>
              Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nulla id nunc vitae ex facilisis
              ultrices. Vivamus nec turpis porta, luctus lacus at, consequat massa. Curabitur tristique
              vulputate nisl, at bibendum velit volutpat nec.
            </p>
            <p>
              Sed tempor justo id libero cursus, id volutpat lorem blandit. Integer ultricies arcu eget
              sapien ultricies, at faucibus urna condimentum.
            </p>
          </div>

          <div className="mt-8 text-sm text-slate-500">Minimal. Modern. Uncluttered.</div>
        </div>
      </main>

      {/* Auth modal */}
      {authOpen && (
        <AuthModal onClose={() => setAuthOpen(false)} />
      )}
    </div>
  );
}

/* --- Auth Modal (Email/password login + register) --- */
function AuthModal({ onClose }) {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      if (isRegister) {
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        // Optionally create a minimal user doc in Firestore
        await setDoc(doc(db, "users", cred.user.uid), {
          email: cred.user.email,
          createdAt: Date.now(),
        });
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
      onClose();
    } catch (err) {
      setError(err.message || "Auth error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-lg w-11/12 max-w-md p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Logo className="w-8 h-8 text-slate-900" />
            <div className="text-lg font-semibold">{isRegister ? 'Create account' : 'Sign in'}</div>
          </div>
          <button onClick={onClose} className="text-slate-400">✕</button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <label className="block text-sm">
            <div className="text-xs text-slate-500 mb-1">Email</div>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 border rounded-md"
            />
          </label>

          <label className="block text-sm">
            <div className="text-xs text-slate-500 mb-1">Password</div>
            <input
              required
              minLength={6}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 border rounded-md"
            />
          </label>

          {error && <div className="text-sm text-red-600">{error}</div>}

          <div className="flex items-center justify-between gap-3">
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 rounded-md bg-slate-900 text-white text-sm disabled:opacity-50"
            >
              {loading ? 'Please wait...' : isRegister ? 'Create account' : 'Sign in'}
            </button>

            <button
              type="button"
              onClick={() => setIsRegister((s) => !s)}
              className="text-sm text-slate-600 underline"
            >
              {isRegister ? 'Have an account? Sign in' : "Don't have an account? Register"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* --- Dashboard: Minimal developer-friendly shell --- */
function Dashboard({ user, onSignOut }) {
  const [notes, setNotes] = useState([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);

  // load user's lorem notes from Firestore
  useEffect(() => {
    if (!user) return;
    let mounted = true;
    (async () => {
      const q = query(collection(db, "notes"), where("ownerId", "==", user.uid), orderBy("createdAt", "desc"));
      try {
        const snap = await getDocs(q);
        if (!mounted) return;
        const docs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setNotes(docs);
      } catch (err) {
        console.error(err);
      }
    })();
    return () => { mounted = false; };
  }, [user]);

  async function saveNote() {
    if (!text.trim()) return;
    setLoading(true);
    try {
      await addDoc(collection(db, "notes"), {
        ownerId: user.uid,
        text: text.trim(),
        createdAt: Date.now(),
      });
      setText("");
      // naive refresh
      const snap = await getDocs(query(collection(db, "notes"), where("ownerId", "==", user.uid), orderBy("createdAt", "desc")));
      setNotes(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="flex items-center justify-between px-6 py-4 bg-white border-b">
        <div className="flex items-center gap-3">
          <Logo className="w-9 h-9 text-slate-800" />
          <div className="font-semibold">lorem ipsum — dashboard</div>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-sm text-slate-600">{user.email}</div>
          <button
            onClick={async () => { await onSignOut(); }}
            className="px-3 py-1 border rounded-md text-sm"
          >
            Sign out
          </button>
        </div>
      </header>

      <main className="p-6 max-w-4xl mx-auto">
        <section className="bg-white rounded-lg p-6 shadow-sm mb-6">
          <h2 className="text-lg font-medium mb-2">Developer-friendly canvas</h2>
          <p className="text-sm text-slate-600 mb-4">This minimal dashboard is a starting point — you can add components, routes, and features that talk to Firebase (auth + Firestore). Below is a tiny example: save a "lorem note" to Firestore.</p>

          <div className="space-y-3">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste or type lorem ipsum here..."
              className="w-full p-3 border rounded-md min-h-[100px]"
            />
            <div className="flex items-center gap-3">
              <button onClick={saveNote} className="px-4 py-2 rounded-md bg-slate-900 text-white" disabled={loading}>
                Save note
              </button>
              <div className="text-sm text-slate-500">Notes saved to Firestore under collection <code>notes</code>.</div>
            </div>
          </div>
        </section>

        <section className="bg-white rounded-lg p-6 shadow-sm">
          <h3 className="font-medium mb-3">Your lorem notes</h3>
          <div className="space-y-3">
            {notes.length === 0 && <div className="text-sm text-slate-500">No notes yet — save one above.</div>}
            {notes.map((n) => (
              <div key={n.id} className="p-3 border rounded-md">
                <div className="text-xs text-slate-400 mb-1">{new Date(n.createdAt).toLocaleString()}</div>
                <div className="text-sm whitespace-pre-wrap">{n.text}</div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
