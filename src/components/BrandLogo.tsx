import { ORSZAG } from "@/lib/domains";

/** A logó a public/ mappából jön (országonként/nyelvenként a build előtt odamásolva); világos témában a világos változat. */
export function BrandLogo({ className = "" }: { className?: string }) {
  return <>
    <img src="/logo.png" alt={ORSZAG.nev} className={`brand-on-dark ${className}`} />
    <img src="/logo-vilagos.png" alt={ORSZAG.nev} className={`brand-on-light ${className}`} />
  </>;
}
