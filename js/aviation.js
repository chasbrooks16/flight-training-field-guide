(function () {
  var svg = document.getElementById("workforce-chart");
  if (!svg) return;

  var chartData = {
    hiring: {
      title: "Pilot hires at nine U.S. passenger airlines",
      labels: ["2022–23 combined", "2024"],
      values: [22600, 4000],
      formats: ["22,600", "4,000+"],
      caption: "Nine-airline sample: about 22,600 hires combined in 2022 and 2023; just over 4,000 in 2024. The shorter 2024 bar reflects a reported hiring slowdown."
    },
    regional: {
      title: "Regional airline pilots employed",
      labels: ["2022", "2023", "2024"],
      values: [15334, 14051, 15216],
      formats: ["15,334", "14,051", "15,216"],
      caption: "Regional airline employment dipped in 2023 and rose in 2024. This is a headcount of employed regional pilots, not annual hires."
    }
  };

  function node(name, attrs, text) {
    var el = document.createElementNS("http://www.w3.org/2000/svg", name);
    Object.keys(attrs || {}).forEach(function (key) { el.setAttribute(key, attrs[key]); });
    if (text) el.textContent = text;
    return el;
  }

  function draw(key) {
    var data = chartData[key];
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    svg.setAttribute("aria-label", data.title);
    svg.appendChild(node("title", {}, data.title));
    var top = 24, bottom = 212, left = 70, right = 620;
    var max = Math.ceil(Math.max.apply(null, data.values) / 5000) * 5000;
    var plotH = bottom - top;
    for (var tick = 0; tick <= 4; tick++) {
      var value = max * tick / 4;
      var y = bottom - plotH * tick / 4;
      svg.appendChild(node("line", { x1: left, y1: y, x2: right, y2: y, stroke: "#d8e2ec", "stroke-width": 1 }));
      svg.appendChild(node("text", { x: left - 9, y: y + 4, "text-anchor": "end", fill: "#65788b", "font-size": 11 }, Math.round(value / 1000) + "k"));
    }
    svg.appendChild(node("line", { x1: left, y1: bottom, x2: right, y2: bottom, stroke: "#8095a8", "stroke-width": 1.4 }));
    var step = (right - left) / data.values.length;
    var barW = Math.min(104, step * .48);
    data.values.forEach(function (value, index) {
      var height = Math.max(3, plotH * value / max);
      var x = left + step * index + (step - barW) / 2;
      var y = bottom - height;
      var bar = node("rect", { x: x, y: y, width: barW, height: height, rx: 8, fill: index === data.values.length - 1 ? "#ef6b2e" : "#0062b8" });
      bar.appendChild(node("title", {}, data.labels[index] + ": " + data.formats[index]));
      svg.appendChild(bar);
      svg.appendChild(node("text", { x: x + barW / 2, y: Math.max(14, y - 8), "text-anchor": "middle", fill: "#002e5d", "font-size": 13, "font-weight": 700 }, data.formats[index]));
      svg.appendChild(node("text", { x: x + barW / 2, y: bottom + 23, "text-anchor": "middle", fill: "#43596d", "font-size": 12 }, data.labels[index]));
    });
    document.getElementById("chart-caption").textContent = data.caption;
  }

  document.querySelectorAll("[data-chart]").forEach(function (button) {
    button.addEventListener("click", function () {
      document.querySelectorAll("[data-chart]").forEach(function (other) {
        other.setAttribute("aria-pressed", other === button ? "true" : "false");
      });
      draw(button.getAttribute("data-chart"));
    });
  });
  draw("hiring");
})();
