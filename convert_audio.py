import json,subprocess,os,base64
res=json.load(open('fetched.json'));P='/mnt/user-data/outputs/kabir-v3/assets/audio/'
JING={'mission_success':'SAX02','mission_fail':'SAX01','level_up':'STEEL02','discovery':'PIZZI02','win':'STEEL10','lose':'PIZZI01','game_start':'PIZZI12','game_over':'STEEL01'}
cand={r['name']:r for r in res if r['folder']=='_cand'}
items=[r for r in res if r['folder']!='_cand']
for n,c in JING.items():
    r=dict(cand[c]);r['folder']='missions';r['name']=n;r['desc']='Jingle (%s) used for %s'%(c,n);items.append(r)
man=[];data={};tot=0
for r in items:
    os.makedirs(P+r['folder'],exist_ok=True);out=P+r['folder']+'/'+r['name']+'.mp3'
    amb=r['src'][0].startswith('Moodist');loop=r['name'].endswith('_loop')
    if amb:
        t=28 if loop else 10;ss=r.get('off',0) if loop else 0
        cmd=['ffmpeg','-v','error','-y','-ss',str(ss),'-t',str(t),'-i',r['file'],'-ac','1','-ar','32000','-af','afade=t=in:d=0.4,afade=t=out:st=%s:d=0.4,loudnorm=I=-23:TP=-3'%(t-.4),'-b:a','48k',out]
    else:
        cmd=['ffmpeg','-v','error','-y','-i',r['file'],'-ac','1','-ar','44100','-b:a','64k',out]
    subprocess.run(cmd,check=True)
    d=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',out],capture_output=True,text=True).stdout)
    sz=os.path.getsize(out);tot+=sz
    key=r['folder']+'/'+r['name'];data[key]=base64.b64encode(open(out,'rb').read()).decode()
    man.append(dict(file='assets/audio/'+key+'.mp3',category=r['folder'],description=r['desc'],duration_sec=round(d,2),size_bytes=sz,source_website=r['src'][0],source_url=r['src'][1],original_file_url=r['url'],license=r['src'][2],attribution=r['src'][3],loop=loop))
for d in['ambient','egyptian_streets','traffic','vehicles','characters','footsteps','interactions','comedy','missions','ui','weather','music']:os.makedirs(P+d,exist_ok=True)
man.sort(key=lambda m:(m['category'],m['file']))
tts=[dict(text=t,use='generated at runtime by the browser speechSynthesis (ar-EG voice if installed); no audio file',license='n/a (original text, system TTS)') for t in['يا نهار أبيض!','إيه يا عم الحاج؟','وسع يا جدع!','يا ساتر يا رب!','الله عليك يا نجم!','إيه اللي بيحصل ده؟','استنى يا باشا!','عاش يا معلم!']]
json.dump(dict(generated='2026-12-15',note='Files converted to mono MP3. Moodist ambience licenses are UNVERIFIED (see license field).',files=man,tts_voice_lines=tts),open(P+'audio_manifest.json','w'),ensure_ascii=False,indent=1)
js='/* مولّد تلقائيًا من assets/audio بواسطة tools/build_audio_data.py (base64 عشان يشتغل من file:// من غير سيرفر) */\nconst AUDIO_DATA='+json.dumps(data)+';\n'
open('/mnt/user-data/outputs/kabir-v3/src/audioData.js','w').write(js)
print(len(man),'files',round(tot/1e6,2),'MB mp3', round(len(js)/1e6,2),'MB js')
