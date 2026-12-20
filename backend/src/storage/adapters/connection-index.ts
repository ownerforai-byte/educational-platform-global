import type { Firestore } from "firebase-admin/firestore";
import { getFirestore } from "../firebase-admin.js";

// The shared admin facade only declares the basic query subset. Connections
// also use batched writes with a document update-time precondition.
export function connectionIndex(): Firestore | null {
  return getFirestore() as unknown as Firestore | null;
}
