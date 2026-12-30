let timer;
export function toast(message) {
  let node = document.querySelector('.toast-message');
  if (!node) { node = document.createElement('div'); node.className = 'toast-message'; document.body.appendChild(node); }
  node.textContent = message; node.classList.add('toast-visible'); clearTimeout(timer); timer = setTimeout(() => node.classList.remove('toast-visible'), 2800);
}
