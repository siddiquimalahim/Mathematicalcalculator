let display = document.getElementById('display');
let currentInput = '0';
let shouldResetDisplay = false;

function updateDisplay() {
    display.value = currentInput;
}

function appendNumber(num) {
    if (shouldResetDisplay) {
        currentInput = '0';
        shouldResetDisplay = false;
    }
    
    if (currentInput === '0') {
        currentInput = num;
    } else {
        currentInput += num;
    }
    updateDisplay();
}

function appendOperator(op) {
    if (shouldResetDisplay) {
        shouldResetDisplay = false;
    }
    
    const lastChar = currentInput[currentInput.length - 1];
    if (['+', '-', '*', '/'].includes(lastChar)) {
        currentInput = currentInput.slice(0, -1) + op;
    } else {
        currentInput += op;
    }
    updateDisplay();
}

function appendFunction(func) {
    if (shouldResetDisplay) {
        currentInput = '0';
        shouldResetDisplay = false;
    }
    
    // If current input is just '0' or empty, replace it
    if (currentInput === '0' || currentInput === '') {
        currentInput = func + '(';
    } else {
        // Check if we need to add an operator before the function
        const lastChar = currentInput[currentInput.length - 1];
        if (!['+', '-', '*', '/', '('].includes(lastChar) && currentInput !== '0') {
            currentInput += '*';
        }
        currentInput += func + '(';
    }
    updateDisplay();
}

function appendDecimal() {
    if (shouldResetDisplay) {
        currentInput = '0';
        shouldResetDisplay = false;
    }
    
    // Find the last number in the expression
    const parts = currentInput.split(/[\+\-\*\/\(\)]/);
    const lastPart = parts[parts.length - 1];
    
    if (!lastPart.includes('.')) {
        if (currentInput === '0' || shouldResetDisplay) {
            currentInput = '0.';
        } else {
            currentInput += '.';
        }
    }
    updateDisplay();
}

function toggleSign() {
    if (shouldResetDisplay) {
        currentInput = '0';
        shouldResetDisplay = false;
    }
    
    // Find the last number in the expression
    let lastNumberIndex = -1;
    for (let i = currentInput.length - 1; i >= 0; i--) {
        if (['+', '-', '*', '/', '('].includes(currentInput[i])) {
            lastNumberIndex = i + 1;
            break;
        }
    }
    
    if (lastNumberIndex === -1) {
        lastNumberIndex = 0;
    }
    
    const beforeNumber = currentInput.substring(0, lastNumberIndex);
    const numberPart = currentInput.substring(lastNumberIndex);
    
    if (numberPart.startsWith('-')) {
        currentInput = beforeNumber + numberPart.substring(1);
    } else if (numberPart !== '' && numberPart !== '0') {
        currentInput = beforeNumber + '-' + numberPart;
    }
    updateDisplay();
}

function clearDisplay() {
    currentInput = '0';
    shouldResetDisplay = false;
    updateDisplay();
}

function backspace() {
    if (currentInput.length > 1) {
        currentInput = currentInput.slice(0, -1);
    } else {
        currentInput = '0';
    }
    updateDisplay();
}

function calculate() {
    try {
        // Replace function names with JavaScript Math functions
        let expression = currentInput;
        
        // Replace sqrt(x) with Math.sqrt(x)
        expression = expression.replace(/sqrt\(/g, 'Math.sqrt(');
        
        // Replace sq(x) with Math.pow(x, 2)
        // Handle sq() by finding the argument and wrapping it in Math.pow(..., 2)
        while (expression.includes('sq(')) {
            const sqIndex = expression.indexOf('sq(');
            let parenCount = 1;
            let argEnd = sqIndex + 3;
            
            // Find the matching closing parenthesis
            for (let i = argEnd; i < expression.length; i++) {
                if (expression[i] === '(') parenCount++;
                if (expression[i] === ')') {
                    parenCount--;
                    if (parenCount === 0) {
                        argEnd = i;
                        break;
                    }
                }
            }
            
            const arg = expression.substring(sqIndex + 3, argEnd);
            expression = expression.substring(0, sqIndex) + 
                        'Math.pow(' + arg + ',2)' + 
                        expression.substring(argEnd + 1);
        }
        
        // Replace exp(x) with Math.exp(x)
        expression = expression.replace(/exp\(/g, 'Math.exp(');
        
        // Replace ln(x) with Math.log(x)
        expression = expression.replace(/ln\(/g, 'Math.log(');
        
        // Replace cos(x) with Math.cos(x)
        expression = expression.replace(/cos\(/g, 'Math.cos(');
        
        // Replace sin(x) with Math.sin(x)
        expression = expression.replace(/sin\(/g, 'Math.sin(');
        
        // Replace tan(x) with Math.tan(x)
        expression = expression.replace(/tan\(/g, 'Math.tan(');
        
        // Evaluate the expression
        const result = Function('"use strict"; return (' + expression + ')')();
        
        // Format the result
        if (isNaN(result) || !isFinite(result)) {
            currentInput = 'Error';
        } else {
            // Round to avoid floating point precision issues
            currentInput = parseFloat(result.toPrecision(12)).toString();
        }
        
        shouldResetDisplay = true;
        updateDisplay();
    } catch (error) {
        currentInput = 'Error';
        shouldResetDisplay = true;
        updateDisplay();
    }
}

// Allow Enter key to calculate
document.addEventListener('keydown', function(event) {
    if (event.key === 'Enter') {
        calculate();
    }
});

// Initialize display
updateDisplay();

