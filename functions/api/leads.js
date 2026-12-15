const ALLOWED_SECTORS = new Set([
  "Services aux entreprises",
  "Immobilier",
  "Commerce / E-commerce",
  "Artisanat / BTP",
  "Recrutement / RH",
  "Conseil / Professions libérales",
  "Autre"
]);

const ALLOWED_TASKS = new Set([
  "Traitement des emails et demandes entrantes",
  "Relances et suivi des prospects",
  "Saisie et transfert de données entre outils",
  "Gestion administrative et documents",
  "Reporting et tableaux de bord",
  "Service client et support",
  "Autre besoin"
]);

const ALLOWED_VOLUMES = new Set([
  "",
  "Quelques demandes par jour",
  "Quelques dizaines par semaine",
  "Plusieurs dizaines par jour",
  "Plusieurs centaines par mois",
  "Je ne sais pas"
]);

const ALLOWED_BENEFITS = new Set([
  "",
  "Gagner du temps",
  "Réduire les erreurs",
  "Traiter davantage de demandes",
  "Améliorer le suivi commercial",
  "Réduire les coûts opérationnels",
  "Autre"
]);

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff"
    }
  });
}

function cleanText(value, maxLength) {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLength);
}

export async function onRequestPost({ request, env }) {
  // The endpoint is same-origin only. No cross-origin browser clients are accepted.
  const origin = request.headers.get("Origin");
  const requestUrl = new URL(request.url);
  if (!origin || origin !== requestUrl.origin) {
    return json({ error: "Origin not allowed." }, 403);
  }

  if (!request.headers.get("Content-Type")?.toLowerCase().includes("application/json")) {
    return json({ error: "Expected application/json." }, 415);
  }

  const contentLength = Number(request.headers.get("Content-Length") || 0);
  if (contentLength > 16_384) {
    return json({ error: "Request too large." }, 413);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Invalid JSON." }, 400);
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return json({ error: "Invalid request." }, 400);
  }

  const sector = cleanText(body.sector, 100);
  const processDescription = cleanText(body.process_description, 3000);
  const email = cleanText(body.email, 254).toLowerCase();
  const phone = cleanText(body.phone, 40);
  const volume = cleanText(body.volume, 100);
  const tools = cleanText(body.tools, 500);
  const benefit = cleanText(body.benefit, 120);
  const tasks = Array.isArray(body.tasks)
    ? [...new Set(body.tasks.filter((item) => typeof item === "string").map((item) => item.trim()))]
    : [];

  if (!ALLOWED_SECTORS.has(sector)) {
    return json({ error: "Invalid sector." }, 400);
  }
  if (!processDescription || processDescription.length < 10) {
    return json({ error: "Please describe your current process." }, 400);
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return json({ error: "Invalid email address." }, 400);
  }
  if (tasks.length === 0 || tasks.length > ALLOWED_TASKS.size || tasks.some((task) => !ALLOWED_TASKS.has(task))) {
    return json({ error: "Select at least one valid task." }, 400);
  }
  if (!ALLOWED_VOLUMES.has(volume)) {
    return json({ error: "Invalid volume." }, 400);
  }
  if (!ALLOWED_BENEFITS.has(benefit)) {
    return json({ error: "Invalid expected benefit." }, 400);
  }

  const supabaseUrl = env.SUPABASE_URL;
  const supabaseSecretKey = env.SUPABASE_SECRET_KEY;
  if (!supabaseUrl || !supabaseSecretKey) {
    return json({ error: "Service temporarily unavailable." }, 503);
  }

  const lead = {
    sector,
    tasks,
    process_description: processDescription,
    volume: volume || null,
    tools: tools || null,
    expected_benefit: benefit || null,
    email,
    phone: phone || null,
    status: "new",
    source: "website"
  };

  try {
    const response = await fetch(new URL("/rest/v1/leads", supabaseUrl), {
      method: "POST",
      headers: {
        "apikey": supabaseSecretKey,
        "Authorization": `Bearer ${supabaseSecretKey}`,
        "Content-Type": "application/json",
        "Prefer": "return=minimal"
      },
      body: JSON.stringify(lead)
    });

    if (!response.ok) {
      // Keep personal data and provider response bodies out of application logs.
      console.error("Supabase lead insert failed with status:", response.status);
      return json({ error: "Unable to save your request." }, 502);
    }

    return json({ success: true }, 201);
  } catch (error) {
    console.error("Lead submission failed:", error instanceof Error ? error.message : "Unknown error");
    return json({ error: "Service temporarily unavailable." }, 503);
  }
}

export function onRequestGet() {
  return json({ error: "Method not allowed." }, 405);
}
