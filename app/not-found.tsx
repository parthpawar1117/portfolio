import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <section className="flex min-h-[100dvh] items-center px-6 pt-[68px] sm:px-10">
      <div className="mx-auto w-full max-w-[1400px]">
        <p className="label mb-6">Off the press</p>
        <h1 className="riso-echo text-[clamp(5rem,26vw,20rem)] font-bold leading-[0.85] text-ink-deep">
          404
        </h1>
        <p className="mt-8 max-w-md text-lg leading-relaxed text-ink-soft">
          This page came out blank. The plate never got inked, or it moved
          somewhere else. Let&rsquo;s get you back.
        </p>
        <div className="mt-10">
          <Button href="/">Back to the front page</Button>
        </div>
      </div>
    </section>
  );
}
