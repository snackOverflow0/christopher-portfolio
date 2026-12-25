import { useCallback, useEffect, useState } from "react";
import { type Account, currentAccount, onAccount } from "../data/account";
import type { Draft } from "../data/drafts";
import { type Clip, freshEdits, type Part } from "../media/clip";
import { AccountSheet } from "./AccountSheet";
import { CameraScreen } from "./CameraScreen";
import { DraftsSheet } from "./DraftsSheet";
import { EditScreen } from "./EditScreen";
import { PublishSheet } from "./PublishSheet";
import { Toast, useToast } from "./Toast";

type Open = "none" | "account" | "drafts" | "publish" | "password";

export function App() {
  const [parts, setParts] = useState<Part[]>([]);
  const [effect, setEffect] = useState<string | null>(null);
  const [clip, setClip] = useState<Clip | null>(null);
  const [draft, setDraft] = useState<Pick<Draft, "id" | "caption">>(() => ({ id: crypto.randomUUID(), caption: "" }));
  const [open, setOpen] = useState<Open>("none");
  const [account, setAccount] = useState<Account | null>(null);
  const [toast, say] = useToast();

  useEffect(() => {
    void currentAccount().then(setAccount).catch(() => {});
    return onAccount((next, event) => {
      setAccount(next);
      if (event === "PASSWORD_RECOVERY") setOpen("password");
    });
  }, []);

  // Closing the page would lose a clip that is not saved anywhere yet.
  const unsaved = parts.length > 0;
  useEffect(() => {
    if (!unsaved) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [unsaved]);

  const startOver = useCallback(() => {
    setParts([]);
    setClip(null);
    setDraft({ id: crypto.randomUUID(), caption: "" });
    setOpen("none");
  }, []);

  const openDraft = (saved: Draft) => {
    setParts(saved.clip.parts);
    setClip(saved.clip);
    setEffect(saved.clip.effect);
    setDraft({ id: saved.id, caption: saved.caption });
    setOpen("none");
  };

  return (
    <>
      {clip ? (
        <EditScreen
          clip={clip} onChange={setClip} paused={open !== "none"}
          onBack={() => setClip(null)} onNext={() => setOpen("publish")}
        />
      ) : (
        <CameraScreen
          parts={parts} onParts={setParts} effect={effect} onEffect={setEffect} account={account} say={say}
          onAccount={() => setOpen("account")} onDrafts={() => setOpen("drafts")}
          onNext={() => setClip({ parts, edits: freshEdits(parts), effect })}
        />
      )}
      {(open === "account" || open === "password") && (
        <AccountSheet account={account} newPassword={open === "password"} onClose={() => setOpen("none")} say={say} />
      )}
      {open === "drafts" && <DraftsSheet onClose={() => setOpen("none")} onOpen={openDraft} say={say} />}
      {open === "publish" && clip && (
        <PublishSheet
          clip={clip} draft={draft} onCaption={(caption) => setDraft((d) => ({ ...d, caption }))} account={account}
          onClose={() => setOpen("none")} onDone={startOver} say={say}
        />
      )}
      <Toast message={toast} />
    </>
  );
}
