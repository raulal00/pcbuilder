"""Llegeix el panell del darrere d'una placa (back_panel_ports d'OpenDB) i en compta els ports.
Codi: lletra + quantitat, en l'ordre del panell. p PS/2 · u USB 2.0 · b USB 5 Gb/s · r USB 10 o 20 Gb/s tipus A · c USB-C ·
t Thunderbolt o USB4 · h HDMI · d DisplayPort · g VGA · v DVI · l xarxa · o òptic · j presa d'àudio · k botó · a connectors d'antena"""
import re
NUM={'one':1,'two':2,'three':3,'four':4,'five':5,'six':6}
def darrere(back):
    n={}
    add=lambda k,q:n.__setitem__(k,n.get(k,0)+q)
    # Si la fitxa dona els noms però no les quantitats, no serveix per comptar
    if back and sum(bool(re.match(r'\d+\s*[x×]?\s',str(s).strip())) or bool(re.search(r':',str(s))) for s in back)<.6*len(back): return ''
    for s in back or []:
        t=re.sub(r'[®™]','',str(s)).strip(); l=t.lower()
        m=re.match(r'(\d+)\s*[x×*]?\s*(?!\.\d)(?=\D)',l)
        q=int(m.group(1)) if m and not re.match(r'\d+(\.\d+)?\s*gb',l) else 1
        m2=re.search(r'\((?:max\.? )?(\d+) ?x',l)
        if q>12: q=1
        if re.search(r'mounting|bracket|header|front panel|internal',l): continue
        if re.search(r'antenn|^\d?\s*x?\s*sma\b',l) or re.search(r'wi-?fi|wireless|802\.11|bluetooth|^.{0,4}wlan',l):
            if not re.search(r'usb|hdmi',l): n['a']=max(n.get('a',0),q if 'antenn' in l and 2<=q<=4 else 2)
            continue
        if re.search(r'flash|cmos|bios|reset|button|\bkey\b|power switch|smart ?button|q-design',l) and not re.search(r'usb (2|3|4|5|10)|type-?[ac]|hdmi|displayport|audio|rj-?45',l): add('k',q); continue
        if re.search(r'ps/?2',l): add('p',1 if 'usb' in l else q); 
        if re.search(r'thunderbolt|usb ?4(?!\.\d)|40 ?gb',l) and not re.search(r'usb ?4 ?x',l): add('t',q); continue
        if re.search(r'usb|type-?\s?[ac]\b|superspeed',l) and not re.search(r'^.{0,6}ps/?2',l):
            fast='r' if re.search(r'gen ?2|10 ?gb|20 ?gb|3\.1(?! ?gen ?1)|3\.2 ?gen ?2',l) else 'b' if re.search(r'gen ?1|5 ?gb|3\.[012]',l) else 'u' if re.search(r'2\.0|1\.1|480',l) else 'b'
            a=sum(int(v) for v in re.findall(r'(\d+) ?x (?:usb )?type-?\s?a',l)); c=sum(int(v) for v in re.findall(r'(\d+) ?x (?:usb )?type-?\s?c',l))
            if a+c==0 or a+c>q and m and not m2:
                isc=bool(re.search(r'type-?\s?c|usb-c',l)) and not re.search(r'type-?\s?a',l)
                both=bool(re.search(r'type-?\s?c|usb-c',l)) and bool(re.search(r'type-?\s?a',l))
                if both: c=1; a=max(1,q-1) if q>1 else 1
                else: a,c=(0,q) if isc else (q,0)
            if a: add(fast,a)
            if c: add('c',c)
            continue
        if re.search(r'hdmi',l): add('h',q); 
        if re.search(r'display ?port|\bdp\b',l): add('d',q)
        if re.search(r'hdmi|display ?port|\bdp\b',l): continue
        if re.search(r'd-?sub|vga',l): add('g',q); continue
        if re.search(r'dvi',l): add('v',q); continue
        if re.search(r'rj-?45|\blan\b|ethernet',l): add('l',q); continue
        if re.search(r'spdif|s/pdif|optical',l) :
            add('o',1)
            if re.search(r'audio jack|jacks',l) and re.search(r'(\d) ?x? ?(?:hd )?audio|(\d) jacks',l): add('j',int(next(v for v in re.search(r'(\d) ?x? ?(?:hd )?audio|(\d) jacks',l).groups() if v)))
            continue
        if re.search(r'audio|jack|line[- ]?(in|out)|mic|speaker|headphone',l):
            if ':' in l and re.search(r'/|,',l.split(':',1)[1]): add('j',len([v for v in re.split(r'[/,]',l.split(':',1)[1]) if v.strip()]))
            else: add('j',q)
            continue
        if re.search(r'rj-?45|lan|ethernet|gb/s|gbe|network|gigabit|\bnic\b|gbit',l): add('l',q); continue
    for k,mx in dict(p=2,u=8,b=8,r=10,c=5,t=4,h=3,d=3,g=1,v=2,l=3,o=1,j=6,k=3,a=4).items():
        if n.get(k,0)>mx: n[k]=mx
    usb=sum(n.get(k,0) for k in 'ubrct')
    # Una fitxa sense USB o sense àudio i vídeo és una fitxa a mitges: val més no fer-la servir
    if usb<3 or usb>14 or not (n.get('j') or n.get('o') or usb>6) or not n.get('l'): return ''
    return ''.join(f'{k}{n[k]}' for k in 'pubrcthdgvlojka' if n.get(k))
if __name__=='__main__':
    import json,glob,collections,random
    fs=glob.glob('/home/claude/data/bc/open-db/Motherboard/*.json'); ok=tot=0; C=collections.Counter(); ex=[]
    for f in fs:
        d=json.load(open(f))
        if d.get('socket') not in('AM5','AM4','LGA1851','LGA1700','LGA1200','LGA 1851','LGA 1700','LGA 1200'): continue
        tot+=1; r=darrere(d.get('back_panel_ports')); ok+=bool(r)
        if r: ex.append((d['metadata']['name'],r,d['back_panel_ports']))
        elif len(d.get('back_panel_ports') or [])>3: C['dolent']+=1; (C['dolent']<9) and print('NO',d['metadata']['name'],d['back_panel_ports'])
    print(tot,ok,C); random.seed(5)
    for e in random.sample(ex,14): print(e)
