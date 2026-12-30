"""video-marks.py - keeps the lesson video tracker calm when ONLY a "Did you know?" box changed (Adam, 2026-12-30).
A box is part of a lesson's text, so track.py would send every changed lesson's video back for a full reread.
  python3 tools/video-marks.py save      before editing: remembers every lesson's fingerprint
  python3 tools/video-marks.py carry     after building: moves "reviewed" and "checked" marks to the new text,
                                         only for lessons that were already current. The others keep waiting.
It refuses to run while the video task is busy, and refuses if anything besides a box changed in a lesson."""
import sys,os,re,json,glob,hashlib,time
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));V=None
for c in (os.path.join(os.path.dirname(R),'Scripts','Video Pipeline'),os.path.join(os.path.dirname(os.path.dirname(R)),'Scripts','Video Pipeline')):
    if os.path.exists(c+'/engine/track.py'): V=c;break
if not V: sys.exit('Video Pipeline folder not found. Connect the Scripts folder first.')
if json.load(open(V+'/run-lock.json')).get('busy'): sys.exit('BUSY: the video task is running. Try again later.')
sys.path.insert(0,V+'/engine');import track
OUT=R+'/_video-marks.json';BOX=re.compile(r'<!-- DID-YOU-KNOW:START -->[\s\S]*?<!-- DID-YOU-KNOW:END -->')
def bare():
    """Fingerprint of each file with the boxes taken out."""
    fs=[f for d in ('Financial Literacy Course','EconomicsCourse','Fundemental Course','TA Course','TradingPsycologycourse') for f in glob.glob(f'{R}/{d}/stage-*.html')]+[R+'/'+g[0] for g in track.GUIDES]
    return {os.path.relpath(f,R):hashlib.sha1(re.sub(r'\s+',' ',BOX.sub('',open(f,encoding='utf8').read())).encode()).hexdigest() for f in fs}
now={m['key']:m['hash'] for m in track.modules(R)}
if sys.argv[1:]==['save']:
    json.dump(dict(at=time.time(),marks=now,bare=bare()),open(OUT,'w'));print('saved',len(now),'fingerprints')
elif sys.argv[1:]==['carry']:
    o=json.load(open(OUT));old=o['marks']
    if time.time()-o['at']>86400: sys.exit('The saved fingerprints are over a day old. Run save, then edit again.')
    diff=[f for f,h in bare().items() if o['bare'].get(f)!=h]
    if diff: sys.exit('More than a box changed, so nothing was carried over: '+', '.join(diff))
    p=V+'/state.json';st=json.load(open(p));les={}
    for f in glob.glob(V+'/lessons/*.json'):
        d=json.load(open(f,encoding='utf8'));les[f"{d['course']}-{d['stage']}-{d['module']}"]=d
    mark=lambda d,h:hashlib.sha1((json.dumps(d,sort_keys=True)+h).encode()).hexdigest()[:16]
    ch=[k for k in now if now[k]!=old.get(k)];r=c=0
    for k in ch:
        s=st.get(k)
        if not s: continue
        if s.get('hash')==old.get(k): s['hash']=now[k];r+=1
        if k in les and s.get('checked')==mark(les[k],old.get(k,'')): s['checked']=mark(les[k],now[k]);c+=1
    json.dump(st,open(p,'w'),indent=1);json.dump(dict(at=time.time(),marks=now,bare=bare()),open(OUT,'w'))
    print(f'{len(ch)} lesson(s) changed, {r} review and {c} fact-check marks carried over')
else: sys.exit(__doc__)
