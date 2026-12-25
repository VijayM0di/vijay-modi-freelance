import { Nav } from "@/components/Nav";
import { Hero } from "@/components/Hero";
import { MatchLab } from "@/components/MatchLab";
import { Work } from "@/components/Work";
import { Services } from "@/components/Services";
import { AskWork } from "@/components/AskWork";
import { Journey } from "@/components/Journey";
import { Contact, Footer } from "@/components/Contact";
import { MotionSwitch } from "@/components/fx";

export default function Classic() {
  return (
    <>
      <div className="progress" aria-hidden />
      <MotionSwitch />
      <Nav />
      <main>
        <Hero />
        <MatchLab />
        <Work />
        <Services />
        <AskWork />
        <Journey />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
