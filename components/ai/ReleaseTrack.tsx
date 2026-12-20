import Image from "next/image";

type StepState = "done" | "active" | "queued";

type Step = {
  name: string;
  detail: string;
  state: StepState;
};

const steps: Step[] = [
  { name: "Compile", detail: "142 modules · 38s", state: "done" },
  { name: "Verify", detail: "checks passed", state: "done" },
  { name: "Seal", detail: "signing the cedar bundle", state: "active" },
  { name: "Publish", detail: "waiting for the lane", state: "queued" },
];

const shell =
  "w-full rounded-2xl border border-[#e4dcd0] bg-[#fffcf6] p-4 text-[#1d1a16] shadow-[0_12px_32px_-20px_rgba(70,42,20,0.5)] dark:border-[#34302a] dark:bg-[#1d1b17] dark:text-[#f4efe6]";
const quiet = "text-[#4f4940] dark:text-[#c4baad]";

export type ReleaseTrackProps = {
  lane?: string;
  items?: Step[];
};

/** Compile, verify, seal, and publish, with one step in motion. */
export function ReleaseTrack({ lane = "cedar", items = steps }: ReleaseTrackProps) {
  return (
    <section className={shell} aria-label="Release track">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-[#e4dcd0] dark:border-[#3c3730]">
            <Image
              src="/icons/release-track.jpg"
              alt=""
              width={36}
              height={36}
              sizes="36px"
              className="h-full w-full object-cover dark:brightness-90 dark:contrast-105"
            />
          </span>
          <h3 className="text-sm font-medium tracking-tight">Release track</h3>
        </div>
        <p className={`text-xs ${quiet}`}>lane {lane}</p>
      </div>
      <ol className="mt-4">
        {items.map((step, index) => {
          const last = index === items.length - 1;
          return (
            <li key={step.name} className="relative flex gap-3 pb-4 last:pb-0">
              {last ? null : (
                <span
                  className="absolute top-4 left-[7px] h-[calc(100%-8px)] w-px bg-[#e4dcd0] dark:bg-[#34302a]"
                  aria-hidden="true"
                />
              )}
              <span className="relative mt-0.5 h-4 w-4 shrink-0" aria-hidden="true">
                {step.state === "active" ? (
                  <span className="absolute inset-0 rounded-full bg-[#b5522a] opacity-40 motion-safe:animate-ping dark:bg-[#e7a36f]" />
                ) : null}
                <span
                  className={`absolute inset-0 rounded-full border ${
                    step.state === "queued"
                      ? "border-[#e4dcd0] bg-[#fffcf6] dark:border-[#34302a] dark:bg-[#1d1b17]"
                      : step.state === "active"
                        ? "border-[#b5522a] bg-[#b5522a] dark:border-[#e7a36f] dark:bg-[#e7a36f]"
                        : "border-[#1f6a4e] bg-[#1f6a4e] dark:border-[#8fd0b4] dark:bg-[#8fd0b4]"
                  }`}
                />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-medium">{step.name}</span>
                <span className={`block text-xs ${quiet}`}>{step.detail}</span>
              </span>
              <span className="sr-only">
                {step.state === "done" ? "Complete" : step.state === "active" ? "In progress" : "Waiting"}
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
