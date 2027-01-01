// The ONE file to change for every update: raise "version" and add a note at the TOP of the list. "main" is the one line people see first.
// People see the newest note when an update is ready, and the whole list under Help > What's new.
self.APP = {
  id: 'jam-jar-tumble',
  name: 'Jam Jar Tumble',
  version: '1.9.0',
  url: 'https://jimperry-panda2770.github.io/jam-jar-tumble/',
  // The address of the App Feedback script. It adds feedback and votes, and gives back only the ideas chosen for the voting list.
  inbox: 'https://script.google.com/macros/s/AKfycbxWFeZYZ_jLXmRfDBljal0DpfrA0Yle0DkfC4VlBH9cVe7kCep90bylw1IdiAhgvQhCvg/exec',
  // The page that lists all the apps. The menu and About this app link to it.
  more: 'https://jimperry-panda2770.github.io/app-list/',
  // Words beside the box in Feedback that adds the score, level and settings.
  contextLabel: 'Include what I was playing',
  // The game never shows a name, a place or anything people type, so the picture for feedback shows everything.
  pictures: 'open',
  qr: 'qr.svg',
  // A card in front of the jar can be read aloud by itself.
  readBox: '.card',
  notes: [
    { version: '1.9.0', date: 'January 1, 2027', main: 'The walkthrough now works the same way as in our other apps.', items: [
      'The walkthrough slides up like the other menus. Back, the step number and Next stay at the bottom.',
      'Steps about Left, Right and Turn show a picture of those buttons.',
      'Your phone’s Back button closes the walkthrough. Use its own Back to go back a step.'
    ] },
    { version: '1.8.0', date: 'January 1, 2027', main: 'The walkthrough is easier to follow, and short messages close with a tap.', items: [
      'The walkthrough shows which step you’re on, such as 3 of 6. Back and Next stay in the same place, and the X closes it.',
      'Read aloud and Feedback are both inside the walkthrough now.',
      'The last button is Finish. It takes you back to the start card, so you can pick a speed first.',
      'Tap a short message to close it, or have it read aloud. It shows over the score, so it never covers the buttons.',
      'In Help, the walkthrough button is now called Show me around.',
      'The picture you can add to feedback shows theme colors and checkboxes.'
    ] },
    { version: '1.7.0', date: 'December 30, 2026', main: 'You can hold to use a special, so it doesn’t happen by accident.', items: [
      'Open Settings, then Specials, and choose Tap or Hold. It stays on Tap until you change it.',
      'With Hold, keep your finger on a bomb, zigzag or paint until the ring fills. Slide away or let go early to cancel.',
      'With Hold, a quick tap on a special turns the falling piece instead.'
    ] },
    { version: '1.6.0', date: 'December 30, 2026', main: 'Your phone’s Back button works, and Feedback can show what you were playing.', items: [
      'Your phone’s Back button pauses the game, or closes what’s open. When the game is paused, press it twice to leave.',
      'Menus and messages can be System, Light or Dark, in Settings under Colors. System matches your phone, so menus may look darker than before. The jar keeps its own colors.',
      'Feedback is on every screen and menu. You can send another without starting over.',
      'Feedback can say what you were playing, and include a picture of the jar. You see both first, and the picture goes only if you tick its box.',
      'The search box in Help works now.',
      'The five rating stars always stay on one row.',
      'Reading aloud uses only voices stored on your phone. If it has none, the button is hidden.'
    ] },
    { version: '1.5.0', date: 'December 30, 2026', main: 'Vote on what comes next.', items: [
      'Vote on ideas, under More: give a thumbs up or a thumbs down to ideas for the game. You have only a few thumbs up, so pick the ones you want most.',
      'The same screen shows what’s planned and what’s already here. The list can change every Sunday.',
      'Votes send your thumbs and a random number for your phone, so each phone counts once. No name or email.'
    ] },
    { version: '1.4.0', date: 'December 29, 2026', main: 'Feedback has a plain Comment choice.', items: [
      'Under Feedback, choose Comment when it isn’t an idea, a problem or a question.'
    ] },
    { version: '1.3.2', date: 'December 29, 2026', main: 'Easier on your battery, and a warning if your phone can’t save.', items: [
      'The game rests while it’s paused or on the start screen, so it uses less battery.',
      'A warning shows if your phone can’t save. Before, you weren’t told.',
      'If a save is ever damaged, a copy is put aside and a message tells you.',
      'The feedback screen and Help now say that feedback includes a random number for your phone. It always did, and it isn’t your name or email.'
    ] },
    { version: '1.3.1', date: 'December 26, 2026', main: 'A clear message shows while the app is working.', items: [
      'Sending feedback and checking for updates show a message until they’re finished.',
      'A message covers the screen until it’s finished, so an extra tap can’t do anything by mistake. Then it tells you what happened.'
    ] },
    { version: '1.3.0', date: 'December 26, 2026', main: 'A Relaxed speed for a calmer game.', items: [
      'Choose Relaxed or Normal on the start screen, when you pause, or in Settings. Relaxed drops pieces more slowly and never gets very fast.',
      'Relaxed also gives you longer to slide a piece after it lands.',
      'Feeling rushed? Switch to Relaxed in the middle of a jar.',
      'Each speed keeps its own best score. The best score you have now is your Normal one.',
      'At either speed, swipe down to land a piece right away.',
      'More of our apps is now its own choice in the menu. It opens the list of all our apps.',
      'Credits is now called About this app. It still shows who made it.'
    ] },
    { version: '1.2.1', date: 'December 26, 2026', main: 'A clearer read aloud button.', items: [
      'The read aloud button is now a letter A with sound waves, so it doesn\u2019t look like a volume switch.'
    ] },
    { version: '1.2.0', date: 'December 26, 2026', main: 'Six kitchen themes, sharing, backups and star ratings.', items: [
      'Six themes for the kitchen, tablecloth and buttons: Picnic, Berry, Citrus, Midnight, Mint and Fantastic. Jelly colors stay the same.',
      'Feedback and Help are now at the top, beside Sound. Feedback also takes a star rating. No name or email needed.',
      'Share the game with a link or a code to scan, and share your score when the jar fills up.',
      'Save a backup of your best score, unfinished jar and settings, and bring it back on any phone.',
      'Four text sizes and high contrast for menus and messages, in Settings.',
      'Help has a search box and fits on one screen, and any screen can read itself aloud.',
      'Credits, with a link to all of our apps.',
      'The update message now shows which version you have and which one is ready.'
    ] },
    { version: '1.1.0', date: 'December 25, 2026', items: [
      'Played the old Claude version? Follow the link on its “We’ve moved” page and your best score and unfinished game come with you.'
    ] },
    { version: '1.0.0', date: 'December 25, 2026', items: [
      'Jam Jar Tumble has its own home on the web. Put it on your phone and play without a signal.',
      'Step-by-step help for installing it on Android, iPhone or a computer.',
      'A new Help menu covers the controls, scoring, specials and saving.',
      'When the game is updated, you’ll see what changed and choose when to install it.'
    ] }
  ]
};
