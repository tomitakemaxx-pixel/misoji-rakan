# name: (src, x, y, w, h)   portrait crops with a little slack for camera moves
import os
W=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','work')
C={
 'pond':   ('h_sakura_02',  520,   0, 900,1333),
 'pond3':  ('h_sakura_03', 1010,   0, 900,1330),
 'chaya':  ('h_sakura_04',  700,   0, 900,1333),
 'cliff':  ('h_sakura_01',  700,   0, 900,1333),
 'stove':  ('h_men_19',     400,   0, 610, 912),
 'fire':   ('h_men_12',     420,   0, 580, 868),
 'sauna':  ('h_men_03',     380,   0, 710,1067),
 'dry':    ('h_men_20',     560,   0, 620, 933),
 'steam':  ('h_men_06',     420,   0, 620, 937),
 'mizu':   ('h_men_07',       0,   0,1400,1818),
 'chika':  ('h_men_15',     500,   0, 620, 932),
 'gaiki':  ('h_men_14',     760,   0, 620, 930),
 'lounge': ('h_men_08',     640,   0, 665,1001),
 'roten':  ('h_men_17',     520,   0, 620, 933),
 'asa':    ('h_men_01',     700,   0, 710,1067),
 'okujo':  ('h_men_09',     480,   0, 655, 981),
 'niku':   ('h_cuisine_diner_05', 560, 0, 735,1100),
 'nabe':   ('h_cuisine_diner_06', 360, 0, 705,1063),
 'sake':   ('h_cuisine_diner_02', 620, 0, 715,1070),
 'hakata': ('w_hakata',     640,   0, 960,1440),
 'kaisen': ('w_kaisendon',    0, 200,1590,2360),
 'kamome': ('w_kamome',     960,   0, 860,1280),
 'motsu':  ('w_motsunabe',  300,   0, 610, 922),
 'spa':    ('c_tenjin',     560,   0, 535, 800),
 'dusk':   ('w_dusk',       500,   0, 960,1440),
 'sashimi':('w_sashimi',    620,  60, 815,1220),
 'grill':  ('w_grill',      900,   0, 730,1091),
 'nakasu': ('w_nakasu',     640,   0, 860,1280),
 'sushi':  ('w_sushi',      240,   0, 960,1440),
 'mentai': ('w_mentaiko',   420,   0, 960,1440),
 'airport':('w_airport',    560,   0, 960,1440),
 'gate':   ('w_gate',       430,   0, 960,1440),
}
def path(n):
    p=W+'/src/'+n+'.jpg'
    if os.path.exists(p): return p
    raise SystemExit('missing '+p)
