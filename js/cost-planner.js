(function () {
  var forms = Array.prototype.slice.call(document.querySelectorAll(".school-form"));
  if (!forms.length) return;

  var defaults = {
    a: { name: "Example school A", aircraftRate: 75, flightHours: 40, tach: false, tachFactor: 100, gph: 6, fuelPrice: 4.95, wet: false, instructorRate: 35, instructorHours: 30, medical: 60, equipment: 350, books: 50, written: 70, examiner: 200, subscription: 49.95, other: 0 },
    b: { name: "Example school B", aircraftRate: 95, flightHours: 40, tach: false, tachFactor: 100, gph: 6, fuelPrice: 5.25, wet: false, instructorRate: 45, instructorHours: 30, medical: 100, equipment: 400, books: 80, written: 175, examiner: 900, subscription: 200, other: 0 }
  };
  var money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
  var totals = {};

  function field(form, name) { return form.querySelector('[data-field="' + name + '"]'); }
  function number(form, name) {
    var input = field(form, name);
    var value = input ? Number(input.value) : 0;
    return Number.isFinite(value) && value > 0 ? value : 0;
  }
  function scenario(form) {
    var flightHours = number(form, "flightHours");
    var instructionHours = number(form, "instructorHours");
    var isTach = field(form, "tach").checked;
    var billedHours = flightHours * (isTach ? Math.min(number(form, "tachFactor"), 100) / 100 : 1);
    var aircraft = number(form, "aircraftRate") * billedHours;
    var fuel = field(form, "wet").checked ? 0 : flightHours * number(form, "gph") * number(form, "fuelPrice");
    var instruction = number(form, "instructorRate") * instructionHours;
    var extras = ["medical", "equipment", "books", "written", "examiner", "subscription", "other"]
      .reduce(function (sum, key) { return sum + number(form, key); }, 0);
    var total = aircraft + fuel + instruction + extras;
    return { name: field(form, "name").value.trim() || "Unnamed school", aircraft: aircraft, fuel: fuel, instruction: instruction, extras: extras, total: total, flightHours: flightHours };
  }
  function render() {
    forms.forEach(function (form) {
      var key = form.getAttribute("data-school");
      var tachInput = field(form, "tach");
      var tachFactor = field(form, "tachFactor");
      tachFactor.disabled = !tachInput.checked;
      var result = scenario(form);
      totals[key] = result;
      form.querySelector('[data-total="' + key + '"]').textContent = money.format(result.total);
      form.querySelector('[data-breakdown="' + key + '"]').textContent =
        "Aircraft " + money.format(result.aircraft) + " · Fuel " + money.format(result.fuel) +
        " · Instructor " + money.format(result.instruction) + " · Other " + money.format(result.extras);
    });

    var a = totals.a, b = totals.b;
    var title = document.getElementById("comparison-title");
    var copy = document.getElementById("comparison-copy");
    if (Math.abs(a.total - b.total) < 0.01) {
      title.textContent = "Your estimates are currently the same";
      copy.textContent = "Update the two sets of school rates to see how the estimated totals compare.";
    } else {
      var lower = a.total < b.total ? a : b;
      var higher = a.total < b.total ? b : a;
      title.textContent = lower.name + " is lower under these assumptions";
      copy.textContent = "The current estimates differ by " + money.format(higher.total - lower.total) +
        " for " + number(forms.find(function (form) { return form.getAttribute("data-school") === "a"; }), "flightHours") +
        " planned flight hours. Compare what each school includes before deciding.";
    }
  }
  function reset(form, key) {
    Object.keys(defaults[key]).forEach(function (name) {
      var input = field(form, name);
      if (!input) return;
      if (input.type === "checkbox") input.checked = defaults[key][name];
      else input.value = defaults[key][name];
    });
    render();
  }

  forms.forEach(function (form) {
    form.addEventListener("input", render);
    form.addEventListener("change", render);
    form.addEventListener("submit", function (event) { event.preventDefault(); });
    form.querySelector("[data-reset]").addEventListener("click", function () {
      reset(form, form.getAttribute("data-school"));
    });
  });
  render();
})();
