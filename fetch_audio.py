import urllib.request,urllib.parse,os,json,concurrent.futures as cf
K='https://raw.githubusercontent.com/OmniTender-Systems/game-audio-assets/main/vendor/kenney/'
M='https://raw.githubusercontent.com/remvze/moodist/main/public/sounds/'
KS=('Kenney (kenney.nl) via GitHub repo OmniTender-Systems/game-audio-assets','https://kenney.nl/','CC0 1.0 Universal','Not required (credit to Kenney appreciated)')
MS=('Moodist ambient sound library (GitHub repo remvze/moodist, public/sounds)','https://github.com/remvze/moodist','UNVERIFIED: repo code is MIT, but per-sound licenses are not documented. Verify or replace before commercial release','Unknown')
def k(pack,f):return K+pack+'/Audio/'+urllib.parse.quote(f)
J='music-jingles'
items=[]
def add(folder,name,url,desc,src,**o):items.append(dict(folder=folder,name=name,url=url,desc=desc,src=src,**o))
for n,f in [('click_1','click_001'),('click_2','click_003'),('select_1','select_001'),('confirm_1','confirmation_001'),('confirm_2','confirmation_002'),('error_1','error_001'),('error_2','error_004'),('notify_1','question_001'),('open_1','open_001'),('close_1','close_001'),('back_1','back_001'),('pause_1','minimize_001'),('resume_1','maximize_001'),('toggle_1','toggle_001'),('tick_1','tick_001'),('loading_done','confirmation_004')]:
    add('ui','ui_'+n,k('interface-sounds',f+'.ogg'),'Interface sound '+f,KS)
add('ui','ui_hover_1',k('ui-audio','rollover1.ogg'),'Button hover',KS)
for n,f in [('concrete_1','footstep_concrete_000'),('concrete_2','footstep_concrete_001'),('concrete_3','footstep_concrete_002'),('wood_1','footstep_wood_000'),('wood_2','footstep_wood_001'),('wood_3','footstep_wood_002'),('carpet_1','footstep_carpet_000'),('carpet_2','footstep_carpet_001'),('grass_1','footstep_grass_000'),('grass_2','footstep_grass_001')]:
    add('footsteps','step_'+n,k('impact-sounds',f+'.ogg'),'Footstep '+n,KS)
for n,p,f,d in [('door_open_1','rpg-audio','doorOpen_1','Door opening'),('door_open_2','rpg-audio','doorOpen_2','Door opening'),('door_close_1','rpg-audio','doorClose_1','Door closing'),('door_close_2','rpg-audio','doorClose_2','Door closing'),('coins_1','rpg-audio','handleCoins','Handling coins'),('coins_2','rpg-audio','handleCoins2','Handling coins'),('pot_clank_1','rpg-audio','metalPot1','Metal pot clank (kitchen)'),('pot_clank_2','rpg-audio','metalPot2','Metal pot clank (kitchen)'),('knife_slice','rpg-audio','knifeSlice','Knife slicing food'),('metal_latch','rpg-audio','metalLatch','Metal latch (gate)'),('cloth_1','rpg-audio','cloth1','Cloth rustle'),('glass_clink_1','impact-sounds','impactGlass_light_000','Tea glass clink'),('glass_clink_2','impact-sounds','impactGlass_light_001','Tea glass clink'),('plate_set_1','impact-sounds','impactPlate_light_000','Plate set down'),('plate_set_2','impact-sounds','impactPlate_light_001','Plate set down'),('wood_tap','impact-sounds','impactWood_light_000','Wood tap (counter)'),('cash_1','casino-audio','chips-handle-1','Cash/chips handling'),('cash_2','casino-audio','chips-handle-2','Cash/chips handling'),('card_swipe','casino-audio','card-slide-1','Card slide (bank card)')]:
    add('interactions','act_'+n,k(p,f+'.ogg'),d,KS)
for i,f in enumerate(['pepSound1','pepSound3','phaseJump2','lowRandom']):add('comedy','funny_%d'%(i+1),k('digital-audio',f+'.ogg'),'Cartoon reaction blip '+f,KS)
# jingles chosen later by analysis: download candidates
for g,d in [('NES','8-Bit jingles'),('HIT','Hit jingles'),('SAX','Sax jingles'),('STEEL','Steel jingles'),('PIZZI','Pizzicato jingles')]:
    for i in range(0,17):
        add('_cand','%s%02d'%(g,i),K+J+'/Audio/'+urllib.parse.quote(d)+'/jingles_%s%02d.ogg'%(g,i),'jingle candidate',KS)
A=[('egyptian_streets','busy_street_loop','urban/busy-street','Busy street ambience',20),('egyptian_streets','crowd_murmur_loop','urban/crowd','Crowd murmur / pedestrians talking',5),('egyptian_streets','neighborhood_night_loop','places/night-village','Quiet neighborhood at night',5),('traffic','traffic_loop','urban/traffic','City traffic',2),('traffic','road_noise_loop','urban/road','Road noise / cars passing',5),('ambient','coffee_shop_loop','places/cafe','Coffee shop atmosphere',5),('ambient','restaurant_loop','places/restaurant','Restaurant atmosphere (plates, voices)',5),('ambient','birds_loop','animals/birds','Birds',5),('ambient','dog_barking','animals/dog-barking','Dog barking',0),('ambient','ceiling_fan_loop','things/ceiling-fan','Ceiling fan hum',0),('ambient','crickets_night_loop','animals/crickets','Crickets at night',5),('weather','rain_heavy_loop','rain/heavy-rain','Heavy rain',0),('weather','rain_light_loop','rain/light-rain','Light rain',5),('weather','thunder','rain/thunder','Thunder',0),('weather','wind_loop','nature/wind','Wind',5),('vehicles','ambulance_siren','urban/ambulance-siren','Ambulance siren passing',0)]
for fo,n,p,d,off in A:add(fo,n,M+p+'.mp3',d,MS,off=off)
os.makedirs('raw',exist_ok=True)
def dl(it):
    fn='raw/'+it['folder']+'__'+it['name']+('.mp3' if it['url'].endswith('.mp3') else '.ogg')
    if os.path.exists(fn) and os.path.getsize(fn)>500:return it,fn,'cached'
    try:
        d=urllib.request.urlopen(urllib.request.Request(it['url'],headers={'User-Agent':'Mozilla/5.0'}),timeout=60).read()
        if len(d)<500 or d[:4] not in(b'OggS',b'ID3\x04',b'ID3\x03',b'\xff\xfb\x90\x44') and d[:2] not in(b'\xff\xfb',b'\xff\xf3',b'\xff\xf2'):
            if not (d[:4]==b'OggS' or d[:3]==b'ID3' or d[0]==0xff):return it,fn,'BADHEADER'
        open(fn,'wb').write(d);return it,fn,'ok'
    except Exception as e:return it,fn,'ERR %s'%e
res=[]
with cf.ThreadPoolExecutor(8) as ex:
    for it,fn,st in ex.map(dl,items):
        it['file']=fn;it['status']=st;res.append(it)
json.dump(res,open('fetched.json','w'),ensure_ascii=False)
from collections import Counter
print(Counter(r['status'].split()[0] for r in res));print([ (r['name'],r['status']) for r in res if r['status'] not in('ok','cached')][:20])
