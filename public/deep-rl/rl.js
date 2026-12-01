const discount = document.querySelector('#discount');
const terminal = document.querySelector('#terminal');
const discountValue = document.querySelector('#discount-value');
const targetValue = document.querySelector('#target-value');
const tdError = document.querySelector('#td-error');
const squaredError = document.querySelector('#squared-error');
const explanation = document.querySelector('#transition-explanation');

function render() {
  const gamma = Number(discount.value);
  const reward = 1;
  const estimate = 2;
  const nextEstimate = 4;
  const target = terminal.checked ? reward : reward + gamma * nextEstimate;
  const error = target - estimate;
  discountValue.value = gamma.toFixed(2);
  targetValue.textContent = target.toFixed(2);
  tdError.textContent = (error > 0 ? '+' : '') + error.toFixed(2);
  squaredError.textContent = (error * error).toFixed(2);
  const calculation = terminal.checked
    ? 'Terminal transition. Target = ' + target.toFixed(2) + ' because there is no future return.'
    : 'Target = 1.00 + ' + gamma.toFixed(2) + ' × 4.00 = ' + target.toFixed(2) + '.';
  let effect = ' The prediction matches the target.';
  if (error > 0) effect = ' The target pulls the predicted Q-value up.';
  if (error < 0) effect = ' The target pulls the predicted Q-value down.';
  explanation.textContent = calculation + effect;
}

discount.addEventListener('input', render);
terminal.addEventListener('change', render);
discount.disabled = false;
terminal.disabled = false;
render();
