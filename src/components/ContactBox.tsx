import { Mail } from "lucide-react";
import { openContact } from "./ContactModal";

// The last thing on the home page and on every project page: one line and a button to get in touch.
export default function ContactBox({ title }: { title: string }) {
  return (
    <div className="flex flex-col items-start gap-3 rounded-md border border-line bg-subtle p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
      <div>
        <p className="text-[15px] font-semibold">{title}</p>
        <p className="text-sm text-muted">Tell me about your business and what you want it to do.</p>
      </div>
      <button onClick={openContact} className="btn btn-primary shrink-0"><Mail className="size-4" /> Message me</button>
    </div>
  );
}
