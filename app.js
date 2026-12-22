const track = document.querySelector('#menuTrack');
const pages = [...document.querySelectorAll('.menu-page')];
const dots = document.querySelector('#dots');
const count = document.querySelector('#pageCount');
const previous = document.querySelector('#previousButton');
const next = document.querySelector('#nextButton');
const shareButton = document.querySelector('#shareButton');
const toast = document.querySelector('#toast');
let activeIndex = 0;
let toastTimer;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('show'), 2400);
}

function updateControls(index) {
  activeIndex = index;
  count.textContent = `${String(index + 1).padStart(2, '0')} / ${String(pages.length).padStart(2, '0')}`;
  [...dots.children].forEach((dot, dotIndex) => dot.setAttribute('aria-selected', String(dotIndex === index)));
  previous.disabled = index === 0;
  next.disabled = index === pages.length - 1;
}

function goToPage(index) {
  const safeIndex = Math.max(0, Math.min(index, pages.length - 1));
  pages[safeIndex].scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'start' });
  updateControls(safeIndex);
}

pages.forEach((page, index) => {
  const dot = document.createElement('button');
  dot.className = 'dot';
  dot.type = 'button';
  dot.role = 'tab';
  dot.setAttribute('aria-label', `Go to menu page ${index + 1}`);
  dot.setAttribute('aria-selected', String(index === 0));
  dot.addEventListener('click', () => goToPage(index));
  dots.append(dot);
});

const observer = new IntersectionObserver((entries) => {
  const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
  if (visible) updateControls(pages.indexOf(visible.target));
}, { root: track, threshold: [0.55, 0.8] });
pages.forEach((page) => observer.observe(page));

previous.addEventListener('click', () => goToPage(activeIndex - 1));
next.addEventListener('click', () => goToPage(activeIndex + 1));
track.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowRight') goToPage(activeIndex + 1);
  if (event.key === 'ArrowLeft') goToPage(activeIndex - 1);
});

shareButton.addEventListener('click', async () => {
  const shareData = { title: 'Coffee Menu', text: 'Browse the coffee menu.', url: window.location.href };
  try {
    if (navigator.share) {
      await navigator.share(shareData);
    } else if (navigator.clipboard) {
      await navigator.clipboard.writeText(window.location.href);
      showToast('Menu link copied');
    } else {
      showToast(window.location.href);
    }
  } catch (error) {
    if (error.name !== 'AbortError') showToast('You can copy the menu link from your browser');
  }
});

updateControls(0);
