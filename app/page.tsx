import Image from "next/image";
import { person } from "@/content/person";

export default function Home() {
  return (
    <main className="site-page relative min-h-screen overflow-hidden pt-20">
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
            <div className="portrait-frame relative mx-auto aspect-square w-full max-w-lg overflow-hidden rounded-[2.5rem]">
              <Image
                src="/profile-placeholder.svg"
                alt={`Placeholder portrait of ${person.name}`}
                fill
                priority
                className="object-cover"
              />
            </div>
          </div>
          <div data-reveal className="glass-panel bento-facts grid gap-3 p-5 sm:grid-cols-3 lg:col-span-5">
            <div className="fact-tile"><span>01</span><strong>Proper Tajweed</strong></div>
            <div className="fact-tile"><span>02</span><strong>Children &amp; adults</strong></div>
            <div className="fact-tile"><span>03</span><strong>Online classes</strong></div>
          </div>
        </div>
      </section>

  
    </main>
  );
}
