import Experiments from "@/components/Experiments";
import Features from "@/components/Features";
import Hero from "@/components/Hero";
import Hud from "@/components/Hud";
import Inference from "@/components/Inference";
import ModelCard from "@/components/ModelCard";
import Ventures from "@/components/Ventures";
import TrainingRun from "@/components/TrainingRun";

export default function Home() {
  return (
    <>
      <Hud />
      <main>
        <Hero />
        {/* Anchors kept from the previous portfolio, so old #about/#work/#stack/#contact links still land. */}
        <span id="about" aria-hidden="true" />
        <TrainingRun />
        <span id="work" aria-hidden="true" />
        <Experiments />
        <Ventures />
        <span id="stack" aria-hidden="true" />
        <Features />
        <span id="contact" aria-hidden="true" />
        <Inference />
      </main>
      <ModelCard />
    </>
  );
}
