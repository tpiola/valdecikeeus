import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { getProductBySlug, PRODUCTS } from "@/lib/products";
import { formatBRL, categoryLabel } from "@/lib/format";

export const alt = "Keeus — slide e chinelo de dedo";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = getProductBySlug(slug) ?? PRODUCTS[0];
  const [font, photo] = await Promise.all([
    readFile(join(process.cwd(), "src/assets/og/ClashDisplay-600.ttf")),
    readFile(join(process.cwd(), "src/assets/og/products", `${product.slug}.png`), "base64").catch(() => null),
  ]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "#FF5F1F",
          color: "#0A0A0A",
          fontFamily: "Clash",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 40,
            bottom: -90,
            fontSize: 380,
            letterSpacing: -20,
            color: "rgba(10,10,10,0.07)",
            display: "flex",
          }}
        >
          keeus
        </div>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 64, width: 640 }}>
          <div style={{ display: "flex", fontSize: 26, letterSpacing: 4, textTransform: "uppercase" }}>
            Keeus · {categoryLabel(product.category)}
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 84, lineHeight: 0.95, letterSpacing: -3, display: "flex" }}>
              {product.name.replace(/^Keeus\s+/i, "")}
            </div>
            <div style={{ display: "flex", marginTop: 28, fontSize: 40 }}>{formatBRL(product.price)}</div>
          </div>
          <div style={{ display: "flex", fontSize: 22, opacity: 0.75 }}>Numeração 34–45 · Pix ou cartão · Frete pelo CEP</div>
        </div>
        {photo && (
          <img
            src={`data:image/png;base64,${photo}`}
            width={520}
            height={520}
            alt=""
            style={{ position: "absolute", right: 40, top: 55, objectFit: "contain", transform: "rotate(-12deg)" }}
          />
        )}
      </div>
    ),
    { ...size, fonts: [{ name: "Clash", data: font, weight: 600, style: "normal" }] }
  );
}
