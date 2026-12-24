// Firefox loads sites.js from the manifest instead.
if (typeof importScripts === "function") {
  importScripts("sites.js");
}

const COOKIES = [
  {
    name: "AuthTicket",
    domain: ".sooplive.com",
    url: "https://login.sooplive.com/app/LoginAction.php",
  },
  {
    name: "UserTicket",
    domain: ".sooplive.com",
    url: "https://login.sooplive.com/app/LoginAction.php",
  },
];

const init = async () => {
  const granted = await checkPermission();
  if (!granted) {
    return;
  }
  for (const { name, url } of COOKIES) {
    const cookie = await chrome.cookies.get({ name, url });
    if (cookie != null) {
      await setPartitonedCookie(cookie, url);
    }
  }
};

const checkPermission = async () => {
  const granted = await chrome.permissions.contains({
    origins: ["*://*.sooplive.com/*"],
  });
  if (!granted) {
    chrome.tabs.create({
      url: chrome.runtime.getURL("permission.html"),
    });
  }
  return granted;
};

const setPartitonedCookie = async (cookie, url) => {
  if (cookie.partitionKey != null) {
    return;
  }
  delete cookie.hostOnly;
  delete cookie.session;

  for (const site of await getSites()) {
    if (!/^https:\/\/[a-z0-9.-]+$/.test(site)) {
      continue;
    }
    await chrome.cookies.set({
      ...cookie,
      sameSite: chrome.cookies.SameSiteStatus.NO_RESTRICTION,
      secure: true,
      url,
      partitionKey: {
        topLevelSite: site,
      },
    });
  }
};

// Pages can ask without a user gesture, so show one confirmation at a time.
let confirming = null;

const requestSite = async (site) => {
  if ((await getSites()).includes(site)) {
    return "exists";
  }
  const { declined } = await chrome.storage.session.get({ declined: [] });
  if (declined.includes(site)) {
    return "declined";
  }
  if (confirming != null) {
    if (confirming.windowId != null) {
      chrome.windows.update(confirming.windowId, { focused: true });
    }
    return confirming.site === site ? confirming.result : "busy";
  }

  const request = { site };
  request.result = new Promise((resolve) => {
    request.resolve = resolve;
  });
  confirming = request;
  try {
    const { id } = await chrome.windows.create({
      url: chrome.runtime.getURL(`confirm.html?${new URLSearchParams({ site })}`),
      type: "popup",
      width: 480,
      height: 440,
    });
    request.windowId = id;
    return await request.result;
  } finally {
    confirming = null;
  }
};

const confirmSite = async (site, status) => {
  if (status === "added") {
    const sites = await getSites();
    await chrome.storage.local.set({ sites: [...new Set([...sites, site])] });
    // Wait for the cookies, so that the page can reload the player right away.
    await init().catch(console.error);
  } else {
    const { declined } = await chrome.storage.session.get({ declined: [] });
    await chrome.storage.session.set({ declined: [...declined, site] });
  }
  if (confirming?.site === site) {
    confirming.resolve(status);
  }
};

// Messages from web pages, which only Chromium supports. See README.md.
chrome.runtime.onMessageExternal.addListener(
  (message, sender, sendResponse) => {
    // Only the top-level page can ask, as cookies are partitioned by its site.
    const site =
      message?.type === "add-site" && sender.frameId === 0
        ? normalizeSite(sender.origin)
        : null;
    if (site == null) {
      // Older Chromium leaves the page waiting if there is no response.
      sendResponse({ status: "invalid" });
      return;
    }
    requestSite(site).then((status) => sendResponse({ status }));
    return true;
  }
);

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "confirm-site") {
    confirmSite(message.site, message.status).finally(() => sendResponse());
    return true;
  }
});

// chrome.windows is missing in Firefox for Android.
chrome.windows?.onRemoved.addListener((windowId) => {
  if (confirming?.windowId === windowId) {
    confirming.resolve("dismissed");
  }
});

chrome.runtime.onInstalled.addListener(init);
chrome.runtime.onStartup.addListener(init);
chrome.storage.local.onChanged.addListener(init);

chrome.permissions.onRemoved.addListener(checkPermission);

chrome.cookies.onChanged.addListener(async ({ cookie, removed }) => {
  if (removed) {
    return;
  }
  const c = COOKIES.find(
    ({ name, domain }) => cookie.name === name && cookie.domain === domain
  );
  if (c != null) {
    await setPartitonedCookie(cookie, c.url);
  }
});
