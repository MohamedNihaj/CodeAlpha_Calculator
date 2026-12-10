
const display = document.getElementById("display");
const previous = document.getElementById("previous");
const liveResult = document.getElementById("live-result");
const buttons = document.querySelector(".buttons");

let expression = "";
let finished = false;

// Display update
function updateDisplay() {
    display.value = expression || "0";
    liveResult.textContent = "";

    if (!expression) return;

    try {
        const result = calculate(expression);

        if (Number.isFinite(result)) {
            liveResult.textContent = "= " + formatResult(result);
        }
    } catch {
        // Incomplete expressions have no preview.
    }
}

// Format decimal results
function formatResult(number) {
    return Number(number.toPrecision(12)).toString();
}

// Safe arithmetic parser (no eval)
function calculate(input) {
    const tokens = input.match(/\d*\.?\d+|[+\-*/%]/g);

    if (!tokens || tokens.join("") !== input) {
        throw new Error("Invalid expression");
    }

    let position = 0;

    function factor() {
        let sign = 1;

        if (tokens[position] === "+") {
            position++;
        } else if (tokens[position] === "-") {
            sign = -1;
            position++;
        }

        let value = Number(tokens[position]);

        if (position >= tokens.length || !Number.isFinite(value)) {
            throw new Error("Invalid number");
        }

        position++;

        if (tokens[position] === "%") {
            value /= 100;
            position++;
        }

        return sign * value;
    }

    function term() {
        let value = factor();

        while (tokens[position] === "*" || tokens[position] === "/") {
            const operator = tokens[position++];
            const next = factor();

            if (operator === "/" && next === 0) {
                throw new Error("Cannot divide by zero");
            }

            value = operator === "*" ? value * next : value / next;
        }

        return value;
    }

    function expressionValue() {
        let value = term();

        while (tokens[position] === "+" || tokens[position] === "-") {
            const operator = tokens[position++];
            const next = term();

            value = operator === "+" ? value + next : value - next;
        }

        return value;
    }

    const result = expressionValue();

    if (position !== tokens.length || !Number.isFinite(result)) {
        throw new Error("Invalid expression");
    }

    return result;
}

// Add numbers
function addNumber(number) {
    if (finished) {
        expression = "";
        previous.textContent = "";
        finished = false;
    }

    const parts = expression.split(/[+\-*/]/);
    const currentNumber = parts[parts.length - 1];

    if (currentNumber === "0") {
        expression = expression.slice(0, -1) + number;
    } else {
        expression += number;
    }

    updateDisplay();
}

// Add decimal point
function addDecimal() {
    if (finished) {
        expression = "";
        finished = false;
    }

    const parts = expression.split(/[+\-*/]/);
    const currentNumber = parts[parts.length - 1];

    if (currentNumber.includes("%")) return;

    if (!currentNumber.includes(".")) {
        expression += currentNumber === "" ? "0." : ".";
    }

    updateDisplay();
}

// Add arithmetic operator
function addOperator(operator) {
    if (!expression) {
        if (operator === "-") {
            expression = "-";
            updateDisplay();
        }
        return;
    }

    if (finished) {
        finished = false;
    }

    if (/[+\-*/]$/.test(expression)) {
        if (operator === "-" && !expression.endsWith("-")) {
            expression += operator;
        } else {
            expression = expression.slice(0, -1) + operator;
        }
    } else if (!expression.endsWith(".")) {
        expression += operator;
    }

    updateDisplay();
}

// Clear everything
function clearCalculator() {
    expression = "";
    previous.textContent = "";
    finished = false;
    updateDisplay();
}

// Delete last character
function deleteLast() {
    if (finished) {
        clearCalculator();
        return;
    }

    expression = expression.slice(0, -1);
    updateDisplay();
}

// Change sign of current number
function changeSign() {
    if (finished) {
        expression = "";
        finished = false;
    }

    const match = expression.match(/(\d*\.?\d+)%?$/);

    if (!match) return;

    const start = match.index;
    const value = match[0];

    if (start > 0 && expression[start - 1] === "-") {
        const before = expression[start - 2];

        if (!before || /[+\-*/]/.test(before)) {
            expression =
                expression.slice(0, start - 1) + value;
        } else {
            expression =
                expression.slice(0, start) + "-" + value;
        }
    } else {
        expression =
            expression.slice(0, start) + "-" + value;
    }

    updateDisplay();
}

// Calculate final answer
function calculateResult() {
    if (!expression) return;

    try {
        const result = calculate(expression);

        previous.textContent = expression + " =";
        expression = formatResult(result);
        finished = true;
        updateDisplay();
    } catch (error) {
        liveResult.textContent =
            error.message === "Cannot divide by zero"
                ? "Cannot divide by zero"
                : "Invalid expression";
    }
}

// Button click events
buttons.addEventListener("click", function(event) {
    const button = event.target.closest("button");

    if (!button) return;

    const action = button.dataset.action;
    const value = button.dataset.value;

    switch (action) {
        case "number":
            addNumber(value);
            break;

        case "operator":
            if (value === "%") {
                if (expression && /\d$/.test(expression)) {
                    expression += "%";
                    updateDisplay();
                }
            } else {
                addOperator(value);
            }
            break;

        case "decimal":
            addDecimal();
            break;

        case "clear":
            clearCalculator();
            break;

        case "delete":
            deleteLast();
            break;

        case "sign":
            changeSign();
            break;

        case "calculate":
            calculateResult();
            break;
    }
});

// Keyboard support
document.addEventListener("keydown", function(event) {
    const key = event.key;

    if (/^\d$/.test(key)) {
        addNumber(key);
    } else if (["+", "-", "*", "/"].includes(key)) {
        addOperator(key);
    } else if (key === ".") {
        addDecimal();
    } else if (key === "Enter" || key === "=") {
        event.preventDefault();
        calculateResult();
    } else if (key === "Backspace") {
        deleteLast();
    } else if (key === "Escape") {
        clearCalculator();
    } else if (key === "%") {
        if (expression && /\d$/.test(expression)) {
            expression += "%";
            updateDisplay();
        }
    }
});