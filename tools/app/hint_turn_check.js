#!/usr/bin/env node
/* Checks when a hint's page turns: around doors, talks, scenes and fights. Exit code 1 when a case is wrong. Needs no disc.
   A made-up hint of nine pages in made-up rooms is played through the page's own code (track, transitTick, inEvent, hintFollow) on a
   pretend memory and clock, with the game's timing: the menu locks at a door, the room's number changes, the old room shows for 2.8 s
   more, the new one loads for 1 s, and only then does the party stand in it. hint_check.js walks the real hints; this one is for the
   rules above hintFollow in the page. To add a case, write a line into CASES: its name, then what happens, step by step.
   node tools/app/hint_turn_check.js [-v] [page.html]   (default: app/index.html; Dual's is dual/app/assets/link/index.html) */
const fs=require('fs'),path=require('path'),vm=require('vm');const ROOT=path.join(__dirname,'..','..');
const V=process.argv.includes('-v'),html=fs.readFileSync(process.argv.slice(2).find(a=>/\.html$/.test(a))||path.join(ROOT,'app','index.html'),'utf8');
function cut(a,b){const i=html.indexOf(a),j=html.indexOf(b,i);if(i<0||j<0)throw new Error('not found in the page: '+(i<0?a:b));return html.slice(i,j)}

/* the hint: page 1 has its spot in 901 (500, 0), page 2 in 902 (300, 100), page 3 is room 903, page 4's spot is in 904 (200, 0), page 5 is room 905, page 6 room 902 again,
   page 7 the world map, page 8 room 907: from the world map by 908, or by 910, whose door on is shut. Page 9 is a sentence without a room. 906 and 909 are in no page.
   Page 1's spot is on walk layer 1. ("two": another hint, with two spots in 901: (500, 0) and (600, 0), and then 903)
   ("flags": a hint whose pages wait for flags: page 1, at 901 (500, 0), for flag 1; page 2, room 902, for the party to be in 903; page 3, room 903,
   for flag 2; page 4 is room 904, page 5 room 565, where the menu is off as long as the party is in it, with a spot at (500, 0); page 6 room 905.
   "local": a hint whose page 1, in 902 with a spot at (300, 100), waits for a variable of that room itself (0x400); page 2 is in 902 too, page 3 in 903) */
const PAGES=[[901,[[500,0]]],[902,[[300,100]]],[903,[]],[904,[[200,0]]],[905,[]],[902,[]],[-1,[[0,0]]],[907,[]]],TWO=[[901,[[500,0]]],[901,[[600,0]]],[903,[]]],FLAGS=[[901,[[500,0]]],[902,[]],[903,[]],[904,[]],[565,[[500,0]]],[905,[]]],OWN=[[902,[[300,100]]],[902,[[300,-100]]],[903,[]]],WAITS={0:[[[102,'&',1]]],1:[[['r','==',903]]],2:[[[102,'&',2]]]};
const DOORS={900:[[1000,0,901],[0,500,-1],[500,500,902]],901:[[0,0,900],[1000,0,902],[500,500,903],[0,500,904],[0,800,905]],902:[[0,0,901],[900,0,903],[0,500,906],[0,800,900]],903:[[0,0,902],[9,9,904],[400,0,901]],904:[[0,0,903],[500,0,905],[220,0,906],[0,500,565]],905:[[0,0,904],[500,0,565]],565:[[0,0,904],[1000,0,905]],
 906:[[0,0,904],[500,0,905],[0,500,902]],907:[[0,0,908]],908:[[0,0,-1],[500,0,907],[0,500,909]],909:[[0,0,908]],910:[[0,0,-1],[500,0,907]]},SHUT={'910>907':[[['s','>=',7]]]},LAYERS={901:{d:[[500,0,null,0,0,1]]}};
/* a chest in 901 at (350, 100), and one in 902 where page 2's spot is */
const CHESTS={901:[[1,0,[],0,350,100]],902:[[2,0,[],0,300,100]]};
/* start room x z [page]: the hint is up, and Link has been on for a while. other room x z: an older hint is; "hint": now this one comes up.
   walk x z. door room x z [lock]: the party goes through a door (the menu locks so many seconds before the room's number changes) and
   comes out there; dash room x z: the room changes with no lock, and Link doesn't see it load. scene s: the menu locks and nobody can walk, for s seconds and on
   ("free s": neither, for s seconds; menu s: just the menu locks, as some rooms keep it); say s: a text box in it.
   cine s: a scene that locks the party and not the menu.
   take room x z s: the scene takes the party there and goes on for s seconds. talk s: a text box and the lock, then both off.
   fight s [room x z]: (after it the game goes on there, with this hint up). away room x z s: the same after s seconds in which Link is
   hidden. hide s x z: it is hidden for s seconds, and the party comes out at x z in that time. restart [room x z [h]]: Link is closed, and opened
   again (there, with nothing locked, h hours further on). save room x z h: a save is loaded, h hours further on (and this hint is up). before room x z h: the same, and the older one is. wait s. world s: out on the world map. land room x z: in from there. pick n: page n by hand.
   chat: somebody's text box opens, with nothing locked, and stays. go room: a door, step by step: the room's number changes; in x z [1]: the room
   loads (and Link is closed and opened again as it does), and the party stands there. chest n: the room's chest is opened, and its flag is seen n looks after the lock. part: a flag is set, and
   the hint's next part comes up. ff n: the game runs n times as fast.
   floor n: the party is on walk layer n. off room x z s [n]: FOLLOW PATH is off for s seconds, and on again there (with this hint up, and page n picked by hand).
   blink s [f]: it is off for s seconds, and nothing else changes (or there is a fight of f seconds, too). offsave room x z h [n]: a save is loaded while it is off (and page n picked by hand).
   intalk room x z s: Link is closed for a minute, and opened there in the middle of a talk, s seconds before that ends.
   closedsave room x z h: a save with this hint up is loaded while Link is closed. closedfight s: a fight, and Link is closed and opened again in it.
   flag n: flag n (1, 2) goes up, for "flags". own n: the room's own variable is n (a room's load sets it to 0), for "local".
   =n: page n must be up. */
const CASES=`
in by the door, a talk at the spot: start 900 900 0, walk 1000 0, door 901 30 0, =1, walk 480 0, =1, talk 2, =2
a talk of 1.5 s right where the party comes in: start 900 900 0, walk 1000 0, door 901 450 0, talk 1.5, =2
walked up to the spot, no talk, and on: start 900 900 0, walk 1000 0, door 901 30 0, walk 450 0, walk 1000 0, =1, door 902 30 0, =2
only looked in, and back out: start 900 900 0, walk 1000 0, door 901 30 0, walk 100 0, walk 0 0, door 900 980 0, =1, door 901 30 0, walk 480 0, talk 2, =2
the same through a slow door: start 900 900 0, walk 1000 0, door 901 30 0, walk 0 0, door 900 980 0 2.4, =1
the same, 250 from the spot: start 900 900 0, walk 1000 0, door 901 260 0, wait 2, door 900 980 0 3.5, =1
the door's lock goes on for 1 s in the new room, 200 from the spot: start 900 900 0, walk 1000 0, scene 1, take 901 300 0 1, free 3, =1
a short scene without text there is no talk, a longer one is: start 900 900 0, walk 1000 0, scene 1, take 901 300 0 4, free 3, =2
the loading is too short to be seen: start 900 900 0, walk 1000 0, dash 901 450 0, talk 1.5, =2
in the old room beside where the new room's spot is: start 900 480 0, door 901 30 0, =1, walk 0 0, door 900 980 0, =1
past the spot by another door is a short cut: start 900 900 0, walk 1000 0, door 901 30 0, walk 300 150, walk 500 250, door 903 30 0 1.5, =3
its talk goes on in page 2's room: start 901 460 0, scene 1, say 1.5, take 902 200 0 3, =1, free 3, =2, walk 300 60, talk 2, =3
its talk ends with a move back: start 900 900 0, walk 1000 0, door 901 30 0, walk 480 0, scene 1, say 1.5, take 900 500 0 1, free 3, =2
its scene, without text, goes by way of the room it came in from: start 900 900 0, walk 1000 0, door 901 30 0, walk 300 0, scene 4.5, take 903 30 0 3, take 900 500 0 3, take 906 400 0 3, free 3, =2
its talk goes by way of page 3's room to page 2's: start 901 460 0, scene 1, say 1.5, take 903 30 0 3, take 902 0 0 3, free 3, =2
a fight in the middle of its talk: start 900 900 0, walk 1000 0, door 901 30 0, walk 480 0, scene 1, say 2, fight 20, =1, say 2, =1, free 3, =2
its talk ends in a fight: start 901 300 0, walk 480 0, scene 1, say 2, fight 20, free 4, =2
a fight 200 from the spot, with the menu locked for 1 s before it: start 901 100 0, walk 300 0, scene 1, fight 20, free 3, =1
the same with a lock of 3 s, a scene: start 901 100 0, walk 300 0, scene 3, fight 20, free 3, =2
the same with a lock of 1 s, and Link is closed and opened again in the fight: start 901 100 0, walk 300 0, scene 1, closedfight 20, free 3, =1
the same, and FOLLOW PATH is off in the fight: start 901 100 0, walk 300 0, scene 1, blink 1 20, free 3, =1
its talk ends in a fight, in the hint's second part: start 901 300 0, part, wait 1, walk 480 0, scene 1, say 2, fight 20, free 4, =2
past the spot, a fight, and out, in the hint's second part: start 901 100 0, part, wait 1, walk 400 0, walk 200 0, fight 20, =1, walk 0 0, door 900 980 0, =2
a fight on the way to the spot: start 901 100 0, walk 200 0, fight 20, =1, walk 480 0, talk 2, =2
page 3 is done on leaving its room: start 903 100 0 3, =3, walk 9 9, door 904 30 0, =4
page 3's room, and a scene takes the party on: start 903 100 0 3, scene 4, take 904 100 0 2, free 3, =4
the hint comes up in a scene beside its spot: other 901 460 0, scene 3, hint, scene 2, say 2, =1, free 3, =1, talk 2, =2
the same with a fight in the scene: other 901 460 0, scene 3, hint, scene 1, fight 20, free 1, scene 4, free 3, =1, talk 2, =2
the hint comes up, a fight follows at once, and then the scene: other 901 460 0, hint, free .3, scene .3, free .1, fight 20, free .6, scene 2, free 3, =1, talk 2, =2
the hint comes up as the party walks, and its scene starts a moment later: other 901 300 0, scene 1, free 1, walk 400 0, hint, walk 440 0, scene 3, free 3, =1, talk 2, =2
the same, and the scene lets go of the lock for a moment: other 901 460 0, scene 3, hint, scene 1.2, free .4, scene 1.5, free 3, =1, talk 2, =2
the same, and Link is opened again in the scene: other 901 460 0, scene 3, hint, scene 1, restart, scene 3, free 3, =1, talk 2, =2
the same, and the scene looks elsewhere: other 901 460 0, scene 3, hint, scene 1, take 904 0 0 3, take 901 460 0 3, free 3, =1, talk 2, =2
the same, by way of the rooms of pages 2 and 3: other 901 200 0, scene 3, hint, scene 1, take 902 0 0 3, take 903 0 0 3, take 901 200 0 3, free 3, =1, walk 480 0, talk 2, =2
the same, and the scene ends elsewhere: other 901 460 0, scene 3, hint, scene 1, take 904 300 0 2, free 3, =1
a scene to page 2's room, and there the hint comes up: other 900 300 0, scene 4, take 902 60 0 2, hint, scene 3, =1, free 3, =1, walk 0 0, door 901 980 0, walk 480 0, talk 2, =2
the hint comes up, and the scene goes on to page 2's room: other 900 300 0, scene 4, hint, scene 2, take 902 60 0 2, free 3, =1
the hint comes up as the scene changes rooms: other 900 300 0, scene 4, hint, take 902 60 0 2, free 3, =1
the hint comes up in a scene by the door, and the scene looks behind it: other 901 900 0, scene 3, hint, scene 1, take 902 30 0 3, take 901 900 0 3, free 3, =1, walk 480 0, talk 2, =2
the same, and the scene ends there: other 901 900 0, scene 3, hint, scene 1, take 902 60 0 3, free 3, =1
the same, coming from 900 by way of page 1's room: other 900 300 0, scene 4, hint, take 901 900 0 3, take 902 60 0 3, free 3, =1
the hint comes up in a fight, and the scene goes on in page 3's room: other 900 300 0, scene 2, fight 60 903 100 0, scene 3, free 3, =1
the hint comes up while Link is hidden, and the party is in page 3's room: other 900 300 0, away 903 100 0 60, =3
Link is hidden in the scene the hint comes up in, and shown again when the party is in page 3's room: other 901 460 0, scene 3, hint, scene 1, away 903 100 0 60, =3
the same, hidden while the scene looks elsewhere: other 901 460 0, scene 3, hint, scene 1, take 904 0 0 3, away 903 100 0 60, =3
FOLLOW PATH is off while the hint comes up, and on again in page 3's room: other 900 300 0, off 903 100 0 20, =3
the same, switched off in a scene: other 900 300 0, scene 3, off 903 100 0 20, =3
FOLLOW PATH is off and on again in the scene that goes on in page 2's room: start 901 460 0, scene 1, say 1.5, take 902 60 0 1, blink 5, scene 2, free 5, =2
page 2 is picked by hand in page 3's room while it is off: other 900 300 0, off 903 100 0 5 2, =2, walk 0 0, door 902 880 0, =2
Link is closed in the scene the hint comes up in, and opened in page 3's room: other 901 460 0, scene 3, hint, scene 2, restart 903 100 0, wait 2, =3
a scene takes the party to page 1's room, 300 off its spot: start 900 300 0, scene 4, take 901 200 0 3, =1, free 3, =1, walk 480 0, talk 2, =2
the menu is always locked in page 1's room, and it is left for 900: start 900 300 0, scene 4, take 901 300 0 3, menu 1, walk 480 0, walk 0 0, door 900 980 0, free 3, =2
out to the world map and back: start 901 100 0, world 5, =1, land 901 30 0, wait 1, =1, walk 480 0, talk 2, =2
in from the world map, a talk 2 s later: start 901 100 0, world 5, land 901 400 0, wait 2, =1, talk 1.5, =2
Link is opened again beside the spot: start 901 100 0, walk 480 0, restart, wait 6, =1, talk 2, =2
Link is opened again in the middle of its talk: start 901 100 0, walk 480 0, scene 1, say 1.5, restart, =1, say 1, free 3, =2
two spots side by side, two talks: two, start 901 100 0, walk 480 0, talk 2, =2, walk 590 0, talk 2, =3
the same, and Link is opened again in the first one's scene, between two text boxes: two, start 901 100 0, walk 480 0, scene 1, say 1.5, scene 1, restart, wait 2, free 3, =2
Link is closed in the room before, and opened in the middle of its talk: start 900 500 0, intalk 901 480 0 3, =2
the same, closed as the party goes through the door: start 900 900 0, walk 1000 0, scene .3, go 901, wait 1, intalk 901 480 0 3, =2
the same with the first of two spots side by side: two, start 900 500 0, intalk 901 480 0 3, walk 590 0, talk 2, =3
Link is closed in the middle of its talk, and opened after it: start 901 100 0, walk 480 0, scene 1, say 1.5, restart 901 480 0, wait 1, =2
Link is opened again beside the spot, and the party goes on without a talk: start 901 100 0, walk 480 0, walk 150 0, restart, walk 1000 0, door 902 30 0, =2
Link is opened again in a room the party only looks into: start 900 900 0, walk 1000 0, door 901 300 0, wait 1, restart, wait 1, walk 0 0, door 900 980 0, =1
Link is closed in the scene that takes the party out of page 3's room, and opened after it: start 903 900 900 3, scene 4, take 904 100 0 2, restart 904 100 0, wait 2, =4
Link is closed in page 5's room, and opened in page 6's: start 905 100 0 5, restart 902 30 780, wait 1, =6
Link is closed in page 2's room, and opened back in page 1's: start 902 100 0 2, restart 901 900 0, wait 2, =2
Link is opened for the first time in page 2's room: start 902 60 0, =2
a save from the middle of the hint is loaded: other 900 300 0, hint, wait 2, =1, save 903 100 0 2, wait 1, =3
a save made beside page 2's spot is loaded, and the talk there starts 1 s later: other 900 300 0, save 902 280 60 2, wait 1, talk 2, =3
a save made in a room of no page is loaded in page 3's: start 903 100 0 3, wait 60, =3, save 900 300 0 -.01, wait 2, =3
an older save is loaded, the page that was up then: start 901 100 0, walk 480 0, talk 2, =2, wait 60, walk 1000 0, door 902 30 0, walk 280 80, talk 2, =3, wait 60, save 902 60 0 -.03, wait 2, =2
the same, while Link was closed: start 901 100 0, walk 480 0, talk 2, =2, wait 60, restart 900 300 0 -.03, wait 2, =1
the same, and page 2 was read again on page 3: start 901 100 0, walk 480 0, talk 2, =2, wait 60, walk 1000 0, door 902 30 0, walk 280 80, talk 2, =3, pick 2, pick 3, wait 60, save 902 60 0 -.03, wait 2, =2
a save made 1 s before page 2 came up is loaded: start 901 100 0, walk 480 0, talk 2, =2, wait 30, save 901 400 0 -.00886, wait 2, =1
the same, from the hint before: start 901 100 0, walk 480 0, talk 2, =2, wait 60, other 905 100 0, wait 60, save 900 300 0 -.03, wait 2, =2
an older save of page 3, made in page 2's room, is loaded in page 3's: start 902 100 0 2, walk 280 80, talk 2, =3, wait 30, door 903 30 0, wait 40, =3, save 902 100 0 -.0167, wait 2, =3
the same, while Link was closed: start 902 100 0 2, walk 280 80, talk 2, =3, wait 30, door 903 30 0, wait 40, =3, restart 902 100 0 -.0167, wait 2, =3
a save from the hint before is loaded, and this one comes up again, later than the first time: other 900 300 0, wait 2, hint, wait 2, walk 1000 0, door 901 30 0, walk 480 0, talk 2, =2, wait 30, before 900 300 0 -.02, wait 120, hint, wait 2, =1
the same, sooner than the first time: other 900 300 0, wait 60, hint, wait 2, walk 1000 0, door 901 30 0, walk 480 0, talk 2, =2, wait 30, before 900 300 0 -.02, wait 2, hint, wait 2, =1
the same, and Link is closed as it comes up: other 900 300 0, wait 2, hint, wait 2, walk 1000 0, door 901 30 0, walk 480 0, talk 2, =2, wait 30, before 900 300 0 -.02, wait 60, hint, restart 900 300 0 .02, wait 2, =1
a save made where the hint came up, in page 3's room, is loaded on page 2: other 903 100 0, hint, wait 30, =1, door 901 460 0, talk 2, =2, wait 60, save 903 100 0 -.022, wait 2, =1
a save made there, on page 1, is loaded in the next hint while Link is closed: other 903 100 0, hint, wait 30, =1, other 900 300 0, wait 60, closedsave 903 100 0 -.02, wait 2, =1
a save state from just before the party got to the spot is loaded while Link is closed: start 901 100 0, walk 330 0, walk 480 0, restart 901 330 0 -.0004, wait 1, walk 30 0, door 900 980 0, =1
an older save is loaded beside the spot while FOLLOW PATH is off: start 900 300 0, wait 60, door 901 460 0, =1, offsave 900 300 0 -.005, wait 2, =1
the same on page 2, and page 3 is picked by hand: start 900 300 0, wait 60, door 901 460 0, talk 2, =2, offsave 900 300 0 -.005 3, wait 2, =3
the hint was up as Link was opened, and a save made on the way, in page 4's room, is loaded: start 905 100 0, =1, door 904 450 300, wait 2, =1, wait 30, save 904 450 300 -.008, wait 2, =1
the hint was up as Link was opened, and a save from before that, in page 4's room, is loaded: start 905 100 0, =1, wait 2, save 904 450 300 -.1, wait 2, =4
page 3 is picked by hand and page 1 again, page 2 comes up, and a save of page 1 is loaded: other 900 300 0, hint, wait 2, pick 3, wait 1, pick 1, wait 20, walk 1000 0, door 901 30 0, walk 480 0, talk 2, =2, wait 30, save 901 30 0 -.011, wait 2, =1
page 1 is read again and left up, page 4 comes up, and a save of page 3 is loaded: other 900 300 0, hint, wait 2, walk 1000 0, door 901 30 0, walk 480 0, talk 2, walk 1000 0, door 902 30 0, walk 280 80, talk 2, =3, wait 30, walk 900 0, door 903 100 0, pick 1, wait 2, walk 9 9, door 904 450 300, =4, wait 10, save 902 280 80 -.006, wait 2, =3
a save from while Link was closed is loaded: other 900 300 0, hint, wait 30, =1, restart 903 100 0 .1, wait 1, =3, wait 30, save 900 300 0 -.03, wait 2, =3
a save state from 8 s before is loaded beside the spot: start 900 900 0, walk 1000 0, door 901 460 0, wait 5, =1, save 900 300 0 -.0022, wait 2, =1
a save from just before is loaded: start 901 100 0, walk 480 0, scene 1, say 1.5, save 901 200 0 -1, free 3, =1, walk 480 0, talk 2, =2
turned back by hand in a scene: start 901 100 0, walk 480 0, talk 2, =2, scene 2, pick 1, scene 2, free 3, =1, walk 1000 0, door 902 30 0, =2
turned by hand to a page without a room, in the scene the hint comes up in: other 901 900 0, scene 3, hint, scene 1, pick 9, take 902 60 0 3, take 903 60 0 3, free 3, =9
a chest opened 210 from the spot is no talk: start 901 100 0, walk 300 60, chest 0, =1, walk 480 0, talk 2, =2
the same, and its flag is seen a look later: start 901 100 0, walk 300 60, chest 1, =1, walk 480 0, talk 2, =2
the chest that page 2's spot is at: start 902 30 0 2, walk 280 80, chest 0, =3
somebody's text box is still open at the door, and page 1's talk starts behind it: start 900 900 0, walk 960 0, chat, walk 1000 0, scene .3, go 901, wait 2.7, in 450 0, say 2, free 3, =2
through a door just after the scene the hint comes up in, and page 1's talk starts behind it: other 900 900 0, scene 3, hint, scene 2, =1, free .5, walk 1000 0, scene .3, go 901, wait 2.7, in 450 0, say 2, free 3, =2
the same, and the party stands at the door as the scene ends: other 900 990 0, scene 3, hint, scene 2, =1, free .3, scene .3, go 901, wait 2.7, in 450 0, say 2, free 3, =2
the text box is still open at the door, and behind it the room locks for 1 s: start 900 900 0, walk 960 0, chat, walk 1000 0, scene .3, go 901, wait 2.7, in 300 0, scene 1, free 3, =1
just after the scene the hint comes up in, a few steps and the talk: other 901 300 0, scene 3, hint, scene 2, free .4, walk 480 0, talk 2, =2
that scene lets go of the lock for 1.2 s, and the party stands still: other 901 460 0, scene 3, hint, scene 1.2, free 1.2, scene 1.5, free 3, =1, talk 2, =2
a scene that locks the party and not the menu: start 901 100 0, walk 300 0, cine 6, free 3, =2
the hint comes up in one, and it goes on in page 3's room: other 900 300 0, cine 3, hint, cine 1, take 903 100 0 2, free 3, =1
out to the world map in the second part of the hint: start 901 100 0, part, wait 1, =1, walk 480 0, talk 2, =2, world 5, =2
the same, from page 1's spot: start 901 100 0, part, wait 1, walk 400 0, walk 200 0, =1, world 5, =2
fast forward, a talk at the spot: ff 3, start 900 900 0, walk 1000 0, door 901 30 0, =1, walk 480 0, =1, talk 2, =2
fast forward, the talk 3 s after the scene the hint comes up in: ff 3, other 901 460 0, scene 3, hint, scene 2, free 3, =1, talk 2, =2
fast forward, a scene of 6 s without text as the party comes in: ff 3, start 900 900 0, walk 1000 0, scene 1, take 901 300 0 6, free 3, =2
fast forward, a fight of 2.7 s of real time near the spot: ff 3, start 901 100 0, walk 300 0, scene 1, fight 8, free 3, =1
the same in the scene the hint comes up in, and Link was hidden before: other 901 460 0, wait 1, hide 10 460 0, scene 3, hint, ff 3, scene 1, fight 8, free 1, scene 4, free 3, =1, talk 2, =2
fast forward, and there it is the door's lock, for 1 s: ff 3, start 900 900 0, walk 1000 0, scene 1, take 901 300 0 1, free 3, =1
Link is hidden as the party comes out of a door, 200 from the spot: start 900 900 0, walk 1000 0, scene .3, go 901, wait 2.4, hide 4 300 0, wait 3, =1
Link is opened as the party comes in near the spot, which it only looks at: start 900 100 0, door 901 380 0, wait 1, door 900 980 0, scene .3, go 901, restart, wait 2, in 380 0, free 1, door 900 980 0, =1
the same, a second further into the door: start 900 100 0, door 901 380 0, wait 1, door 900 980 0, scene .3, go 901, wait 1, restart, wait 1, in 380 0, free 1, door 900 980 0, =1
the same, as the room loads: start 900 100 0, door 901 380 0, wait 1, door 900 980 0, scene .3, go 901, wait 2.4, free .3, in 380 0 1, free 1, door 900 980 0, =1
Link is opened as the party goes through that door, and the room locks for 1 s: start 900 900 0, walk 1000 0, scene .3, go 901, wait 1.2, restart, wait 1.2, in 300 0, scene 1, free 3, =1
a talk 400 from the spot isn't the page's: start 901 100 0, talk 2, =1
past the spot, 100 from it, and out: start 901 100 0, walk 400 0, walk 0 0, door 900 980 0, =2
the same on the floor under it: start 901 100 0, floor 0, walk 400 0, walk 0 0, door 900 980 0, =1
only looked in, near the spot, and back out: start 900 900 0, walk 1000 0, door 901 400 0, wait 1, =1, walk 380 0, door 900 980 0, =1
left by the door its spot is at, 250 from it: start 904 600 250 4, walk 200 250, =4, door 906 30 0, =5
left by another door: start 904 600 250 4, walk 200 250, =4, door 903 30 0, =4
a slow ladder to page 2's room, and its talk starts there at once: start 901 100 0 2, walk 1000 0, scene 3.5, take 902 200 100 1, say 3, free 3, =3
a slow lift there, and only its lock goes on for 4 s: start 901 100 0 2, walk 1000 0, scene 3.5, take 902 200 100 4, free 3, =2
the same with a scene without text that goes on for 6 s: start 901 100 0 2, walk 1000 0, scene 3.5, take 902 200 100 6, free 3, =3
left by a slow door, 200 from the spot: start 904 600 250 4, walk 0 250, walk 0 100, =4, door 903 30 0 4, =4
in and out by the door its spot is at: start 906 400 0 4, door 904 400 150, wait 1, =4, door 906 30 0, =4
the room three pages on is a short cut: start 901 100 0, door 904 30 0, =4
the room four pages on is not: start 901 100 0, door 905 30 0, =1
back into page 2's room, where the hint came up: other 902 60 0, hint, wait 2, =1, door 900 480 480, door 902 30 780, =1
back into page 2's room before page 4's, and page 6 names it too: start 903 100 0 3, =3, walk 0 0, door 902 880 0, =4
turned back by hand to a page without a spot, and out: start 903 100 0 4, pick 3, wait 1, =3, walk 0 0, door 902 880 0, =4
the world map's page comes up in the room by it: start 908 100 0 7, =7
the same, on the way out to it: start 909 30 0 7, door 908 30 480, =7
the same, out and in at the room by the next page's: start 909 30 0 7, world 5, =7, land 908 30 0, wait 2, =8
the same, the door on from there is shut: start 909 30 0 7, world 5, =7, land 910 30 0, wait 2, =7
a page that waits for a flag, and a talk at its spot without it: flags, start 901 100 0, walk 480 0, talk 2, =1, walk 1000 0, door 902 30 0, =1
its flag goes up in the talk: flags, start 901 100 0, walk 480 0, scene 1, say 1, flag 1, =1, scene 1, =1, free 3, =2
its flag goes up far from the spot, with no talk: flags, start 901 100 0, flag 1, wait 1, =2
no short cut over it: flags, start 901 100 0, walk 500 250, door 903 30 0 1.5, =1
its flag was up before the hint: flags, flag 1, start 900 300 0, =2
the flag is up as a fight ends, and the live copy is still empty: flags, start 901 100 0, flag 1, wait 1, =2, fight 20, =2, free 3, =2
a page that waits for a room, and its own room is left by another door: flags, flag 1, start 902 100 0, =2, walk 0 0, door 901 980 0, =2, door 902 30 0, =2, walk 900 0, door 903 30 0, =3
a job in a room with no spot, and the party goes in and out: flags, flag 1, start 902 100 0, door 903 30 0, =3, talk 2, =3, walk 9 9, door 904 30 0, =3, door 903 30 0, flag 2, wait 1, =4
turned back by hand to a page whose flag is up: flags, start 901 100 0, flag 1, wait 1, =2, pick 1, wait 2, =1, walk 1000 0, door 902 30 0, =2
a page that waits for its own room's variable, and a talk without it: local, start 902 30 0, walk 300 100, talk 2, =1, own 1, wait 1, =2
the same, and the party falls into a room where that variable is up too: local, start 902 30 0, walk 300 100, door 901 30 0, =1, own 1, wait 2, =1, door 902 30 0, =1, own 1, wait 1, =2
the same, and a fight in between, with the live copy empty and other things in the saved one: local, start 902 30 0, walk 300 100, fight 20, =1, own 1, wait 1, =2
a room where the menu is off all the time, and the party only walks: flags, start 565 100 0 5, menu 1, walk 300 0, wait 8, =5, walk 480 0, =5, talk 2, =6
`;

const c={console},M={T:1e6,mem:{},ff:1};c.window=c;vm.createContext(c);let LAG=300;
/* addresses of the pretend memory: anything will do, as long as they differ */
const A={STORY:1,SIG:2,SVAR:1e6,FIELD:3,EVT:4,EVT2:5,CAMMODE:6,ROOMCHG:7,PTIME:8,ACTORS:9,PIDX:10};
Object.assign(c,{A,MEM:M.mem,S:{step:0,room:900,sig:4,p:null,talk:false},CFG:{hint:true,follow:true,exits:true,route:true,cut:true},LS:{get:()=>'null',set(){}},document:{getElementById:()=>null},Date:{now:()=>M.T},
 AREC:92,HDONE:{15:WAITS,18:{0:[[['r','==',902],[1024,'==',1]]]}},ROOMS:{},PLAN:{},EXITS:DOORS,DOORIF:SHUT,MAPPART:LAYERS,MAPLINK:{},MAPCUT:{},HROOM:{},HPRE:{},TREASURE:CHESTS,HSPLIT:{5:[[[[100,1]],[],[]]]},HWAY:{},HINTS:{5:[[905,0]],9:[[905,0]],12:[[903,0]],15:[[905,0]],18:[[903,0]]},HPATH:{5:PAGES,9:[[905,[]]],12:TWO,15:FLAGS,18:OWN},HNOTE:{5:PAGES.map((p,i)=>'Page '+(i+1)+'.').join(' ')+' Page 9.',9:'Older.',12:'One. Two. Three.',15:'One. Two. Three. Four. Five. Six.',18:'One. Two. Three.'},
 ptr:x=>x,mapLoad:()=>null,playerPos:()=>c.S.p,playerData:()=>c.S.p?77:null,playerLayer:()=>c.S.lay==null?null:c.S.lay,boxOpen:()=>c.S.talk,rawDialogue:()=>c.S.talk,roomExits:()=>[],treGot:v=>c.S.got===v,exitTap:null,exitTapF:-1,lastField:-1,pollLog:[],
 entry:null,prevEntry:null,pendF:-1,pendN:0,mapLast:null,heading:null,visited:{},xlogMoved:0});
for(const f of ['hwStage','want','xlogRoom','xlogUndo','statRoom','rlogIn','rlogTick','layerMark'])c[f]=()=>{};
vm.runInContext('"use strict";function u8(a){return MEM[a]||0}function u16(a){return a===1?S.step:a===3?S.room:MEM[a]||0}function u32(a){return a===2?S.sig:MEM[a]||0}'
 +(html.includes('var evtSince=0,evtFree=0')?cut('var evtSince=0,evtFree=0','/* should the screen go quiet'):'var evtSince=0;'+cut('function rawEvent()','/* should the screen go quiet'))
 +cut('function track(){','/* DEV exit log')+cut("var R2={key:''",'/* ================= JOURNAL')+cut('/* Parts (Dec 2026)',"/* the room's battle line-ups")+cut('function hintNext(','/* Story hint pop-up. lv 0')
 +cut('var HPG=null','/* the < 3/7 >')+cut('/* the rooms of a hint in visiting order','function hintParts(')+html.match(/^function hintParts\(.*$/m)[0],c);
const HF0=JSON.stringify(c.HF);
vm.runInContext('function look(linked,bt){'+cut('if(linked&&!bt)hintFollow();','\n')+'}',c);   /* what the page does with a hint at every look, bt: in a fight */
const READ=cut('var HPG=null;','\n'),reopen=t=>{c.LS.get=()=>t;vm.runInContext(READ,c)};   /* the hint's page, as it is stored */

const poll=()=>{c.pollLog.push(M.T);if(c.pollLog.length>20)c.pollLog.shift()};   /* the page notes when it read the game's memory last */
const on=s=>{M.T+=s*1000/M.ff;M.mem[A.PTIME]=(M.mem[A.PTIME]||0)+s*60};   /* s seconds of the game go by */
const wait=s=>{for(let t=0;t<s*1000;t+=LAG*M.ff){on(LAG*M.ff/1000);poll();if(c.transitTick)c.transitTick();if(!c.TR||!c.TR.on)c.inEvent();c.track();c.look(true,false)}};
const lock=v=>{M.mem[A.EVT]=v?1:0;M.mem[A.EVT2]=v?0xFFFF:0;M.mem[A.CAMMODE]=0},put=(x,z)=>{c.S.p={x,z,y:0}},LOOK=()=>wait(LAG*M.ff/1000);
const load=(x,z,shut)=>{M.mem[A.ROOMCHG]=1;wait(.5);if(shut)DO.close();M.mem[A.SVAR+1024]=0;wait(.5);M.mem[A.ROOMCHG]=0;c.S.talk=false;put(x,z)};
const open=()=>{Object.assign(c.HF,JSON.parse(HF0));Object.assign(c,{entry:null,prevEntry:null,mapLast:null,lastField:-1,pendF:-1,evtSince:0,evtFree:0,evtOn:false});if(c.TR)Object.assign(c.TR,{f:null,on:false,pt:null,lock:false})};   /* Link starts */
const DO={
 start(r,x,z,pg){c.S.room=r;put(x,z);wait(2);if(pg)while(c.HPG.pg<pg-1)c.hintSetPage(c.hintNext(),c.HPG.pg+1,true);wait(1)},
 other(r,x,z){c.S.step=6;DO.start(r,x,z)},hint(){c.S.step=0},wait,scene(s){lock(1);wait(s)},free(s){lock(0);wait(s)},menu(s){lock(1);M.mem[A.EVT2]=0;wait(s)},
 say(s){c.S.talk=true;wait(s);c.S.talk=false},talk(s){lock(1);DO.say(s);lock(0);wait(1.5)},
 walk(x,z){const a=c.S.p,n=Math.max(1,Math.ceil(Math.hypot(x-a.x,z-a.z)/(LAG*M.ff*.4)));for(let i=1;i<=n;i++){put(a.x+(x-a.x)*i/n,a.z+(z-a.z)*i/n);LOOK()}},
 door(r,x,z,early){const was=M.mem[A.EVT];lock(1);if(early)wait(early);else LOOK();c.S.room=r;wait(2.8);if(!was)lock(0);load(x,z);wait(1)},
 dash(r,x,z){c.S.room=r;wait(2.8);put(x,z);LOOK()},take(r,x,z,s){c.S.room=r;LOOK();load(x,z);wait(s)},two(){c.S.step=10},flags(){c.S.step=13},local(){c.S.step=16},own(n){M.mem[A.SVAR+1024]=n;LOOK()},flag(n){M.mem[A.SVAR+102]=(M.mem[A.SVAR+102]||0)|n},
 fight(s,r,x,z,shut){const V=[0,100,102],v=V.map(q=>M.mem[A.SVAR+q]);V.slice(1).forEach((q,i)=>M.mem[A.STORY+q]=v[i+1]);c.S.sig=6;for(let t=0;t<s*1000;t+=LAG*M.ff){on(LAG*M.ff/1000);poll();c.look(true,true);if(!t)V.forEach(q=>M.mem[A.SVAR+q]=0);if(shut&&t<s*500&&t+LAG*M.ff>=s*500)DO.close()}
  c.S.sig=4;if(r){c.S.step=0;c.S.room=r;put(x,z)}LOOK();V.forEach((q,i)=>M.mem[A.SVAR+q]=v[i])},closedfight(s){DO.fight(s,0,0,0,1)},   /* nothing is followed in a fight. The room's copy of the story flags is empty then, step and all, and back at the second look; the saved copy was made as the fight began */
 close(){const s=JSON.stringify(c.HPG);open();reopen(s);c.hintNext.k=null},
 before(r,x,z,h){DO.save(r,x,z,h,6)},
 save(r,x,z,h,k){lock(0);c.S.step=k||0;c.S.room=r;put(x,z);M.mem[A.PTIME]=Math.max(0,(M.mem[A.PTIME]||0)+h*216000);LOOK()},world(s){c.S.room=-1;c.S.sig=5;c.S.p=null;LOOK();for(const q of [100,102])M.mem[A.STORY+q]=M.mem[A.SVAR+q];wait(s)},   /* the story flags' other copy is read from the second look on */
 cine(s){lock(1);M.mem[A.EVT]=0;M.mem[A.CAMMODE]=1;wait(s)},chat(){c.S.talk=true;LOOK()},go(r){c.S.room=r;LOOK()},in(x,z,shut){load(x,z,shut)},part(){M.mem[A.SVAR+100]=1;LOOK()},ff(n){M.ff=n},
 chest(n){lock(1);c.S.talk=true;for(;n--;)LOOK();c.S.got=CHESTS[c.S.room][0][0];wait(2);c.S.talk=false;lock(0);wait(1.5)},hide(s,x,z){lock(0);put(x,z);on(s)},land(r,x,z){c.S.sig=4;c.S.room=r;load(x,z);LOOK()},
 floor(l){c.S.lay=l;LOOK()},
 away(r,x,z,s){lock(0);c.S.step=0;c.S.room=r;put(x,z);on(s);wait(3)},
 off(r,x,z,s,n){c.CFG.follow=false;lock(0);c.S.step=0;c.S.room=r;put(x,z);open();wait(s);if(n)DO.pick(n);wait(1);c.CFG.follow=true;wait(1)},blink(s,f){c.CFG.follow=false;wait(s);if(f)DO.fight(f);c.CFG.follow=true},
 offsave(r,x,z,h,n){c.CFG.follow=false;wait(1);DO.save(r,x,z,h);wait(1);if(n)DO.pick(n);c.CFG.follow=true},
 restart(r,x,z,h){if(r){lock(0);c.S.room=r;put(x,z)}M.mem[A.PTIME]+=(h||0)*216000;DO.close();LOOK()},intalk(r,x,z,s){lock(1);c.S.room=r;put(x,z);c.S.talk=true;on(60);DO.close();wait(s);c.S.talk=false;lock(0);wait(1.5)},closedsave(r,x,z,h){c.S.step=0;DO.restart(r,x,z,h)},pick(n){c.hintSetPage(c.hintNext(),n-1,false)}};
let n=0,bad=0;
/* the addresses the code reads must be known in this page: Dual's is an older copy of Link's */
for(const k of new Set(cut('function hintRoomNow()','/* the < 3/7 >').match(/\bA\.\w+/g)))if(!html.includes(k.slice(2)+':0x')){bad++;console.log('WRONG  '+k+' is not an address of this page')}
/* the page must ask for the words that hintLock reads of the party's own block, wherever that lies */
{const W=[];c.S.p={x:0,z:0,y:0};c.want=(s,a,n)=>W.push([a,n]);vm.runInContext(cut('function wantPlayer(','\n'),c);c.wantPlayer({});c.want=()=>{};if(!W.some(w=>w[0]<=77&&w[0]+w[1]>=81)){bad++;console.log('WRONG  wantPlayer does not ask for the first word of the block')}}
/* whatever has got into the stored page, the page's code goes on */
for(const s of ['{}','[]','7','"x"','{"key":"5.0"}',...['"pg":-1','"pg":1.5','"pg":99','"pg":1,"t":{}','"pg":1,"t":7','"pg":1,"log":{}','"pg":1,"log":[null]','"pg":1,"log":[{"key":"9.0","t":3}]','"pg":1,"rm":901,"st":[]','"pg":1,"rm":901,"st":[9,"[false,fal"]','"pg":1,"rm":901,"st":[9,"[1]"]'].map(x=>'{"key":"5.0",'+x+'}')])
 for(const step of [0,6]){n++;Object.assign(c.S,{step,room:901,sig:4,lay:null,talk:false,got:0});M.mem[A.SVAR]=1;put(480,0);lock(0);open();c.hintNext.k=null;try{reopen(s);LAG=300;wait(2);const hn=c.hintNext(),p=c.hintSavedPage(hn);if(p>=c.hintPages(hn))throw new Error('page '+(p+1)+' of '+c.hintPages(hn));DO.talk(2);DO.door(902,30,0);c.S.step=0;wait(3)}catch(e){bad++;console.log('WRONG  stored as '+s+': '+e.message)}}
for(LAG of [100,300])for(const line of CASES.trim().split('\n')){const [name,what]=line.split(': '),log=[];n++;
 Object.assign(c.S,{step:0,room:900,sig:4,p:null,lay:null,talk:false,got:0});Object.assign(M.mem,{[A.EVT]:0,[A.EVT2]:0,[A.CAMMODE]:0,[A.ROOMCHG]:0,[A.SVAR]:1,[A.SVAR+100]:0,[A.STORY+100]:0,[A.SVAR+102]:0,[A.STORY+102]:0,[A.SVAR+1024]:0,[A.STORY+1024]:0x83F,77:0x4000});M.ff=1;c.HPG=null;c.hintNext.k=null;open();let ok=true;
 for(const s of what.split(', ')){const [verb,...a]=s.split(' ');if(verb[0]!=='='){if(!DO[verb])throw new Error('no such step: '+s);DO[verb](...a.map(Number));continue}
  const g=c.HPG.pg+1;log.push((verb==='='+g?'':'WRONG: ')+'page '+g+(verb==='='+g?'':', not '+verb.slice(1)));if(verb!=='='+g){ok=false;break}}
 if(!ok)bad++;if(!ok||V)console.log((ok?'  ':'WRONG  ')+name+' (a look every '+LAG+' ms): '+(ok?log.join(', '):what+'\n       '+log.join(', ')))}
console.log(n+' cases: '+(bad?bad+' WRONG':'every page turns when it should'));process.exit(bad?1:0);
