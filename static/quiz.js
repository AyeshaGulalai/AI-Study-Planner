let currentQuestions = [];
let currentIndex = 0;
let userAnswers = [];

const setupForm = document.getElementById("quizSetupForm");
const quizMessage = document.getElementById("quizMessage");

async function startQuiz(event) {
    if (event) event.preventDefault();

    const subject = document.getElementById("subject").value;
    const difficulty = document.getElementById("difficulty").value;
    const submitButton = setupForm.querySelector("button[type='submit']");
    submitButton.disabled = true;
    submitButton.classList.add("loading");
    submitButton.textContent = "Generating Quiz";
    quizMessage.textContent = "";

    const response = await fetch("/api/quiz/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject, difficulty, num_questions: 5 })
    });
    const data = await response.json();

    if (!response.ok) {
        quizMessage.textContent = data.error || "Failed to generate quiz.";
        quizMessage.className = "message error";
        submitButton.disabled = false;
        submitButton.classList.remove("loading");
        submitButton.textContent = "Generate Quiz";
        return;
    }

    currentQuestions = data.questions;
    currentIndex = 0;
    userAnswers = [];

    document.getElementById("setup").classList.add("hidden");
    document.getElementById("quiz").classList.remove("hidden");
    document.getElementById("quizTitle").innerText = subject + " Quiz - " + difficulty;
    submitButton.disabled = false;
    submitButton.classList.remove("loading");
    submitButton.textContent = "Generate Quiz";
    showQuestion();
}

function showQuestion() {
    const question = currentQuestions[currentIndex];
    document.getElementById("progress").innerText =
        "Question " + (currentIndex + 1) + " of " + currentQuestions.length;
    document.getElementById("question").innerText = question.question;

    const optionsDiv = document.getElementById("options");
    optionsDiv.innerHTML = "";
    question.options.forEach((option) => {
        const label = document.createElement("label");
        label.className = "option";
        const radio = document.createElement("input");
        radio.type = "radio";
        radio.name = "answer";
        radio.value = option;
        if (userAnswers[currentIndex] === option) radio.checked = true;
        label.appendChild(radio);
        label.appendChild(document.createTextNode(option));
        optionsDiv.appendChild(label);
    });

    const lastQuestion = currentIndex === currentQuestions.length - 1;
    document.getElementById("nextBtn").classList.toggle("hidden", lastQuestion);
    document.getElementById("submitBtn").classList.toggle("hidden", !lastQuestion);
}

function saveAnswer() {
    const selected = document.querySelector('input[name="answer"]:checked');
    if (!selected) {
        alert("Please select an answer first!");
        return false;
    }
    userAnswers[currentIndex] = selected.value;
    return true;
}

function nextQuestion() {
    if (!saveAnswer()) return;
    currentIndex++;
    showQuestion();
}

async function submitQuiz() {
    if (!saveAnswer()) return;

    let score = 0;
    let reviewHTML = "";
    currentQuestions.forEach((question, index) => {
        const correct = userAnswers[index] === question.answer;
        if (correct) score++;
        reviewHTML += `<div class="review-item"><strong>Q${index + 1}: ${question.question}</strong><br>
            Your Answer: ${userAnswers[index]}<br>Correct Answer: ${question.answer}<br>
            Result: ${correct ? "Correct" : "Incorrect"}</div>`;
    });

    const percentage = Math.round((score / currentQuestions.length) * 100);
    const subject = document.getElementById("subject").value;
    const difficulty = document.getElementById("difficulty").value;

    await fetch("/api/quiz/results", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject, difficulty, score, total: currentQuestions.length })
    });

    document.getElementById("quiz").classList.add("hidden");
    document.getElementById("result").classList.remove("hidden");
    document.getElementById("score").innerText = score + " / " + currentQuestions.length;
    document.getElementById("percentage").innerText = "Your Score: " + percentage + "%";
    document.getElementById("review").innerHTML = reviewHTML;
}

setupForm.addEventListener("submit", startQuiz);
