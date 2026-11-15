import { Hero } from "@/components/hero/Hero";
import { About } from "@/components/sections/About";
import { Framework } from "@/components/sections/Framework";
import { Projects } from "@/components/sections/Projects";
import { TechStack } from "@/components/sections/TechStack";
import { Contact } from "@/components/sections/Contact";

export default function Home() {
  return (
    <>
      <Hero />
      <About />
      <Framework />
      <Projects />
      <TechStack />
      <Contact />
    </>
  );
}
