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
        <TrainingRun />
        <Experiments />
        <Ventures />
        <Features />
        <Inference />
      </main>
      <ModelCard />
    </>
  );
}
