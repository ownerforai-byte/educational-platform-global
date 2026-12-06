"use client";

import { useEffect, useState, useRef } from "react";
import {
  collection,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  type DocumentData,
  type Unsubscribe,
} from "firebase/firestore";
import { getClientFirestore } from "@/lib/firebase/firestore-client";
import type { ChatHistoryMessage as ChatMessage } from "@/lib/api/chat-history";

/**
 * React hook for real-time Firestore listener on chat messages.
 *
 * Sets up a real-time listener via onSnapshot() for a user's chat messages
 * stored at `users/{uid}/conversations/{conversationId}/messages` in Firestore.
 * The hook automatically:
 * - Subscribes to message changes on mount
 * - Updates state when new messages arrive
 * - Cleans up the listener on unmount
 * - Handles errors gracefully with error state
 * - Orders messages by createdAt (ascending)
 *
 * @param uid - Firebase user ID to filter messages for
 * @param conversationId - Conversation ID to listen to
 * @param maxMessages - Maximum number of recent messages to fetch (default: 50)
 *
 * @returns An object containing:
 *   - messages: Array of chat messages, ordered by createdAt (oldest first)
 *   - loading: Whether the initial snapshot is being fetched
 *   - error: Any error that occurred during listening, or null if successful
 *
 * @example
 * ```tsx
 * function ChatWindow() {
 *   const uid = "user123";
 *   const conversationId = "conv456";
 *   const { messages, loading, error } = useFirestoreChatListener(uid, conversationId);
 *
 *   if (loading) return <div>Loading messages...</div>;
 *   if (error) return <div>Error: {error}</div>;
 *
 *   return (
 *     <div>
 *       {messages.map((msg) => (
 *         <div key={msg.id}>{msg.content}</div>
 *       ))}
 *     </div>
 *   );
 * }
 * ```
 */
export function useFirestoreChatListener(
  uid: string,
  conversationId: string,
  maxMessages: number = 50,
) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const unsubscribeRef = useRef<Unsubscribe | null>(null);

  useEffect(() => {
    // Guard: Firestore not available
    const db = getClientFirestore();
    if (!db) {
      setLoading(false);
      setError("Firestore is not configured");
      return;
    }

    // Guard: Missing required IDs
    if (!uid || !uid.trim() || !conversationId || !conversationId.trim()) {
      setMessages([]);
      setLoading(false);
      setError(null);
      return;
    }

    // Set up the real-time listener
    try {
      const messagesRef = collection(db, "user", uid, "conversations", conversationId, "messages");

      // Query: Get messages ordered by createdAt (ascending = oldest first)
      // Limit to maxMessages to avoid loading entire conversation history
      const q = query(messagesRef, orderBy("createdAt", "asc"), limit(maxMessages));

      unsubscribeRef.current = onSnapshot(
        q,
        (snap) => {
          const msgs: ChatMessage[] = [];
          snap.forEach((doc) => {
            const data = doc.data() as DocumentData;
            // Map Firestore document to ChatMessage interface
            const msg: ChatMessage = {
              id: doc.id,
              role: data.role === "assistant" ? "assistant" : "user",
              content: String(data.content ?? ""),
              created_at: data.createdAt?.toDate
                ? new Date(data.createdAt.toDate()).toISOString()
                : typeof data.createdAt === "string"
                  ? data.createdAt
                  : undefined,
            };
            msgs.push(msg);
          });
          setMessages(msgs);
          setError(null);
          setLoading(false);
        },
        (err) => {
          // Error listening to collection changes
          const errorMsg = err instanceof Error ? err.message : String(err);
          setError(errorMsg);
          setLoading(false);
          console.warn(
            `[chat-listener] Error listening to messages for uid ${uid}, convId ${conversationId}:`,
            err,
          );
        },
      );
    } catch (err) {
      // Error setting up listener
      const errorMsg = err instanceof Error ? err.message : String(err);
      setError(errorMsg);
      setLoading(false);
      console.warn(
        `[chat-listener] Failed to set up listener for uid ${uid}, convId ${conversationId}:`,
        err,
      );
      return;
    }

    // Cleanup on unmount or when uid/conversationId changes
    return () => {
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
        unsubscribeRef.current = null;
      }
    };
  }, [uid, conversationId, maxMessages]);

  return { messages, loading, error };
}
