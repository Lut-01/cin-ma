const themeToggle = document.getElementById("themeToggle");

const savedTheme = sessionStorage.getItem("theme");

if (savedTheme === "dark") {
  document.body.classList.add("theme");
}

function updateThemeToggle() {
  const isDarkTheme = document.body.classList.contains("theme");

  themeToggle.setAttribute("aria-pressed", isDarkTheme);

  themeToggle.setAttribute(
    "aria-label",
    isDarkTheme ? "Activer le thème jour" : "Activer le thème nuit",
  );

  themeToggle.querySelector(".texte_enseigne").textContent = isDarkTheme
    ? "LUMIÈRE"
    : "ACTION";
}

if (themeToggle) {
  updateThemeToggle();

  themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("theme");

    const isDarkTheme = document.body.classList.contains("theme");

    sessionStorage.setItem("theme", isDarkTheme ? "dark" : "light");

    updateThemeToggle();
  });
}
