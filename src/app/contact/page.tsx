import type { Metadata } from "next";
import InvitationReveal from "@/components/scenes/InvitationReveal";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Every extraordinary celebration starts with a conversation. Tell us about your wedding.",
};

export default function ContactPage() {
  return (
    <main id="main-content" className="contact-page">
      <InvitationReveal
        mode="load"
        eyebrow="CONTACT / YOUR INVITATION"
        headingLevel="h1"
      />
    </main>
  );
}
