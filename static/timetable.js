let studyData = [];

const form = document.getElementById("studyForm");
const message = document.getElementById("message");
const tableBody = document.getElementById("tableBody");

async function loadTimetable() {
    const response = await fetch("/api/timetable");
    const data = await response.json();

    if (!response.ok) {
        message.textContent = data.error || "Failed to load timetable.";
        return;
    }

    studyData = data.entries || [];
}

form.addEventListener("submit", async function (event) {
    event.preventDefault();

    const day = document.getElementById("day").value;
    const subject = document.getElementById("subject").value.trim();
    const start = document.getElementById("start").value;
    const end = document.getElementById("end").value;
    const duration = Number(document.getElementById("duration").value);

    if (!subject || !day || !start || !end || !duration) {
        message.textContent = "Please fill all fields.";
        return;
    }

    const toMinutes = (time) => {
        const [hours, minutes] = time.split(":").map(Number);
        return hours * 60 + minutes;
    };

    if (toMinutes(end) <= toMinutes(start)) {
        message.textContent = "End time must be after start time.";
        return;
    }

    if (duration * 60 > toMinutes(end) - toMinutes(start)) {
        message.textContent = "Study duration exceeds available time.";
        return;
    }

    const response = await fetch("/api/timetable", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ day, subject, start, end, duration })
    });
    const data = await response.json();

    if (!response.ok) {
        message.textContent = data.error || "Failed to save.";
        return;
    }

    message.textContent = "Study time added successfully!";
    form.reset();
    await loadTimetable();
});

document.getElementById("generate").addEventListener("click", function () {
    if (studyData.length === 0) {
        message.textContent = "Please add study time first.";
        return;
    }

    const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
    const sortedData = [...studyData].sort((a, b) => days.indexOf(a.day) - days.indexOf(b.day));

    tableBody.innerHTML = "";
    sortedData.forEach((item) => {
        const row = document.createElement("tr");
        [item.day, item.subject, item.start_time + " - " + item.end_time,
            item.duration + " hour(s)"
        ].forEach((value) => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });
        tableBody.appendChild(row);
    });

    message.textContent = "Your weekly timetable is generated!";
});

document.addEventListener("DOMContentLoaded", loadTimetable);
