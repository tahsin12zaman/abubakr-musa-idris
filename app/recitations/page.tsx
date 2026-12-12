import { RecitationPlayer } from "@/components/recitation-player";
import { SharedRecitationLoader } from "@/components/shared-recitation-loader";
import { recitations } from "@/content/recitations";

export default function RecitationsPage() {
  return (
    <main className="min-h-screen bg-neutral-950 px-6 pb-32 pt-32 text-white">
      <SharedRecitationLoader />

      <section data-reveal className="mx-auto max-w-5xl">
        <p className="text-sm font-medium uppercase tracking-[0.3em] text-emerald-400">
          Listen
        </p>

        <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-6xl">
          Qur’an recitations
        </h1>

        <p className="mt-6 max-w-2xl text-lg leading-8 text-neutral-300">
          A growing collection of selected recitations.
        </p>

        <p className="mt-4 text-sm text-neutral-500">
          {recitations.length} recordings · Continuous playback enabled
        </p>

        <div className="stagger-grid mt-12 grid gap-5 md:grid-cols-2">
          {recitations.map((recitation) => (
            <RecitationPlayer
              key={recitation.id}
              recitation={recitation}
            />
          ))}
        </div>
      </section>
    </main>
  );
}
