/** Creates an element with a class and children. */
export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className = '',
  ...children: (Node | string)[]
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  node.append(...children);
  return node;
}

/** The shared 3D key body, used by grid keys, icon buttons and the main button. */
export function keyButton(className: string, ...children: (Node | string)[]): HTMLButtonElement {
  const button = el(
    'button',
    `key ${className}`,
    el('span', 'key-glow'),
    el('span', 'key-edge'),
    el('span', 'key-face', ...children),
  );
  button.type = 'button';
  return button;
}
