"""Missable pickups (Oct 2026): app/www/missables.js.
List from the community write-ups (roughatsea.com 'Secrets of Xenogears', GameFAQs board threads, Almar's guide), each matched to the
room scripts on the disc: a chest or gift already in treasure.js is tagged by room + item code; pickups the treasure scan does not
see (no inventory item, or a give the scan dropped) are added with the flag read off their routine (tools/field, chest.py / surv.py).
MISS.tag  'room:var:bit' -> when it is lost
MISS.extra room -> [[var, bit, name, x, z, when lost, gift, [var2, bit2]]]; var -1 = no flag, taken while item `bit` is in the inventory;
           -2 = a trade or a prize the game keeps no flag for (bit = its item code): shown with a "?"; when lost '' = it can't be missed;
           the second flag, if there is one, counts as taken too
MISS.note  'room:var:bit' -> what it takes to get it, for one that isn't just picked up (letters of the game's font only)
Reads and writes this repo's app/www; the treasure file can be given instead: mkmiss.py [treasure.js]"""
import json,os,re,subprocess,sys
WWW=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','app','www')
TRE=json.loads(re.search(r'window\.TREASURE=(\{.*\});',open(sys.argv[1] if len(sys.argv)>1 else os.path.join(WWW,'treasure.js'),encoding='utf8').read()).group(1))
L=[ # room, item code, when it is lost
 (9,79,'Leaving Lahan'),(7,76,'Leaving Lahan'),(1,61,'Leaving Lahan'),(1,2,'Leaving Lahan'),(1,602,'Leaving Lahan'),
 (15,88,'Yui cooks it'),
 (60,50,'Leaving the sinking ship'),(60,6,'Leaving the sinking ship'),
 (102,77,'Bledavik fair ends'),
 (241,634,'Leaving the sewers'),(240,616,'Leaving the sewers'),(242,645,'Leaving the sewers'),(228,1103,'Gear dock raid ends'),(236,655,'Gear dock raid ends'),(195,92,'Before Night Purge'),
 (264,1090,'Past the conveyor'),
 (318,607,'Leaving Thames'),(315,609,'Leaving Thames'),(316,1120,'Leaving Thames'),(318,1072,'Leaving Thames'),(312,628,'Short window'),
 (327,84,'Orphanage moves on'),(331,85,'Orphanage moves on'),(328,86,'Orphanage moves on'),(326,78,'Orphanage moves on'),(329,288,'Orphanage moves on'),
 (414,1105,'Before repair bot'),
 (430,1125,'Before Solaris'),(430,603,'Before Solaris'),(423,101,'Shevat falls'),(432,102,'Shevat falls'),(431,103,'Shevat falls'),(428,654,'Shevat falls'),
 (445,629,'Past the ladder exit'),(447,618,'Past the ladder exit'),
 (486,1120,'Jasper lock used'),(502,1121,'Boss door'),(568,1122,'Past hologram room'),
 (570,637,'Past hologram room'),(571,543,'Past hologram room'),(568,645,'Past hologram room'),(589,567,'Past hologram room'),
 (588,558,'Past hologram room'),(566,1033,'Past hologram room'),(582,281,'Past hologram room'),(580,615,'Past hologram room'),
 (628,550,'Leaving the Relic'),(628,639,'Leaving the Relic'),(628,568,'Leaving the Relic'),(629,619,'Leaving the Relic'),
 (641,639,'Leaving the Relic'),(642,639,'Leaving the Relic'),(646,559,'Leaving the Relic'),(649,541,'Leaving the Relic'),
 (644,568,'Leaving the Relic'),(651,568,'Leaving the Relic'),(644,638,'Leaving the Relic'),(651,638,'Leaving the Relic'),
]
tag={};miss=[]
for r,c,w in L:
    hit=[t for t in TRE.get(str(r),[]) if c in t[2]]
    if not hit: miss.append((r,c));continue
    for t in hit: tag['%d:%d:%d'%(r,t[0],t[1])]=w
extra={
 17:[[708,3,"Midori's Ring",75,-362,'',1,[712,3]]],                  # actor 30: 'Found Midori's Ring', flag 0x2C4 bit 3; the flower bed by the stairs. The trade with Midori clears it and sets 0x2C8 bit 3
 301:[[-2,645,'Ether Veiler',-48,-95,'',1]],                        # for a Spider, up to story step 80
 690:[[-2,652,'Mermaid Ring',-306,-1041,'',1]],                     # for the Mermaid Tear
 688:[[-2,650,'Elly Jr.Doll',-750,-616,'',1]],                      # a prize
 15:[[-1,87,'Spider',-642,1476,'Leaving mtn path',1]],              # actor 16 gives item 87 with no flag
 428:[[716,10,'Power Crisis + Yamato Belt + 12 more',-167,20,'Shevat falls',1]], # actor 12, flag 0x2CC bit 10 (three rocks on the platform); spot from its FE1C (x, z, y)
}
note={
 '1:704:4':'For the answer "No, of course not!"',
 '1:704:7':'From the farmer, on the 2nd or 3rd talk','1:704:6':'From the farmer, on the 2nd or 3rd talk',
 '1:712:8':'Jump into the well: what you get is chance','1:712:7':'Jump into the well: what you get is chance','1:712:6':'Jump into the well: what you get is chance',
 '8:706:7':'For the answer "I like it"',
 '17:708:3':'In the flower bed, at the end by the stairs',
 '15:448:0':'Jump into the tree, then talk to it','15:-1:87':'Jump into the tree, then talk to it',
 '65:202:0':"A jump away from the second sensor's ledge",
 '195:586:3':'Pay Big Joe 5000 G before the raid is over, then come back after it',
 '253:388:4':'Locked until you have the Master Key',
 '263:392:1':"On foot only: Gears can't get there",
 '301:-2:645':'Swapped for a Spider, early in the story only',
 '326:452:12':"Win the children's game of tag",
 '327:452:2':"Say OK to the boy's secret",
 '328:452:4':'The boy wants the Bell Amulet from the sewers',
 '329:452:1':'On the bookshelf, once you have all three books',
 '331:452:3':'Knock on the door: if nobody comes, leave and try again',
 '336:202:8':'In a cabin: press Cross at its door','336:202:10':'In a cabin: press Cross at its door','336:202:12':'In a cabin: press Cross at its door',
 '428:716:10':'The three rocks open a hidden lift in Aphel Aura','428:716:11':'The three rocks open a hidden lift in Aphel Aura',
 '431:716:2':'Needs the Spider Web: 50 G in Aphel Aura',
 '570:544:7':'The panel beside the cage opens it','570:544:8':'The panel beside the cage opens it','570:544:9':'The panel beside the cage opens it',
 '571:544:10':'The panel beside the cage opens it','571:544:11':'The panel beside the cage opens it','571:544:12':'The panel beside the cage opens it',
 '685:714:13':'Up on the walkway: buy the Picotiles for 20000 G outside, leave and come back','685:714:14':'Up on the walkway: buy the Picotiles for 20000 G outside, leave and come back',
 '688:-2:650':'For winning five times in a row',
 '690:-2:652':'Swapped for the Mermaid Tear, with Emeralda in the party',
}
for k in note:   # each note belongs to a pickup there is
    r,v,b=k.split(':');v=int(v);b=int(b)
    if not any(t[0]==v and t[1]==b for t in TRE.get(r,[])+extra.get(int(r),[])):print('no such pickup:',k)
open(os.path.join(WWW,'missables.js'),'w',encoding='utf8',newline='').write('/* missable pickups: see tools/missables/mkmiss.py */\nwindow.MISS='+json.dumps({'tag':tag,'extra':extra,'note':note},separators=(',',':'))+';\n')
print(len(tag),'tagged; not found:',miss)
