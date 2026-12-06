import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";

import { db } from "./firebase";
import { withProfileDefaults, withStackDefaults } from "./site-defaults";

// Client-side reads and writes for the admin. The public pages read through
// lib/portfolio.js on the server instead.

// =========================================================================
// Apps
// =========================================================================

/** All apps, in display order. */
export async function getApps() {
  const snap = await getDocs(query(collection(db, "apps"), orderBy("order", "asc")));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

/** Create or update an app by id. */
export async function saveApp(appData) {
  const { id, ...data } = appData;
  const docRef = id ? doc(db, "apps", id) : doc(collection(db, "apps"));
  await setDoc(docRef, { ...data, updatedAt: serverTimestamp() }, { merge: true });
  return docRef.id;
}

export async function deleteApp(id) {
  await deleteDoc(doc(db, "apps", id));
}

// =========================================================================
// Profile and stack (documents site/profile and site/stack)
// =========================================================================

export async function getProfile() {
  const snap = await getDoc(doc(db, "site", "profile"));
  return withProfileDefaults(snap.exists() ? snap.data() : null);
}

export async function saveProfile(profile) {
  // Drop the stored timestamp; a new one is written below.
  const data = { ...profile };
  delete data.updatedAt;
  await setDoc(doc(db, "site", "profile"), { ...data, updatedAt: serverTimestamp() });
}

export async function getStack() {
  const snap = await getDoc(doc(db, "site", "stack"));
  return withStackDefaults(snap.exists() ? snap.data() : null);
}

export async function saveStack(stack) {
  await setDoc(doc(db, "site", "stack"), { groups: stack.groups, updatedAt: serverTimestamp() });
}

// =========================================================================
// Notes (collection notes; drafts have published: false)
// =========================================================================

/** All notes including drafts, newest first. Admin only (see firestore.rules). */
export async function getAllNotes() {
  const snap = await getDocs(collection(db, "notes"));
  return snap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => String(b.publishedAt ?? "").localeCompare(String(a.publishedAt ?? "")));
}

/** Create or update a note. Returns its id. */
export async function saveNote(note) {
  const { id, ...data } = note;
  delete data.updatedAt;
  const docRef = id ? doc(db, "notes", id) : doc(collection(db, "notes"));
  await setDoc(docRef, { ...data, updatedAt: serverTimestamp() });
  return docRef.id;
}

export async function deleteNote(id) {
  await deleteDoc(doc(db, "notes", id));
}
