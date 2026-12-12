import Link from "next/link";
import { notFound } from "next/navigation";

import { RecitationPlayer } from "@/components/recitation-player";
import { recitations } from "@/content/recitations";

type RecitationDetailPageProps = {
  params: Promise<{ id: string }>;
};

export function generateStaticParams() {
  return recitations.map((recitation) => ({ id: recitation.id }));
}

export default async function RecitationDetailPage({
  params,
}: RecitationDetailPageProps) {
  const { id } = await params;
  const recitation = recitations.find((item) => item.id === id);

  if (!recitation) notFound();

  return (
    <main className="relative min-h-screen overflow-hidden bg-neutral-950 px-6 pb-32 pt-32 text-white">
      <div
        data-parallax="0.06"
        className="parallax-layer pointer-events-none absolute left-1/2 top-24 h-80 w-80 -translate-x-1/2 rounded-full bg-emerald-500/10 blur-3xl"
      />

      <section className="relative mx-auto max-w-3xl">
        <Link
          href="/recitations"
          className="animated-link inline-flex items-center gap-2 text-sm text-neutral-400 hover:text-white"
        >
          <span aria-hidden="true">←</span>
          All recitations
        </Link>

        <div data-reveal className="mt-10">
          <p className="text-sm font-medium uppercase tracking-[0.3em] text-emerald-400">
            Now listening
          </p>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-6xl">
            {recitation.title}
          </h1>
          <p className="mt-5 text-neutral-400">
            Listen, seek, adjust playback speed or share this recording.
          </p>
        </div>

        <div data-reveal className="mt-10">
          <RecitationPlayer recitation={recitation} detailed />
        </div>
      </section>
    </main>
  );
}
