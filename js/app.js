document.addEventListener('DOMContentLoaded', () => {
  const homeMain = document.querySelector('main');
  const homeReviewAnchor = homeMain?.querySelector('.review-section');
  const orderedHomeSections = homeMain
    ? [...homeMain.querySelectorAll('[data-home-order]')]
      .sort((a, b) => Number(a.dataset.homeOrder) - Number(b.dataset.homeOrder))
    : [];

  orderedHomeSections.forEach((section) => {
    if (homeReviewAnchor) homeMain.insertBefore(section, homeReviewAnchor);
  });

  const menuButton = document.querySelector('.menu-button');
  const navigation = document.querySelector('.main-nav');

  document.documentElement.dataset.theme = 'light';

  if (menuButton && navigation) {
    menuButton.addEventListener('click', () => {
      const isOpen = navigation.classList.toggle('open');
      menuButton.setAttribute('aria-expanded', String(isOpen));
      menuButton.textContent = isOpen ? '×' : '☰';
    });

    navigation.addEventListener('click', (event) => {
      if (event.target.closest('a')) {
        navigation.classList.remove('open');
        menuButton.setAttribute('aria-expanded', 'false');
        menuButton.textContent = '☰';
      }
    });
  }

  document.querySelectorAll('a[href$=".html"]').forEach((link) => {
    link.addEventListener('click', (event) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      document.body.classList.add('navigating');
      setTimeout(() => {
        window.location.href = link.href;
      }, 180);
    });
  });

  const particleLayer = document.createElement('div');
  particleLayer.className = 'particle-layer';
  particleLayer.setAttribute('aria-hidden', 'true');
  for (let index = 0; index < 14; index += 1) {
    const particle = document.createElement('span');
    particle.className = 'particle';
    particle.style.setProperty('--x', `${(index * 37) % 100}%`);
    particle.style.setProperty('--delay', `${-(index * 1.7)}s`);
    particle.style.setProperty('--duration', `${18 + (index % 5) * 4}s`);
    particle.style.setProperty('--size', `${7 + (index % 4) * 3}px`);
    particleLayer.appendChild(particle);
  }
  document.body.prepend(particleLayer);

  const ambientScience = document.createElement('div');
  ambientScience.className = 'ambient-science';
  ambientScience.setAttribute('aria-hidden', 'true');
  ambientScience.innerHTML = `
    <svg viewBox="0 0 90 90"><g fill="none" stroke="#49aa80" stroke-width="2"><circle cx="45" cy="45" r="12"/><ellipse cx="45" cy="45" rx="38" ry="16" transform="rotate(22 45 45)"/><ellipse cx="45" cy="45" rx="38" ry="16" transform="rotate(-22 45 45)"/></g><circle cx="70" cy="29" r="5" fill="#3b84b6"/></svg>
    <svg viewBox="0 0 90 90"><g fill="#49aa80"><circle cx="27" cy="45" r="13"/><circle cx="62" cy="29" r="13"/><circle cx="62" cy="61" r="13"/></g><g stroke="#3b84b6" stroke-width="3"><path d="M27 45l35-16M27 45l35 16M62 29v32"/></g></svg>
    <svg viewBox="0 0 90 90"><g fill="none" stroke="#3b84b6" stroke-width="2"><path d="M25 18h38v30l18 28H7l18-28z"/><path d="M20 57h46"/></g><circle cx="43" cy="65" r="6" fill="#49aa80"/></svg>`;
  document.body.prepend(ambientScience);

  const revealItems = document.querySelectorAll('.lesson-card, .content-block, .example-box, .key-idea, .quiz, .study-tip');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('revealed'));
  }

  const completedLessons = new Set(JSON.parse(localStorage.getItem('chemistry-completed') || '[]'));

  const updateProgress = () => {
    const progress = document.querySelector('[data-progress]');
    if (!progress) return;
    const count = completedLessons.size;
    progress.querySelector('[data-progress-count]').textContent = `${count} من 4`;
    progress.querySelector('[data-progress-bar]').style.width = `${count * 25}%`;
    progress.querySelector('[role="progressbar"]').setAttribute('aria-valuenow', String(count));
    progress.querySelector('[data-progress-text]').textContent = count === 4 ? 'أكملت الفصل! رائع.' : `أكملت ${count} من 4 دروس`;
  };
  updateProgress();

  const celebrate = () => {
    const celebration = document.createElement('div');
    celebration.className = 'celebration';
    celebration.setAttribute('aria-hidden', 'true');
    for (let index = 0; index < 28; index += 1) {
      const piece = document.createElement('span');
      piece.style.setProperty('--left', `${Math.random() * 100}%`);
      piece.style.setProperty('--delay', `${Math.random() * .35}s`);
      piece.style.setProperty('--color', ['#087f77', '#e06b55', '#3976b9', '#e2a43a'][index % 4]);
      celebration.appendChild(piece);
    }
    document.body.appendChild(celebration);
    setTimeout(() => celebration.remove(), 2200);
  };

  document.querySelectorAll('[data-quiz]').forEach((quiz) => {
    const submitButton = quiz.querySelector('[data-submit]');
    const result = quiz.querySelector('[data-result]');
    const resetButton = document.createElement('button');
    resetButton.type = 'button';
    resetButton.className = 'quiz-button reset-button';
    resetButton.dataset.reset = '';
    resetButton.textContent = 'إعادة الاختبار';
    resetButton.hidden = true;
    submitButton.insertAdjacentElement('afterend', resetButton);

    resetButton.addEventListener('click', () => {
      quiz.querySelectorAll('input[type="radio"]').forEach((input) => {
        input.checked = false;
      });
      quiz.querySelectorAll('.option').forEach((option) => {
        option.classList.remove('correct', 'wrong');
      });
      result.textContent = '';
      result.className = 'quiz-result';
      resetButton.hidden = true;
      quiz.querySelector('input[type="radio"]')?.focus();
    });

    submitButton.addEventListener('click', () => {
      const questions = [...quiz.querySelectorAll('[data-question]')];
      let score = 0;
      const unansweredQuestions = questions.filter((question) => !question.querySelector('input:checked'));

      quiz.querySelectorAll('.option').forEach((option) => option.classList.remove('correct', 'wrong'));
      result.textContent = '';

      if (unansweredQuestions.length > 0) {
        const countText = unansweredQuestions.length === 1 ? 'سؤال واحد ناقص' : `${unansweredQuestions.length} أسئلة ناقصة`;
        result.textContent = `يوجد ${countText}. أجب عن جميع الأسئلة قبل التصحيح.`;
        result.className = 'quiz-result retry';
        const firstMissing = unansweredQuestions[0];
        firstMissing.scrollIntoView({ behavior: 'smooth', block: 'center' });
        firstMissing.querySelector('input')?.focus({ preventScroll: true });
        return;
      }

      questions.forEach((question) => {
        const selected = question.querySelector('input:checked');
        const correctValue = question.dataset.answer;
        const options = question.querySelectorAll('.option');

        options.forEach((option) => {
          option.classList.remove('correct', 'wrong');
          const input = option.querySelector('input');
          if (input.value === correctValue) option.classList.add('correct');
          if (input === selected && input.value !== correctValue) option.classList.add('wrong');
        });

        if (selected.value === correctValue) score += 1;
      });

      let emoji = '😥';
      if (score === questions.length) emoji = '😄';
      else if (score >= 4) emoji = '😐';

      result.textContent = `${emoji} نتيجتك: ${score} من ${questions.length}`;
      result.className = score === questions.length ? 'quiz-result good' : 'quiz-result retry';
      resetButton.hidden = false;

      if (score === questions.length) {
        const lessonId = quiz.dataset.quiz;
        if (lessonId) {
          completedLessons.add(lessonId);
          localStorage.setItem('chemistry-completed', JSON.stringify([...completedLessons]));
        }
        celebrate();
      }
    });
  });

  document.querySelectorAll('[data-flip-card]').forEach((card) => {
    card.addEventListener('click', () => card.classList.toggle('flipped'));
    card.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        card.classList.toggle('flipped');
      }
    });
  });

  document.querySelectorAll('[data-concept]').forEach((button) => {
    button.addEventListener('click', () => {
      document.querySelectorAll('[data-concept]').forEach((tab) => tab.setAttribute('aria-selected', 'false'));
      button.setAttribute('aria-selected', 'true');
      document.querySelector('[data-concept-heading]').textContent = button.dataset.title;
      document.querySelector('[data-concept-text]').textContent = button.dataset.text;
      document.querySelector('[data-concept-tip]').textContent = button.dataset.tip;
    });
  });

  document.querySelectorAll('[data-formative]').forEach((activity) => {
    const feedback = activity.querySelector('[data-formative-result]');
    activity.querySelectorAll('[data-formative-choice]').forEach((choice) => {
      choice.addEventListener('click', () => {
        activity.querySelectorAll('[data-formative-choice]').forEach((option) => {
          option.classList.remove('selected', 'wrong');
        });
        choice.classList.add('selected');
        if (choice.dataset.correct === 'true') {
          feedback.textContent = 'إجابة ممتازة! ظهور غاز وتغير الحرارة أدلة تدعم حدوث تفاعل كيميائي.';
        } else {
          choice.classList.add('wrong');
          feedback.textContent = 'راجع الأدلة: ظهور غاز وتغير الحرارة يعطيان مؤشراً أقوى على حدوث تفاعل.';
        }
      });
    });
  });

  document.querySelectorAll('[data-assessment]').forEach((assessment) => {
    const submitButton = assessment.querySelector('[data-assessment-submit]');
    const result = assessment.querySelector('[data-assessment-result]');

    submitButton.addEventListener('click', () => {
      const questions = [...assessment.querySelectorAll('[data-question]')];
      let score = 0;
      const unansweredQuestions = questions.filter((question) => !question.querySelector('input:checked'));

      assessment.querySelectorAll('label').forEach((label) => label.classList.remove('correct', 'wrong'));
      result.textContent = '';

      if (unansweredQuestions.length > 0) {
        const countText = unansweredQuestions.length === 1 ? 'سؤال واحد ناقص' : `${unansweredQuestions.length} أسئلة ناقصة`;
        result.textContent = `يوجد ${countText}. أجب عن جميع الأسئلة قبل التصحيح.`;
        result.className = 'assessment-result retry';
        const firstMissing = unansweredQuestions[0];
        firstMissing.scrollIntoView({ behavior: 'smooth', block: 'center' });
        firstMissing.querySelector('input')?.focus({ preventScroll: true });
        return;
      }

      questions.forEach((question) => {
        const selected = question.querySelector('input:checked');
        const correctValue = question.dataset.answer;

        question.querySelectorAll('label').forEach((label) => {
          const input = label.querySelector('input');
          if (input.value === correctValue) label.classList.add('correct');
          if (input === selected && input.value !== correctValue) label.classList.add('wrong');
        });

        if (selected.value === correctValue) score += 1;
      });

      const percentage = Math.round((score / questions.length) * 100);
      result.textContent = `نتيجتك: ${score} من ${questions.length} · ${percentage}%`;
      result.className = percentage >= 80 ? 'assessment-result good' : 'assessment-result retry';
    });
  });
});
