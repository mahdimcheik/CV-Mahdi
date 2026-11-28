/* Thème clair / sombre.
   L'attribut `data-theme` est déjà posé par le script d'en-tête, avant peinture.
   Ici on ne fait que le commuter, le retenir, et — tant que rien n'est retenu —
   suivre le système s'il change en cours de route. */

(() => {
  const root = document.documentElement;
  const button = document.querySelector(".theme-toggle");
  if (!button) return;

  const dark = window.matchMedia("(prefers-color-scheme: dark)");

  const read = () => {
    try {
      const saved = localStorage.getItem("theme");
      return saved === "dark" || saved === "light" ? saved : null;
    } catch {
      return null;
    }
  };

  const apply = (theme) => {
    root.dataset.theme = theme;
    // Le bouton annonce ce qu'il va faire, pas l'état courant.
    button.setAttribute(
      "aria-label",
      theme === "dark" ? "Passer en thème clair" : "Passer en thème sombre",
    );
  };

  // Pas `root.dataset.theme` : si le stockage a levé, l'attribut est absent et
  // le CSS suit déjà le système — le relire donnerait « clair » et écraserait ça.
  apply(read() ?? (dark.matches ? "dark" : "light"));

  button.addEventListener("click", () => {
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    apply(next);
    try {
      localStorage.setItem("theme", next);
    } catch {
      // Stockage refusé : le choix ne survivra pas au rechargement, tant pis.
    }
  });

  // Un choix explicite fige le thème ; sinon la page suit le système.
  dark.addEventListener("change", (event) => {
    if (!read()) apply(event.matches ? "dark" : "light");
  });
})();

/* Menu de navigation, écran étroit.
   Le CSS ne cache le menu que sous `html.js` : sans ce fichier, la liste reste
   dépliée plutôt que enfermée derrière un bouton inerte. */

(() => {
  const header = document.querySelector(".masthead");
  const burger = document.querySelector(".burger");
  const menu = document.getElementById("menu");

  if (!header || !burger || !menu) return;

  const narrow = window.matchMedia("(max-width: 720px)");

  const setOpen = (open) => {
    header.dataset.open = String(open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
  };

  burger.addEventListener("click", () => {
    setOpen(header.dataset.open !== "true");
  });

  // Suivre un lien ferme le menu : la section demandée doit être visible.
  menu.addEventListener("click", (event) => {
    if (narrow.matches && event.target.closest("a")) setOpen(false);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && header.dataset.open === "true") {
      setOpen(false);
      burger.focus();
    }
  });

  // En repassant en large, le menu est affiché par le CSS : l'état « ouvert »
  // n'a plus de sens et laisserait le burger en croix.
  narrow.addEventListener("change", (event) => {
    if (!event.matches) setOpen(false);
  });
})();
