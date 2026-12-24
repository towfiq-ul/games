// "Play a trick": three tricks to finish, by the rules on the How to play page.
// Play goes East, North, West, then you, as in the app. Without JavaScript the section stays hidden.
(function () {
  var section = document.getElementById('trick');
  if (!section) return;

  var ORDER = ['J', '9', 'A', '10', 'K', 'Q', '8', '7'];           // highest first
  var POINTS = { J: 3, 9: 2, A: 1, 10: 1 };
  var SUITS = { S: ['♠', 'spades'], H: ['♥', 'hearts'], D: ['♦', 'diamonds'], C: ['♣', 'clubs'] };
  var NAMES = { J: 'Jack', 9: 'Nine', A: 'Ace', 10: 'Ten', K: 'King', Q: 'Queen', 8: 'Eight', 7: 'Seven' };
  var SEATS = ['east', 'north', 'west', 'you'];

  // table: the cards of East, North and West. best: the most points your team can take.
  var TRICKS = [
    {
      title: 'Follow the suit', table: ['AH', 'KH', '10H'], hand: ['JH', '8H', '9S', 'QD'], best: 5,
      ask: 'East led hearts. You hold hearts, so you must play one. Which?',
      say: {
        JH: 'The Jack is the highest card of its suit. It beats even the Ace.',
        '8H': 'The Eight is low, so East’s Ace wins. Your Jack would have taken it all.'
      }
    },
    {
      title: 'Help your partner', table: ['7S', 'JS', '10S'], hand: ['9S', '8S', 'AC'], best: 6,
      ask: 'North is your partner and has played the Jack of spades. What do you add?',
      say: {
        '9S': 'Nothing beats North’s Jack, so your Nine is safe and its 2 points count for your team.',
        '8S': 'North wins anyway. Your Nine would have been safe too, and worth 2 more.'
      }
    },
    {
      title: 'Ask for the trump', table: ['9C', 'QC', 'AC'], hand: ['7D', 'JS', '10H'], best: 3, trump: 'D',
      ask: 'East led clubs and you have none. Play any card, or ask to see the hidden trump first.',
      shown: 'The trump is diamonds. Now any diamond beats every other suit.',
      say: {
        '7D': 'Your lowest card takes the trick, because it is a trump.',
        JS: 'A Jack of another suit cannot win here, so you gave away 3 points.',
        '10H': 'A Ten of another suit cannot win here, so you gave away a point.'
      },
      unasked: 'Diamonds were the trump all along, but nobody had asked to see it. Ask first, then play it.'
    }
  ];

  var hand = section.querySelector('.hand');
  var title = section.querySelector('.trick-title');
  var status = section.querySelector('.trick-say');
  var ask = section.querySelector('[data-do="ask"]');
  var again = section.querySelector('[data-do="again"]');
  var next = section.querySelector('[data-do="next"]');
  var trump = section.querySelector('.trump');
  var dots = section.querySelectorAll('.trick-dots li');
  var at = 0, asked = false, scores = [];

  function rank(card) { return card.slice(0, -1); }
  function suit(card) { return card.slice(-1); }
  function points(card) { return POINTS[rank(card)] || 0; }
  function name(card) { return NAMES[rank(card)] + ' of ' + SUITS[suit(card)][1]; }
  function count(n) { return n + (n === 1 ? ' point' : ' points'); }
  function total(list) { return list.reduce(function (sum, n) { return sum + n; }, 0); }

  // Which of the four cards wins. The hidden trump has no power.
  function winner(cards, trumpSuit) {
    var power = function (card) {
      if (trumpSuit && suit(card) === trumpSuit) return 200 - ORDER.indexOf(rank(card));
      return suit(card) === suit(cards[0]) ? 100 - ORDER.indexOf(rank(card)) : 0;
    };
    return cards.reduce(function (best, card, i) { return power(card) > power(cards[best]) ? i : best; }, 0);
  }

  function draw(card, tag) {
    var el = document.createElement(tag);
    var red = suit(card) === 'H' || suit(card) === 'D';
    var court = 'JQK'.indexOf(rank(card)) >= 0;
    var sign = SUITS[suit(card)][0] + '\uFE0E';                    // as text, never as an emoji
    el.className = 'tc' + (red ? ' red' : '') + (court ? ' court' : '');
    [['rk', rank(card)], ['st', sign], ['ct', court ? rank(card) : sign], ['pt', points(card) || '']].forEach(function (part) {
      if (part[1] === '') return;
      var span = document.createElement('span');
      span.className = part[0];
      span.textContent = part[1];
      span.setAttribute('aria-hidden', 'true');
      el.appendChild(span);
    });
    var label = name(card) + (points(card) ? ', ' + count(points(card)) : '');
    if (tag === 'button') { el.type = 'button'; } else { el.setAttribute('role', 'img'); }
    el.setAttribute('aria-label', label);
    return el;
  }

  function place(seat, card) {
    var slot = section.querySelector('[data-seat="' + seat + '"] .slot');
    slot.textContent = '';
    if (card) slot.appendChild(draw(card, 'div'));
  }

  function showTrump(trick) {
    trump.hidden = !trick.trump;
    trump.classList.toggle('shown', asked);
    trump.querySelector('b').textContent = asked ? SUITS[trick.trump][0] + '\uFE0E' : '';
    trump.querySelector('span').textContent = asked ? 'Trump: ' + SUITS[trick.trump][1] : 'Hidden trump';
  }

  function deal() {
    var trick = TRICKS[at];
    asked = false;
    title.textContent = trick.title;
    status.textContent = trick.ask;
    section.querySelectorAll('.seat').forEach(function (seat) { seat.classList.remove('won'); });
    SEATS.forEach(function (seat, i) { place(seat, trick.table[i]); });
    showTrump(trick);
    dots.forEach(function (dot, i) {
      if (i === at) dot.setAttribute('aria-current', 'step'); else dot.removeAttribute('aria-current');
    });
    hand.textContent = '';
    trick.hand.forEach(function (card) {
      var button = draw(card, 'button');
      button.addEventListener('click', function () { play(card, button); });
      hand.appendChild(button);
    });
    ask.hidden = !trick.trump;
    again.hidden = next.hidden = true;
  }

  function play(card, button) {
    var trick = TRICKS[at];
    var led = suit(trick.table[0]);
    if (suit(card) !== led && trick.hand.some(function (c) { return suit(c) === led; })) {
      status.textContent = 'Not that one. You still hold ' + SUITS[led][1] + ', so you must follow suit.';
      button.classList.remove('no');
      void button.offsetWidth;                                    // lets the shake start over
      button.classList.add('no');
      return;
    }
    var cards = trick.table.concat(card);
    var seat = SEATS[winner(cards, asked ? trick.trump : null)];
    var worth = total(cards.map(points));
    var ours = seat === 'you' || seat === 'north';
    scores[at] = ours ? worth : 0;

    place('you', card);
    section.querySelector('[data-seat="' + seat + '"]').classList.add('won');
    button.classList.add('gone');
    hand.querySelectorAll('button').forEach(function (b) { b.disabled = true; });
    ask.hidden = true;

    var early = trick.trump && !asked && suit(card) === trick.trump;
    var who = { you: 'You win', north: 'North wins', east: 'East wins', west: 'West wins' }[seat];
    var text = who + ' the trick: ' + count(worth) + (ours ? ' for your team. ' : ' for them. ') + (early ? trick.unasked : trick.say[card]);
    var last = at === TRICKS.length - 1;
    if (last) {
      var most = total(TRICKS.map(function (t) { return t.best; }));
      text += ' Your team took ' + total(scores) + ' of the ' + most + ' points you could win.';
    }
    status.textContent = text;
    again.hidden = scores[at] === trick.best;
    next.hidden = false;
    next.textContent = last ? 'Deal from the start' : 'Next trick';
    (again.hidden ? next : again).focus({ preventScroll: true });
  }

  function restart(index) {
    at = index;
    deal();
    hand.querySelector('button').focus({ preventScroll: true });
  }

  ask.addEventListener('click', function () {
    asked = true;
    ask.hidden = true;
    showTrump(TRICKS[at]);
    status.textContent = TRICKS[at].shown;
    hand.querySelector('button').focus({ preventScroll: true });
  });
  again.addEventListener('click', function () { restart(at); });
  next.addEventListener('click', function () {
    if (at === TRICKS.length - 1) scores = [];
    restart((at + 1) % TRICKS.length);
  });

  deal();
  section.hidden = false;
  // The section was hidden when the browser looked for a #trick link.
  if (location.hash === '#trick') section.scrollIntoView();
  document.querySelectorAll('[data-needs="trick"]').forEach(function (el) { el.hidden = false; });
  document.querySelectorAll('[data-without="trick"]').forEach(function (el) { el.hidden = true; });
})();
