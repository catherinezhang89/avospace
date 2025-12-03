'use client';

import { forwardRef, useImperativeHandle, useState } from 'react';
import { addDoc, collection, doc, getDoc, updateDoc, increment } from 'firebase/firestore';
import { db, auth } from '@/lib/firebase';

export type PostComposerRef = {
  open: () => void;
  close: () => void;
};

type PostComposerProps = {
  onPostCreated?: (doc: {
    text: string;
    date: string;
    likes: number;
    uid: string;
    scores: any;
  }) => void;
};

const PostComposer = forwardRef<PostComposerRef, PostComposerProps>(function PostComposer(
  { onPostCreated},
  ref
) {
  const [isOpen, setIsOpen] = useState(false);
  const [text, setText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useImperativeHandle(ref, () => ({
    open: () => setIsOpen(true),
    close: () => setIsOpen(false),
  }));

  async function analyzePostWithAI(text: string) {
    try {
       const res = await fetch("/api/analyzePost", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const data = await res.json();
      console.log(data.scores);
      return data.scores; 
    } catch (err) {
      console.error("AI error:", err);
      return null;
    }
  }

  const handleSubmit = async () => {
    if (!text.trim()) return;
    try {
      setIsSubmitting(true);
      setError(null);

      const aiScores = await analyzePostWithAI(text.trim());

      const now = new Date();
      const dateString = `${now.getMonth() + 1}/${now.getDate()}/${now.getFullYear()}`;

      const newDoc = {
        text: text.trim(),
        date: dateString,
        likes: 0,
        uid: auth.currentUser?.uid || '',
        scores: aiScores || null, // ⭐ include AI results in Firestore
      };
      
      await addDoc(collection(db, 'posts'), newDoc);
      onPostCreated?.(newDoc);

      // ⭐ Update user preferences (running average)
      try {
        const userRef = doc(db, "users", auth.currentUser!.uid);
        const userSnap = await getDoc(userRef);

        if (userSnap.exists()) {
          const userData = userSnap.data();
          const oldPrefs = userData.preferences || {
            Food: 0,
            Funny: 0,
            Academics: 0,
            Fashion: 0,
            Pets: 0,
          };
          const oldCount = userData.postCount || 0;

          const newPrefs: any = {};
          const categories = ["Food", "Funny", "Academics", "Fashion", "Pets"];

          categories.forEach((cat) => {
            const prev = oldPrefs[cat] || 0;
            const newScore = aiScores?.[cat] || 0;

            // Running average formula
            const updated =
              oldCount === 0 ? newScore : (prev * oldCount + newScore) / (oldCount + 1);

            newPrefs[cat] = updated;
          });

          // Write updated preferences + increment postCount
          await updateDoc(userRef, {
            preferences: newPrefs,
            postCount: increment(1)
          });
        }
      } catch (err) {
        console.error("Failed to update preferences:", err);
      }


      setText('');
      setIsOpen(false);
    } catch (e: any) {
      setError(e?.message || 'Failed to create post');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="position-fixed top-0 start-0 w-100 h-100"
      style={{ background: 'rgba(0,0,0,0.4)', zIndex: 1050 }}
      onClick={() => setIsOpen(false)}
    >
      <div
        className="bg-white rounded shadow p-4"
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: 'min(90vw, 600px)'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <h5 className="mb-3">Create Post</h5>
        {error && <div className="alert alert-danger py-2">{error}</div>}
        <textarea
          className="form-control mb-3"
          rows={5}
          placeholder="What's on your mind?"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <div className="d-flex justify-content-end gap-2">
          <button
            className="btn btn-outline-secondary"
            onClick={() => setIsOpen(false)}
            disabled={isSubmitting}
          >
            Cancel
          </button>
          <button
            className="btn btn-primary"
            onClick={handleSubmit}
            disabled={isSubmitting || !text.trim()}
          >
            {isSubmitting ? 'Posting...' : 'Post'}
          </button>
        </div>
      </div>
    </div>
  );
});

export default PostComposer;


