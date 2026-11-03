const api = () => {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) throw new Error("TELEGRAM_BOT_TOKEN is not configured");
  return `https://api.telegram.org/bot${token}`;
};
export async function telegramCall(method: string, body: unknown) {
  const response = await fetch(`${api()}/${method}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body), cache: "no-store" });
  const data = await response.json();
  if (!response.ok || !data.ok) throw new Error(`Telegram API error: ${method}`);
  return data.result;
}
export async function notifyPendingOrder(order: {
  id: string; amountCents: number; currency: string; user: { email: string };
  product: { displayId: string; tier: string; country: { name: string } };
}) {
  const ids = (process.env.TELEGRAM_ADMIN_IDS ?? "").split(",").map(x => x.trim()).filter(Boolean);
  if (!ids.length) return;
  const text = [
    "🟡 DEMO ORDER PENDING", `Order: ${order.id}`, `Customer: ${order.user.email}`,
    `Listing: ${order.product.country.name} · ${order.product.displayId}`,
    `Tier: ${order.product.tier}`, `Demo amount: ${(order.amountCents / 100).toFixed(2)} ${order.currency}`,
    "No real payment has been verified or collected."
  ].join("\\n");
  for (const chatId of ids) await telegramCall("sendMessage", {
    chat_id: chatId, text, reply_markup: { inline_keyboard: [
      [{ text: "APPROVE DEMO", callback_data: `review:approve:${order.id}` }, { text: "REJECT", callback_data: `review:reject:${order.id}` }],
      [{ text: "VIEW ORDER", callback_data: `view:${order.id}` }]
    ] }
  });
}
