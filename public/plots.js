function canvasContext(canvas) {
  const { width, height } = canvas.getBoundingClientRect();
  const scale = window.devicePixelRatio || 1;
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);
  return { ctx, width, height };
}

function trace(ctx, points) {
  ctx.beginPath();
  points.forEach(([x, y], index) => index ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.stroke();
}

export function drawSurface(canvas) {
  function draw() {
    const { ctx, width, height } = canvasContext(canvas);
    const glow = ctx.createRadialGradient(width * .52, height * .55, 0, width * .52, height * .55, width * .47);
    glow.addColorStop(0, '#422417');
    glow.addColorStop(1, '#15110f');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);
    const project = (x, y, z) => [
      width * (.5 + (x - y) * .091),
      height * (.62 + (x + y) * .057 - z * .20)
    ];
    const surface = (x, y) => 1.33 * Math.sin(x * .95) * Math.cos(y * .75)
      + .08 * (x * x + y * y) + .36 * Math.cos(y * 1.65);
    const set = Array.from({ length: 29 }, (_, index) => (index - 14) * .19);
    ctx.strokeStyle = '#64402f';
    ctx.setLineDash([3, 4]);
    for (const value of [-2.66, 0, 2.66]) {
      trace(ctx, [project(-2.66, value, -1.5), project(2.66, value, -1.5)]);
      trace(ctx, [project(value, -2.66, -1.5), project(value, 2.66, -1.5)]);
    }
    ctx.setLineDash([]);
    ctx.lineWidth = 1;
    for (const [index, value] of set.entries()) {
      ctx.strokeStyle = 'rgba(255,145,87,' + (0.26 + index * .021) + ')';
      trace(ctx, set.map(x => project(x, value, surface(x, value))));
      trace(ctx, set.map(y => project(value, y, surface(value, y))));
    }
    ctx.fillStyle = '#e4a17d';
    ctx.font = '13px monospace';
    const [right, bottom] = project(2.66, -2.66, -1.5);
    ctx.fillText('w₁', right - 11, bottom + 15);
    const [left, lower] = project(-2.66, 2.66, -1.5);
    ctx.fillText('w₂', left - 1, lower + 15);
  }
  new ResizeObserver(draw).observe(canvas);
}

const experiments = {
  gradient: {
    label: 'Learning rate η', min: .05, max: 1.15, step: .05, start: .2,
    formula: 'wₜ₊₁ = wₜ − η ∇L(wₜ)',
    explanation: 'Minimize L(w) = w² starting at w = 2. A very large step can move farther from the minimum.',
    caption: 'Loss after each step. The vertical scale is logarithmic in 1 + loss.',
    series(rate) {
      return Array.from({ length: 9 }, (_, step) => (2 * (1 - 2 * rate) ** step) ** 2);
    },
    limits: [0, 300], xLabel: 'Step', yLabel: 'Loss', log: true
  },
  softmax: {
    label: 'Temperature T', min: .1, max: 3, step: .05, start: 1,
    formula: 'pᵢ = exp(zᵢ/T) / ∑ⱼ exp(zⱼ/T)',
    explanation: 'Convert scores [3, 2, 1, 0] into probabilities. Lower temperatures concentrate probability on the highest score.',
    caption: 'Probability assigned to each of four scores.',
    series(temperature) {
      const weights = [0, -1, -2, -3].map(score => Math.exp(score / temperature));
      const total = weights.reduce((sum, weight) => sum + weight);
      return weights.map(weight => weight / total);
    },
    limits: [0, 1], xLabel: 'Choice', yLabel: 'Probability', bars: true
  },
  discount: {
    label: 'Discount factor γ', min: 0, max: 1, step: .01, start: .8,
    formula: 'G₀ = ∑ₜ γᵗ rₜ₊₁',
    explanation: 'Each step earns one reward. A smaller discount factor makes rewards further in the future contribute less to the total.',
    caption: 'Discounted contribution of each future reward to the return.',
    series(discount) {
      return Array.from({ length: 8 }, (_, step) => discount ** step);
    },
    limits: [0, 1], xLabel: 'Steps ahead', yLabel: 'Contribution', bars: true
  }
};

export function setupLab() {
  const experiment = document.querySelector('#experiment');
  const parameter = document.querySelector('#parameter');
  const plot = document.querySelector('#experiment-plot');
  const readout = document.querySelector('#readout');

  function draw() {
    const config = experiments[experiment.value];
    const value = Number(parameter.value);
    const values = config.series(value);
    document.querySelector('#parameter-value').value = value.toFixed(2);
    const result = {
      gradient: 'Final loss after 8 steps: ' + values.at(-1).toFixed(3),
      softmax: 'Highest-score probability: ' + (values[0] * 100).toFixed(1) + '%',
      discount: 'Total discounted return: ' + values.reduce((sum, reward) => sum + reward, 0).toFixed(3)
    }[experiment.value];
    readout.textContent = result;
    plot.setAttribute('aria-label', config.caption + ' ' + result);
    const { ctx, width, height } = canvasContext(plot);
    const left = 48;
    const top = 32;
    const bottom = height - 48;
    const stride = (width - left - 18) / values.length;
    const normalize = config.log ? Math.log1p : number => number;
    const ceiling = normalize(config.limits[1]);
    const y = number => bottom - normalize(number) / ceiling * (bottom - top);
    const x = index => left + stride * (index + .5);
    ctx.font = '12px monospace';
    ctx.strokeStyle = '#352d26';
    ctx.fillStyle = '#b9b0a5';
    const ticks = config.log ? [0, 1, 10, 50, 300] : [0, .25, .5, .75, 1];
    ticks.forEach(tick => {
      trace(ctx, [[left, y(tick)], [width - 18, y(tick)]]);
      ctx.fillText(String(tick), 8, y(tick) + 4);
    });
    ctx.fillText(config.yLabel, left, 18);
    ctx.textAlign = 'center';
    values.forEach((_, index) => ctx.fillText(index + (experiment.value === 'softmax' ? 1 : 0), x(index), bottom + 17));
    ctx.fillText(config.xLabel, width / 2, height - 9);
    ctx.fillStyle = '#ff945b';
    ctx.strokeStyle = '#ff945b';
    ctx.lineWidth = 2;
    if (config.bars) {
      values.forEach((number, index) => ctx.fillRect(x(index) - stride * .28, y(number), stride * .56, bottom - y(number)));
    } else {
      trace(ctx, values.map((number, index) => [x(index), y(number)]));
      values.forEach((number, index) => {
        ctx.beginPath();
        ctx.arc(x(index), y(number), 4, 0, Math.PI * 2);
        ctx.fill();
      });
    }
  }

  function load() {
    const config = experiments[experiment.value];
    parameter.min = config.min;
    parameter.max = config.max;
    parameter.step = config.step;
    parameter.value = config.start;
    document.querySelector('#formula').textContent = config.formula;
    document.querySelector('#explanation').textContent = config.explanation;
    document.querySelector('#parameter-name').textContent = config.label;
    document.querySelector('#plot-caption').textContent = config.caption;
    draw();
  }

  experiment.addEventListener('change', load);
  parameter.addEventListener('input', draw);
  load();
  new ResizeObserver(draw).observe(plot);
}
