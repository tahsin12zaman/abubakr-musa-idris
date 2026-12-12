import Link from "next/link";
import { person } from "@/content/person";

export default function BookingPage() {
  const message = encodeURIComponent(
    "Assalamu Alaikum. I would like to book a trial Qur’an recitation class."
  );

  const whatsappLink = `${person.links.whatsapp}?text=${message}`;

  return (
    <main className="min-h-screen bg-neutral-950 px-6 pb-20 pt-32 text-white">
      <section data-reveal className="mx-auto max-w-3xl">
        <p className="text-sm font-medium uppercase tracking-[0.3em] text-emerald-400">
          Trial class
        </p>

        <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-6xl">
          Begin your recitation journey
        </h1>

        <p className="mt-6 max-w-2xl text-lg leading-8 text-neutral-300">
          Book a trial class to discuss your current recitation level,
          learning goals and suitable class times.
        </p>

        <div data-reveal className="motion-card mt-10 rounded-3xl border border-white/10 bg-white/5 p-8">
          <h2 className="text-2xl font-semibold">Book through messaging</h2>

          <p className="mt-3 text-neutral-400">
            Send a message through WhatsApp or Telegram to arrange your trial
            class.
          </p>

          <div className="mt-7 flex flex-wrap gap-4">
            <Link
              href={whatsappLink}
              target="_blank"
              data-magnetic
              className="magnetic pressable rounded-full bg-emerald-400 px-6 py-3 font-medium text-neutral-950 transition hover:bg-emerald-300"
            >
              Book on WhatsApp
            </Link>

            <Link
              href={person.links.telegram}
              target="_blank"
              data-magnetic
              className="magnetic pressable rounded-full border border-white/15 px-6 py-3 font-medium transition hover:bg-white/10"
            >
              Message on Telegram
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}