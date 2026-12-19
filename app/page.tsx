import Image from "next/image";
import { person } from "@/content/person";
import { ImmersiveLayer } from "@/components/immersive-layer";

export default function Home() {
  return (
    <main className="site-page relative min-h-screen overflow-hidden pt-20">
      <ImmersiveLayer />
      <div className="cinematic-opening" aria-hidden="true" />
      <div className="ambient-light ambient-light-one" data-parallax="0.04" />
      <div className="ambient-light ambient-light-two" data-parallax="-0.025" />
      <div className="geometric-field" aria-hidden="true" />

      <section className="relative mx-auto flex min-h-screen max-w-7xl items-center px-6 py-16 lg:px-8 lg:py-24">
        <div className="bento-home grid w-full gap-5 lg:grid-cols-12 lg:grid-rows-[auto_auto]">
          <div data-reveal className="glass-panel bento-intro p-7 sm:p-10 lg:col-span-7 lg:row-span-2 lg:p-12">
            <p className="mb-5 text-sm font-medium uppercase tracking-[0.3em] text-emerald-400">
              {person.role}
            </p>

            <h1 className="variable-heading max-w-3xl text-5xl font-semibold tracking-[-0.045em] sm:text-7xl lg:text-8xl">
              {person.name}
            </h1>

            <p className="editorial-copy mt-7 max-w-2xl whitespace-pre-line text-xl leading-8">
              {person.introduction}
            </p>

          

            <div className="mt-10 flex flex-wrap gap-4">
              <a
                href={person.links.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                data-magnetic
                className="magnetic pressable rounded-full bg-emerald-400 px-6 py-3 font-medium text-neutral-950 transition hover:bg-emerald-300"
              >
                WhatsApp
              </a>

              <a
                href={person.links.telegram}
                target="_blank"
                rel="noopener noreferrer"
                data-magnetic
                className="magnetic pressable rounded-full border border-white/15 px-6 py-3 font-medium transition hover:border-white/30 hover:bg-white/5"
              >
                Telegram
              </a>
            </div>
          </div>

          <div data-reveal data-parallax="0.025" className="parallax-layer bento-portrait lg:col-span-5">
            <div data-tilt className="portrait-frame depth-card relative mx-auto aspect-square w-full max-w-lg overflow-hidden rounded-[2.5rem]">
              <Image
                src="/profile-placeholder.svg"
                alt={`Placeholder portrait of ${person.name}`}
                fill
                priority
                className="object-cover"
              />
              <div className="hero-geometry" aria-hidden="true">
                <span /><span /><span />
              </div>
            </div>
          </div>
          <div data-reveal className="glass-panel bento-facts grid gap-3 p-5 sm:grid-cols-3 lg:col-span-5">
            <div data-tilt className="fact-tile depth-card"><span>01</span><strong>Proper Tajweed</strong></div>
            <div data-tilt className="fact-tile depth-card"><span>02</span><strong>Children &amp; adults</strong></div>
            <div data-tilt className="fact-tile depth-card"><span>03</span><strong>Online classes</strong></div>
          </div>
        </div>
      </section>

      <section className="story-section relative mx-auto max-w-7xl px-6 pb-28 lg:px-8">
        <div data-reveal className="mb-10 max-w-2xl">
          <p className="text-sm font-medium uppercase tracking-[0.3em] text-emerald-400">The journey</p>
          <h2 className="variable-heading mt-4 text-4xl font-semibold tracking-tight sm:text-6xl">From first letter to confident recitation.</h2>
        </div>
        <div className="story-track">
          <article data-reveal className="story-panel"><div data-tilt className="glass-panel depth-card h-full p-8"><span>01</span><h3>Listen</h3><p>Begin by hearing clear, measured recitation and recognising each sound.</p></div></article>
          <article data-reveal className="story-panel"><div data-tilt className="glass-panel depth-card h-full p-8"><span>02</span><h3>Refine</h3><p>Strengthen Makharij, Tajweed and rhythm through focused guidance.</p></div></article>
          <article data-reveal className="story-panel"><div data-tilt className="glass-panel depth-card h-full p-8"><span>03</span><h3>Recite</h3><p>Build the confidence to recite with care, clarity and Tartil.</p></div></article>
        </div>
      </section>

  
    </main>
  );
}
