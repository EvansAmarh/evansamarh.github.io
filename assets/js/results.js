// Each example uses the garment, original frames and output frames from one paper figure.
const samples = {
  floral: {item:'Green floral dress', before:'cream dress', after:'green dress with white flowers', figure:8},
  stripes: {item:'Striped skirt', before:'dark pleated skirt', after:'vertically striped skirt', figure:8},
  leopard: {item:'Leopard print dress', before:'gold dress', after:'leopard print dress', figure:7}
};
const dialog = document.getElementById('examples');
const openResults = document.querySelector('.results');
const choices = [...dialog.querySelectorAll('[data-example]')];
function showExample(key) {
  const sample = samples[key];
  const images = [
    ['garment', sample.item], ['input', 'Four frames with the original ' + sample.before],
    ['result', 'The same four poses wearing the ' + sample.after]
  ];
  dialog.querySelectorAll('figure').forEach((figure, i) => {
    const img = new Image(i === 0 ? 354 : 1417, 472);
    img.alt = images[i][1];
    img.src = 'assets/textailor/' + key + '-' + images[i][0] + '.jpg';
    figure.querySelector('img')?.remove();
    figure.append(img);
  });
  choices.forEach(el => el.setAttribute('aria-pressed', String(el.dataset.example === key)));
  const source = dialog.querySelector('.credit a');
  source.textContent = 'TexTailor, Figure ' + sample.figure;
  source.hash = 'A1.F' + sample.figure;
}
if (typeof dialog.showModal === 'function') {
  openResults.hidden = false;
  openResults.addEventListener('click', () => {
    showExample(choices.find(el => el.getAttribute('aria-pressed') === 'true').dataset.example);
    dialog.showModal();
    dialog.scrollTop = 0;
  });
  choices.forEach(el => el.addEventListener('click', () => showExample(el.dataset.example)));
  dialog.querySelector('.close').addEventListener('click', () => dialog.close());
  // Outside the dialog, the document contains no paper images.
  dialog.addEventListener('close', () => {
    dialog.querySelectorAll('figure img').forEach(img => img.remove());
  });
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
}
