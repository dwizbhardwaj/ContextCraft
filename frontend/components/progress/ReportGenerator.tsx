"use client";

import { useRef, useState } from "react";
import { useAuth, useUser } from "@/lib/clerkClient";
import { Download, Share2, Link2, Check, Sparkles } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { createReport, type ReportResponse } from "@/lib/api";
import { ReportCard } from "./ReportCard";

export function ReportGenerator() {
  const { getToken } = useAuth();
  const { user } = useUser();
  const cardRef = useRef<HTMLDivElement>(null);

  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<ReportResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const generate = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = await getToken();
      const res = await createReport(token, user?.fullName ?? undefined);
      setReport(res);
      setOpen(true);
    } catch {
      setError("Couldn't generate your report. Try again once you have a session.");
    } finally {
      setLoading(false);
    }
  };

  const download = async () => {
    if (!cardRef.current) return;
    const html2canvas = (await import("html2canvas")).default;
    const canvas = await html2canvas(cardRef.current, {
      backgroundColor: null,
      scale: 2,
    });
    const link = document.createElement("a");
    link.download = "contextcraft-report.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  const shareUrl = report
    ? `${typeof window !== "undefined" ? window.location.origin : ""}/share/${report.token}`
    : "";

  const copyLink = async () => {
    if (!shareUrl) return;
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const nativeShare = async () => {
    if (navigator.share && shareUrl) {
      try {
        await navigator.share({ title: "My ContextCraft progress", url: shareUrl });
      } catch {
        /* user cancelled */
      }
    } else {
      copyLink();
    }
  };

  return (
    <>
      <Button
        onClick={generate}
        loading={loading}
        leftIcon={<Sparkles className="h-4 w-4" />}
      >
        Generate Report
      </Button>
      {error && <p className="mt-2 text-xs text-coral-400">{error}</p>}

      <Modal
        open={open}
        onOpenChange={setOpen}
        title="Your learning report"
        description="Share your progress or download it as an image."
        className="max-w-xl"
      >
        {report && (
          <div className="flex flex-col items-center gap-5">
            <ReportCard ref={cardRef} payload={report.payload} date={report.createdAt} />

            <div className="flex w-full flex-wrap items-center justify-center gap-3">
              <Button variant="secondary" onClick={download} leftIcon={<Download className="h-4 w-4" />}>
                Download
              </Button>
              <Button variant="secondary" onClick={nativeShare} leftIcon={<Share2 className="h-4 w-4" />}>
                Share
              </Button>
              <Button
                onClick={copyLink}
                leftIcon={copied ? <Check className="h-4 w-4" /> : <Link2 className="h-4 w-4" />}
              >
                {copied ? "Copied!" : "Copy link"}
              </Button>
            </div>

            <p className="break-all text-center text-xs text-[var(--text-muted)]">
              {shareUrl}
            </p>
          </div>
        )}
      </Modal>
    </>
  );
}
