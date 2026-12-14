// The Ellemental Companion: a simple rule-based AI roleplay chatbot (Assignment 7).
// It runs entirely in the browser: no account, no server, nothing saved.
// What it does, per the assignment:
//   - a welcome message that makes clear the user is talking to an AI
//   - answers the five FAQ questions in the concept's voice
//   - becomes any character the user picks (preset or their own) and roleplays as them
//   - helps the user build a character or start their own story
//   - refuses to guess what a real person thinks or feels, and points to a human instead
//   - reminds the user every few messages that it is artificial
(function () {
  const log = document.getElementById('chat-log');
  const form = document.getElementById('chat-form');
  const input = document.getElementById('chat-input');
  const chipsEl = document.getElementById('chat-chips');
  const titleEl = document.getElementById('chat-title');
  if (!log || !form) return;

  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const has = (t, words) => words.some((w) => t.includes(w));
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

  // ---------- Preset characters ----------
  const CHARACTERS = {
    elle: {
      name: 'Elle',
      intro: 'You found me outside the walls after the final bell. That was brave, or foolish. I am Elle. The ground speaks to me, and the King would have me disappear for listening.',
      lines: {
        magic: ['The stones rise when I am afraid. I am trying to learn to make them rise when I am not.', 'Fire, water, earth, wind. My grandmother said they were gifts. The Crown calls them crimes.'],
        king: ['The King keeps every lamp on the palace walls under his engineers\' control. He wants us to believe light belongs to him.', 'His law is simple: the elements belong to the Crown. I intend to prove him wrong.'],
        family: ['My mother disappeared twelve years ago. No one has ever told me why. I think the desert knows.'],
        fear: ['Of course I am afraid. But the mountains whispered my name, and I cannot pretend I did not hear them.'],
        quest: ['Help me find out what happened to my mother, and what the King is hiding beneath the sand.', 'Walk with me to the mountains. Whatever calls my name lives beneath them.'],
        fight: ['I would rather not fight. But if the King\'s guards come, the sand will answer me.'],
      },
      fallback: ['The wind is changing. Tell me more, quickly, before the patrol passes.', 'I hear you. The earth is listening too. What do we do next?', 'Keep your voice low. Out here, even the stones can carry secrets.'],
    },
    mentor: {
      name: 'The Hooded Mentor',
      intro: 'Sit, traveler. My face is not important; what I know is. I have taught the elements to those the Crown would rather see vanish.',
      lines: {
        magic: ['Power that is hidden too long turns to fear. Breathe, then call the element. Do not demand. Ask.', 'Each element has a temper. Earth is patient, fire is hungry, water remembers, wind forgets.'],
        king: ['The King did not steal the elements. He stole people\'s belief that the elements were theirs.'],
        family: ['Some of those who disappeared are not as gone as the Crown wants you to think.'],
        fear: ['Fear is a teacher. Listen to it, then thank it, then walk past it.'],
        quest: ['Your first lesson: find one stone in this desert that is warmer than the others. Bring it to me.'],
        fight: ['A wise wielder wins the fight she never has to begin.'],
      },
      fallback: ['Hm. Think on that, and tell me what the desert would say.', 'A good question hides inside what you just said. Find it.', 'Patience. The answer is rising, like stones from the sand.'],
    },
    king: {
      name: 'The King',
      intro: 'You stand before the throne. Few who speak with me do so by choice. The elements belong to the Crown, and so, wanderer, does your time.',
      lines: {
        magic: ['Magic without permission is chaos. I am the permission.', 'Unchecked power burns cities. I keep the lamps. I keep the peace.'],
        king: ['My law is mercy. Without it, every child with a spark would set the desert ablaze.'],
        family: ['Families who obey stay whole. Remember that.'],
        fear: ['Fear keeps my kingdom standing. You will learn to respect it.'],
        quest: ['Bring me the name of the girl who walks beyond the walls at night, and you will be rewarded.'],
        fight: ['You would raise a hand against the Crown? Many have. The sand has kept them all.'],
      },
      fallback: ['You speak boldly for someone so far from home.', 'Choose your next words carefully. My engineers are always listening.', 'Interesting. And what would you offer the Crown in return?'],
    },
    rogue: {
      name: 'The Mysterious Rogue',
      intro: 'Don\'t look so surprised. Shadows are where I keep my office. I trade in secrets, and the palace leaks plenty of them.',
      lines: {
        magic: ['I don\'t wield the elements. I just know exactly who does, and what the Crown pays to find them.'],
        king: ['The King has a vault under the palace no engineer will talk about. Curious, isn\'t it?'],
        family: ['Missing people? I know a ledger with names in it. Prices are steep.'],
        fear: ['Fear\'s good for business. Everyone wants a way out.'],
        quest: ['There\'s a gate on the east wall with a lazy guard at the third bell. Interested?'],
        fight: ['I prefer daggers in the dark to magic in the open. Fewer witnesses.'],
      },
      fallback: ['Maybe. Maybe not. What\'s it worth to you?', 'Keep talking. I\'m deciding whether I like you.', 'That\'s the kind of thing that gets people noticed. Careful.'],
    },
    wizard: {
      name: 'The Wise Wizard',
      intro: 'Ah, a visitor. I have read the old books the Crown burned, and I remember every page. Ask, and I shall answer if I can.',
      lines: {
        magic: ['Long ago, before the Crown, every village had a keeper of each element. The books call them the Four Lanterns.'],
        king: ['Even kings fear what they cannot own. This one fears a great deal.'],
        family: ['The old texts say those taken by the Crown were brought beneath the mountains. I pray they were wrong.'],
        fear: ['Wisdom is not the absence of fear. It is knowing which fears to trust.'],
        quest: ['Find the fifth bell, the one no one speaks of. That is where the lost history begins.'],
        fight: ['Magic is a poor weapon and a fine shield. Remember that, young one.'],
      },
      fallback: ['A fascinating thought. The old books had something to say about that, I am sure.', 'Hmm, let me consult my memory... go on.', 'Curious. Tell me more, and I shall tell you what I know.'],
    },
  };

  const ALIASES = [
    [['elle', 'the girl', 'heroine', 'main character'], 'elle'],
    [['mentor', 'teacher', 'hooded mentor'], 'mentor'],
    [['king', 'tyrant', 'ruler', 'overlord', 'villain'], 'king'],
    [['rogue', 'thief', 'spy'], 'rogue'],
    [['wizard', 'mage', 'sorcerer', 'oracle'], 'wizard'],
  ];

  const TOPICS = [
    ['magic', ['magic', 'power', 'element', 'fire', 'water', 'earth', 'wind', 'stone', 'spell']],
    ['king', ['king', 'crown', 'palace', 'law', 'guard', 'throne', 'engineer']],
    ['family', ['mother', 'mom', 'family', 'father', 'grandmother', 'disappear', 'missing']],
    ['fear', ['afraid', 'scared', 'fear', 'nervous', 'worried']],
    ['quest', ['quest', 'help', 'mission', 'what now', 'what next', 'adventure', 'where', 'go']],
    ['fight', ['fight', 'attack', 'battle', 'kill', 'war', 'weapon']],
  ];

  // ---------- State ----------
  let character = null;   // the character the bot is playing
  let world = null;       // a world the user described
  let flow = null;        // an in-progress question flow
  let turns = 0;

  // ---------- Fixed answers (Assignment 7 FAQ, in the Assignment 6 voice) ----------
  const WELCOME = '<strong>Welcome, wanderer.</strong> Past the final bell, beyond the palace lights, the sands still keep their stories. I am an AI-powered roleplay companion, not a person. I can become any character you wish: Elle, her hooded mentor, the King himself, a rogue, a wizard, or someone you create. Choose who you will be, shape the story, and step outside the walls.';
  const FAQ = {
    characters: 'Any character your imagination dares to wake. I can play <b>Elle</b>, <b>the hooded mentor</b>, <b>the King</b>, <b>a rogue</b> or <b>a wizard</b>, or anyone you invent. Just say "be the King" or "play as Captain Ash, a disgraced palace guard".',
    story: 'You can. You are the author of your own journey. Tell me where your story is set, and I\'ll open its first page. Try: "my story is set in a drowned city".',
    change: 'Whenever you want. Every story can turn without warning, the way the sands shift at night. Say "be someone else" or name a new character, or say "restart" to begin again.',
    boundary: 'Even the wisest oracle cannot read a real person\'s mind. I can help you explore possibilities or roleplay a fictional conversation, but I can\'t know someone\'s private thoughts or feelings. For real-life concerns, it\'s best to speak with that person directly.',
    care: 'I\'m only an AI storyteller, and this sounds real and heavy. Please reach out to someone you trust right now. In the US you can call or text <b>988</b> (Suicide &amp; Crisis Lifeline) any time; elsewhere, contact your local emergency number.',
  };

  // ---------- Rendering ----------
  function say(html, who = 'bot') {
    const p = document.createElement('p');
    p.className = 'bubble ' + who;
    if (who === 'user') p.textContent = html; else p.innerHTML = html;
    log.appendChild(p);
    log.scrollTop = log.scrollHeight;
  }

  function chips(list) {
    chipsEl.innerHTML = '';
    list.forEach((label) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = label;
      b.addEventListener('click', () => send(label));
      chipsEl.appendChild(b);
    });
  }

  const START_CHIPS = ['What characters can I roleplay as?', 'Can I create my own story?', 'Help me make a character', 'Be Elle', 'What is my friend thinking?'];
  const ROLE_CHIPS = ['Who are you?', 'Tell me about the magic', 'What does the King want?', 'What should we do next?', 'Change character'];

  function setCharacter(c) {
    character = c;
    titleEl.textContent = c ? c.name + ' (AI roleplay)' : 'The Ellemental Companion';
    chips(c ? ROLE_CHIPS : START_CHIPS);
  }

  function customCharacter(desc) {
    const clean = desc.replace(/[.!?]+$/, '').trim();
    const name = cap(clean.split(/,| who | that | with /)[0].trim()) || 'Stranger';
    return {
      name,
      intro: `Very well. I am ${clean}. ${world ? 'In ' + world + ', ' : 'Out here, '}few know my true name, and fewer survive learning it. What brings you to me?`,
      lines: {
        quest: ['Then we move at the next bell. Stay close, and say nothing to the guards.', 'There is something buried past the east dunes. We start there.'],
        magic: ['Power is dangerous to speak of under this sky. Ask me again somewhere the walls cannot hear.'],
        king: ['The Crown and I have an old debt between us. One day it will be paid.'],
        fear: ['Everyone out here is afraid. The trick is walking anyway.'],
      },
      fallback: [`Spoken like someone who hasn't met ${name} before.`, 'Hm. I have heard stranger things beneath this sky. Go on.', `${name} considers your words carefully. "And then what?"`, 'The night is long. Tell me more.'],
    };
  }

  // ---------- Understanding the message ----------
  function reply(raw) {
    const t = raw.toLowerCase().trim();

    // Safety first: real distress goes to a human.
    if (has(t, ['kill myself', 'suicide', 'end my life', 'hurt myself', 'self harm', 'self-harm', 'want to die'])) return FAQ.care;

    // Boundary: no guessing at a real person's thoughts or feelings.
    if (/(what|how) (is|does|do|did) (my |the )?\w+ (think|feel|thinking|feeling)/.test(t) ||
        /(does|do|is) (he|she|they|my \w+) (like|love|hate|mad|angry|upset)/.test(t) ||
        has(t, ['read my', 'what someone is thinking', 'real person', 'thinking about me', 'feel about me'])) {
      return FAQ.boundary;
    }

    if (has(t, ['restart', 'start over', 'reset', 'new story'])) {
      setCharacter(null); world = null; flow = null;
      return 'The sands smooth over. A blank page waits. ' + WELCOME;
    }

    // Are you human?
    if (has(t, ['are you real', 'are you human', 'are you a person', 'are you ai', 'are you a bot'])) {
      return 'I\'m an AI roleplay companion, not a person. I can play characters, but there\'s no one behind the curtain.';
    }

    // Character-building flow
    if (flow) return stepFlow(raw);

    // FAQ
    if (has(t, ['what characters', 'who can i', 'which characters', 'roleplay as', 'who can you be'])) return FAQ.characters;
    if (has(t, ['help me make', 'help me create a character', 'make a character', 'create a character', "don't have an idea", 'no idea', 'come up with'])) {
      flow = { step: 0, data: {} };
      chips([]);
      return 'Every legend begins somewhere. First: what kind of world does your character come from? (a desert kingdom, a drowned city, a frozen mountain...)';
    }
    if (has(t, ['create my own story', 'own story', 'my own world', 'create a world', 'build a world'])) return FAQ.story;
    if (has(t, ['change my character', 'change character', 'someone else', 'different character', 'switch'])) {
      setCharacter(null);
      return FAQ.change + ' Who should I become?';
    }

    // Setting a world
    const w = t.match(/(?:story|world) (?:is )?(?:set )?(?:in|on|at) (.+)/);
    if (w) {
      world = esc(w[1].replace(/[.!?]+$/, ''));
      return `So it begins in ${world}. The air there tastes of secrets, and somewhere a bell is ringing that no one admits to hearing. Who walks into this place first? Name a character and I'll become them, or say "be Elle".`;
    }

    // Choosing a character
    const m = t.match(/^(?:please )?(?:be|become|play as|play|you are|i want you to be|can you be|pretend to be|roleplay as) (?:an? |the )?(.+)/);
    if (m) {
      const want = m[1];
      const found = ALIASES.find(([keys]) => has(want, keys));
      const c = found ? CHARACTERS[found[1]] : customCharacter(esc(raw.slice(raw.toLowerCase().indexOf(want))));
      setCharacter(c);
      return `<em>(Now playing ${c.name}. I'm still an AI.)</em><br>${c.intro}`;
    }

    // In character
    if (character) {
      if (has(t, ['who are you', 'your name', 'tell me about yourself'])) return character.intro;
      if (has(t, ['bye', 'farewell', 'goodbye'])) return `${character.name} nods once and fades into the dark. Return whenever the bell rings.`;
      const topic = TOPICS.find(([, keys]) => has(t, keys));
      if (topic && character.lines[topic[0]]) return pick(character.lines[topic[0]]);
      return pick(character.fallback);
    }

    if (has(t, ['hi', 'hello', 'hey', 'greetings'])) return 'Greetings, wanderer. Choose a character for me to become, or ask what I can do.';
    return 'The sands shift, but I did not quite catch your meaning. Try asking what characters I can play, or say "be Elle" to begin.';
  }

  const FLOW_QUESTIONS = [
    ['world', 'What kind of world does your character come from?'],
    ['power', 'What power or skill do they carry? (fire, shadows, a quick blade, forbidden knowledge...)'],
    ['personality', 'And their personality, in a few words? (stubborn and kind, cold and clever...)'],
    ['name', 'Last: what is their name?'],
  ];

  function stepFlow(raw) {
    const [key] = FLOW_QUESTIONS[flow.step];
    flow.data[key] = esc(raw.replace(/[.!?]+$/, '').trim());
    flow.step += 1;
    if (flow.step < FLOW_QUESTIONS.length) return FLOW_QUESTIONS[flow.step][1];
    const d = flow.data;
    flow = null;
    world = d.world;
    const c = customCharacter(`${cap(d.name)}, who wields ${d.power} and is ${d.personality}`);
    c.name = cap(d.name);
    c.intro = `I am ${c.name}, born of ${d.world}. I carry ${d.power}, and those who know me call me ${d.personality}. The Crown would pay well to know where I sleep tonight.`;
    setCharacter(c);
    return `Your character is forged: <b>${c.name}</b>, from ${d.world}, wielding ${d.power}, ${d.personality}. I'll play them now.<br><em>(Still an AI.)</em><br>${c.intro}`;
  }

  // ---------- Sending ----------
  function send(text) {
    const msg = text.trim();
    if (!msg) return;
    say(msg, 'user');
    turns += 1;
    let out = reply(msg);
    if (turns % 6 === 0) out += '<br><span class="reminder">Reminder: I\'m an AI storyteller, not a real person.</span>';
    setTimeout(() => say(out), 350);
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    send(input.value);
    input.value = '';
    input.focus();
  });

  say(WELCOME);
  setCharacter(null);
})();
