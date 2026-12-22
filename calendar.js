// Add new shows here with ISO timestamps including Ottawa's UTC offset.
// Each show needs title, start, end, venue, image, details and tickets.
// The detail page should remain available after sales close.
const shows = [];
function renderCalendar(now) {
  const upcoming = document.querySelector('#upcoming');
  const bill = document.querySelector('.bill');
  const sorted = [...shows].sort((a,b) => Date.parse(a.start)-Date.parse(b.start));
  const active = sorted.filter(show => Date.parse(show.end) > now);
  const date = show => new Date(show.start).toLocaleString('en-CA', {
    timeZone:'America/Toronto',dateStyle:'long',timeStyle:'short'
  });
  function add(parent, tag, text) {
    const el = document.createElement(tag);
    el.textContent = text;
    parent.append(el);
    return el;
  }
  if (upcoming) {
    for (const show of sorted.reverse()) {
      if (Date.parse(show.end) > now) continue;
      const link = document.createElement('a');
      link.href = show.details;
      const img = add(link,'img','');
      img.src = show.image;
      img.alt = '';
      const copy = add(link,'div','');
      add(copy,'small',date(show));
      add(copy,'h3',show.title);
      copy.append(show.venue);
      document.querySelector('.archive').prepend(link);
    }
  }
  if (!active.length) return;
  const target = upcoming || bill;
  target.replaceChildren();
  for (const show of bill ? active.slice(0,1) : active) {
    if (bill) add(target,'p','Featured event').className = 'upcoming';
    const heading = add(target,bill?'h1':'h3',show.title);
    if (bill) heading.id = 'event-title';
    add(target,'p',date(show)+' · '+show.venue).className = 'welcome';
    const actions = add(target,'div','');
    actions.className = bill?'booking':'actions';
    add(actions,'a','Buy Tickets ↗').href = show.tickets;
    add(actions,'a','Event details →').href = show.details;
    if (!bill) actions.firstChild.className = 'btn primary';
  }
  setTimeout(() => location.reload(),Math.min(2147483647,Math.min(...active.map(s=>Date.parse(s.end)))-now+100));
}
renderCalendar(Date.now());
