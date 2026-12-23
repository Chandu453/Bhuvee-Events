document.querySelectorAll('.showcase').forEach(gallery => {
  const events = gallery.dataset.gallery === 'events';
  const label = events ? 'event' : 'decor';
  const link = gallery.querySelector('a');
  const photos = events
    ? ['event3-a','event2-a','event1-b','event5-a','event1-a']
    : ['peacock-stage','gold-floral','garden-1','housewarming','decor1','seem-1','baby-1','bday-1'];
  const homeDecor = gallery.dataset.gallery === 'decor';
  if (homeDecor) {
    photos.splice(1, 0, 'engagement-ring', 'ota-cover');
    photos.splice(3, 0, 'pooja');
  }
  const recap = link.querySelector("video");
  if (events) {
    photos.splice(1, 0, 'celebrations-live');
    photos.splice(3, 0, 'celebrations-dance');
  }
  if (recap) photos.push("mana-swaram-recap");
  const frames = photos.map((name, i) => {
    if (recap && name === "mana-swaram-recap") return recap;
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
    if (recap && frames[index] === recap) {
      recap.pause();
      if (recap.currentTime) recap.currentTime = 0;
    }
    frames[index].classList.remove('current');
    index = (index + delta + frames.length) % frames.length;
    load(frames[index]);
    frames[index].classList.add('current');
    if (!events && photos[index] === "gold-floral") link.href = "decor.html#gold-floral";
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
    if (recap && frames[index] === recap && !recap.error) {
      if (!running) return recap.pause();
      load(frames[(index + 1) % frames.length]);
      recap.play().catch(error => {
        if (error.name !== 'AbortError' && frames[index] === recap && !recap.error) {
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
      }, events ? 1000 : 2000);
    }
  }
  function step(direction) {
    if (!homeDecor) paused = true;
    move(direction);
  }
  control('Previous ' + label + ' slide','‹', () => step(-1));
  const toggle = control('Pause ' + label + ' slideshow','Ⅱ', () => { paused = !paused; update(); });
  control('Next ' + label + ' slide','›', () => step(1));
  if (recap) {
    recap.onended = () => { if (frames[index] === recap && !paused) move(1); };
    recap.onerror = () => { if (frames[index] === recap) update(); };
  }
  motion.addEventListener('change', () => { paused = motion.matches; update(); });
  document.addEventListener('visibilitychange', update);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  }).observe(gallery);
  update();
});

const highlightVideos = document.querySelectorAll('.event-media video');
if (highlightVideos.length) {
  window.addEventListener('hashchange', () => {
    highlightVideos.forEach(video => { if (!video.getClientRects().length) video.pause(); });
  });
  highlightVideos.forEach(video => video.addEventListener('play', () => {
    highlightVideos.forEach(other => { if (other !== video) other.pause(); });
  }));
}
