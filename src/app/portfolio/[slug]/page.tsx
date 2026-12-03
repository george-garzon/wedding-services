import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "@/components/ui/ReferenceIcons";
import { weddings } from "@/lib/agency-content";
import ProjectGallery from "@/components/scenes/ProjectGallery";
export function generateStaticParams() {
  return weddings.map((w) => ({ slug: w.slug }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const w = weddings.find((w) => w.slug === slug);
  return { title: w?.title ?? "Wedding inspiration" };
}
export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const wedding = weddings.find((w) => w.slug === slug);
  if (!wedding) notFound();
  return (
    <main id="main-content" className="project-page">
      <div className="project-intro">
        <p className="eyebrow">
          {wedding.category} / THE INSPIRATION COLLECTION
        </p>
        <h1>{wedding.title}</h1>
        <p>
          A feeling to begin with. Explore this chapter of our inspiration
          collection: considered settings, natural textures, and moments made to
          linger.
        </p>
      </div>
      <ProjectGallery
        slug={wedding.slug}
        title={wedding.title}
        images={[wedding.image, "details", "florals", "veil"]}
      />
      <div className="project-return">
        <Link className="text-link" href="/portfolio/">
          <ArrowLeft size={16} />
          Back to the collection
        </Link>
        <Link className="text-link" href="/#inquiry">
          Imagine your celebration
          <ArrowUpRight size={16} />
        </Link>
      </div>
    </main>
  );
}
