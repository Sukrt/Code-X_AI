// =======================
// MONACO EDITOR
// =======================

require.config({
  paths: {
    vs: "https://cdn.jsdelivr.net/npm/monaco-editor@0.44.0/min/vs"
  }
});

require(["vs/editor/editor.main"], function () {
  window.editor = monaco.editor.create(document.getElementById("editor"), {
    value: "// Write your code here...\n",
    language: "javascript",
    theme: "vs-dark",
    automaticLayout: true
  });
});


// =======================
// API KEY
// =======================

const API_KEY = "YOUR_OPENROUTER_API_KEY";


// =======================
// HISTORY
// =======================

let history = [];

function addToHistory(text) {
  history.unshift(text);
  if (history.length > 5) history.pop();

  const list = document.getElementById("historyList");
  list.innerHTML = "";

  history.forEach(item => {
    const li = document.createElement("li");
    li.innerText = item.substring(0, 50) + "...";
    li.onclick = () => {
      document.getElementById("output").innerText = item;
    };
    list.appendChild(li);
  });
}


// =======================
// LOADING UI
// =======================

function showLoading() {
  document.getElementById("output").innerHTML = `
    <div class="loading">
      <span></span><span></span><span></span>
    </div>
  `;
}


// =======================
// AI CALL
// =======================

async function sendToAI(prompt) {
  showLoading();

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "deepseek/deepseek-chat",
        messages: [{ role: "user", content: prompt }]
      })
    });

    const data = await response.json();

    let result = "No response";

    if (data?.choices?.length > 0) {
      result = data.choices[0].message.content;
    }

    document.getElementById("output").innerText = result;
    addToHistory(result);

  } catch (err) {
    document.getElementById("output").innerText = "Error connecting AI";
  }
}


// =======================
// FEATURES
// =======================

function callAI(type) {
  const code = window.editor.getValue();

  let prompt = "";

  if (type === "explain") prompt = "Explain this code:\n\n" + code;
  else if (type === "algorithm") prompt = "Detect algorithm:\n\n" + code;
  else prompt = "Analyze code quality:\n\n" + code;

  sendToAI(prompt);
}

function askCustom() {
  const input = document.getElementById("customPrompt").value;
  const code = window.editor.getValue();

  if (!input) return alert("Type something!");

  sendToAI(input + "\n\nCode:\n" + code);
}

function copyOutput() {
  const text = document.getElementById("output").innerText;
  navigator.clipboard.writeText(text);
  alert("Copied!");
}

function downloadCode() {
  const code = window.editor.getValue();
  const blob = new Blob([code], { type: "text/plain" });

  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "code.txt";
  a.click();
}


// =======================
// BUTTONS
// =======================

function explainCode() { callAI("explain"); }
function detectAlgorithm() { callAI("algorithm"); }
function codeQuality() { callAI("quality"); }