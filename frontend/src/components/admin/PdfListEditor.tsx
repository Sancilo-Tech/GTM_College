import { useRef, useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  ExternalLink,
  FileText,
  Loader2,
  RefreshCw,
  Trash2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { PdfEntry } from "@/lib/content-fns";

async function uploadPdf(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const dataUrl = reader.result as string;
        const [meta, base64] = dataUrl.split(",");
        const mimeType = meta.replace("data:", "").replace(";base64", "");
        const res = await fetch("/api/upload/image", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ base64, mimeType, folder: "gtmc/docs", filename: file.name }),
        });
        if (!res.ok) throw new Error("Upload failed");
        const data = await res.json();
        resolve(data.url);
      } catch (e) {
        reject(e);
      }
    };
    reader.onerror = () => reject(new Error("File read failed"));
    reader.readAsDataURL(file);
  });
}

/** Filename minus its extension, used as the default document title. */
function titleFromFile(name: string) {
  return name.replace(/\.(pdf|zip)$/i, "");
}

/** Upload, title, reorder and replace a page's PDF / ZIP documents. */
export function PdfListEditor({
  pdfs,
  onChange,
}: {
  pdfs: PdfEntry[];
  onChange: (p: PdfEntry[]) => void;
}) {
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const addRef = useRef<HTMLInputElement>(null);
  const replaceRef = useRef<HTMLInputElement>(null);
  // Held in a ref, not state: the file dialog is opened in the same tick as the
  // click, before a state update would have been applied.
  const replaceIdx = useRef<number | null>(null);
  const busy = progress !== null;

  function updateTitle(i: number, title: string) {
    const next = [...pdfs];
    next[i] = { ...next[i], title };
    onChange(next);
  }

  function remove(i: number) {
    onChange(pdfs.filter((_, idx) => idx !== i));
  }

  /** Swap a document with its neighbour — the list order is the display order. */
  function move(i: number, dir: -1 | 1) {
    const j = i + dir;
    if (j < 0 || j >= pdfs.length) return;
    const next = [...pdfs];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  }

  async function handleAdd(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;
    setProgress({ done: 0, total: files.length });

    const added: PdfEntry[] = [];
    const failed: string[] = [];
    for (const [k, file] of files.entries()) {
      try {
        added.push({ title: titleFromFile(file.name), url: await uploadPdf(file) });
      } catch {
        failed.push(file.name);
      }
      setProgress({ done: k + 1, total: files.length });
    }

    if (added.length) onChange([...pdfs, ...added]);
    if (added.length)
      toast.success(`${added.length} document${added.length > 1 ? "s" : ""} uploaded`);
    if (failed.length)
      toast.error(`Failed: ${failed.join(", ")} — check the file is a PDF/ZIP under 50MB`);

    setProgress(null);
    if (addRef.current) addRef.current.value = "";
  }

  async function handleReplace(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    const i = replaceIdx.current;
    if (!file || i === null) return;
    setProgress({ done: 0, total: 1 });
    try {
      const url = await uploadPdf(file);
      const next = [...pdfs];
      // Keep any title the admin typed; fall back to the new filename.
      next[i] = { title: next[i]?.title || titleFromFile(file.name), url };
      onChange(next);
      toast.success("Document replaced");
    } catch {
      toast.error("Replace failed — check the file is a PDF/ZIP under 50MB");
    }
    setProgress(null);
    replaceIdx.current = null;
    if (replaceRef.current) replaceRef.current.value = "";
  }

  function startReplace(i: number) {
    replaceIdx.current = i;
    replaceRef.current?.click();
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label className="text-xs">
          Documents
          {pdfs.length > 0 && (
            <span className="text-muted-foreground font-normal"> ({pdfs.length})</span>
          )}
        </Label>
        <button
          type="button"
          onClick={() => addRef.current?.click()}
          disabled={busy}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-secondary text-xs font-semibold hover:bg-secondary/80 disabled:opacity-60"
        >
          {busy ? <Loader2 className="size-3.5 animate-spin" /> : <Upload className="size-3.5" />}
          {busy ? `Uploading ${progress.done}/${progress.total}...` : "Upload Documents"}
        </button>
        <input
          ref={addRef}
          type="file"
          multiple
          accept="application/pdf,application/zip,.pdf,.zip"
          className="hidden"
          onChange={handleAdd}
        />
        <input
          ref={replaceRef}
          type="file"
          accept="application/pdf,application/zip,.pdf,.zip"
          className="hidden"
          onChange={handleReplace}
        />
      </div>

      {pdfs.length === 0 && !busy && (
        <p className="text-xs text-muted-foreground py-3 text-center border border-dashed rounded-lg">
          No documents yet. Click "Upload Documents" — you can select several at once.
        </p>
      )}

      <div className="space-y-2">
        {pdfs.map((pdf, i) => (
          <div key={i} className="flex items-center gap-2 p-2 rounded-lg border bg-muted/30">
            <div className="flex flex-col shrink-0">
              <button
                type="button"
                onClick={() => move(i, -1)}
                disabled={i === 0 || busy}
                title="Move up"
                className="text-muted-foreground hover:text-foreground disabled:opacity-25 disabled:hover:text-muted-foreground"
              >
                <ChevronUp className="size-3.5" />
              </button>
              <button
                type="button"
                onClick={() => move(i, 1)}
                disabled={i === pdfs.length - 1 || busy}
                title="Move down"
                className="text-muted-foreground hover:text-foreground disabled:opacity-25 disabled:hover:text-muted-foreground"
              >
                <ChevronDown className="size-3.5" />
              </button>
            </div>

            <FileText
              className={`size-4 shrink-0 ${pdf.url.endsWith(".zip") ? "text-amber-500" : "text-red-500"}`}
            />

            <Input
              value={pdf.title}
              onChange={(e) => updateTitle(i, e.target.value)}
              placeholder="Document title"
              className="flex-1 h-7 text-xs"
            />

            <button
              type="button"
              onClick={() => startReplace(i)}
              disabled={busy}
              title="Replace file"
              className="text-muted-foreground hover:text-primary disabled:opacity-40"
            >
              <RefreshCw className="size-3.5" />
            </button>
            <a
              href={pdf.url}
              target="_blank"
              rel="noopener noreferrer"
              title="Open file"
              className="text-primary hover:text-primary/80"
            >
              <ExternalLink className="size-3.5" />
            </a>
            <button
              type="button"
              onClick={() => remove(i)}
              disabled={busy}
              title="Remove document"
              className="text-red-500 hover:text-red-600 disabled:opacity-40"
            >
              <Trash2 className="size-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
