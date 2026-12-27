const notesInput = document.getElementById("notesInput");
const summarizeBtn = document.getElementById("summarizeBtn");
const clearBtn = document.getElementById("clearBtn");
const summaryOutput = document.getElementById("summaryOutput");
const keyPoints = document.getElementById("keyPoints");
const copyBtn = document.getElementById("copyBtn");
const notesMessage = document.getElementById("notesMessage");

summarizeBtn.addEventListener("click", async function () {
  const notes = notesInput.value.trim();

  if (notes === "") {
    notesMessage.textContent = "Please enter your notes first!";
    notesMessage.className = "message error";
    return;
  }
  summarizeBtn.disabled = true;
  summarizeBtn.classList.add("loading");
  summarizeBtn.textContent = "Summarizing";
  notesMessage.textContent = "";

  try {
    const response = await fetch("/summarize", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ notes })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Failed to summarize notes.");

    summaryOutput.textContent = data.summary;
    const sentences = data.summary
      .split(/[.!?]+/)
      .map(sentence => sentence.trim())
      .filter(Boolean);
    keyPoints.innerHTML = "";
    sentences.slice(0, 5).forEach(function (point) {
      const li = document.createElement("li");
      li.textContent = point;
      keyPoints.appendChild(li);
    });
    notesMessage.textContent = "Summary generated successfully.";
    notesMessage.className = "message success";
  } catch (error) {
    notesMessage.textContent = error.message;
    notesMessage.className = "message error";
  } finally {
    summarizeBtn.disabled = false;
    summarizeBtn.classList.remove("loading");
    summarizeBtn.textContent = "Summarize My Notes";
  }
});

// Clear everything
clearBtn.addEventListener("click", function () {
  notesInput.value = "";
  summaryOutput.textContent = "Your summary will appear here.";
  keyPoints.innerHTML =
    "<li>Your important points will appear here.</li>";
  notesMessage.textContent = "Notes cleared.";
  notesMessage.className = "message";
});

// Copy summary
copyBtn.addEventListener("click", async function () {
  const summary = summaryOutput.textContent;

  if (
    !summary ||
    summary === "Your summary will appear here."
  ) {
    notesMessage.textContent = "There is no summary to copy!";
    notesMessage.className = "message error";
    return;
  }

  try {
    await navigator.clipboard.writeText(summary);
    notesMessage.textContent = "Summary copied successfully!";
    notesMessage.className = "message success";
  } catch (error) {
    notesMessage.textContent = "Could not copy. Please select and copy the summary manually.";
    notesMessage.className = "message error";
  }
});