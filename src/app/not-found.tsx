import Link from "next/link";
import { ArrowLeft } from "@/components/ui/ReferenceIcons";
export default function NotFound() {
  return (
    <main id="main-content" className="inner-page">
      <p className="eyebrow">404 / A LITTLE DETOUR</p>
      <h1>
        This chapter
        <br />
        <em>is still unwritten.</em>
      </h1>
      <p>
        The page you’re looking for could not be found. Let’s take you back to
        the beginning.
      </p>
      <Link href="/" className="text-link">
        <ArrowLeft size={16} />
        Back to home
      </Link>
    </main>
  );
}
