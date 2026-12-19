const lab = document.querySelector('#lab');
lab.addEventListener('solved', () => {
  document.querySelector('.reward').hidden = false;
});

// Carry only the campaign label between lessons, never a click ID or user input.
const params = new URLSearchParams(location.search);
if (params.get('utm_source') === 'google' && params.get('utm_medium') === 'cpc' && params.get('utm_campaign') === 'lab') {
  for (const link of document.links) {
    const url = new URL(link.href);
    if (url.hostname === 'apps.apple.com') {
      url.searchParams.set('ct', 'google-lab');
    } else if (url.origin === location.origin && !url.hash) {
      url.search = 'utm_source=google&utm_medium=cpc&utm_campaign=lab';
    } else {
      continue;
    }
    link.href = url.href;
  }
}
