document.querySelectorAll('[data-event-checkout]').forEach((link) => {
  link.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey ||
        event.ctrlKey || event.shiftKey || event.altKey ||
        typeof window.TTWidget?.loadEvent !== 'function') {
      return;
    }

    try {
      window.TTWidget.loadEvent('bhuveeevents', 2572436, 'website', 'tickets.bhuveeevents.com');
      event.preventDefault();
    } catch {
      // The link still opens the public ticket page if the widget fails.
    }
  });
});
