const subjectForm = document.getElementById("subjectForm");
const subjectList = document.getElementById("subjectList");
const subjectMessage = document.getElementById("subjectMessage");
let subjects = [];

async function loadSubjects() {
    const response = await fetch("/api/subjects");
    const data = await response.json();
    subjects = response.ok ? data : [];
    displaySubjects();
}

function displaySubjects() {
    subjectList.innerHTML = "<h2>My Subjects</h2>";

    subjects.forEach((subject) => {
        const card = document.createElement("div");
        card.className = "subject-card";
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const deadline = new Date(subject.deadline + "T00:00:00");
        const status = deadline < today ? "Overdue" :
            subject.deadline === new Date().toLocaleDateString("en-CA") ? "Due Today" : "Upcoming";

        card.innerHTML = `
            <h3>${subject.subject_name}</h3>
            <p><strong>Task:</strong> ${subject.assignment_or_exam}</p>
            <p><strong>Deadline:</strong> ${subject.deadline}</p>
            <p class="deadline-status">${status}</p>
            <button class="delete-btn" data-id="${subject.id}">Delete</button>
        `;
        subjectList.appendChild(card);
    });
}

subjectForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const subjectName = document.getElementById("subjectName").value.trim();
    const assignmentOrExam = document.getElementById("taskName").value.trim();
    const deadline = document.getElementById("deadline").value;

    if (!subjectName || !assignmentOrExam || !deadline) {
        subjectMessage.textContent = "Please fill in all fields.";
        subjectMessage.className = "inline-message error";
        return;
    }

    const response = await fetch("/api/subjects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            subject_name: subjectName,
            assignment_or_exam: assignmentOrExam,
            deadline
        })
    });
    const data = await response.json();

    if (!response.ok) {
        subjectMessage.textContent = data.error || "Failed to add subject.";
        subjectMessage.className = "inline-message error";
        return;
    }

    subjectForm.reset();
    subjectMessage.textContent = "Subject added successfully.";
    subjectMessage.className = "inline-message success";
    await loadSubjects();
});

subjectList.addEventListener("click", async function (event) {
    if (!event.target.classList.contains("delete-btn")) return;

    const response = await fetch("/api/subjects/" + event.target.dataset.id, {
        method: "DELETE"
    });
    if (response.ok) {
        subjectMessage.textContent = "Subject deleted.";
        subjectMessage.className = "inline-message success";
        await loadSubjects();
    } else {
        subjectMessage.textContent = "Could not delete the subject.";
        subjectMessage.className = "inline-message error";
    }
});

document.addEventListener("DOMContentLoaded", loadSubjects);
