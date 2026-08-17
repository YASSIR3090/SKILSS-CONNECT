import { auth, db } from '../firebase';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  signOut 
} from 'firebase/auth';
import { 
  collection, doc, setDoc, getDoc, getDocs, 
  updateDoc, deleteDoc, query, where 
} from 'firebase/firestore';

// ============ AUTHENTICATION ============
export const loginProfessional = async (email, password) => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const userDoc = await getDoc(doc(db, "users", userCredential.user.uid));
    return { 
      success: true, 
      user: { id: userCredential.user.uid, ...userDoc.data() } 
    };
  } catch (error) {
    return { success: false, message: error.message };
  }
};

export const registerProfessional = async (userData) => {
  try {
    const userCredential = await createUserWithEmailAndPassword(
      auth, userData.email, userData.password
    );
    const userRef = doc(db, "users", userCredential.user.uid);
    await setDoc(userRef, { ...userData, uid: userCredential.user.uid });
    return { success: true, user: { id: userCredential.user.uid, ...userData } };
  } catch (error) {
    throw error.message;
  }
};

export const logoutProfessional = async () => {
  await signOut(auth);
};

// ============ PROFESSIONALS ============
export const getProfessionals = async () => {
  const querySnapshot = await getDocs(collection(db, "users"));
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

export const getProfessional = async (id) => {
  const docSnap = await getDoc(doc(db, "users", id));
  return docSnap.exists() ? { id: docSnap.id, ...docSnap.data() } : null;
};

export const updateProfessional = async (id, data) => {
  const userRef = doc(db, "users", id);
  await updateDoc(userRef, data);
  return { id, ...data };
};