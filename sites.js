// Shared by background.js and popup.html.

async function getSites() {
  const { sites } = await chrome.storage.local.get({
    sites: ["https://cafe.naver.com", "https://www.fmkorea.com"],
  });
  return sites;
}

// Reduce input to the "https://host" form background.js accepts as a topLevelSite.
function normalizeSite(value) {
  let url;
  try {
    url = new URL(value.trim());
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    return null;
  }
  const site = `https://${url.hostname}`;
  return /^https:\/\/[a-z0-9.-]+$/.test(site) ? site : null;
}
