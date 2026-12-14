import type { APIRoute } from "astro";
import satori from "@cf-wasm/satori/workerd";
import { Resvg } from "@cf-wasm/resvg/workerd";
import {
  geistMonoRegularBase64,
  geistMonoBoldBase64,
} from "./_fonts/geist-mono";

let fontsCache: { regular: ArrayBuffer; bold: ArrayBuffer } | null = null;

function base64ToArrayBuffer(base64: string): ArrayBuffer {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

function loadFonts() {
  if (fontsCache) return fontsCache;
  fontsCache = {
    regular: base64ToArrayBuffer(geistMonoRegularBase64),
    bold: base64ToArrayBuffer(geistMonoBoldBase64),
  };
  return fontsCache;
}

export const GET: APIRoute = async ({ url }) => {
  const title = url.searchParams.get("title") || "Free subdomains for developers";
  const subtitle =
    url.searchParams.get("subtitle") || "yourname.porfolio.dev";

  const fonts = loadFonts();

  const svg = await satori(
    {
      type: "div",
      props: {
        style: {
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          background: "linear-gradient(135deg, #09090b 0%, #18181b 50%, #09090b 100%)",
          fontFamily: "Geist Mono",
          position: "relative",
          overflow: "hidden",
        },
        children: [
          {
            type: "div",
            props: {
              style: {
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundImage:
                  "linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)",
                backgroundSize: "32px 32px",
              },
            },
          },
          {
            type: "div",
            props: {
              style: {
                position: "absolute",
                top: "-20%",
                left: "30%",
                width: "500px",
                height: "400px",
                borderRadius: "50%",
                background:
                  "radial-gradient(ellipse, rgba(163,230,53,0.08), transparent 70%)",
                filter: "blur(60px)",
              },
            },
          },
          {
            type: "div",
            props: {
              style: {
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: "16px",
                zIndex: 1,
                padding: "0 60px",
              },
              children: [
                {
                  type: "div",
                  props: {
                    style: {
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      marginBottom: "24px",
                    },
                    children: [
                      {
                        type: "div",
                        props: {
                          style: {
                            width: "12px",
                            height: "12px",
                            borderRadius: "50%",
                            background: "#84cc16",
                          },
                        },
                      },
                      {
                        type: "span",
                        props: {
                          style: {
                            fontSize: "24px",
                            color: "#a1a1aa",
                            letterSpacing: "0.05em",
                          },
                          children: "porfolio.dev",
                        },
                      },
                    ],
                  },
                },
                {
                  type: "div",
                  props: {
                    style: {
                      fontSize: "52px",
                      fontWeight: 700,
                      color: "#fafafa",
                      textAlign: "center",
                      lineHeight: 1.15,
                      maxWidth: "900px",
                    },
                    children: title,
                  },
                },
                {
                  type: "div",
                  props: {
                    style: {
                      display: "flex",
                      alignItems: "center",
                      marginTop: "20px",
                      padding: "12px 24px",
                      background: "rgba(163,230,53,0.06)",
                      border: "1px solid rgba(163,230,53,0.15)",
                      borderRadius: "12px",
                    },
                    children: [
                      {
                        type: "span",
                        props: {
                          style: {
                            fontSize: "28px",
                            color: "#84cc16",
                            fontWeight: 700,
                          },
                          children: subtitle,
                        },
                      },
                    ],
                  },
                },
              ],
            },
          },
          {
            type: "div",
            props: {
              style: {
                position: "absolute",
                bottom: "40px",
                display: "flex",
                alignItems: "center",
                gap: "8px",
              },
              children: [
                {
                  type: "span",
                  props: {
                    style: {
                      fontSize: "18px",
                      color: "#71717a",
                    },
                    children: "Free & open source — by midudev",
                  },
                },
              ],
            },
          },
        ],
      },
    },
    {
      width: 1200,
      height: 630,
      fonts: [
        {
          name: "Geist Mono",
          data: fonts.regular,
          weight: 400,
          style: "normal" as const,
        },
        {
          name: "Geist Mono",
          data: fonts.bold,
          weight: 700,
          style: "normal" as const,
        },
      ],
    }
  );

  const resvg = new Resvg(svg, {
    fitTo: { mode: "width", value: 1200 },
  });

  const png = resvg.render().asPng();

  return new Response(new Uint8Array(png), {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "public, max-age=86400, s-maxage=604800",
    },
  });
};
