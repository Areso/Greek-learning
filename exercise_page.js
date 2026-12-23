(function loadExercise() {
  const params = new URLSearchParams(window.location.search);
  const exerciseId = params.get("id");
  const assetVersion = params.get("v") || "4";

  if (!exerciseId || !/^[a-z0-9_]+$/.test(exerciseId)) {
    showLoadError("Exercise not found.");
    return;
  }

  const dataScript = document.createElement("script");
  dataScript.src = `${exerciseId}.js?v=${encodeURIComponent(assetVersion)}`;
  dataScript.addEventListener("load", () => {
    if (typeof exercise === "undefined") {
      showLoadError("The exercise data is invalid.");
      return;
    }

    const rendererScript = document.createElement("script");
    rendererScript.src = `exercise_lesson.js?v=${encodeURIComponent(assetVersion)}`;
    rendererScript.addEventListener("error", () => showLoadError("The exercise could not be displayed."));
    document.body.append(rendererScript);
  });
  dataScript.addEventListener("error", () => showLoadError("Exercise not found."));
  document.body.append(dataScript);
})();

function showLoadError(message) {
  const error = document.getElementById("exercise_load_error");
  error.textContent = message;
  error.hidden = false;
  document.querySelector(".question-card").hidden = true;
  document.querySelector(".result-section").hidden = true;
  document.querySelector(".button-group").hidden = true;
}
