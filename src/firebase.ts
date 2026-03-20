import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, User as FirebaseUser } from 'firebase/auth';
import { getFirestore, collection, addDoc, serverTimestamp, doc, setDoc, getDoc } from 'firebase/firestore';

// Import the Firebase configuration
// @ts-ignore
import firebaseConfig from '../firebase-applet-config.json';

const app = initializeApp(firebaseConfig as any);
export const auth = getAuth(app);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const googleProvider = new GoogleAuthProvider();

export const logAnalysis = async (userId: string | undefined, input: string, result: any) => {
  if (!db || !firebaseConfig || firebaseConfig.apiKey === 'PLACEHOLDER') return;
  try {
    await addDoc(collection(db, 'analysis_logs'), {
      userId: userId || 'anonymous',
      input,
      result,
      timestamp: serverTimestamp(),
    });
  } catch (e) {
    console.error("Error logging analysis:", e);
  }
};

export const syncUserProfile = async (user: FirebaseUser) => {
  if (!db || !firebaseConfig || firebaseConfig.apiKey === 'PLACEHOLDER') return;
  const userRef = doc(db, 'users', user.uid);
  try {
    const userDoc = await getDoc(userRef);
    if (!userDoc.exists()) {
      await setDoc(userRef, {
        name: user.displayName,
        email: user.email,
        photoURL: user.photoURL,
        role: 'user', // Default role
      });
    }
  } catch (e) {
    console.error("Error syncing user profile:", e);
  }
};
