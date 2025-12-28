// Basic calculator logic supporting + - × ÷ and CLEAR and =
// Keyboard support for digits, + - * / Enter Backspace

const display = document.getElementById('display');
const buttons = Array.from(document.querySelectorAll('.btn'));

let current = '';      // string of current expression
let resetNext = false; // after = if next number typed -> reset

function updateDisplay(){
  display.textContent = current === '' ? '0' : current;
}

function sanitizeForEval(expr){
  // replace × and ÷ with * and /
  return expr.replace(/×/g, '*').replace(/÷/g, '/');
}

function evaluateExpression(expr){
  try{
    // basic safety: only allow digits, operators, decimal point and parentheses
    const safe = expr.replace(/[\d\+\-\*\/\.\(\)\s]/g, '');
    if(safe.length > 0) throw new Error('Invalid characters');

    const result = Function(`"use strict"; return (${sanitizeForEval(expr)})`)();
    if(!isFinite(result)) throw new Error('Math error');
    return String(result);
  } catch (e){
    return 'Error';
  }
}

buttons.forEach(btn => {
  btn.addEventListener('click', () => {
    const val = btn.textContent.trim();

    if(btn.classList.contains('clear')){
      current = '';
      updateDisplay();
      resetNext = false;
      return;
    }

    if(btn.classList.contains('equal')){
      if(current.trim() === '') return;
      const res = evaluateExpression(current);
      current = res;
      updateDisplay();
      resetNext = true;
      return;
    }

    // operators
    if(btn.classList.contains('op')){
      // map × ÷ displayed to same char (we keep × ÷) but avoid multiple operators
      if(current === '' && val !== '-') return; // prevent starting with + or × or ÷
      // if last char is operator, replace it
      if(/[+\-×÷]$/.test(current)){
        current = current.slice(0, -1) + val;
      } else {
        current += val;
      }
      updateDisplay();
      resetNext = false;
      return;
    }

    // numbers (0-9)
    if(/\d/.test(val)){
      if(resetNext){
        // if last action was = and user types number, start new
        current = val;
        resetNext = false;
      } else {
        // avoid leading multiple zeros like 000 (allow "0", then decimals)
        if(current === '0') current = val;
        else current += val;
      }
      updateDisplay();
      return;
    }

    // decimal point (not present in UI but safe if ever added)
    if(val === '.'){
      // prevent multiple decimals in last number
      const parts = current.split(/[\+\-×÷]/);
      const last = parts[parts.length-1];
      if(!last.includes('.')){
        current += '.';
        updateDisplay();
      }
      return;
    }
  });
});

// keyboard support
document.addEventListener('keydown', (e) => {
  const key = e.key;
  if(/\d/.test(key)){
    document.querySelectorAll('.btn.num')[0]; // dummy to keep reading
    // simulate press
    current = (resetNext ? key : (current === '0' ? key : current + key));
    updateDisplay();
    resetNext = false;
  } else if(key === 'Backspace'){
    current = current.slice(0, -1);
    updateDisplay();
  } else if(key === 'Enter' || key === '='){
    if(current.trim() === '') return;
    current = evaluateExpression(current);
    updateDisplay();
    resetNext = true;
  } else if(key === '+' || key === '-'){
    if(current === '' && key !== '-') return;
    if(/[+\-×÷]$/.test(current)){
      current = current.slice(0,-1) + key;
    } else current += key;
    updateDisplay();
    resetNext = false;
  } else if(key === '*' || key === 'x' || key === 'X'){
    if(current === '') return;
    if(/[+\-×÷]$/.test(current)){
      current = current.slice(0,-1) + '×';
    } else current += '×';
    updateDisplay();
    resetNext = false;
  } else if(key === '/'){
    if(current === '') return;
    if(/[+\-×÷]$/.test(current)){
      current = current.slice(0,-1) + '÷';
    } else current += '÷';
    updateDisplay();
    resetNext = false;
  } else if(key === 'c' || key === 'C'){
    current = '';
    updateDisplay();
    resetNext = false;
  } else if(key === '.'){
    const parts = current.split(/[\+\-×÷]/);
    const last = parts[parts.length-1] || '';
    if(!last.includes('.')) current += '.';
    updateDisplay();
  }
});
