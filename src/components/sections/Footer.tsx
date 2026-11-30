import Link from "next/link";
import { ArchMark } from "../ui/ArchMark";

const COLUMNS = [
  {
    title: "ابدأ",
    links: [
      { href: "/start", label: "اختبار البداية" },
      { href: "/paths", label: "المسارات" },
      { href: "/assistant", label: "المساعد" },
      { href: "/#library", label: "المكتبة" },
    ],
  },
  {
    title: "تحدّث مع إنسان",
    links: [
      { href: "/ask", label: "اسأل مرشدًا دون اسمك" },
      { href: "/book", label: "احجز جلسة خاصة" },
      { href: "/ticket", label: "تابع تذكرتك" },
      { href: "/#privacy", label: "الخصوصية" },
    ],
  },
];

export function Footer() {
  return (
    <footer data-nav="dark" className="relative overflow-hidden bg-night-700 px-5 pt-20 text-mist md:px-8">
      <div className="mx-auto flex max-w-[1240px] flex-col gap-14">
        <div className="flex flex-wrap justify-between gap-12">
          <div className="flex max-w-[360px] flex-col gap-4">
            <span className="flex items-center gap-3">
              <ArchMark className="h-10 w-8 text-gold-400" />
              <span className="font-ruqaa text-[36px] leading-none text-gold-300">مِشكاة</span>
            </span>
            <p className="text-[15px] leading-[1.9]">مساحة آمنة وهادئة للأسئلة الكبرى عن الله والدين والمعنى.</p>
          </div>
          <div className="flex gap-16 sm:gap-24">
            {COLUMNS.map((col) => (
              <nav key={col.title} aria-label={col.title} className="flex flex-col gap-4">
                <p className="text-sm text-gold-400">{col.title}</p>
                <ul className="flex flex-col gap-3 text-[15px]">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <Link href={link.href} className="transition-colors duration-300 hover:text-gold-300">
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>
      </div>

      <p
        aria-hidden="true"
        className="pointer-events-none mt-6 select-none bg-gradient-to-b from-gold-400/[0.16] to-gold-400/0 bg-clip-text text-center font-ruqaa text-[clamp(7rem,24vw,21rem)] leading-[1.15] text-transparent"
      >
        مِشكاة
      </p>

      <div className="relative mx-auto flex max-w-[1240px] flex-wrap justify-between gap-4 border-t border-gold-400/15 py-7 text-[13px] text-mist-deep">
        <span>© 2026 مِشكاة</span>
        <span>نموذج تصميم أولي، قيد التطوير</span>
      </div>
    </footer>
  );
}
