/** Sends a form to Eshwar's inbox through Web3Forms. The key is public by design: it can only mail its owner. */
export async function sendMail(subject: string, fields: Record<string, unknown>) {
  const res = await fetch("https://api.web3forms.com/submit", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ access_key: "1533dd67-bd2e-4a80-a927-c0a050acde6b", subject, from_name: "eshwarkadam.com", ...fields }),
    signal: AbortSignal.timeout(15000),
  });
  const reply = await res.json();
  if (!res.ok || !reply.success) throw new Error(reply.message ?? String(res.status));
}
