// Guide des panneaux : mini-quiz de 5 panneaux, puis carte de fin
// (score, logo, badges des stores) comme l'écran de fin des Reels
document.querySelectorAll('.sign-quiz').forEach(function (quiz) {
  var steps = quiz.querySelectorAll('.sq-step');
  var bar = quiz.querySelector('.progress i');
  var result = quiz.querySelector('.result');
  var score = 0;
  // Même hauteur pour tous les panneaux et la carte de fin : le bloc ne bouge pas
  function fixHeight() {
    var shown = [].filter.call(steps, function (s) { return !s.hidden; })[0];
    var wasDone = quiz.classList.contains('done');
    quiz.style.minHeight = '';
    var max = 0;
    [].slice.call(steps).concat(result).forEach(function (el) {
      [].forEach.call(steps, function (s) { s.hidden = true; });
      result.hidden = true;
      el.hidden = false;
      quiz.classList.toggle('done', el === result);
      max = Math.max(max, quiz.getBoundingClientRect().height);
    });
    [].forEach.call(steps, function (s) { s.hidden = s !== shown; });
    result.hidden = !wasDone;
    quiz.classList.toggle('done', wasDone);
    quiz.style.minHeight = Math.ceil(max) + 'px';
  }
  fixHeight();
  window.addEventListener('resize', fixHeight);
  window.addEventListener('load', fixHeight);
  steps.forEach(function (step, n) {
    var answer = Number(step.dataset.answer);
    var buttons = step.querySelectorAll('button');
    buttons.forEach(function (btn, i) {
      btn.addEventListener('click', function () {
        buttons.forEach(function (b) { b.disabled = true; });
        buttons[answer].classList.add('good');
        if (i === answer) score++; else btn.classList.add('wrong');
        bar.style.width = ((n + 1) / steps.length * 100) + '%';
        // La bonne réponse reste visible un instant, puis le chargement passe par-dessus
        setTimeout(function () { step.querySelector('.next').hidden = false; }, 700);
        setTimeout(function () {
          step.hidden = true;
          if (n + 1 < steps.length) { steps[n + 1].hidden = false; return; }
          result.querySelector('.score span').textContent = score;
          result.hidden = false;
          quiz.classList.add('done');
        }, 1500);
      });
    });
  });
  quiz.querySelector('.again').addEventListener('click', function () {
    score = 0;
    bar.style.width = '0';
    steps.forEach(function (step, n) {
      step.hidden = n > 0;
      step.querySelector('.next').hidden = true;
      step.querySelectorAll('button').forEach(function (b) {
        b.disabled = false; b.classList.remove('good', 'wrong');
      });
    });
    result.hidden = true;
    quiz.classList.remove('done');
  });
});
