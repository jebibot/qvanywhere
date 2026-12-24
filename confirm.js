const site = new URLSearchParams(location.search).get("site");

document.getElementById("site").textContent = site;

for (const status of ["added", "declined"]) {
  document.getElementById(status).addEventListener("click", async () => {
    await chrome.runtime.sendMessage({ type: "confirm-site", site, status });
    window.close();
  });
}
