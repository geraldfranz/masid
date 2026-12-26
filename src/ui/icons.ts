function icon(paths: string): SVGSVGElement {
  const holder = document.createElement('div');
  holder.innerHTML =
    '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" ' +
    `stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
  return holder.firstElementChild as SVGSVGElement;
}

const SPEAKER = '<path d="M4 9.5v5h3.5L12 18.5v-13L7.500 9.500z"/>';
const PHONE = '<rect x="8.500" y="5" width="7" height="14" rx="1"/>';

export const icons = {
  back: () => icon('<path d="M14.500 6l-6 6 6 6"/>'),
  sound: (on: boolean) =>
    icon(SPEAKER + (on ? '<path d="M15.500 9a4.200 4.200 0 0 1 0 6M18.200 6.500a7.800 7.800 0 0 1 0 11"/>' : '<path d="M16 9.500l5 5M21 9.500l-5 5"/>')),
  vibration: (on: boolean) =>
    icon(PHONE + (on ? '<path d="M5 9v6M19 9v6M2 10.500v3M22 10.500v3"/>' : '<path d="M4 4l16 16"/>')),
};
