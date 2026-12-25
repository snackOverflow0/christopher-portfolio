import { Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { deleteDraft, type Draft, listDrafts } from "../data/drafts";
import { Sheet } from "./Sheet";
import type { Say } from "./Toast";

export function DraftsSheet({ onClose, onOpen, say }: { onClose: () => void; onOpen: (draft: Draft) => void; say: Say }) {
  const [drafts, setDrafts] = useState<Draft[] | null>(null);
  const [asking, setAsking] = useState<string | null>(null);

  useEffect(() => { listDrafts().then(setDrafts).catch(() => { setDrafts([]); say("Drafts cannot be opened in this browser mode."); }); }, [say]);

  const remove = async (id: string) => {
    await deleteDraft(id);
    setDrafts((list) => list?.filter((d) => d.id !== id) ?? null);
    setAsking(null);
    say("Draft deleted.");
  };

  return (
    <Sheet title="Drafts" onClose={onClose}>
      {drafts?.length === 0 && <p className="empty">No drafts yet. Record a clip and choose "Save draft" to finish it later.</p>}
      <ul className="drafts">
        {drafts?.map((draft) => (
          <li key={draft.id}>
            <button type="button" className="draft" onClick={() => onOpen(draft)}>
              <Cover blob={draft.cover} />
              <span><b>{draft.caption.trim() || "No caption"}</b><small>{(draft.clip.edits.to - draft.clip.edits.from).toFixed(1)} s · {new Date(draft.savedAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</small></span>
            </button>
            {asking === draft.id
              ? <button type="button" className="danger" onClick={() => void remove(draft.id)}>Delete draft</button>
              : <button type="button" className="icon plain" aria-label={`Delete draft: ${draft.caption.trim() || "no caption"}`} onClick={() => setAsking(draft.id)}><Trash2 /></button>}
          </li>
        ))}
      </ul>
      {drafts && drafts.length > 0 && <small>Drafts are kept on this device only.</small>}
    </Sheet>
  );
}

function Cover({ blob }: { blob: Blob | null }) {
  const [address, setAddress] = useState<string | null>(null);
  useEffect(() => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    setAddress(url);
    return () => URL.revokeObjectURL(url);
  }, [blob]);
  return address ? <img src={address} alt="" width="54" height="96" /> : <span className="cover" />;
}
