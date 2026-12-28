// Self-contained demonstrations. No customer records or live service calls.
export const examples = {
  bonterra(figure) {
    const attendees = Array.from({ length: 60 }, (_, i) => ({
      returning: i % 5 < 2,
      gift: [0, 25, 50, 0, 100, 0][i % 6],
    }));
    const metrics = [
      ["Attendance", "Event turnout", () => true],
      ["Retention", "Returning guests", person => person.returning],
      ["Gifts", "Total contributions", person => person.gift > 0],
    ];
    figure.innerHTML = `
      <div class="example-body">
        <div class="example-choices">${metrics.map(([title]) => `<button type="button">${title}</button>`).join("")}</div>
        <div class="example-answer" aria-live="polite"></div>
        <div class="event-crowd" aria-hidden="true">${attendees.map((_, i) => `
          <svg viewBox="0 0 20 22" fill="currentColor" style="--delay:${(i % 12) * 15 + Math.floor(i / 12) * 25}ms">
            <circle cx="10" cy="6" r="4.5"/>
            <path d="M2 18c0-4 3.6-6 8-6s8 2 8 6c0 2-1 2.5-3 2.5H5c-2 0-3-.5-3-2.5Z"/>
          </svg>`).join("")}</div>
      </div>`;
    const buttons = figure.querySelectorAll("button");
    function show(index) {
      if (buttons[index].getAttribute("aria-pressed") === "true") return;
      figure.style.setProperty("--metric", index);
      const [, label, matches] = metrics[index];
      const people = attendees.filter(matches);
      const total = people.reduce((sum, person) => sum + person.gift, 0);
      const answer = index === 2 ? `$${total.toLocaleString("en-US")} from ${people.length} donors`
        : index === 1 ? `${people.length} of ${attendees.length} returned` : `${people.length} attendees`;
      buttons.forEach((button, i) => button.setAttribute("aria-pressed", i === index));
      figure.querySelector(".example-answer").innerHTML = `${label}<strong>${answer}</strong>`;
      figure.querySelectorAll(".event-crowd svg").forEach((icon, i) => icon.classList.toggle("selected", matches(attendees[i])));
    }
    buttons.forEach((button, i) => button.onclick = () => show(i));
    show(0);
  },
  todd(figure) {
    const weeks = [
      [12, 8, 26], [6, 14, 24], [2, 16, 21], [0, 20, 19],
      [9, 12, 23], [18, 4, 29], [5, 12, 25], [4, 16, 24],
    ];
    figure.innerHTML = `
      <div class="example-body">
        <div class="example-head"><strong>Field 01</strong><span>Weekly water totals</span></div>
        <div class="field-bars">${weeks.map(([rain, water], i) => `
          <button type="button" aria-label="Week ${i + 1}" style="--delay:${i * 45}ms;--rain:${rain * 4}px;--water:${water * 4}px">
            <span></span>${i + 1}
          </button>`).join("")}</div>
        <div class="field-values" aria-live="polite"></div>
      </div>`;
    const buttons = figure.querySelectorAll("button");
    function select(index) {
      if (buttons[index].getAttribute("aria-pressed") === "true") return;
      const [rain, water, moisture] = weeks[index];
      buttons.forEach((button, i) => button.setAttribute("aria-pressed", i === index));
      figure.querySelector(".field-values").innerHTML = `
        <span>Rain<strong>${rain} mm</strong></span>
        <span>Irrigation<strong>${water} mm</strong></span>
        <span>Soil moisture<strong>${moisture}%</strong></span>`;
    }
    buttons.forEach((button, i) => button.onclick = () => select(i));
    select(5);
  },
};
