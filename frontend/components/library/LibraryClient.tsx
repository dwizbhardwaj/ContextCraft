"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/clerkClient";
import { AnimatePresence } from "framer-motion";
import {
  listDocuments,
  uploadDocument,
  uploadUrl,
  deleteDocument,
  documentStatusWsUrl,
  type DocumentDTO,
  type DocumentStatusEvent,
} from "@/lib/api";
import { UploadZone } from "./UploadZone";
import { DocumentCard } from "./DocumentCard";
import { EmptyState } from "./EmptyState";
import { SkeletonCard } from "@/components/ui/Skeleton";

export function LibraryClient() {
  const router = useRouter();
  const { getToken } = useAuth();

  const [docs, setDocs] = useState<DocumentDTO[]>([]);
  const [progress, setProgress] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const sockets = useRef<Map<string, WebSocket>>(new Map());

  // ---- live status subscription -----------------------------------------
  const subscribe = useCallback((docId: string) => {
    if (sockets.current.has(docId)) return;
    let ws: WebSocket;
    try {
      ws = new WebSocket(documentStatusWsUrl(docId));
    } catch {
      return;
    }
    sockets.current.set(docId, ws);

    ws.onmessage = (evt) => {
      try {
        const data: DocumentStatusEvent = JSON.parse(evt.data);
        setProgress((p) => ({ ...p, [docId]: data.progress }));
        setDocs((prev) =>
          prev.map((d) =>
            d.id === docId
              ? {
                  ...d,
                  status: data.status,
                  step: data.step,
                  chunkCount: data.chunkCount || d.chunkCount,
                  error: data.error ?? d.error,
                }
              : d,
          ),
        );
        if (data.status === "ready" || data.status === "failed") {
          ws.close();
          sockets.current.delete(docId);
        }
      } catch {
        /* ignore malformed frames */
      }
    };
    ws.onerror = () => {
      ws.close();
      sockets.current.delete(docId);
    };
  }, []);

  // ---- initial load -------------------------------------------------------
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const token = await getToken();
        const list = await listDocuments(token);
        if (!active) return;
        setDocs(list);
        list
          .filter((d) => d.status === "processing")
          .forEach((d) => subscribe(d.id));
      } catch {
        if (active) setError("Couldn't load your documents. Is the API running?");
      } finally {
        if (active) setLoading(false);
      }
    })();

    const socketsSnapshot = sockets.current;
    return () => {
      active = false;
      socketsSnapshot.forEach((ws) => ws.close());
      socketsSnapshot.clear();
    };
  }, [getToken, subscribe]);

  // ---- upload handlers ----------------------------------------------------
  const handleFiles = useCallback(
    async (files: File[]) => {
      setError(null);
      const token = await getToken();
      for (const file of files) {
        try {
          const doc = await uploadDocument(file, token);
          setDocs((prev) => [doc, ...prev]);
          subscribe(doc.id);
        } catch (e) {
          setError(`Upload failed for "${file.name}".`);
        }
      }
    },
    [getToken, subscribe],
  );

  const handleUrl = useCallback(
    async (url: string) => {
      setError(null);
      try {
        const token = await getToken();
        const doc = await uploadUrl(url, token);
        setDocs((prev) => [doc, ...prev]);
        subscribe(doc.id);
      } catch {
        setError("Couldn't add that URL.");
      }
    },
    [getToken, subscribe],
  );

  const handleDelete = useCallback(
    async (doc: DocumentDTO) => {
      setDocs((prev) => prev.filter((d) => d.id !== doc.id));
      sockets.current.get(doc.id)?.close();
      sockets.current.delete(doc.id);
      try {
        const token = await getToken();
        await deleteDocument(doc.id, token);
      } catch {
        setError("Failed to delete the document.");
      }
    },
    [getToken],
  );

  const handleStartLearning = useCallback(
    (doc: DocumentDTO) => {
      router.push(`/learn?doc=${doc.id}`);
    },
    [router],
  );

  return (
    <div className="space-y-8">
      <UploadZone onFiles={handleFiles} onUrl={handleUrl} />

      {error && (
        <p className="rounded-lg border border-coral-400/30 bg-coral-400/10 px-4 py-3 text-sm text-coral-400">
          {error}
        </p>
      )}

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : docs.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {docs.map((doc) => (
              <DocumentCard
                key={doc.id}
                doc={doc}
                progress={progress[doc.id] ?? 0}
                onStartLearning={handleStartLearning}
                onDelete={handleDelete}
              />
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
