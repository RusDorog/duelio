import './styles/main.css';
import en from './locales/en.js';
import ru from './locales/ru.js';

const translations = { en, ru };
let language = localStorage.getItem('duelio-language') || 'en';
let view = 'home';
let playerScore = 0, computerScore = 0, draws = 0, lastRound = null;
const moves = ['rock', 'paper', 'scissors'];
const icons = { rock: '✊', paper: '✋', scissors: '✌️' };

function outcome(player, cpu) {
  if (player === cpu) return 'draw';
  return ((player === 'rock' && cpu === 'scissors') ||
    (player === 'paper' && cpu === 'rock') ||
    (player === 'scissors' && cpu === 'paper')) ? 'win' : 'lose';
}

function render() {
  const t = translations[language] || en;
  document.documentElement.lang = language;
  document.title = `${t.brand} — ${language === 'ru' ? 'Играй где угодно' : 'Play anywhere'}`;
  document.querySelector('#app').innerHTML = `
    <div class="page-shell">
      <header class="topbar">
        <a class="wordmark" href="#home" data-home aria-label="Duelio home"><span class="brand-mark">D</span><span>${t.brand}</span></a>
        <div class="topbar-actions">
          <span class="status-pill"><span class="status-dot"></span> ${language === 'ru' ? 'Ранний доступ' : 'Early access'}</span>
          <div class="language-switch" aria-label="Language selector">
            <button class="language-button ${language === 'en' ? 'active' : ''}" data-language="en" aria-pressed="${language === 'en'}">EN</button>
            <button class="language-button ${language === 'ru' ? 'active' : ''}" data-language="ru" aria-pressed="${language === 'ru'}">RU</button>
          </div>
        </div>
      </header>
      <main id="home">${view === 'home' ? home(t) : game()}</main>
      <footer>${t.footer}</footer>
    </div>`;
  document.querySelectorAll('[data-language]').forEach(b => b.addEventListener('click', () => {
    language = b.dataset.language; localStorage.setItem('duelio-language', language); render();
  }));
  document.querySelectorAll('[data-home]').forEach(b => b.addEventListener('click', e => {
    e.preventDefault(); view = 'home'; render();
  }));
  document.querySelectorAll('[data-play-rps]').forEach(b => b.addEventListener('click', () => {
    view = 'rps'; render();
  }));
  document.querySelectorAll('[data-move]').forEach(b => b.addEventListener('click', () => play(b.dataset.move)));
  document.querySelectorAll('[data-reset]').forEach(b => b.addEventListener('click', reset));
}

function home(t) {
  return `
    <section class="hero">
      <div class="hero-copy"><span class="eyebrow">${t.eyebrow}</span>
        <h1>${t.heading.replace('\\n', '<br>')}</h1><p>${t.intro}</p>
        <a class="primary-button" href="#games">${t.choose}<span aria-hidden="true">↗</span></a>
      </div>
      <div class="hero-art" aria-hidden="true"><div class="orb orb-one"></div><div class="orb orb-two"></div>
        <div class="floating-tile tile-one">✊</div><div class="floating-tile tile-two">✋</div>
        <div class="floating-tile tile-three">✌️</div><div class="hero-ring"></div></div>
    </section>
    <section class="games-section" id="games">
      <div class="section-heading"><div><span class="eyebrow">${t.quick}</span><h2>${t.choose}</h2></div></div>
      <div class="games-grid">
        <article class="game-card game-rps"><div class="game-card-art"><span>✊</span><span>✋</span><span>✌️</span></div>
          <div class="game-card-content"><span class="game-category">${language === 'ru' ? 'БЫСТРАЯ ИГРА' : 'QUICK GAME'}</span>
            <h3>${t.rps}</h3><p>${t.rpsDescription}</p>
            <button class="text-button" data-play-rps>${language === 'ru' ? 'Играть' : 'Play'} <span>→</span></button>
          </div></article>
        <article class="game-card game-ttt"><div class="game-card-art ttt-art"><span>×</span><span>○</span><span>×</span></div>
          <div class="game-card-content"><span class="game-category">${language === 'ru' ? 'СКОРО' : 'COMING SOON'}</span>
            <h3>${t.ttt}</h3><p>${t.tttDescription}</p><span class="coming-soon">${t.soon}</span>
          </div></article>
      </div>
    </section>`;
}

function game() {
  const ru = language === 'ru';
  const s = ru ? {
    title:'Камень, ножницы, бумага', sub:'Сыграй короткий матч против компьютера.',
    you:'Ты', cpu:'Компьютер', wins:'Победы', losses:'Поражения', draws:'Ничьи',
    choose:'Сделай свой ход', rock:'Камень', paper:'Бумага', scissors:'Ножницы',
    reset:'Сбросить счёт', back:'← Все игры', win:'Ты выиграл раунд!',
    lose:'Компьютер выиграл раунд', draw:'Ничья!', waiting:'Выбери один из трёх вариантов, чтобы начать.'
  } : {
    title:'Rock Paper Scissors', sub:'Play a quick match against the computer.',
    you:'You', cpu:'Computer', wins:'Wins', losses:'Losses', draws:'Draws',
    choose:'Make your move', rock:'Rock', paper:'Paper', scissors:'Scissors',
    reset:'Reset score', back:'← All games', win:'You won the round!',
    lose:'Computer won the round', draw:'It’s a draw!', waiting:'Choose one of the three moves to start.'
  };
  const showdown = lastRound ? `<div class="round-showdown">
    <div class="round-player"><span class="round-icon">${icons[lastRound.player]}</span><strong>${s.you}</strong><small>${s[lastRound.player]}</small></div>
    <span class="versus">VS</span>
    <div class="round-player"><span class="round-icon">${icons[lastRound.cpu]}</span><strong>${s.cpu}</strong><small>${s[lastRound.cpu]}</small></div>
  </div>` : '';
  return `<section class="game-page">
    <button class="back-button" data-home>${s.back}</button>
    <div class="game-heading"><span class="eyebrow">DUELIO · ${ru ? 'МИНИ-ИГРА' : 'MINI GAME'}</span><h1>${s.title}</h1><p>${s.sub}</p></div>
    <div class="scoreboard">
      <div class="score-card"><span>${s.you}</span><strong>${playerScore}</strong><small>${s.wins}</small></div>
      <div class="score-card"><span>${s.cpu}</span><strong>${computerScore}</strong><small>${s.losses}</small></div>
      <div class="score-card"><span>${s.draws}</span><strong>${draws}</strong><small>—</small></div>
    </div>
    <div class="play-panel"><div class="result-message ${lastRound ? lastRound.result : ''}" aria-live="polite">${lastRound ? s[lastRound.result] : s.waiting}</div>
      ${showdown}<h2>${s.choose}</h2>
      <div class="choice-grid">${moves.map(m => `<button class="choice-button" data-move="${m}" aria-label="${s[m]}"><span>${icons[m]}</span><small>${s[m]}</small></button>`).join('')}</div>
      <div class="round-actions"><button class="primary-button" data-reset>${s.reset}</button></div>
    </div></section>`;
}

function play(player) {
  const cpu = moves[Math.floor(Math.random() * moves.length)];
  const result = outcome(player, cpu);
  if (result === 'win') playerScore++;
  else if (result === 'lose') computerScore++;
  else draws++;
  lastRound = { player, cpu, result };
  render();
}
function reset() { playerScore = 0; computerScore = 0; draws = 0; lastRound = null; render(); }
render();
