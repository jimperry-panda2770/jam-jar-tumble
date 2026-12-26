// The ONE file to change for every update: raise "version" and add a note at the TOP of the list. "main" is the one line people see first.
// People see the newest note when an update is ready, and the whole list under Help > What's new.
self.APP = {
  id: 'jam-jar-tumble',
  name: 'Jam Jar Tumble',
  version: '1.2.1',
  url: 'https://jimperry-panda2770.github.io/jam-jar-tumble/',
  // The address of the App Feedback script. It can only add feedback, never show it.
  inbox: 'https://script.google.com/macros/s/AKfycbxWFeZYZ_jLXmRfDBljal0DpfrA0Yle0DkfC4VlBH9cVe7kCep90bylw1IdiAhgvQhCvg/exec',
  // The page that lists all the apps. Credits links to it.
  more: 'https://jimperry-panda2770.github.io/app-list/',
  notes: [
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
