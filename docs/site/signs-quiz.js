// Guide des panneaux : mini-quiz de 5 panneaux, puis score et badges de l'appli
document.querySelectorAll('.sign-quiz').forEach(function (quiz) {
  var steps = quiz.querySelectorAll('.sq-step');
  var bar = quiz.querySelector('.progress i');
  var result = quiz.querySelector('.result');
  var score = 0;
  steps.forEach(function (step, n) {
    var answer = Number(step.dataset.answer);
    var buttons = step.querySelectorAll('button');
    buttons.forEach(function (btn, i) {
      btn.addEventListener('click', function () {
        buttons.forEach(function (b) { b.disabled = true; });
        buttons[answer].classList.add('good');
        if (i === answer) score++; else btn.classList.add('wrong');
        bar.style.width = ((n + 1) / steps.length * 100) + '%';
        setTimeout(function () {
          step.hidden = true;
          if (n + 1 < steps.length) { steps[n + 1].hidden = false; return; }
          result.querySelector('.score span').textContent = score;
          result.hidden = false;
        }, 1100);
      });
    });
  });
});
