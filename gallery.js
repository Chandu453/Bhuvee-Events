document.querySelectorAll('.showcase').forEach(gallery => {
  const events = gallery.dataset.gallery === 'events';
  const label = events ? 'event' : 'decor';
  const link = gallery.querySelector('a');
  const photos = events
    ? ['group-photo','event3-a','event2-a','event1-b','event5-a','event1-a']
    : ['peacock-stage','gold-floral','garden-1','housewarming','decor1','seem-1','baby-1','bday-1'];
  const homeDecor = gallery.dataset.gallery === 'decor';
  if (homeDecor) {
    photos.splice(1, 0, 'engagement-ring', 'ota-cover');
    photos.splice(3, 0, 'pooja');
  }
  const intro = link.querySelector("video");
  if (intro) photos.unshift("mana-swaram-recap");
  const frames = photos.map((name, i) => {
    if (intro && !i) return intro;
    const img = i ? new Image() : link.querySelector('img');
    img.alt = '';
    img.classList.add('gallery-photo');
    if (i) {
      img.dataset.src = 'media/photos/' + name + '.jpg';
      link.insertBefore(img, link.lastElementChild);
    }
    img.classList.toggle('current', !i);
    return img;
  });
  let index = 0;
  let timer;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = motion.matches;
  let visible = false;
  function load(frame) {
    if (!frame.src) frame.src = frame.dataset.src;
  }
  function move(delta) {
    if (intro && index === 0) {
      intro.pause();
      if (intro.currentTime) intro.currentTime = 0;
    }
    frames[index].classList.remove('current');
    index = (index + delta + frames.length) % frames.length;
    load(frames[index]);
    frames[index].classList.add('current');
    if (!events && photos[index] === 'gold-floral') link.href = 'decor.html#gold-floral';
    else if (!homeDecor && !events) link.href = '#decor';
    else if (homeDecor) link.href = photos[index] === 'engagement-ring' ? 'decor.html#engagement' : 'decor.html';
    update();
  }
  function control(label, text, action) {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', label);
    button.textContent = text;
    button.onclick = action;
    gallery.append(button);
    return button;
  }
  function update() {
    link.style.setProperty('--gallery-photo', 'url("' + (frames[index].poster || frames[index].src) + '")');
    clearTimeout(timer);
    toggle.textContent = paused ? '▶' : 'Ⅱ';
    toggle.setAttribute('aria-label', (paused ? 'Play' : 'Pause') + ' ' + label + ' slideshow');
    const running = !paused && visible && !document.hidden;
    if (intro && index === 0 && !intro.error) {
      if (!running) return intro.pause();
      load(frames[1]);
      intro.play().catch(error => {
        if (error.name !== 'AbortError' && index === 0 && !intro.error) {
          paused = true;
          update();
        }
      });
      return;
    }
    if (running) {
      timer = setTimeout(() => {
        load(frames[(index + 1) % frames.length]);
        timer = setTimeout(() => move(1), 2500);
      }, 2000);
    }
  }
  function step(direction) {
    if (!homeDecor) paused = true;
    move(direction);
  }
  control('Previous ' + label + ' slide','‹', () => step(-1));
  const toggle = control('Pause ' + label + ' slideshow','Ⅱ', () => { paused = !paused; update(); });
  control('Next ' + label + ' slide','›', () => step(1));
  if (intro) {
    intro.onended = () => { if (index === 0 && !paused) move(1); };
    intro.onerror = () => { if (index === 0) update(); };
  }
  motion.addEventListener('change', () => { paused = motion.matches; update(); });
  document.addEventListener('visibilitychange', update);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  }).observe(gallery);
  update();
});
