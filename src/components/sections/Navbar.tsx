"use client";

import { useLenis } from "lenis/react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { NAV_LINKS } from "@/lib/content";
import { cn, EASE_OUT } from "@/lib/utils";
import { ArchMark } from "../ui/ArchMark";
import { Star8 } from "../ui/Star8";

type Theme = "dark" | "light";

export function Navbar() {
  const lenis = useLenis();
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [theme, setTheme] = useState<Theme>("dark");
  const [open, setOpen] = useState(false);
  const frame = useRef(0);
  const pathname = usePathname();

  // Reads the section under the bar, so it can switch between night and day styling.
  const detectTheme = useCallback(() => {
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const stack = document.elementsFromPoint(window.innerWidth / 2, 38);
      for (const el of stack) {
        if (el.closest("[data-nav-root]")) continue;
        const host = el.closest<HTMLElement>("[data-nav]");
        if (host) {
          setTheme(host.dataset.nav === "light" ? "light" : "dark");
          return;
        }
      }
    });
  }, []);

  useEffect(() => {
    detectTheme();
    const id = frame.current;
    return () => cancelAnimationFrame(id);
  }, [detectTheme, pathname]);

  // A page can change its own colour without scrolling (the library reader's night page).
  useEffect(() => {
    window.addEventListener("mishkat:nav-theme", detectTheme);
    return () => window.removeEventListener("mishkat:nav-theme", detectTheme);
  }, [detectTheme]);

  useMotionValueEvent(scrollY, "change", (y) => {
    const previous = scrollY.getPrevious() ?? 0;
    setScrolled(y > 24);
    setHidden(y > previous && y > 480);
    detectTheme();
  });

  const toggleMenu = () => {
    const next = !open;
    setOpen(next);
    if (next) lenis?.stop();
    else lenis?.start();
  };

  const closeMenu = () => {
    setOpen(false);
    lenis?.start();
  };

  const isActive = (href: string) => !href.includes("#") && pathname.startsWith(href);

  const light = theme === "light" && !open;

  return (
    <>
      <motion.header
        data-nav-root
        className="fixed inset-x-0 top-0 z-50"
        initial={false}
        animate={{ y: hidden && !open ? -110 : 0 }}
        transition={{ duration: 0.55, ease: EASE_OUT }}
      >
        <div
          className={cn(
            "border-b transition-[background-color,border-color] duration-500",
            scrolled || open
              ? light
                ? "border-teal-ink/10 bg-parchment/95 md:bg-parchment/80 md:backdrop-blur-xl"
                : "border-gold-400/10 bg-night-900/95 md:bg-night-900/70 md:backdrop-blur-xl"
              : "border-transparent bg-transparent",
          )}
        >
          <nav
            aria-label="القائمة الرئيسية"
            className="mx-auto flex h-[76px] max-w-[1240px] items-center justify-between gap-6 px-5 md:px-8"
          >
            <Link href="/" onClick={closeMenu} className="flex items-center gap-3" aria-label="مِشكاة، الصفحة الرئيسية">
              <ArchMark
                className={cn("h-9 w-7 transition-colors duration-500", light ? "text-gold-700" : "text-gold-400")}
              />
              <span
                className={cn(
                  "font-ruqaa text-[30px] leading-none transition-colors duration-500",
                  light ? "text-teal-ink" : "text-gold-300",
                )}
              >
                مِشكاة
              </span>
            </Link>

            <ul className="hidden items-center gap-7 lg:gap-8 md:flex">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={isActive(link.href) ? "page" : undefined}
                    className={cn(
                      "group relative py-2 text-[15px] transition-colors duration-300",
                      isActive(link.href)
                        ? light
                          ? "text-teal-ink"
                          : "text-gold-300"
                        : light
                          ? "text-body hover:text-teal-ink"
                          : "text-mist hover:text-gold-300",
                    )}
                  >
                    {link.label}
                    <span
                      className={cn(
                        "absolute inset-x-0 -bottom-0.5 h-px origin-right transition-transform duration-500 group-hover:scale-x-100",
                        isActive(link.href) ? "scale-x-100" : "scale-x-0",
                        light ? "bg-gold-700" : "bg-gold-400",
                      )}
                    />
                  </Link>
                </li>
              ))}
            </ul>

            <div className="flex items-center gap-3">
              <Link
                href="/start"
                className={cn(
                  "hidden rounded-full border px-5 py-2.5 text-sm transition-colors duration-300 sm:inline-flex",
                  light
                    ? "border-teal-ink/25 text-teal-ink hover:bg-teal-ink hover:text-parchment"
                    : "border-gold-400/40 text-gold-300 hover:bg-gold-400 hover:text-night-900",
                )}
              >
                ابدأ رحلتك
              </Link>
              <button
                type="button"
                onClick={toggleMenu}
                aria-expanded={open}
                aria-controls="mobile-menu"
                aria-label={open ? "إغلاق القائمة" : "فتح القائمة"}
                className={cn(
                  "relative flex h-11 w-11 items-center justify-center rounded-full border transition-colors md:hidden",
                  light ? "border-teal-ink/20 text-teal-ink" : "border-gold-400/30 text-gold-300",
                )}
              >
                <motion.span
                  className="absolute h-px w-5 bg-current"
                  animate={open ? { rotate: 45, y: 0 } : { rotate: 0, y: -4 }}
                />
                <motion.span
                  className="absolute h-px w-5 bg-current"
                  animate={open ? { rotate: -45, y: 0 } : { rotate: 0, y: 4 }}
                />
              </button>
            </div>
          </nav>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            className="fixed inset-0 z-40 flex flex-col justify-between bg-night-900/[0.97] px-6 pb-10 pt-28 md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
          >
            <ul className="flex flex-col">
              {NAV_LINKS.map((link, i) => (
                <motion.li
                  key={link.href}
                  initial={{ opacity: 0, y: 28 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 12 }}
                  transition={{ delay: 0.08 + i * 0.06, duration: 0.7, ease: EASE_OUT }}
                >
                  <Link
                    href={link.href}
                    onClick={closeMenu}
                    className="flex items-center justify-between border-b border-gold-400/10 py-5 font-display text-4xl text-ivory"
                  >
                    {link.label}
                    <Star8 size={22} className="text-gold-400/60" />
                  </Link>
                </motion.li>
              ))}
            </ul>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ delay: 0.45, duration: 0.6, ease: EASE_OUT }}
            >
              <Link
                href="/start"
                onClick={closeMenu}
                className="flex items-center justify-center rounded-full bg-gold-400 py-4 text-base font-medium text-night-900"
              >
                ابدأ رحلتك
              </Link>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
