(() => {
  const settings = window.BBC_COMMUNITY_LINKS || {};
  const link = document.querySelector("[data-discord-link]");
  const status = document.querySelector("[data-discord-status]");
  const pending = document.querySelector("[data-discord-pending]");
  if (!link || !status || !pending) return;

  const invite = typeof settings.discordInviteUrl === "string" ? settings.discordInviteUrl.trim() : "";
  let parsed;
  try { parsed = new URL(invite); } catch { parsed = null; }
  const validHost = parsed && ["discord.gg", "www.discord.gg", "discord.com", "www.discord.com"].includes(parsed.hostname);
  const validPath = parsed && (parsed.hostname.includes("discord.gg")
    ? parsed.pathname.length > 1
    : parsed.pathname.startsWith("/invite/"));
  if (parsed && parsed.protocol === "https:" && validHost && validPath) {
    link.href = parsed.href;
    link.hidden = false;
    pending.hidden = true;
    status.textContent = "Join the Better Book Club community on Discord.";
  }
})();