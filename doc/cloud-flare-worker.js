// Einrichtung, Grenzen und Live-Prüfung: cloud-flare-config.md.
function wantsMarkdown(accept) {
  const ranges = accept.toLowerCase().split(",").map((entry) => {
    const [type, ...parameters] = entry.trim().split(";");
    const parameter = parameters
      .map((value) => value.trim())
      .find((value) => value.startsWith("q="));
    const value = parameter?.slice(2);
    const q = value === undefined ? 1
      : /^(?:0(?:\.\d{0,3})?|1(?:\.0{0,3})?)$/.test(value)
        ? Number(value) : 0;
    return { type, q };
  });

  function quality(type) {
    for (const candidate of [type, "text/*", "*/*"]) {
      const matches = ranges.filter((range) => range.type === candidate);
      if (matches.length) return Math.max(...matches.map((range) => range.q));
    }
    return 0;
  }

  return ranges.some((range) => range.type === "text/markdown")
    && quality("text/markdown") > 0
    && quality("text/markdown") >= quality("text/html");
}

export default {
  async fetch(request) {
    const url = new URL(request.url);

    if (url.hostname !== "prettyoldpixel.com") {
      return new Response("Bitte über prettyoldpixel.com testen.", {
        status: 404,
      });
    }

    if (url.pathname !== "/"
      || !["GET", "HEAD"].includes(request.method)) {
      return fetch(request);
    }

    const markdown = wantsMarkdown(request.headers.get("Accept") ?? "");
    const headers = new Headers(request.headers);

    // Keine Validatoren oder Teilbereiche der anderen Darstellung übernehmen.
    for (const name of [
      "If-None-Match", "If-Modified-Since", "If-Match",
      "If-Unmodified-Since", "If-Range", "Range",
    ]) {
      headers.delete(name);
    }

    headers.set("Accept", markdown ? "text/markdown" : "text/html");
    if (markdown) url.pathname = "/index.md";

    const upstream = await fetch(url, {
      method: "GET",
      headers,
      cache: "no-store",
      // Ohne das neuere Compatibility-Flag fetch_redirect_error nutzbar.
      redirect: "manual",
    });

    if ([301, 302, 303, 307, 308].includes(upstream.status)) {
      console.error("Unerwartete Origin-Weiterleitung.", upstream.status);
      await upstream.body?.cancel();
      return new Response(request.method === "HEAD"
        ? null : "Origin-Ausgabe hat unerwartet weitergeleitet.", {
        status: 502,
        headers: {
          "Content-Type": "text/plain; charset=utf-8",
          "Cache-Control": "no-store",
          "Vary": "Accept",
        },
      });
    }

    const responseHeaders = new Headers(upstream.headers);
    const vary = responseHeaders.get("Vary");

    if (vary !== "*"
      && !vary?.split(",").some((value) =>
        value.trim().toLowerCase() === "accept")) {
      responseHeaders.set("Vary", vary ? `${vary}, Accept` : "Accept");
    }

    // Zunächst ohne Varianten-Cache betreiben.
    responseHeaders.set("Cache-Control", "no-store");
    for (const name of [
      "Expires", "Content-Length", "Content-Encoding",
      "ETag", "Last-Modified",
    ]) {
      responseHeaders.delete(name);
    }

    const body = await upstream.text();

    if (markdown && upstream.status === 200) {
      if (!body.trim()
        || !upstream.headers.get("Content-Type")
          ?.toLowerCase().startsWith("text/markdown")) {
        console.error("Markdown-Datei fehlt, ist leer oder hat falschen MIME-Typ.");
        return new Response("Markdown-Ausgabe konnte nicht geladen werden.", {
          status: 502,
          headers: {
            "Content-Type": "text/plain; charset=utf-8",
            "Cache-Control": "no-store",
            "Vary": "Accept",
          },
        });
      }
      responseHeaders.set("Content-Type", "text/markdown; charset=utf-8");
    }

    return new Response(request.method === "HEAD" ? null : body, {
      status: upstream.status,
      statusText: upstream.statusText,
      headers: responseHeaders,
    });
  },
};