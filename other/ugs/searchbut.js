(function () {
  "use strict";

  function bindUgsSearch() {
    const searchInput = document.getElementById("searchInput");
    if (!searchInput || searchInput.dataset.galaxyUgsSearchBound === "true") return;

    searchInput.dataset.galaxyUgsSearchBound = "true";
    searchInput.addEventListener("input", function () {
      const query = this.value.toLowerCase().trim();
      const sections = document.querySelectorAll(".letter-section");

      sections.forEach(section => {
        const buttons = section.querySelectorAll('input[type="button"]');
        let anyVisible = false;

        buttons.forEach(btn => {
          const matches = query === "" || btn.value.toLowerCase().includes(query);
          btn.style.display = matches ? "" : "none";
          if (matches) anyVisible = true;
        });

        section.style.display = anyVisible ? "" : "none";
      });
    });
  }

  if (window.MutationObserver && document.documentElement) {
    if (window.__galaxyUgsSearchObserver) window.__galaxyUgsSearchObserver.disconnect();
    window.__galaxyUgsSearchObserver = new MutationObserver(bindUgsSearch);
    window.__galaxyUgsSearchObserver.observe(document.documentElement, { childList: true, subtree: true });
  }
  bindUgsSearch();
  window.__galaxyUgsSearchScriptLoaded = true;
})();
