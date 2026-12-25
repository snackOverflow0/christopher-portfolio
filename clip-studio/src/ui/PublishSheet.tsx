import { CircleCheck, Download, FolderDown, Send } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Account } from "../data/account";
import { saveDraft } from "../data/drafts";
import { CAPTION_LIMIT, publishClip } from "../data/publish";
import { SITE_URL } from "../data/supabase";
import type { Clip } from "../media/clip";
import { fileEnding } from "../media/recorder";
import { type Finished, makeCover, renderClip } from "../media/render";
import { AccountForm } from "./AccountSheet";
import { Sheet } from "./Sheet";
import type { Say } from "./Toast";

type Work = { step: "making" | "sending"; done: number } | null;
type Props = {
  clip: Clip; draft: { id: string; caption: string }; onCaption: (caption: string) => void; account: Account | null;
  onClose: () => void; onDone: () => void; say: Say;
};

export function PublishSheet({ clip, draft, onCaption, account, onClose, onDone, say }: Props) {
  const [comments, setComments] = useState(true);
  const [work, setWork] = useState<Work>(null);
  const [error, setError] = useState<string | null>(null);
  const [published, setPublished] = useState(false);
  const [askLogin, setAskLogin] = useState(false);
  const [cover, setCover] = useState<string | null>(null);
  const finished = useRef<{ clip: Clip; result: Finished }>(null);
  const abort = useRef<AbortController>(null);

  useEffect(() => {
    let address: string | null = null;
    let gone = false;
    makeCover(clip).then((blob) => {
      if (gone) return;
      address = URL.createObjectURL(blob);
      setCover(address);
    }).catch(() => {});
    return () => {
      gone = true;
      if (address) URL.revokeObjectURL(address);
    };
  }, [clip]);
  useEffect(() => () => abort.current?.abort(), []);

  /** Makes the file once. Publishing after saving does not make it again. */
  const make = async (signal: AbortSignal) => {
    if (finished.current?.clip === clip) return finished.current.result;
    setWork({ step: "making", done: 0 });
    const result = await renderClip(clip, (done) => setWork({ step: "making", done }), signal);
    finished.current = { clip, result };
    return result;
  };

  const run = async (job: (signal: AbortSignal) => Promise<void>) => {
    const control = new AbortController();
    abort.current = control;
    setError(null);
    try {
      await job(control.signal);
    } catch (problem) {
      if ((problem as Error).name !== "AbortError") setError((problem as Error).message);
    }
    setWork(null);
  };

  const publish = () => {
    if (!account) return setAskLogin(true);
    void run(async (signal) => {
      const file = await make(signal);
      setWork({ step: "sending", done: 0 });
      await publishClip(file, { caption: draft.caption, allowComments: comments, effect: clip.effect, userId: account.id, username: account.username }, (done) => setWork({ step: "sending", done }), signal);
      setPublished(true);
    });
  };

  const save = () => run(async (signal) => {
    const { video } = await make(signal);
    const file = new File([video], `clip-studio-${new Date().toISOString().slice(0, 10)}.${fileEnding(video.type)}`, { type: video.type });
    // On phones the share menu has "Save video". Computers get a normal download.
    if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [file] })) {
      try {
        return await navigator.share({ files: [file] });
      } catch (problem) {
        if ((problem as Error).name === "AbortError") return;
      }
    }
    const link = document.createElement("a");
    link.href = URL.createObjectURL(file);
    link.download = file.name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
    say("Video saved to your downloads.");
  });

  const keep = () => run(async () => {
    await saveDraft({ id: draft.id, savedAt: Date.now(), clip, caption: draft.caption, cover: await makeCover(clip).catch(() => null) });
    say("Draft saved on this device.");
    onDone();
  });

  if (askLogin && !account) {
    return (
      <Sheet title="Log in to publish" onClose={() => setAskLogin(false)}>
        <AccountForm say={say} />
      </Sheet>
    );
  }

  if (published) {
    return (
      <Sheet title="Published" onClose={onDone}>
        <div className="success">
          <CircleCheck aria-hidden />
          <p>Your clip is live on Clip Studio.</p>
          <a className="primary" href={SITE_URL} target="_blank" rel="noreferrer">Watch on Clip Studio</a>
          <button type="button" className="text" onClick={onDone}>Make another clip</button>
        </div>
      </Sheet>
    );
  }

  const percent = work ? Math.round(work.done * 100) : 0;
  return (
    <Sheet title="Publish" onClose={onClose} locked={work !== null}>
      <div className="post">
        {cover ? <img src={cover} alt="Cover of your clip" width="90" height="160" /> : <span className="cover" />}
        <label>
          <span>Caption</span>
          <textarea rows={4} maxLength={CAPTION_LIMIT} value={draft.caption} onChange={(e) => onCaption(e.target.value)} placeholder="Say something. Add #hashtags so people can find it." disabled={work !== null} />
          <small>{draft.caption.length} of {CAPTION_LIMIT}</small>
        </label>
      </div>
      <label className="switch"><input type="checkbox" role="switch" checked={comments} onChange={(e) => setComments(e.target.checked)} disabled={work !== null} /> Allow comments</label>
      {error && <p className="error" role="alert">{error}</p>}
      {work ? (
        <div className="work">
          <p role="status">{work.step === "making" ? "Finishing your clip" : "Uploading"} <b>{percent}%</b></p>
          <progress max={100} value={percent} />
          <small>Keep this page open.</small>
          <button type="button" className="text" onClick={() => abort.current?.abort()}>Stop</button>
        </div>
      ) : (
        <>
          <button type="button" className="primary" onClick={publish}><Send aria-hidden /> {account ? "Publish" : "Log in and publish"}</button>
          <div className="pair">
            <button type="button" className="secondary" onClick={save}><Download aria-hidden /> Save video</button>
            <button type="button" className="secondary" onClick={keep}><FolderDown aria-hidden /> Save draft</button>
          </div>
        </>
      )}
    </Sheet>
  );
}
