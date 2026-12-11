export function showPageLoadRecovery() {
  document.getElementById("initial-loading")?.remove();
  if (document.getElementById("page-load-recovery")) return;
  const notice = document.createElement("section");
  notice.id = "page-load-recovery";
  notice.className = "page-load-recovery";
  notice.setAttribute("role", "alert");
  const text = document.createElement("p");
  text.textContent = "Niet alle onderdelen konden worden geladen. Controleer uw verbinding en laad de pagina opnieuw.";
  const retry = document.createElement("button");
  retry.type = "button";
  retry.className = "button";
  retry.textContent = "Pagina opnieuw laden";
  retry.addEventListener("click", () => window.location.reload());
  notice.append(text, retry);
  document.body.append(notice);
}
