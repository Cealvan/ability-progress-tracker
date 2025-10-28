import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut,
  User as FirebaseAuthUser,
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  updateDoc,
  query,
  where,
  writeBatch,
} from 'firebase/firestore';

import { app } from '../firebaseConfig';
import { User, Child, UserRole, ParentStatus, TherapyType, Goal } from '../types';


const auth = getAuth(app);
const db = getFirestore(app);

// --- Collections ---
const usersCollection = collection(db, 'users');
const childrenCollection = collection(db, 'children');
const preApprovedCollection = collection(db, 'preApprovedUsers');


// --- Auth Listener ---
export const onAuthChange = (callback: (user: FirebaseAuthUser | null) => void) => {
  return onAuthStateChanged(auth, callback);
};

// --- Auth Functions ---
export const fbLogin = async (email: string, passwordAttempt: string): Promise<User> => {
  const userCredential = await signInWithEmailAndPassword(auth, email, passwordAttempt);
  return await fbGetUserProfile(userCredential.user.uid);
};

export const fbGetUserProfile = async (uid: string): Promise<User> => {
  const userDoc = await getDoc(doc(usersCollection, uid));
  if (!userDoc.exists()) {
    throw new Error("User profile not found in database.");
  }
  return userDoc.data() as User;
}

export const fbVerifySignUp = async (email: string, role: UserRole): Promise<{ success: boolean; message: string; }> => {
    const userQuery = query(usersCollection, where("email", "==", email.toLowerCase()));
    const existingUserSnap = await getDocs(userQuery);
    if (!existingUserSnap.empty) {
        return { success: false, message: 'An account with this email already exists.' };
    }
    
    // Admins and Clinicians MUST be pre-approved
    if (role === UserRole.Admin || role === UserRole.Clinician) {
        const preApprovedDoc = await getDoc(doc(preApprovedCollection, email.toLowerCase()));
        if (!preApprovedDoc.exists() || preApprovedDoc.data().role !== role) {
            return { success: false, message: `This email is not registered for a ${role} account. Please contact an administrator.` };
        }
    }

    if (role === UserRole.Parent) {
         const childrenQuery = query(childrenCollection, 
            where("parentEmail", "==", email.toLowerCase()),
            where("parentStatus", "==", ParentStatus.Invited)
        );
        const invitedSnap = await getDocs(childrenQuery);
        if (invitedSnap.empty) {
            return { success: false, message: 'This email has not been invited. Please check with your clinician.' };
        }
    }
    return { success: true, message: 'Verification successful. Please create your password.' };
};


export const fbSignUp = async (email: string, password_new: string, role: UserRole): Promise<User> => {
  const userCredential = await createUserWithEmailAndPassword(auth, email, password_new);
  const { uid } = userCredential.user;
  
  const newUserProfile: User = { email: email.toLowerCase(), role };
  
  // Create user profile in Firestore
  await setDoc(doc(usersCollection, uid), newUserProfile);
  
  // If a parent signs up, update the status of their child/children
  if (role === UserRole.Parent) {
    const childrenQuery = query(childrenCollection, where("parentEmail", "==", email.toLowerCase()));
    const childrenSnap = await getDocs(childrenQuery);
    const batch = writeBatch(db);
    childrenSnap.forEach(childDoc => {
        batch.update(childDoc.ref, { parentStatus: ParentStatus.Active });
    });
    await batch.commit();
  }
  
  return newUserProfile;
};

export const fbLogout = async () => {
  await signOut(auth);
};


// --- User & Pre-Approval Functions ---
export const fbGetAllUsersAndPreApproved = async (): Promise<{ users: User[], preApprovedAdmins: string[], preApprovedClinicians: string[] }> => {
    const usersSnap = await getDocs(usersCollection);
    const users = usersSnap.docs.map(doc => doc.data() as User);
    
    const preApprovedAdmins: string[] = [];
    const preApprovedClinicians: string[] = [];
    
    const preApprovedQuery = query(preApprovedCollection);
    const preApprovedSnap = await getDocs(preApprovedQuery);

    preApprovedSnap.forEach(doc => {
        const data = doc.data();
        if (data.role === UserRole.Admin) preApprovedAdmins.push(doc.id);
        if (data.role === UserRole.Clinician) preApprovedClinicians.push(doc.id);
    });
    
    return { users, preApprovedAdmins, preApprovedClinicians };
};

export const fbPreApproveUser = async (email: string, role: UserRole): Promise<void> => {
    await setDoc(doc(preApprovedCollection, email.toLowerCase()), { role });
};


// --- Children Data Functions ---

// Fetch children based on user role
export const fbGetChildren = async (user: User): Promise<Child[]> => {
    let q;
    if (user.role === UserRole.Admin) {
        q = query(childrenCollection); // Admin gets all
    } else if (user.role === UserRole.Clinician) {
        q = query(childrenCollection, where("clinicianEmail", "==", user.email));
    } else if (user.role === UserRole.Parent) {
        q = query(childrenCollection, where("parentEmail", "==", user.email));
    } else {
        return []; // Should not happen
    }

    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as Child));
};


export const fbAddNewChild = async (newChildData: { name: string; dob: string; therapies: TherapyType[] }, clinicianEmail: string): Promise<Child> => {
    const newChildRef = doc(collection(db, 'children'));
    
    const newChild: Omit<Child, 'id'> = {
      ...newChildData,
      clinicianEmail: clinicianEmail,
      parentStatus: ParentStatus.NotInvited,
      parentEmail: null,
      goals: [],
      milestones: [], // Milestones should ideally be generated/added separately
      homePractice: [],
    };
    
    await setDoc(newChildRef, newChild);
    return { ...newChild, id: newChildRef.id };
};


export const fbUpdateChild = async (updatedChild: Child): Promise<Child> => {
  const { id, ...childData } = updatedChild;
  const childRef = doc(childrenCollection, id);
  await updateDoc(childRef, childData);
  return updatedChild;
};