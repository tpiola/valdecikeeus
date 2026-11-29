import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { PRODUCTS } from "@/lib/products";

export default function NotFound() {
  const p = PRODUCTS.find((x) => x.slug === "malibu-mel-cafe") ?? PRODUCTS[0];
  return (
    <section className="container-x relative isolate flex w-full min-h-[78svh] flex-col justify-center overflow-hidden py-20">
      <p className="eyebrow text-accent-ink">Erro 404</p>
      <h1 className="display-xxl mt-5 max-w-[12ch]">Esse par sumiu da sapateira.</h1>
      <p className="mt-6 max-w-md text-[17px] leading-7 text-stone-600">
        O link pode ter expirado ou o endereço está incorreto. A coleção continua inteirinha.
      </p>
      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/colecao" className="btn-primary">
          Ver coleção <ArrowRight size={16} className="btn-arrow" />
        </Link>
        <Link href="/" className="btn btn-outline">
          Ir para o início
        </Link>
      </div>
      <div aria-hidden className="pointer-events-none absolute -right-[8%] bottom-[-14%] -z-10 hidden aspect-square w-[34vw] rotate-[28deg] md:block">
        <Image src={p.image} alt="" fill sizes="44vw" className="object-contain" />
      </div>
    </section>
  );
}
