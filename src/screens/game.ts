import { levelSpec } from '../config/levels';
import { LIVES, TIMINGS } from '../config/timings';
import { createPattern } from '../core/pattern';
import { clearLevel } from '../core/progress';
import { Round } from '../core/round';
import { el, keyButton } from '../ui/dom';
import { Grid } from '../ui/grid';
import { icons } from '../ui/icons';
import type { App, Screen } from './screen';

export function gameScreen(app: App, level: number): Screen {
  const spec = levelSpec(level);
  let round!: Round;
  let pattern: number[] = [];
  let timers: number[] = [];
  let frame = 0;

  const back = keyButton('icon-button', el('span', 'icon', icons.back()));
  back.setAttribute('aria-label', 'Back to levels');
  back.addEventListener('click', () => {
    app.feedback.press();
    app.back();
  });

  const lives = el('div', 'lives', ...Array.from({ length: LIVES }, () => el('span', 'life')));
  lives.setAttribute('role', 'img');
  const title = el('h1', 'title');
  const subtitle = el('p', 'subtitle');
  const message = el('div', 'message', title, subtitle);
  message.setAttribute('aria-live', 'polite');
  const bar = el('div', 'timer-fill');
  const grid = new Grid(spec.grid, onTap);
  const action = keyButton('main-button', '');
  const actionLabel = action.querySelector('.key-face')!;
  action.addEventListener('click', () => {
    app.feedback.press();
    if (round.phase === 'cleared') app.play(level + 1);
    else start();
  });

  const element = el(
    'section',
    'screen game-screen',
    el('header', 'top-bar', back, el('p', 'level-name', `Level ${level}`), lives),
    message,
    el('div', 'timer', bar),
    grid.element,
    action,
  );

  const after = (ms: number, run: () => void) => timers.push(window.setTimeout(run, ms));

  function stop(): void {
    timers.forEach(clearTimeout);
    timers = [];
    cancelAnimationFrame(frame);
  }

  function say(heading: string, detail: string): void {
    title.textContent = heading;
    subtitle.textContent = detail;
  }

  function drawLives(): void {
    [...lives.children].forEach((dot, i) => dot.classList.toggle('is-lost', i >= round.lives));
    lives.setAttribute('aria-label', `${round.lives} of ${LIVES} lives left`);
  }

  const drawTimer = () => (bar.style.transform = `scaleX(${round.timeLeft(performance.now())})`);

  function showAction(label: string | null): void {
    action.classList.toggle('is-hidden', label === null);
    if (label) actionLabel.textContent = label;
  }

  function start(): void {
    stop();
    pattern = createPattern(spec.grid ** 2, spec.keys);
    round = new Round(pattern, spec.tapTimeMs);
    grid.setEnabled(false);
    showAction(null);
    drawLives();
    say('Watch', `Remember ${spec.keys} keys`);
    showPattern(TIMINGS.beforePattern, spec.visibleMs);
  }

  /** Lights the pattern up, then starts the turn when it goes dark. */
  function showPattern(pauseMs: number, visibleMs: number): void {
    grid.setAll('off');
    drawTimer();
    after(pauseMs, () => {
      pattern.forEach((key) => grid.set(key, 'lit'));
      app.feedback.pattern();
      after(visibleMs, () => {
        round.startTurn(performance.now());
        beginTurn();
      });
    });
  }

  function beginTurn(): void {
    grid.setAll('off');
    grid.setEnabled(true);
    say('Your turn', `${round.remaining} left`);
    cancelAnimationFrame(frame);
    const tick = () => {
      if (round.checkTime(performance.now())) onMistake();
      drawTimer();
      if (round.phase === 'turn') frame = requestAnimationFrame(tick);
    };
    tick();
  }

  function onTap(key: number): void {
    switch (round.tap(key, performance.now())) {
      case 'found':
        grid.set(key, 'lit');
        subtitle.textContent = `${round.remaining} left`;
        app.feedback.found(round.found.size);
        break;
      case 'cleared':
        grid.set(key, 'lit');
        onCleared(key);
        break;
      case 'wrong':
      case 'timeout':
        onMistake();
        break;
    }
  }

  function onCleared(lastKey: number): void {
    const seconds = (round.elapsedMs(performance.now()) / 1000).toFixed(1);
    app.update(clearLevel(app.progress, level));
    app.feedback.cleared();
    grid.setEnabled(false);
    grid.ripple(lastKey);
    drawTimer();
    say('Cleared', `Found all ${spec.keys} keys in ${seconds} seconds`);
    showAction('Next level');
  }

  function onMistake(): void {
    const { wrongKey } = round;
    const spread = () => {
      grid.setAll('wrong');
      grid.shake();
    };
    grid.setEnabled(false);
    drawLives();
    app.feedback.mistake();
    say(
      wrongKey === null ? 'Time’s up' : 'Wrong key',
      round.lives > 0 ? 'Start again with the same pattern' : 'No lives left',
    );
    if (wrongKey === null) spread();
    else {
      grid.set(wrongKey, 'wrong');
      after(TIMINGS.wrongSpread, spread);
    }
    after(TIMINGS.mistake, () => {
      round.finishMistake();
      if (round.phase === 'failed') {
        onFailed();
        return;
      }
      say('Watch', 'One quick look');
      showPattern(TIMINGS.beforeReplay, spec.replayMs);
    });
  }

  function onFailed(): void {
    grid.setAll('off');
    round.found.forEach((key) => grid.set(key, 'lit'));
    round.missed.forEach((key) => grid.set(key, 'missed'));
    if (round.wrongKey !== null) grid.set(round.wrongKey, 'wrong');
    say('Not quite', 'The keys you missed are outlined');
    showAction('Try again');
  }

  /** Leaving mid-level cancels the attempt. Coming back starts the level again with a new pattern. */
  function onVisibility(): void {
    if (round.phase === 'cleared' || round.phase === 'failed') return;
    if (document.hidden) stop();
    else start();
  }

  document.addEventListener('visibilitychange', onVisibility);
  start();
  return {
    element,
    destroy() {
      stop();
      document.removeEventListener('visibilitychange', onVisibility);
    },
  };
}
