(async () => {
  let { sites } = await chrome.storage.local.get({
    sites: ["https://cafe.naver.com", "https://www.fmkorea.com"],
  });
  const sitesSet = new Set(sites);

  const form = document.forms[0];
  form.site.addEventListener("input", () => form.site.setCustomValidity(""));
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const site = normalizeSite(form.site.value);
    if (site == null) {
      form.site.setCustomValidity("올바른 사이트 주소를 입력하세요.");
      form.site.reportValidity();
      return;
    }
    sitesSet.add(site);
    await chrome.storage.local.set({ sites: [...sitesSet] });
    location.reload();
  });

  const list = document.getElementById("sites");
  for (const s of sitesSet) {
    const item = document.createElement("div");
    list.appendChild(item);

    const span = document.createElement("span");
    span.textContent = s;
    item.appendChild(span);

    const remove = document.createElement("button");
    remove.textContent = "x";
    remove.addEventListener("click", async () => {
      sitesSet.delete(s);
      await chrome.storage.local.set({ sites: [...sitesSet] });
      item.remove();
    });
    item.appendChild(remove);
  }
})();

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
