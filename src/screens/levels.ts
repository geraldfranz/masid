import { levelSpec } from '../config/levels';
import { LEVELS_PER_PAGE, isUnlocked, nextLevel, pageCount, pageOf } from '../core/progress';
import { el, keyButton } from '../ui/dom';
import { icons } from '../ui/icons';
import logoUrl from '../../assets/icon/masid-foreground.svg';
import type { App, Screen } from './screen';

const SWIPE_PX = 40;

export function levelsScreen(app: App, initialLevel = nextLevel(app.progress)): Screen {
  let selected = initialLevel;
  let page = pageOf(selected);
  const pages = pageCount(app.progress);

  const title = el('h1', 'title');
  const subtitle = el('p', 'subtitle');
  const tray = el('div', 'tray level-tray');
  const dots = el('div', 'dots');
  const play = keyButton('main-button', 'Play');
  play.addEventListener('click', () => {
    app.feedback.press();
    app.play(selected);
  });

  const logo = el('img');
  logo.src = logoUrl;
  logo.alt = 'Masid';
  logo.draggable = false;

  const element = el(
    'section',
    'screen levels-screen',
    el(
      'header',
      'top-bar',
      el('div', 'logo', logo),
      el('div', 'switches', switchButton('sound', 'Sound'), switchButton('vibration', 'Vibration')),
    ),
    el('div', 'message', title, subtitle),
    tray,
    dots,
    play,
  );

  function switchButton(name: 'sound' | 'vibration', label: string): HTMLButtonElement {
    const holder = el('span', 'icon');
    const button = keyButton('icon-button', holder);
    const draw = () => {
      const on = app.progress[name];
      button.setAttribute('aria-pressed', String(on));
      holder.replaceChildren(icons[name](on));
    };
    button.setAttribute('aria-label', label);
    button.addEventListener('click', () => {
      app.update({ ...app.progress, [name]: !app.progress[name] });
      app.feedback.press();
      draw();
    });
    draw();
    return button;
  }

  function drawSelection(): void {
    const { grid, keys } = levelSpec(selected);
    title.textContent = `Level ${selected}`;
    subtitle.textContent = `${grid} × ${grid} grid, ${keys} keys`;
    for (const key of tray.querySelectorAll<HTMLElement>('.key')) {
      const isSelected = Number(key.dataset.level) === selected;
      key.classList.toggle('is-selected', isSelected);
      if (isSelected) key.setAttribute('aria-current', 'true');
      else key.removeAttribute('aria-current');
    }
  }

  function drawPage(): void {
    const first = page * LEVELS_PER_PAGE + 1;
    tray.replaceChildren(
      ...Array.from({ length: LEVELS_PER_PAGE }, (_, i) => {
        const level = first + i;
        const unlocked = isUnlocked(app.progress, level);
        const cleared = level <= app.progress.cleared;
        const key = keyButton('grid-key');
        key.dataset.level = String(level);
        key.dataset.state = cleared ? 'lit' : unlocked ? 'off' : 'locked';
        key.disabled = !unlocked;
        key.setAttribute('aria-label', `Level ${level}${cleared ? ', cleared' : unlocked ? '' : ', locked'}`);
        key.addEventListener('click', () => {
          selected = level;
          app.feedback.press();
          drawSelection();
        });
        return key;
      }),
    );
    dots.replaceChildren(
      ...(pages < 2
        ? []
        : Array.from({ length: pages }, (_, i) => {
            const dot = el('button', 'dot');
            dot.type = 'button';
            dot.setAttribute('aria-label', `Levels ${i * LEVELS_PER_PAGE + 1} to ${(i + 1) * LEVELS_PER_PAGE}`);
            if (i === page) dot.setAttribute('aria-current', 'true');
            dot.addEventListener('click', () => goTo(i));
            return dot;
          })),
    );
    drawSelection();
  }

  function goTo(next: number): void {
    if (next < 0 || next >= pages || next === page) return;
    page = next;
    drawPage();
  }

  let swipeStart: number | null = null;
  let swiped = false;
  tray.addEventListener('pointerdown', (e) => {
    swipeStart = e.clientX;
    swiped = false;
  });
  const onPointerUp = (e: PointerEvent) => {
    if (swipeStart === null) return;
    const distance = e.clientX - swipeStart;
    swipeStart = null;
    if (Math.abs(distance) < SWIPE_PX) return;
    swiped = true;
    goTo(page + (distance < 0 ? 1 : -1));
  };
  window.addEventListener('pointerup', onPointerUp);
  // A swipe that ends on the key where it began must not also select it.
  tray.addEventListener(
    'click',
    (e) => {
      if (swiped && e.detail !== 0) e.stopPropagation();
      swiped = false;
    },
    true,
  );

  drawPage();
  return { element, destroy: () => window.removeEventListener('pointerup', onPointerUp) };
}
