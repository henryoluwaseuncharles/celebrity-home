declare module 'firebase/app' {
  export function initializeApp(config: any): any;
  export function getApps(): any[];
}
declare module 'firebase/firestore' {
  export function getFirestore(app: any): any;
  export function collection(db: any, ...path: string[]): any;
  export function doc(db: any, ...path: string[]): any;
  export function getDoc(ref: any): Promise<any>;
  export function getDocs(ref: any): Promise<any>;
  export function setDoc(ref: any, data: any, opts?: any): Promise<void>;
  export function deleteDoc(ref: any): Promise<void>;
  export type DocumentData = Record<string, any>;
}
declare module 'firebase/auth' {
  export function getAuth(app: any): any;
  export class GoogleAuthProvider {}
  export function onAuthStateChanged(auth: any, cb: (user: any) => void): () => void;
  export function createUserWithEmailAndPassword(auth: any, email: string, password: string): Promise<any>;
  export function signInWithEmailAndPassword(auth: any, email: string, password: string): Promise<any>;
  export function signInWithPopup(auth: any, provider: any): Promise<any>;
  export function signOut(auth: any): Promise<void>;
  export function sendPasswordResetEmail(auth: any, email: string): Promise<void>;
  export function updateProfile(user: any, data: any): Promise<void>;
  export function deleteUser(user: any): Promise<void>;
  export type User = { uid: string; email: string | null; displayName: string | null };
}
interface ImportMetaEnv {
  readonly VITE_FIREBASE_API_KEY?: string;
  readonly VITE_FIREBASE_AUTH_DOMAIN?: string;
  readonly VITE_FIREBASE_PROJECT_ID?: string;
  readonly VITE_FIREBASE_APP_ID?: string;
  readonly VITE_FIREBASE_MESSAGING_SENDER_ID?: string;
}
interface ImportMeta {
  readonly env: ImportMetaEnv;
}
