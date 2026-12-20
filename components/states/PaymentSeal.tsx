import Image from "next/image";

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

const shell =
  "w-full rounded-2xl border border-[#e4dcd0] bg-[#fffcf6] p-4 text-[#1d1a16] shadow-[0_12px_32px_-20px_rgba(70,42,20,0.5)] dark:border-[#34302a] dark:bg-[#1d1b17] dark:text-[#f4efe6]";
const quiet = "text-[#4f4940] dark:text-[#c4baad]";

const rows = [
  { label: "Method", value: "Ink account" },
  { label: "Reference", value: "CN-20481" },
  { label: "Sent to", value: "ledger@cedar.field" },
];

export type PaymentSealProps = {
  amount?: number;
};

/** A receipt with a drawn confirmation. */
export function PaymentSeal({ amount = 128.4 }: PaymentSealProps) {
  return (
    <section className={shell} aria-label="Payment seal">
      <style>{`
        @keyframes cairn-seal { to { stroke-dashoffset: 0; } }
        .cairn-seal-check { stroke-dasharray: 24; stroke-dashoffset: 24; animation: cairn-seal 0.7s ease forwards; }
        @media (prefers-reduced-motion: reduce) { .cairn-seal-check { stroke-dashoffset: 0; animation: none; } }
      `}</style>
      <div className="flex items-center gap-3">
        <span className="relative h-12 w-12 shrink-0">
          <span className="block h-full w-full overflow-hidden rounded-xl border border-[#e4dcd0] dark:border-[#3c3730]">
            <Image
              src="/icons/payment-seal.jpg"
              alt=""
              width={48}
              height={48}
              sizes="48px"
              className="h-full w-full object-cover dark:brightness-90 dark:contrast-105"
            />
          </span>
          <span
            className="absolute -right-1 -bottom-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#1f6a4e] ring-2 ring-[#fffcf6] dark:bg-[#8fd0b4] dark:ring-[#1d1b17]"
            aria-hidden="true"
          >
            <svg viewBox="0 0 16 16" className="h-3 w-3">
              <path
                d="M3.5 8.5 l3 3 l6 -6.5"
                fill="none"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="cairn-seal-check stroke-white dark:stroke-[#1d1a16]"
              />
            </svg>
          </span>
        </span>
        <div>
          <h3 className="text-sm font-medium tracking-tight">Payment seal</h3>
          <p className="font-serif text-3xl tabular-nums leading-tight">{money.format(amount)}</p>
        </div>
      </div>
      <dl className="mt-3 space-y-1.5 text-sm">
        {rows.map((row) => (
          <div key={row.label} className="flex justify-between gap-3">
            <dt className={quiet}>{row.label}</dt>
            <dd className="truncate">{row.value}</dd>
          </div>
        ))}
      </dl>
      <details className="group mt-3 text-sm">
        <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 rounded text-xs font-medium underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b5522a] focus-visible:ring-offset-2 focus-visible:ring-offset-[#fffcf6] dark:focus-visible:ring-[#e7a36f] dark:focus-visible:ring-offset-[#1d1b17] [&::-webkit-details-marker]:hidden">
          <span>View receipt lines</span>
          <svg
            viewBox="0 0 12 12"
            className="h-3 w-3 transition-transform group-open:rotate-180"
            aria-hidden="true"
          >
            <path d="M2.5 4.5 L6 8 L9.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </summary>
        <ul className={`mt-2 space-y-1 text-xs ${quiet}`}>
          <li className="flex justify-between"><span>Lane seat</span><span className="tabular-nums">{money.format(120)}</span></li>
          <li className="flex justify-between"><span>Linen pin</span><span className="tabular-nums">{money.format(8.4)}</span></li>
        </ul>
      </details>
    </section>
  );
}
