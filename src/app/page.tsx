import { ArchPassage } from "@/components/sections/ArchPassage";
import { Assistant } from "@/components/sections/Assistant";
import { FinalCta } from "@/components/sections/FinalCta";
import { Footer } from "@/components/sections/Footer";
import { Heritage } from "@/components/sections/Heritage";
import { Hero } from "@/components/sections/Hero";
import { Journey } from "@/components/sections/Journey";
import { Library } from "@/components/sections/Library";
import { Mentors } from "@/components/sections/Mentors";
import { Paths } from "@/components/sections/Paths";
import { Privacy } from "@/components/sections/Privacy";
import { QuestionMarquee } from "@/components/sections/QuestionMarquee";

export default function Home() {
  return (
    <>
      <main>
        <Hero />
        <QuestionMarquee />
        <Heritage />
        <Paths />
        <Journey />
        <ArchPassage />
        <Assistant />
        <Library />
        <Mentors />
        <Privacy />
        <FinalCta />
      </main>
      <Footer />
    </>
  );
}
