import { Phone } from "lucide-react";
import { FaFacebookMessenger } from "react-icons/fa";
import { profile } from "../data/portfolio";

// Messenger and phone buttons for people who would rather not fill in a form.
export default function DirectContact() {
  return (
    <div className="flex flex-wrap gap-2">
      <a href={profile.messenger} target="_blank" rel="noreferrer" className="btn"><FaFacebookMessenger className="size-4 text-[#0084ff]" /> Messenger</a>
      <a href={profile.phone.href} className="btn"><Phone className="size-4 text-muted" /> {profile.phone.label}</a>
    </div>
  );
}
