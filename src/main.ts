import './styles/theme.css';
import './styles/keys.css';
import './styles/screens.css';
import { App as NativeApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import type { Progress } from './core/progress';
import { isUnlocked } from './core/progress';
import { gameScreen } from './screens/game';
import { levelsScreen } from './screens/levels';
import type { App, Screen } from './screens/screen';
import { Feedback } from './services/feedback';
import { loadProgress, saveProgress } from './services/storage';

const root = document.querySelector<HTMLElement>('#app')!;
let progress: Progress = await loadProgress();
let current: Screen | null = null;

function show(create: () => Screen): void {
  current?.destroy();
  current = create();
  root.replaceChildren(current.element);
}

/** The game screen is one history entry above the levels, so the phone's Back button returns to them. */
const app: App = {
  get progress() {
    return progress;
  },
  feedback: new Feedback(() => progress),
  update(next) {
    progress = next;
    void saveProgress(next);
  },
  play(level) {
    if (history.state?.level) history.replaceState({ level }, '');
    else history.pushState({ level }, '');
    show(() => gameScreen(app, level));
  },
  back() {
    history.back();
  },
};

function showFromHistory(): void {
  const level: unknown = history.state?.level;
  if (typeof level === 'number' && isUnlocked(progress, level)) show(() => gameScreen(app, level));
  else show(() => levelsScreen(app));
}

window.addEventListener('popstate', showFromHistory);
if (Capacitor.isNativePlatform()) {
  void NativeApp.addListener('backButton', () => {
    if (history.state?.level) history.back();
    else void NativeApp.exitApp();
  });
}
// Long-pressing a key must not open the browser's menu.
document.addEventListener('contextmenu', (e) => e.preventDefault());
showFromHistory();
