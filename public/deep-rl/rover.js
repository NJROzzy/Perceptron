const discount = document.querySelector('#rover-gamma');
const exploration = document.querySelector('#rover-epsilon');
const discountValue = document.querySelector('#rover-gamma-value');
const explorationValue = document.querySelector('#rover-epsilon-value');
const episodeCount = document.querySelector('#rover-episodes');
const choice = document.querySelector('#rover-choice');
const pickupValue = document.querySelector('#rover-pickup');
const deliveryValue = document.querySelector('#rover-delivery');
const status = document.querySelector('#rover-status');
const map = [...document.querySelectorAll('[data-state]')];

const paths = {
  pickup: [['pickup', 2, true]],
  delivery: [['aisle', 0], ['ramp', 0], ['delivery', 8, true]]
};
let values;
let episodes;
let visited;

function greedyRoute() {
  return values.delivery > values.pickup ? 'delivery' : 'pickup';
}

function render() {
  discountValue.value = Number(discount.value).toFixed(2);
  explorationValue.value = Number(exploration.value).toFixed(2);
  episodeCount.textContent = episodes;
  choice.textContent = greedyRoute() === 'pickup' ? 'Pickup' : 'Delivery';
  pickupValue.textContent = values.pickup.toFixed(2);
  deliveryValue.textContent = values.delivery.toFixed(2);
  map.forEach(node => node.classList.toggle('visited', visited.includes(node.dataset.state)));
}

function reset(message) {
  values = {pickup: 0, delivery: 0, aisle: 0, ramp: 0};
  episodes = 0;
  visited = [];
  status.textContent = message;
  render();
}

function train(count) {
  const gamma = Number(discount.value);
  const epsilon = Number(exploration.value);
  let deliveries = 0;
  for (let episode = 0; episode < count; episode++) {
    let route = greedyRoute();
    if (Math.random() < epsilon) route = Math.random() < .5 ? 'pickup' : 'delivery';
    if (route === 'delivery') deliveries++;
    let action = route;
    visited = ['start'];
    for (const [nextState, reward, terminal] of paths[route]) {
      const target = reward + gamma * (terminal ? 0 : values[nextState]);
      values[action] += .35 * (target - values[action]);
      action = nextState;
      visited.push(nextState);
    }
    episodes++;
  }
  const last = visited.at(-1) === 'delivery' ? 'delivery (+8)' : 'pickup (+2)';
  status.textContent = 'Last episode ended at ' + last + '. This batch: '
    + deliveries + ' deliveries in ' + count + (count === 1 ? ' episode.' : ' episodes.');
  render();
}

discount.addEventListener('input', () => reset('Discount changed. The estimates are reset to zero.'));
exploration.addEventListener('input', render);
document.querySelector('#rover-step').addEventListener('click', () => train(1));
document.querySelector('#rover-run').addEventListener('click', () => train(200));
document.querySelector('#rover-reset').addEventListener('click', () => reset('Training reset. Ties choose pickup.'));
document.querySelector('.rover-controls').hidden = false;
reset('The estimates start at zero. Ties choose pickup.');
