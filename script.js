const expressionElement = document.querySelector("#expression");
const resultElement = document.querySelector("#result");

let expression = "";
let justCalculated = false;

function formatNumber(value) {
  if (!Number.isFinite(value)) return "Error";

  const rounded = Number.parseFloat(value.toPrecision(12));
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 10,
    useGrouping: false,
  }).format(rounded);
}

function displayExpression(value) {
  expressionElement.textContent = value
    .replaceAll("*", " × ")
    .replaceAll("/", " ÷ ")
    .replaceAll("-", " − ");
}

function updateDisplay(value) {
  resultElement.textContent = value || "0";
}

function appendNumber(value) {
  if (justCalculated) {
    expression = "";
    justCalculated = false;
  }

  if (value === "." && expression.split(/[-+*/]/).pop().includes(".")) return;
  if (value === "." && (expression === "" || /[-+*/]$/.test(expression))) {
    expression += "0";
  }

  expression += value;
  displayExpression(expression);
  updateDisplay(expression.split(/[-+*/]/).pop() || "0");
}

function appendOperator(operator) {
  if (expression === "" && operator !== "-") return;

  if (/[-+*/]$/.test(expression)) {
    expression = expression.slice(0, -1) + operator;
  } else {
    expression += operator;
  }

  justCalculated = false;
  displayExpression(expression);
  updateDisplay("0");
}

function calculate() {
  if (!expression || /[-+*/.]$/.test(expression)) return;

  try {
    if (!/^[-+*/.\d\s]+$/.test(expression)) throw new Error("Invalid expression");

    const value = Function(`"use strict"; return (${expression})`)();
    if (!Number.isFinite(value)) throw new Error("Cannot divide by zero");

    const formatted = formatNumber(value);
    displayExpression(expression + " =");
    updateDisplay(formatted);
    expression = String(roundedForExpression(value));
    justCalculated = true;
  } catch {
    displayExpression(expression);
    updateDisplay("Error");
    expression = "";
  }
}

function roundedForExpression(value) {
  return Number.parseFloat(value.toPrecision(12));
}

function clearAll() {
  expression = "";
  justCalculated = false;
  displayExpression("");
  updateDisplay("0");
}

function toggleSign() {
  if (!expression) return;

  const match = expression.match(/(-?\d*\.?\d+)$/);
  if (!match) return;

  const number = match[1];
  const start = expression.length - number.length;
  const prefix = expression.slice(0, start);

  if (number.startsWith("-")) {
    expression = prefix + number.slice(1);
  } else if (/[-+*/]$/.test(prefix)) {
    expression = prefix + "-" + number;
  } else if (prefix === "") {
    expression = "-" + number;
  } else {
    expression = prefix + "*" + "(-" + number + ")";
  }

  justCalculated = false;
  displayExpression(expression);
  updateDisplay(formatNumber(Number(match[1]) * -1));
}

function applyPercent() {
  if (!expression) return;

  const match = expression.match(/(-?\d*\.?\d+)$/);
  if (!match) return;

  const number = Number(match[1]);
  const percent = number / 100;
  expression = expression.slice(0, -match[1].length) + percent;
  justCalculated = false;
  displayExpression(expression);
  updateDisplay(formatNumber(percent));
}

function handleAction(action) {
  if (action === "clear") clearAll();
  if (action === "equals") calculate();
  if (action === "sign") toggleSign();
  if (action === "percent") applyPercent();
}

document.querySelectorAll(".key").forEach((key) => {
  key.addEventListener("click", () => {
    if (key.dataset.value) {
      if (/[0-9.]/.test(key.dataset.value)) appendNumber(key.dataset.value);
      else appendOperator(key.dataset.value);
    } else {
      handleAction(key.dataset.action);
    }
  });
});

document.addEventListener("keydown", (event) => {
  const key = event.key;
  let target = null;

  if (/^[0-9.]$/.test(key)) {
    appendNumber(key);
    target = document.querySelector(`[data-value="${key}"]`);
  } else if (["+", "-", "*", "/"].includes(key)) {
    appendOperator(key);
    target = document.querySelector(`[data-value="${key}"]`);
  } else if (key === "Enter" || key === "=") {
    calculate();
    target = document.querySelector('[data-action="equals"]');
  } else if (key === "Escape" || key === "Backspace") {
    if (key === "Backspace") {
      expression = expression.slice(0, -1);
      displayExpression(expression);
      updateDisplay(expression.split(/[-+*/]/).pop() || "0");
    } else {
      clearAll();
    }
    target = document.querySelector('[data-action="clear"]');
  } else if (key === "%") {
    applyPercent();
    target = document.querySelector('[data-action="percent"]');
  }

  if (target) {
    target.classList.add("active");
    window.setTimeout(() => target.classList.remove("active"), 100);
  }
});
