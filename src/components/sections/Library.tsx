"use client";

import { motion, useMotionTemplate, useMotionValue, useSpring } from "motion/react";
import Link from "next/link";
import { useRef, type PointerEvent } from "react";
import { BOOKS, type Book } from "@/lib/content";
import { useFinePointer } from "@/lib/hooks";
import { ArrowIcon } from "../ui/Icons";
import { Reveal } from "../ui/Reveal";
import { SectionHeading } from "../ui/SectionHeading";
import { Star8 } from "../ui/Star8";

export function Library() {
  return (
    <section id="library" data-nav="light" className="relative bg-parchment-deep px-5 py-28 text-teal-ink md:px-8 md:py-36">
      <div className="mx-auto flex max-w-[1240px] flex-col gap-16">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <SectionHeading
            tone="light"
            align="start"
            eyebrow="المكتبة"
            title="مكتبةٌ مختارة، لا ركامٌ من الكتب"
            lead="كتبٌ كُتبت لمن يسأل، تُقرأ هنا كاملةً بفصولٍ قصيرة وتُحمَّل بصيغ EPUB وPDF، ومعها دليلٌ إلى كتبٍ أخرى من مصادرها القانونية."
            className="max-w-[640px]"
          />
          <Reveal delay={0.2}>
            <Link
              href="/library"
              className="group inline-flex items-center gap-2 border-b border-teal-ink/70 pb-1 text-[15px] text-teal-ink"
            >
              تصفّح المكتبة كاملة
              <ArrowIcon className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-1" />
            </Link>
          </Reveal>
        </div>

        <ul className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-6 lg:gap-7">
          {BOOKS.map((book, i) => (
            <Reveal as="li" key={book.title} delay={i * 0.07} y={50}>
              <BookCover book={book} />
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** A cover that tilts toward the cursor, with a glint of light across it. */
function BookCover({ book }: { book: Book }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const fine = useFinePointer();
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const gx = useMotionValue(50);
  const gy = useMotionValue(30);
  const srx = useSpring(rx, { stiffness: 200, damping: 18 });
  const sry = useSpring(ry, { stiffness: 200, damping: 18 });
  const glare = useMotionTemplate`radial-gradient(circle at ${gx}% ${gy}%, rgba(255,255,255,0.28), rgba(255,255,255,0) 55%)`;

  const onMove = (e: PointerEvent<HTMLAnchorElement>) => {
    if (!fine || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    ry.set((px - 0.5) * 18);
    rx.set((0.5 - py) * 14);
    gx.set(px * 100);
    gy.set(py * 100);
  };

  const onLeave = () => {
    rx.set(0);
    ry.set(0);
  };

  return (
    <Link
      ref={ref}
      href={book.href}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className="group flex flex-col gap-4 [perspective:900px]"
    >
      <motion.span
        className="relative flex aspect-[2/3] flex-col items-center justify-between overflow-hidden rounded-[14px_4px_4px_14px] px-4 py-6 shadow-[0_30px_50px_-28px_rgba(18,32,30,0.75)] transition-shadow duration-500 group-hover:shadow-[0_40px_70px_-30px_rgba(18,32,30,0.85)]"
        style={{ rotateX: srx, rotateY: sry, backgroundColor: book.color, transformStyle: "preserve-3d" }}
      >
        <span aria-hidden="true" className="absolute inset-y-0 right-0 w-[9px] bg-gradient-to-l from-black/35 to-black/0" />
        <span aria-hidden="true" className="absolute inset-y-0 left-0 w-[3px] bg-gradient-to-r from-white/15 to-white/0" />
        <span aria-hidden="true" className="bg-lattice absolute inset-0 opacity-[0.07]" />
        <span aria-hidden="true" className="absolute inset-[9px] rounded-[8px_2px_2px_8px] border border-gold-400/40" />
        <Star8 size={26} className="relative text-gold-400" />
        <span className="relative text-center font-display text-[clamp(1.05rem,1.6vw,1.3rem)] font-bold leading-[1.5] text-[#F6EEDC]">
          {book.title}
        </span>
        <span className="relative text-center text-[12.5px] text-gold-400">{book.author}</span>
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          style={{ background: glare }}
        />
      </motion.span>
      <span className="text-[13px] text-muted">{book.tag}</span>
    </Link>
  );
}
