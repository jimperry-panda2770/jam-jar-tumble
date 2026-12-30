'use strict';
/* What is different about Jam Jar Tumble, so the shared checks fit it. Each line is a decision, with its reason.
   Changing one changes what the checks allow, so say why in the pull request. */
module.exports = {
  // Every outside address the game may contact. It must match the policy in index.html exactly.
  // Feedback and voting use Apps Script, which answers from a second address.
  hosts: ['https://script.google.com', 'https://script.googleusercontent.com'],
  // Where code may come from. Only the game itself.
  scripts: ["'self'"],
  // The shared voting screen and the game set a few styles in the page. Scripts are still never allowed inline.
  inlineStyles: true,
  // Most of the game's looks are written inside index.html. Moving them to a file would send everyone an update for nothing.
  pageStyles: true,
  // Everything is kept offline.
  notOffline: [],
  // Code from other people, kept exactly as it came. None here.
  others: [],
  // Notes this old were written before each version had a main line.
  noMainUpTo: '1.1.0',
  // kit.js and kit.css are the older kit, from before PWA-Template's. So they aren't compared with it.
  // Take this line out when the game moves to the shared kit. The check fails until then if kit.js is the new one.
  olderKit: true
};
