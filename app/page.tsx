import Image from "next/image";
import { person } from "@/content/person";

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-neutral-950 pt-20 text-white">
      <div className="absolute left-1/2 top-0 h-96 w-96 -translate-x-1/2 rounded-full bg-emerald-500/10 blur-3xl" />

      <section className="relative mx-auto flex min-h-screen max-w-6xl items-center px-6 py-20 lg:px-8">
        <div className="grid w-full items-center gap-14 lg:grid-cols-[1fr_0.8fr]">
          <div>
            <p className="mb-5 text-sm font-medium uppercase tracking-[0.3em] text-emerald-400">
              {person.role}
            </p>

            <h1 className="max-w-3xl text-5xl font-semibold tracking-tight sm:text-6xl lg:text-7xl">
              {person.name}
            </h1>

            <p className="mt-7 max-w-2xl whitespace-pre-line text-lg leading-8 text-neutral-300">
              {person.introduction}
            </p>

          

            <div className="mt-10 flex flex-wrap gap-4">
              <a
                href={person.links.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-emerald-400 px-6 py-3 font-medium text-neutral-950 transition hover:bg-emerald-300"
              >
                WhatsApp
              </a>

              <a
                href={person.links.telegram}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-white/15 px-6 py-3 font-medium transition hover:border-white/30 hover:bg-white/5"
              >
                Telegram
              </a>
            </div>
          </div>

          <div className="mx-auto w-full max-w-md">
            <div className="relative aspect-square overflow-hidden rounded-[2.5rem] border border-white/10 bg-neutral-900 shadow-2xl shadow-emerald-950/30">
              <Image
                src="/profile-placeholder.svg"
                alt={`Placeholder portrait of ${person.name}`}
                fill
                priority
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

  
    </main>
  );
}