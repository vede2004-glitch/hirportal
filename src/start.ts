import { createStart, createCsrfMiddleware, createMiddleware } from "@tanstack/react-start";

import { renderErrorPage } from "./lib/error-page";
import { NYELV, ORSZAG } from "./lib/domains";
import { magyarBongeszo } from "./lib/nyelv-atiranyitas";


const errorMiddleware = createMiddleware().server(async ({ next }) => {
  try {
    return await next();
  } catch (error) {
    if (error != null && typeof error === "object" && "statusCode" in error) {
      throw error;
    }
    console.error(error);
    return new Response(renderErrorPage(), {
      status: 500,
      headers: { "content-type": "text/html; charset=utf-8" },
    });
  }
});

// Start installs this automatically when src/start.ts is absent; defining the
// file opts out, so re-add it explicitly to keep server functions protected
// from cross-site requests.
const csrfMiddleware = createCsrfMiddleware({
  filter: (ctx) => ctx.handlerType === "serverFn",
});

// A böngésző soha ne tartsa meg a régi oldaldokumentumot: minden navigáció
// a legújabb kiadást kapja meg (a hír-adatok a buildbe vannak égetve).
const htmlNoStore = createMiddleware().server(async ({ next }) => {
  const result = await next();
  const response: Response | undefined =
    result instanceof Response ? result : (result as { response?: Response })?.response;
  if (response && (response.headers.get("content-type") ?? "").includes("text/html")) {
    try {
      response.headers.set("cache-control", "no-store, max-age=0");
    } catch {
      // A válasz fejléce nem írható át: a tartalom így is kiszolgálódik.
    }
  }
  return result;
});


// Nem magyar változat (pl. stirix.ro): a magyar böngészőt a magyar domainre (hirx.ro) küldjük,
// hacsak nem ezt a nyelvet választotta a nyelvváltóval (?nyelv=ro, utána sütiben megjegyezve).
const HU_DOMAIN = NYELV === "hu" ? undefined : ORSZAG.domainek.hu;
const nyelvMiddleware = createMiddleware().server(async ({ next, request }) => {
  if (!HU_DOMAIN || request.method !== "GET" || !(request.headers.get("accept") ?? "").includes("text/html")) return next();
  const url = new URL(request.url);
  if (url.searchParams.get("nyelv") === NYELV) {
    const result = await next();
    const response: Response | undefined = result instanceof Response ? result : (result as { response?: Response })?.response;
    try {
      response?.headers.append("set-cookie", `nyelv=${NYELV}; Path=/; Max-Age=31536000; SameSite=Lax`);
    } catch {
      // nem írható fejléc: a választás csak erre az oldalbetöltésre érvényes
    }
    return result;
  }
  if (new RegExp(`(?:^|;\\s*)nyelv=${NYELV}(?:;|$)`).test(request.headers.get("cookie") ?? "")) return next();
  if (!magyarBongeszo(request.headers.get("accept-language"))) return next();
  return new Response(null, { status: 302, headers: { location: `https://${HU_DOMAIN}${url.pathname}${url.search}`, vary: "Accept-Language, Cookie" } });
});

export const startInstance = createStart(() => ({
  requestMiddleware: [htmlNoStore, nyelvMiddleware, errorMiddleware, csrfMiddleware],
}));
