# EquationResearch

[Visit the live site](https://equationresearch.vercel.app)

EquationResearch traces the evolution of machine learning (ML), deep learning (DL), and reinforcement learning (RL). The December 2026 edition covers 57 milestones, from the 1943 mathematical model of a neuron through research published in November 2026.

- Search the timeline, filter by field, and follow links to primary sources.
- Explore gradient descent, softmax temperature, and discounted rewards in the interactive equation lab.
- Explore [18 five-slide research paper breakdowns](https://equationresearch.vercel.app/papers/) covering arguments, methods, equations, evidence, and limitations.
- Work through [Deep Reinforcement Learning](https://equationresearch.vercel.app/deep-rl/) and try an interactive DQN update.
- Find textbooks for each field in the reading room.

## Run locally

The site uses static HTML, CSS, and JavaScript. With Python 3 installed, run this command from the repository root:

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory public
```

Open [http://127.0.0.1:8000](http://127.0.0.1:8000). The local server loads the JavaScript modules over HTTP.

## Update the archive

Add milestones to [`public/milestones.js`](public/milestones.js) in ascending year order. Each entry contains a year, title, one or more field tags (`ML`, `DL`, or `RL`), a short description of what changed, and a primary-source URL. The timeline counts update automatically. When publishing a new edition, update the snapshot date in [`public/index.html`](public/index.html) and the coverage summary above.

The timeline controls are in [`public/app.js`](public/app.js). The equation lab and plots are in [`public/plots.js`](public/plots.js).

## Deployment

The GitHub repository is connected to the `equationresearch` project on Vercel. Production deploys from `main` and serves the `public/` directory, as configured in [`vercel.json`](vercel.json).
