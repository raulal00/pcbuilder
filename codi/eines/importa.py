"""Importa un subconjunt de BuildCores OpenDB -> src/db.js (CC BY-NC-SA 4.0)."""
import sys; sys.path.insert(0,__import__("os").path.dirname(__import__("os").path.abspath(__file__)))
from darrere import darrere
import json,glob,re,collections,sys,os
AQUI=os.path.dirname(os.path.abspath(__file__))
if len(sys.argv)<2: sys.exit('Us: python3 eines/importa.py <carpeta open-db de BuildCores>')
ROOT=os.path.join(sys.argv[1],'')
def load(d):
    out=[]
    for f in sorted(glob.glob(f'{ROOT}{d}/*.json')):
        try: out.append(json.load(open(f)))
        except Exception: pass
    return out
num=lambda v:v if isinstance(v,(int,float)) and not isinstance(v,bool) and v>0 else None
COL=r'\b(black|white|silver|gr[ae]y|red|blue|green|pink|orange|yellow|purple|gold(?!en)|brown|beige|multicolor|snow|chalk|charcoal|copper|teal|cyan|matte|gunmetal|panda|cherry|walnut)\b'
ver=lambda x:bool(x['metadata'].get('last_manually_spec_verified_at'))
yr=lambda x:x['metadata'].get('releaseYear') or 0
BR={'asus':'ASUS','msi':'MSI','asrock':'ASRock','evga':'EVGA','seasonic':'Seasonic','deepcool':'DeepCool','thermaltake':'Thermaltake','silverstone':'SilverStone','inno3d':'Inno3D','inno3d ':'Inno3D','zotac':'Zotac','gigabyte':'Gigabyte','montech':'Montech','coolermaster':'Cooler Master','arctic':'Arctic','lian li':'Lian Li','lian-li':'Lian Li','nzxt':'NZXT','hyte':'HYTE','sapphire':'Sapphire','xfx':'XFX','powercolor':'PowerColor','pny':'PNY','western digital':'WD','kingston':'Kingston','g.skill':'G.Skill','teamgroup':'TeamGroup','team group':'TeamGroup','adata':'ADATA','id-cooling':'ID-Cooling','gskill':'G.Skill','fsp group':'FSP','antec':'Antec','sk hynix':'SK hynix','wd':'WD','nvidia':'NVIDIA','jonsbo':'Jonsbo','noctua':'Noctua','be quiet!':'be quiet!'}
def brand(x):
    b=(x['metadata'].get('manufacturer') or '').strip(); return BR.get(b.lower(),b)
def clean(n,b,cut=None,drop=()):
    n=re.sub(r'[™®]','',n); n=re.sub(r'\([^)]*\)','',n) if '(' in n and not re.search(r'\((19|20)\d\d\)',n) else n
    if cut: n=re.split(cut,n,maxsplit=1,flags=re.I)[0]
    for d in drop: n=re.sub(d,' ',n,flags=re.I)
    n=re.sub(COL,' ',n,flags=re.I); n=re.sub(r'\s[/&,|-]+(?=\s|$)',' ',n); n=re.sub(r'\s+',' ',n).strip(' -/,&|')
    if b and n.lower().startswith(b.lower()): n=n[len(b):].strip(' -')
    # majúscules cridaneres -> normal, excepte sigles curtes i models amb xifres
    n=' '.join(w if (len(w)<=4 or not w.isupper() or not w.isalpha()) else w.capitalize() for w in n.split())
    n=re.sub(r'\b(\w+)(\s+\1)+\b',r'\1',n,flags=re.I)
    return n.replace('|','/')
# Una fila recorda la fitxa d'on ve, per treure'n després les connexions i les referències
class Row(list):
    def __init__(s,l,x=None): super().__init__(l); s.x=x
    def __getitem__(s,i):
        v=super().__getitem__(i); return Row(v,s.x) if isinstance(i,slice) else v
    def __add__(s,o): return Row(super().__add__(o),s.x)
def dedupe(rows,key,score):
    best={}
    for r in rows:
        k=key(r)
        if k not in best or score(r)>score(best[k]): best[k]=r
    return list(best.values())
def dark(x,n):
    c=' '.join(x.get('color') or [])+' '+n
    return 0 if re.search('black|charcoal',c,re.I) or not re.search('white|chalk|snow|silver',c,re.I) else 1

# Llocs de disc: [3,5", 2,5"], o buits si la fitxa no els dona
def bays(x):
    a,b=x.get('internal_3_5_bays'),x.get('internal_2_5_bays')
    return [min(int(a),12),min(int(b),12)] if isinstance(a,(int,float)) and isinstance(b,(int,float)) and a+b>0 else ['','']
def sata(x):
    v=num((x.get('storage_devices') or {}).get('sata_6_gb_s')); return int(v) if v and v<=12 else ''
OUT={}; REP={}
# ---------- caixes ----------
KB={'AeroCool','Aerocool','SHARKOON','GAMEMAX','Mars Gaming','KOLINK','BitFenix','PC Cooler','Rosewill','DIYPC','Apevia','ARCTIC','Raidmax','DARKROCK','MUSETEX','Formula V Line','Fractal Design','Corsair','Lian Li','NZXT','be quiet!','Cooler Master','Phanteks','Montech','HYTE','Antec','Thermaltake','DeepCool','ASUS','MSI','Gigabyte','SilverStone','Jonsbo','darkFlash','Cougar','Endorfy','ENDORFY','Sharkoon','InWin','In Win','SAMA','Okinos','Geometric Future','Kolink','Aerocool','Zalman','Bitfenix','GAMDIAS','Raijintek','RAIJINTEK','Mars Gaming','Nox','NOX','Tempest','Enermax','Akasa','Chieftec','Xigmatek','Silverstone','FSP','Seasonic','Ssupd','SSUPD','ADATA','XPG','Metallicgear','MetallicGear','APNX','Havn','HAVN','TRYX','Segotep','GameMax','Gamemax','Cooler Master ','Vetroo','Azza','AZZA','Rosewill','Hyte','iBUYPOWER'}
rows=[];why=collections.Counter()
for x in load('PCCase'):
    m=x['metadata'];b=brand(x);d=x.get('dimensions_mm')
    if b not in KB or not d: continue
    n0=m['name']; D,W,H=(num(d.get(k)) for k in('depth','width','height'))
    if not(D and W and H): continue
    # Placa girada, caixes obertes o font en un lloc que no s'ha pogut confirmar: val més no tenir-les que tenir-les malament
    if re.search(r'\bALTA F[12]\b|\bRV05|Xhuttle|Core P\d|ModFree|QUBE 540|LUCA L70|Cronox',n0,re.I): why['disposició']+=1; continue
    if re.search(r'rack|mount|htpc|open|frame(?! 4)|bench|\bcte\b|the tower|tower \d|node 804|cube|inverted|dual[- ]system|raven|ft0|lucid|theta|\bmod\b|core x|bundle|with.*psu|\bw/.*psu',n0,re.I) and 'FRAME 4000' not in n0: why['tipus']+=1; continue
    if D<W: D,W=W,D   # registres amb fons i amplada intercanviats
    ff=x.get('form_factor') or ''; sup=x.get('supported_motherboard_form_factors') or []
    f='ATX' if ('ATX' in sup or 'EATX' in sup) else 'mATX' if 'Micro ATX' in sup else None
    if not f: why['itx']+=1; continue
    g,c,p,sh=num(x.get('max_video_card_length')),num(x.get('max_cpu_cooler_height')),num(x.get('max_psu_length')),x.get('power_supply_shroud')
    if not g or not c or not 240<=g<=D-12 or not 110<=c<=W-28: why['marges']+=1; continue
    if not(330<=D<=660 and 180<=W<=345 and 330<=H<=660): why['mides']+=1; continue
    fm=x.get('supported_power_supply_form_factors') or []
    if fm and 'ATX' not in fm: why['fmt']+=1; continue
    # Models que no segueixen la regla de la mida. 3: a baix i al davant · 4: penjada al davant, al costat de la placa · 5: al sostre
    esp=next((k for rx,k in ((r'Lancool 207',3),(r'\bHS0[12]\b',4),(r'Torrent Compact',5)) if re.search(rx,n0,re.I)),0)
    if esp: kind=esp
    elif W>=285 or (W>=265 and sh is False):
        if W-c<106 or H<(385 if f=='ATX' else 330) or H>535: why['dual']+=1; continue
        kind=2
    else:
        if H<(441 if f=='ATX' else 384) or sh is False or W>262: why['ambigua']+=1; continue
        kind=1
    if not p and not sh and yr(x)<2020 and not ver(x): why['pobre']+=1; continue
    n1=re.sub(r'Brushed Alumin(um|ium).*|\bDual Chamber\b|CS-HYTE\S*|(?<=XL)-[AWX]\b','',n0)
    # «Mini» és part del nom (Pop Mini, Vector V100 Mini) si no va amb el format o la mena de caixa
    n1=re.sub(r'\bmini\b(?!\s*[-/]?\s*(e?-?atx|itx|tower|case|desktop|chassis|micro|m-?atx|dtx))','Mlni',n1,flags=re.I)
    n=clean(n1,b,r'\b(e?-?atx|micro|mini|mid|full|matx|m-atx|computer case|pc case|gaming case|case\b|desktop|chassis)[ -]?',(r'\btempered glass\b.*',r'\bwith\b.*',r'\bTG\b.*',r'\bw/.*',r'\bside panel\b.*',r'\b(light|dark|clear) tint\b',r'\bsolid\b',r'\bwindow\b',r'\bA?-?RGB\b',r'\bAmbience\b',r'\bEdition\b',r'\bmid-?$'))
    n=re.sub(r'\b(iCUE LINK|iCUE)\s*','',n).replace('Mlni','Mini'); n=re.sub(r'\s(WH|BK|—|–)$','',n).strip(' —–-')
    if len(n)<2 or len(n)>36: continue
    st='w' if re.search('wood|walnut|oak|heritage|bamboo',n0,re.I) else 'g' if kind==2 or re.search(r'pano|view|vista|glass front|crystal|aqua|prism|\bLX\b|vision|duo|king|xt view',n0,re.I) else 'm' if re.search('mesh|air|flow|lancool|torrent|performance',n0,re.I) else 'p'
    rows.append(Row([b,n,f+('+' if 'EATX' in sup else ''),round(D),round(W),round(H),round(g),round(c),round(p) if p and 130<=p<=400 else 0,kind,st,dark(x,n0),1 if x.get('supports_rear_connecting_motherboard') else 0,yr(x),ver(x),*bays(x)],x))
rows=dedupe(rows,lambda r:(r[0],r[1].lower()),lambda r:(bool(r[8]),r[14],r[13],-r[11]))
OUT['case']=[r[:13]+r[15:17] for r in sorted(rows,key=lambda r:(r[0].lower(),r[1].lower()))]; REP['case']=why
# ---------- plaques ----------
# Ranures M.2: una xifra per ranura, amb la generació PCIe. «cut» vol dir que la fitxa les repeteix i s'han retallat
def m2s(l,f):
    g=[]
    for q in l:
        t=str(q.get('interface') or ''); k=re.search(r'(?:PCIe|PCIE|Gen)\s*(?:Gen)?\s*(\d)',t)
        if k and k.group(1) in '345': g.append(int(k.group(1)))
        elif 'SATA' in t.upper(): continue
        else: g.append(4)
    top={'ATX':6,'mATX':4,'ITX':3}[f]; cut=len(g)>top
    if not g: return '4',1
    if cut: g=g[:{'ATX':4,'mATX':3,'ITX':2}[f]]
    return ''.join(map(str,g)),1 if cut else 0
SK={'AM5':0,'LGA 1851':1,'LGA1851':1,'AM4':2,'LGA 1700':3,'LGA1700':3,'LGA 1200':4,'LGA1200':4}
CH={'B850','B850E','B840','X870','X870E','B650','B650E','A620','X670E','Z890','B860','H810','B550','X570','A520','B450','B760','Z790','H610','B660','H770','Z690','H670','X470','B350','X370','A320','Z590','B560','H510','H570','Z490','B460','H410','H470'}
rows=[]
for x in load('Motherboard'):
    s=x.get('socket');b=brand(x)
    if s not in SK or b not in('ASUS','MSI','Gigabyte','ASRock','NZXT','Biostar','BIOSTAR'): continue
    ch=(x.get('chipset') or '').replace('AMD ','').replace('Intel ','')
    if ch not in CH: continue
    f={'ATX':'ATX','Micro ATX':'mATX','Mini-ITX':'ITX'}.get(x.get('form_factor'))
    mem=x.get('memory') or {}; dd=mem.get('ram_type') or x.get('ram_type'); sl=num(mem.get('slots')) or num(x.get('slots'))
    dd=5 if dd=='DDR5' or SK[s]<2 else 4 if dd=='DDR4' or SK[s] in(2,4) else None
    if not f or not dd or sl not in(2,4) or (SK[s] in(2,4) and dd==5): continue
    m2=[q for q in(x.get('m2_slots') or []) if (q.get('key') or 'M')=='M']; g5=max([float(re.search(r'PCIe (\d)',q.get('interface') or '').group(1)) if re.search(r'PCIe (\d)',q.get('interface') or '') else 0 for q in m2] or [0])
    n0=x['metadata']['name']
    n=clean(n0,b,None,(r'\b(AMD|Intel)\b',r'\b(AM[45]|LGA ?\d{4}|DDR[45]|E?ATX|Micro ATX|Mini[- ]ITX|Micro|Mini ITX|Motherboard|Gaming Motherboard)\b',r'\bE?-?ATX\b',r'\bSocket\b.*',r'\bRev\b.*'))
    n=re.sub(r'\b(\w+)( \1)+\b',r'\1',n)
    w=n.split()
    if len(w)>1 and re.fullmatch(ch,w[0],re.I) and any(ch.lower() in q.lower() for q in w[1:]): w=w[1:]
    n=' '.join(w); 
    n=re.sub(r'\s+',' ',n).strip()
    if len(n)<4 or len(n)>42: continue
    bk=x.get('back_connect_connectors'); btf=1 if bk and bk is not False or re.search(r'\bBTF\b|project zero|stealth',n0,re.I) else 0
    rows.append(Row([b,n,f,SK[s],dd,int(sl),btf,m2s(m2,f)[0],sata(x),ch,1 if re.search('white|snow|ice|\\bA\\b|pro ice|aero',n0,re.I) else 0,m2s(m2,f)[1],ver(x),yr(x)],x))
rows=dedupe(rows,lambda r:(r[0],''.join(sorted(re.sub(r'[^a-z0-9]+',' ',re.sub(r'wi-?fi\s*(?=\d)','wifi',r[1].lower())).split())),r[4]),lambda r:(-r[11],r[8]!='',r[12],len(r[7]),r[13]))
OUT['mobo']=[r[:12] for r in sorted(rows,key=lambda r:(r[3],r[0].lower(),r[1].lower()))]
# ---------- gràfiques ----------
CHIP={**{f'GeForce {k}':k for k in('RTX 5090','RTX 5080','RTX 5070 Ti','RTX 5070','RTX 5060 Ti','RTX 5060','RTX 5050','RTX 4090','RTX 4080 SUPER','RTX 4080','RTX 4070 Ti SUPER','RTX 4070 Ti','RTX 4070 SUPER','RTX 4070','RTX 4060 Ti','RTX 4060')},'GeForce RTX 5060 Ti 16 GB':'RTX 5060 Ti',**{f'Radeon {k}':k for k in('RX 9070 XT','RX 9070','RX 9070 GRE','RX 9060 XT','RX 7900 XTX','RX 7900 XT','RX 7900 GRE','RX 7800 XT','RX 7700 XT','RX 7600 XT','RX 7600')},'Radeon RX 9060 XT 16 GB':'RX 9060 XT','Radeon RX 9060 XT 8 GB':'RX 9060 XT','Arc B580':'Arc B580','Arc B570':'Arc B570'}
MAXW={'RTX 5090':600,'RTX 5080':400,'RTX 5070 Ti':350,'RTX 5070':300,'RTX 5060 Ti':200,'RTX 5060':170,'RTX 5050':140,'RTX 4090':600}
OLD={'RTX 3090 Ti':450,'RTX 3090':350,'RTX 3080 Ti':350,'RTX 3080':320,'RTX 3070 Ti':290,'RTX 3070':220,'RTX 3060 Ti':200,'RTX 3060':170,'RTX 3050':130,'RTX 2080 Ti':250,'RTX 2080 SUPER':250,'RTX 2080':215,'RTX 2070 SUPER':215,'RTX 2070':175,'RTX 2060 SUPER':175,'RTX 2060':160,'GTX 1660 Ti':120,'GTX 1660 SUPER':125,'GTX 1660':120,'GTX 1650':75,'GTX 1080 Ti':250,'GTX 1080':180,'GTX 1070 Ti':180,'GTX 1070':150,'GTX 1060':120,'RX 6950 XT':335,'RX 6900 XT':300,'RX 6800 XT':300,'RX 6800':250,'RX 6750 XT':250,'RX 6700 XT':230,'RX 6650 XT':180,'RX 6600 XT':160,'RX 6600':132,'RX 6500 XT':107,'RX 5700 XT':225,'RX 5700':180,'RX 5600 XT':150,'RX 5500 XT':130,'RX 580':185,'RX 570':150,'Arc A770':225,'Arc A750':225,'Arc A580':185,'Arc A380':75}
for k in OLD:
    CHIP[('GeForce ' if k[1]=='T' else 'Radeon ' if k[0]=='R' else '')+k]=k
CHIP.update({'GeForce RTX 3080 10 GB':'RTX 3080','GeForce RTX 3080 12 GB':'RTX 3080','GeForce RTX 3060 12 GB':'RTX 3060','GeForce RTX 3060 8 GB':'RTX 3060','GeForce RTX 3070 LHR':'RTX 3070','GeForce RTX 3060 Ti LHR':'RTX 3060 Ti','GeForce RTX 3080 LHR':'RTX 3080','GeForce RTX 3050 8 GB':'RTX 3050','GeForce RTX 3050 6 GB':'RTX 3050','GeForce GTX 1060 6 GB':'GTX 1060','GeForce GTX 1060 3 GB':'GTX 1060','GeForce RTX 2060 12 GB':'RTX 2060'})
NOMW={'RTX 5090':575,'RTX 5080':360,'RTX 5070 Ti':300,'RTX 5070':250,'RTX 5060 Ti':180,'RTX 5060':145,'RTX 5050':130,'RTX 4090':450,'RTX 4080 SUPER':320,'RTX 4080':320,'RTX 4070 Ti SUPER':285,'RTX 4070 Ti':285,'RTX 4070 SUPER':220,'RTX 4070':200,'RTX 4060 Ti':160,'RTX 4060':115,'RX 9070 XT':304,'RX 9070':220,'RX 9070 GRE':220,'RX 9060 XT':160,'RX 7900 XTX':355,'RX 7900 XT':315,'RX 7900 GRE':260,'RX 7800 XT':263,'RX 7700 XT':245,'RX 7600 XT':190,'RX 7600':165,'Arc B580':190,'Arc B570':150,**OLD}
rows=[]
for x in load('GPU'):
    c=CHIP.get(x.get('chipset')); b=brand(x); L=num(x.get('length')); s=num(x.get('total_slot_width')); mem=num(x.get('memory')); n0=x['metadata']['name']
    if not(c and L and s and mem) or not 145<=L<=400 or not 1.5<=s<=4.6: continue
    if re.search(r'hybrid|water|liquid|suprim liquid|aio|waterforce|\bEK\b|laptop|refurb|bundle|hydro|\bBTF\b',n0,re.I) or re.search('water|liquid|aio',str(x.get('cooling')),re.I): continue
    mf=re.search(r'(\d)',str(x.get('cooling') or '')); fans=int(mf.group(1)) if mf else 0
    est=0
    if not 1<=fans<=3: fans=3 if L>=285 else 2 if L>=185 else 1
    nw=NOMW[c]; t=num(x.get('tdp')) or nw
    if not nw*.85<=t<=nw*1.3: t=nw
    pc=x.get('power_connectors') or {}; hp=(pc.get('pcie_12VHPWR') or 0)+(pc.get('pcie_12V_2x6') or 0); e8=pc.get('pcie_8_pin') or 0; s6=pc.get('pcie_6_pin') or 0
    plug='h' if hp else f'{e8}' if e8 else 's' if s6 else 'h' if nw>=220 and c[:6] in('RTX 40','RTX 50') else '0' if nw<=75 else '1' if nw<200 else '2'
    n=clean(n0,b,None,(r'\b(NVIDIA|GeForce|AMD|Radeon|Intel|Graphics Card|Graphics|Video Card|GDDR\dX?|PCIe? ?\d?(\.0)?|Overclocked|GPU|Edition|DLSS ?\d?|Triple Fan|Dual Fan|Dual-Fan)\b',r'\b\d+ ?GB?\b',r'\b\d+G\b',re.escape(c).replace(r'\ ',r'[ -]?')+r'(?![ ]?(Ti|SUPER|XT|XTX|GRE)\b)',r'\bGeforce\b',r'\b192-bit|256-bit|128-bit\b'))
    n=re.sub(r'\s*[-–]\s*$','',re.sub(r'\s+',' ',n)).strip(' -/,&|')
    if len(n)>30 or re.search(r'RTX|\bRX\b|HDMI|DisplayPort',n): 
        se=x['metadata'].get('series') or ''
        n=clean(se,b) if se and not re.search('RTX|RX |Default|GeForce|Radeon',se) else ''
        if not n: continue
    rows.append(Row([b,n,c,round(L),s,int(t),fans,plug,int(mem),1 if re.search('white|snow|ice|aero|frost',n0,re.I) else 0,ver(x),yr(x)],x))
def gkey(r): return (r[0],r[2],r[8],re.sub(r'\b(oc|white|v\d)\b|[^a-z0-9]','',r[1].lower()))
rows=dedupe(rows,gkey,lambda r:(r[10],-r[9],-len(r[1])))
for r in rows:
    if r[2]=='RTX 3090 Ti': r[7]='h'
CO=list(NOMW); OUT['gpu']=[r[:10] for r in sorted(rows,key=lambda r:(CO.index(r[2]),r[0].lower(),r[1].lower()))]
# ---------- fonts ----------
rows=[]
PB={'Corsair','Seasonic','be quiet!','MSI','ASUS','Gigabyte','Cooler Master','Thermaltake','EVGA','SilverStone','FSP','NZXT','Lian Li','DeepCool','Antec','Montech','Phanteks','XPG','ADATA','Fractal Design','Super Flower','Cougar','Enermax','Endorfy','ENDORFY','Sharkoon','Chieftec','ASRock','Zalman','Xilence','Thermalright','HYTE','SAMA','GAMDIAS','Kolink','Nox','Mars Gaming','Tempest','TeamGroup','Seasonic ','Razer','BitFenix','APNX','Segotep','Vetroo','Biostar'}
for x in load('PSU'):
    b=brand(x);w=num(x.get('wattage'));L=num(x.get('length'));f=x.get('form_factor');n0=x['metadata']['name']
    f={'ATX/EPS':'ATX','ATX':'ATX','SFX':'SFX','SFX-L':'SFX-L'}.get(f)
    if b not in PB or not w or not L or not f or w<400 or w>2200: continue
    if re.search(r'SFX-?L',n0,re.I): f='SFX-L'
    if f!='ATX' and L>=125: f='SFX-L'
    if f=='ATX' and not 120<=L<=230 or f!='ATX' and not 95<=L<=135: continue
    cn=x.get('connectors') or {}; tot=sum(v for v in cn.values() if isinstance(v,(int,float)))
    hp=(cn.get('pcie_12vhpwr') or 0)+(cn.get('pcie_12v_2x6') or 0)
    # només es diu «no en té» quan la fitxa de connectors és completa
    h=1 if hp else 0 if (cn.get('eps_8_pin') and cn.get('pcie_6_plus_2_pin')) else 2
    ef=re.search(r'(bronze|silver|gold|platinum|titanium)',str(x.get('efficiency_rating')),re.I); ef=ef.group(1)[0].upper() if ef else ''
    ef={'B':'b','S':'s','G':'g','P':'p','T':'t'}.get(ef,'')
    n=clean(n0,b,None,(r'80 ?(PLUS|\+)\s*\w*',r'\b(Certified|Cybenetics|Fully|Semi|Non|Full|Modular|Power Supply|PSU|SFX-L|SFX|ATX|Ready|PCIe ?\d?\.?\d?|ATX ?\d\.\d|White|High Performance|Series|Unit)\b',r'(Fully|Semi|Non)-Modular',r'\b\d{3,4} ?W(att)?s?\b',r'\b(Platinum|Titanium|Bronze)\b(?=\s*$)',r'[—–|].*',r'(?<=\d) ?\+'))
    n=re.sub(r'\bEfficien\w+\b.*','',n).strip(' -/,&|.'); n=re.sub(r'\s+',' ',n)
    if len(n)<2 or len(n)>30: continue
    rows.append(Row([b,n,'ASX'.index({'ATX':'A','SFX':'S','SFX-L':'X'}[f]),int(w),round(L),ef,h,yr(x),ver(x)],x))
rows=dedupe(rows,lambda r:(r[0],re.sub(r'[^a-z0-9]','',re.sub(r'\((19|20)\d\d\)','',r[1].lower())),r[3],r[2]),lambda r:(r[6]!=2,r[8],r[7]))
# es queden les sèries actuals: any conegut >=2020, o connector natiu, o fitxa verificada
rows=[r for r in rows if r[7]>=2018 or r[6]==1 or r[8]]
OUT['psu']=[r[:7] for r in sorted(rows,key=lambda r:(r[0].lower(),r[1].lower(),r[3]))]
# ---------- memòria ----------
rows=[]
RB={'Corsair','G.Skill','Kingston','Crucial','TeamGroup','ADATA','Patriot','Lexar','Klevv','KLEVV','Silicon Power','PNY','Mushkin','Acer','OCPC','GeIL','Geil','XPG'}
for x in load('RAM'):
    b=brand(x);t=x.get('ram_type');q=x.get('modules') or {};H=num(x.get('height'));sp=num(x.get('speed'));n0=x['metadata']['name']
    k,cap=q.get('quantity'),q.get('capacity_gb')
    if b not in RB or t not in('DDR4','DDR5') or k not in(1,2,4) or not cap or not sp or (H and not 25<=H<=70): continue
    if 'SO' in str(x.get('form_factor')) or re.search('sodimm|so-dimm|laptop|cudimm|r-?dimm|registered',n0,re.I) or x.get('registered')=='Registered': continue
    if k==1 and cap<16 or k==4 and t=='DDR4': continue
    if t=='DDR4' and not(2666<=sp<=4400): continue
    if t=='DDR5' and not(4800<=sp<=9000): continue
    se=x['metadata'].get('series') or ''
    n=clean(se,b,None,(r'\bDDR[45]\b.*',r'\bfor\b.*')) if se and se!='Default' else clean(n0,b,r'\b(\d+ ?GB|DDR[45]|\d{4,})')
    rg=1 if x.get('rgb') or 'RGB' in n0 else 0
    if rg and 'RGB' not in n: n+=' RGB'
    if len(n)<3 or len(n)>30: continue
    rows.append(Row([b,n,int(t[3]),k,int(cap),int(sp),int(num(x.get('cas_latency')) or 0),round(H,1) if H else 0,rg,1 if re.search('white|silver',n0,re.I) and not re.search('black',n0,re.I) else 0],x))
rows=dedupe(rows,lambda r:(r[0],re.sub(r'[^a-z0-9]','',r[1].lower()),r[2],r[3],r[4],r[5]),lambda r:(r[7]>0,-r[9],-(r[6] or 99)))
HS={}
for r in rows:
    if r[7]: HS.setdefault((r[0],r[1].lower(),r[2]),r[7])
# Alçada desconeguda: la d'un altre kit de la mateixa sèrie; si no n'hi ha, la dedueix el programa i ho diu
for r in rows:
    if not r[7]: r[7]=HS.get((r[0],r[1].lower(),r[2]),0)
OUT['ram']=[r for r in sorted(rows,key=lambda r:(-r[2],r[0].lower(),r[1].lower(),r[3]*r[4],r[5]))]
# ---------- SSD ----------
def HDDNAME(n):
    for a,b in (('BarraCuda Pro','BarraCuda Pro'),('IronWolf Pro','IronWolf Pro'),('SkyHawk AI','SkyHawk AI'),('Red Plus','Red Plus'),('Red Pro','Red Pro'),('Purple Pro','Purple Pro'),('BarraCuda','BarraCuda'),('IronWolf','IronWolf'),('SkyHawk','SkyHawk'),('Exos','Exos'),('Ultrastar','Ultrastar'),('Blue','Blue'),('Black','Black'),('Gold','Gold'),('Purple','Purple'),('Red','Red'),('P300','P300'),('X300','X300'),('N300','N300'),('S300','S300')):
        if re.search(r'\b'+a+r'\b',n,re.I): return b
rows=[]
SB={'Samsung','WD','Crucial','Kingston','Corsair','Seagate','SK hynix','Lexar','TeamGroup','ADATA','Patriot','Gigabyte','MSI','PNY','Sabrent','Silicon Power','SanDisk','Kioxia','KIOXIA','Solidigm','Acer','Klevv','Fikwot','Nextorage','Netac','Verbatim'}
for x in load('Storage'):
    if not x.get('nvme') or x.get('form_factor')!='M.2-2280': continue
    b=brand(x);c=num(x.get('capacity'));g=re.search(r'PCIe (\d)',x.get('interface') or '');n0=x['metadata']['name']
    if b not in SB or not c or c<480 or not g or int(g.group(1))<3: continue
    n=clean(n0,b,r'\b(\d+(\.\d+)? ?[TG]B|SSD|M\.2|NVMe|Internal|Solid)\b',(r'\bwith\b.*',))
    n=re.sub(r'^(WD|Western Digital)[ _]+','',n); n=re.sub(r'^black (?=SN)','Black ',n,flags=re.I); n=re.sub(r' w/.*','',n,flags=re.I)
    if len(n)<2 or len(n)>28: continue
    rows.append(Row([b,n,int(g.group(1)),round(c/1000 if c>=1000 else c/1000,2),yr(x)],x))
rows=[r for r in dedupe(rows,lambda r:(r[0],re.sub(r'[^a-z0-9]','',r[1].lower()),r[3]),lambda r:r[2]) if r[2]>3 or r[3]>=1]
rs,rh=[],[]
for x in load('Storage'):
    b=brand(x);c=num(x.get('capacity'));n0=x['metadata']['name']
    if x.get('interface')!='SATA 6.0 Gb/s' or not c: continue
    if x.get('form_factor')=='2.5"' and x.get('storage_type')=='SSD' and b in SB and c>=440:
        n=clean(n0,b,r'\b(\d+(\.\d+)? ?[TG]B|SSD|SATA|III|Internal|Solid State Drive|Solid|State|Drive|6\.0 ?Gb/s|3D NAND|TLC|QLC)\b',(r'\bwith\b.*',r'2\.5.*')); n=re.sub(r'^(WD|Western Digital)[ _]+','',n); n=re.sub(r'\s+',' ',n).strip(' -')
        if 2<=len(n)<=24 and not re.search(r'enterprise|data ?cent|PM8|SM8|D3-|DC\d|5[0-9]00|premier (pro )?sp|^sp\d',n0,re.I) and n.lower() not in('western digital','wd','easystore','barracuda compute'): rs.append(Row([b,n,'s',round(c/1000,2),yr(x)],x))
    if x.get('form_factor')=='3.5"' and x.get('storage_type')=='HDD' and b in('Seagate','WD','Toshiba') and c>=1000:
        n=HDDNAME(n0); k=re.search(r'(\d{4}) ?RPM',n0,re.I)
        if n and k: rh.append(Row([b,n,'h'+k.group(1),round(c/1000,2),yr(x)],x))
rows+=[*dedupe(rs,lambda r:(r[0],re.sub(r'[^a-z0-9]','',r[1].lower()),r[3]),lambda r:r[4]),*dedupe(rh,lambda r:(r[0],r[1],r[3]),lambda r:(r[4],r[2]))]
OUT['storage']=[r[:4] for r in sorted(rows,key=lambda r:(str(r[2])[0] in 'sh',str(r[2])[0],r[0].lower(),r[1].lower(),r[3]))]
# ---------- ventiladors 120 mm ----------
rows=[]
for x in load('CaseFan'):
    b=brand(x);n0=x['metadata']['name']
    S=num(x.get('size'))
    if S not in(120,140) or x.get('flow_direction')=='Reverse' or re.search(r'reverse|\brev\b',n0,re.I): continue
    af=num(x.get('max_airflow')) or num(x.get('min_airflow')); db=num(x.get('max_noise_level')) or num(x.get('min_noise_level'))
    if not af or not db or not 25<=af<=(125 if S==120 else 160) or not 10<=db<=46: continue
    if b not in {'Arctic','Noctua','be quiet!','Corsair','Lian Li','Phanteks','NZXT','Cooler Master','Thermaltake','DeepCool','Fractal Design','Thermalright','ID-Cooling','Antec','SilverStone','Endorfy','ENDORFY','Scythe','Enermax','Montech','Asus','ASUS','MSI','Akasa','Sharkoon','EK','Alphacool','Gelid Solutions','Cougar','Jonsbo','GAMDIAS','BitFenix','Silverstone','APNX','HYTE','Xilence','Iceberg Thermal'}: continue
    th=num(x.get('thickness')); th=th if th and 10<=th<=40 else 30 if 'T30' in n0 or 'F120T30' in n0 else 15 if re.search(r'slim|x15\b',n0,re.I) else 25
    n=clean(n0,b,None,(r'\b1[24]0 ?mm\b',r'\b(PWM|Case ?Fans?|Fans?|Single|Pack|Kit|of|Ultra Quiet|CFM|LED|ball bearing|premium)\b',r'\b\d+(\.\d+)? ?(CFM|RPM)\b',r'\b\d ?-?pack\b',r'\bPack of \d\b',r'\bwith\b.*',r'\b\d+-Pack\b'))
    if re.search(r'\s\d+\.\d+(\s+\d)?$',n): n=re.sub(r'\s\d+\.\d+(\s+\d)?$','',n)
    n=re.sub(r'(?<=RGB) \d$','',n); n=re.sub(r'\s*\[.*?\]','',n); n=re.sub(r'^(EK|bequiet!) ','',n).strip(' -')
    rg=1 if x.get('rgb') or re.search('RGB',n0) else 0
    if len(n)<2 or len(n)>28: continue
    mm=num(x.get('static_pressure')); mm=round(mm,2) if mm and .3<=mm<=9 else 0
    if not str(S) in n and not re.search(r'[1a-zA-Z](12|14)|1[24]0',n): n+=f' {int(S)}'
    rows.append(Row([b,n,int(S),round(th),round(af,1),round(db,1),rg,1 if re.search('white',n0,re.I) and 'lack' not in n0 else 0,mm],x))
rows=dedupe(rows,lambda r:(r[0],re.sub(r'\b(single|triple)\b|[^a-z0-9]','',r[1].lower()),r[2]),lambda r:(r[8]>0,-r[7],-r[5]))
OUT['fan']=sorted(rows,key=lambda r:(r[0].lower(),r[1].lower()))
# ---------- dissipadors ----------
rows=[]
KBk={'Noctua','Thermalright','DeepCool','ID-Cooling','be quiet!','Cooler Master','Arctic','Corsair','NZXT','Lian Li','Phanteks','MSI','ASUS','Thermaltake','Montech','Scythe','Fractal Design','SilverStone','Endorfy','ENDORFY','Gigabyte','Antec','Jonsbo','Enermax','Alpenföhn','Zalman','Cougar','Valkyrie','HYTE','TRYX','EK','Iceberg Thermal','Sharkoon','Xilence','Raijintek','GAMDIAS','Akasa','Cooler Master '}
SM={'AM5':1,'AM4':1,'LGA 1851':2,'LGA1851':2,'LGA 1700':4,'LGA1700':4}
DU=r"peerless|phantom spirit|frost commander|frost spirit|royal|assassin (iii|iv|vc)|nh-d1[45]|nh-d12|ak620|ag620|dark rock pro|dark rock elite|se-20[67]|a620|a720|a610|ma620|ma621|ma624|ma824|hyper 6[012]\d|fuma|ninja|tc-?14|d6[05]|trio|twin|le grand|silver soul|ufo|cnps20|dual tower|dual-tower|metal dt|gungnir|kronos|fortis 5 dual|t120 dual|sl-|z\d+ dual|a90|mugen dual|torrent dual"
for x in load('CPUCooler'):
    b=brand(x);n0=x['metadata']['name'];sk=set(SM.get(s,0) for s in x.get('cpu_sockets') or []); 
    if b not in KBk or not sk&{1,2,4}: continue
    if not ('AM5' in x['cpu_sockets'] or 'LGA 1700' in x['cpu_sockets'] or 'LGA1700' in x['cpu_sockets'] or 'LGA 1851' in x['cpu_sockets']): continue
    db=num(x.get('max_noise_level')) or num(x.get('min_noise_level')); db=round(db,1) if db and 12<=db<=45 else 0
    rs=num(x.get('radiator_size')); wc=x.get('water_cooled') or bool(rs)
    drop=(r'\b(Air|Water|Liquid|CPU Cooler|CPU|Cooler|Cooling|AIO|A-?RGB|RGB|PWM|with|All-in-One|Processor|Heatsink)\b',r'\b\d+(\.\d+)? ?(CFM|mm|RPM)\b',r'\bDual\b(?=\s*$)')
    n=clean(n0,b,r'\b(Low-Profile|Ball Bearing|Fluid Dynamic|Sleeve)\b',drop); n=re.sub(r'\biCUE( LINK)?\s*','',n)
    n=re.sub(r'\s+',' ',n).strip(' -/,&|'); n=re.sub(r'^bequiet! ?','',n,flags=re.I); n=re.sub(r'^Master (?=\w)','',n)
    if len(n)<2 or len(n)>32: continue
    if re.search('alpine am4',n0,re.I): sk=sk&{1}
    mask=(1 if 1 in sk else 0)+(2 if sk&{2,4} else 0)
    if wc:
        if rs not in(240,280,360): continue
        if str(int(rs)) not in n: n+=f' {int(rs)}'
        T=num(x.get('radiator_thickness'));ft=num(x.get('fan_thickness')); T=round((T or 27)+(ft or 25)) if T and 20<=T<=45 else 0
        if re.search('Liquid Freezer III',n): T=63
        rows.append(Row([b,n,2,int(rs),T,db,mask,yr(x)],x))
    else:
        H=num(x.get('height')); 
        if not H or not 25<=H<=175: continue
        ty=1 if H<=85 or re.search(r'NH-C1|top[- ]?flow|AXP|Shadow Rock TF|Big Shuriken',n0) else 0
        rows.append(Row([b,n,ty,round(H),2 if ty==0 and re.search(DU,n0,re.I) else 1,db,mask,yr(x)],x))
rows=dedupe(rows,lambda r:(r[0],re.sub(r'\b(chromax|digital|se-?am4|lga|am5|v2|v3)\b|[^a-z0-9]','',r[1].lower()),r[2],r[3]),lambda r:(r[7],r[5]>0,-len(r[1])))
OUT['cooler']=[r[:7] for r in sorted(rows,key=lambda r:(r[2]==2,r[0].lower(),r[1].lower()))]

# ---------- processadors ----------
GAME={'9850X3D':100,'9950X3D2':99,'9950X3D':98,'9800X3D':100,'9900X3D':95,'9950X':84,'9900X':83,'9700X':82,'9600X':78,'9600':76,'7800X3D':93,'7950X3D':92,'7900X3D':88,'7700X3D':88,'7600X3D':85,'7500X3D':83,'7950X':80,'7900X':79,'7900':77,'7700X':78,'7700':76,'7600X':75,'7600':73,'7500F':72,'8700G':62,'8700F':62,'8600G':58,'8400F':55,'8500G':50,
'5800X3D':80,'5700X3D':76,'5600X3D':75,'5950X':69,'5900X':69,'5900XT':68,'5800XT':67,'5800X':67,'5700X':65,'5600X':64,'5600XT':64,'5600T':63,'5600':63,'5700G':57,'5700':57,'5600GT':55,'5600G':54,'5500':53,'3950X':56,'3900XT':56,'3900X':56,'3800XT':55,'3800X':54,'3700X':53,'3600XT':52,'3600X':52,'3600':51,
'285K':84,'285':82,'270K Plus':88,'265K':81,'265KF':81,'265':78,'265F':78,'250K Plus':84,'250KF Plus':84,'245K':74,'245KF':74,'235':70,'225':66,'225F':66,
'14900KS':89,'14900K':88,'14900KF':88,'14900':84,'14900F':84,'14700K':85,'14700KF':85,'14700':81,'14700F':81,'14600K':80,'14600KF':80,'14500':74,'14400':70,'14400F':70,'14100':62,'14100F':62,'13900KS':88,'13900K':87,'13900KF':87,'13900':83,'13900F':83,'13700K':83,'13700KF':83,'13700':79,'13700F':79,'13600K':78,'13600KF':78,'13600':74,'13500':73,'13400':69,'13400F':69,'13100':60,'13100F':60,'12900KS':77,'12900K':76,'12900KF':76,'12900':74,'12900F':74,'12700K':74,'12700KF':74,'12700':71,'12700F':71,'12600K':71,'12600KF':71,'12600':66,'12500':65,'12400':64,'12400F':64,'12100':58,'12100F':58,
'11900K':66,'11900KF':66,'11900':63,'11900F':63,'11700K':64,'11700KF':64,'11700':61,'11700F':61,'11600K':61,'11600KF':61,'11600':59,'11500':58,'11400':56,'11400F':56,'10900K':65,'10900KF':65,'10900':62,'10900F':62,'10850K':64,'10700K':62,'10700KF':62,'10700':59,'10700F':59,'10600K':57,'10600KF':57,'10600':55,'10500':53,'10400':51,'10400F':51,'10320':46,'10300':45,'10100':43,'10100F':43,'10105':44,'10105F':44}
rows=[]
for x in load('CPU'):
    s=x.get('socket'); n0=re.sub('[™®]','',x['metadata']['name'])
    if s not in SK or re.search('EPYC|PRO|OEM|Pentium|Celeron|Athlon|\\bA\\d',n0): continue
    m=re.search(r'((?:Ultra \d |i\d[ -]|Ryzen \d )\s*)(\d{3,5}[A-Z0-9]*(?: Plus)?)',n0)
    if not m or m.group(2) not in GAME: continue
    mod=m.group(2); c=x['cores']; n,P,E=c['total'],c.get('performance') or 0,c.get('efficiency') or 0; tdp=x['specifications']['tdp']; amd=SK[s] in(0,2)
    ppt=x['specifications'].get('ppt')
    if amd:
        ppt=88 if tdp==65 else 142 if tdp==105 and SK[s]==2 or tdp==105 or tdp==95 else 162 if tdp==120 else 230 if tdp==170 else round(tdp*1.35)
        z=mod[0]; ipc={'9':1.0,'8':.86,'7':.9,'5':.78,'3':.67}[z]; eq=n*ipc*(.93 if tdp==65 and n>8 else 1); work=97*(eq/16)**.8
        rth=.11 if n>8 else .17 if 'X3D' in mod else .25 if n==8 else .27
    else:
        if SK[s]==1: eq=(P or 8)+.55*E
        elif SK[s]==4: eq=n*(.88 if mod[:2]=='11' else .74)
        else: eq=((P or n-E)*1.1+E*(.5 if mod[:2]!='12' else .42))*(.93 if mod[:2]!='12' else .84)
        if tdp<100: eq*=.86
        work=100*(eq/16.8)**.92
        ppt=ppt or {65:182 if n>=20 else 150,58:89,60:89,150:253}.get(tdp,181)
        rth=.09 if ppt>200 else .12 if ppt>150 else .17
    nm=('AMD ' if amd else 'Intel Core ')+m.group(1).replace('-',' ')+mod
    rows.append(Row([nm.replace('  ',' '),SK[s],n,int(ppt),rth,GAME[mod],min(100,round(work)),tdp],x))
rows=dedupe(rows,lambda r:r[0],lambda r:r[3])
OUT['cpu']=[r[:7] for r in sorted(rows,key=lambda r:(r[1],-r[5],r[0]))]

# ---------- peces que ja hi són, mesurades a mà ----------
DUP={'case':r'^(Fractal Design (North|North XL|Torrent)|Corsair (3500X|LINK 3500X)|Lian Li (O11 Dynamic EVO|O11 Dynamic EVO O11DEX|A3)|ASUS Prime AP201|DeepCool (CH260|CH160|CH160 PLUS).*|Jonsbo (D31|D32|D33|D34|Z20|Jonsplus).*|NZXT H3 Flow|Phanteks XT M3.*|Cooler Master (MasterBox )?Q300L V2|Fractal Design Pop Mini.*|Fractal Design Torrent Nano)$',
 'storage':r'^(Samsung (990 Pro (1|2)|9100 Pro 2|870 EVO (1|2))|WD Black SN850X 4|Crucial (T705 4|BX500 (1|2))|Kingston (NV3 (1|2)|A400 0\.96)|(KIOXIA|Kioxia) Exceria Plus G3 2|Seagate (BarraCuda (2|8)|IronWolf (4|8|12))|WD (Blue 4|Red Plus 4))$',
 'mobo':r'^(ASUS ROG Crosshair X870E Hero|MSI (MAG )?B850 (MAG )?Tomahawk WIFI|ASUS TUF Gaming B850M-Plus|ASUS ROG Strix (B850-I|Z890-I).*|Gigabyte Z890 Aorus Elite|ASUS ROG Maximus Z890 Hero BTF|MSI (MAG )?B860M Mortar)$',
 'cooler':r'^(Noctua (NH-D15 G2|NH-U12A|NH-L12S)|Thermalright (Peerless Assassin 120 SE|AXP90-X53)|NZXT Kraken 240|Arctic Liquid Freezer III (280|360))$',
 'psu':r'^(Corsair (RM750e|RM850x|RM1000x|HX1500i|SF750|SF1000|SF1000L)( \((2024|2025)\))?|Seasonic Prime PX-1300)$',
 'fan':r'^(Arctic (P12 Pro|P14 Pro|P12 PWM|P14 PWM)|Noctua (NF-)?A12x25|be quiet! Silent Wings 4|Phanteks (PH-F120T30|T30-120|T30))$'}
G0={('NVIDIA','RTX 5090'),('NVIDIA','RTX 5080'),('NVIDIA','RTX 5070')}
import itertools
for k,rx in DUP.items(): OUT[k]=[r for r in OUT[k] if not re.match(rx,r[0]+' '+r[1]+(' %g'%r[3] if k=='storage' and (r[1],r[2])!=('Blue','x') else ''),re.I)]
OUT['gpu']=[r for r in OUT['gpu'] if (r[0],r[2]) not in G0 and not (r[0]=='ASUS' and (r[1],r[2]) in {('TUF Gaming','RTX 5090'),('Prime','RTX 5070 Ti')}) and not (r[0]=='Sapphire' and r[1].lower()=='pulse' and r[2] in('RX 9070','RX 9070 XT'))]
CUR={'9950X3D','9800X3D','9700X','9600X','285K','265K','245K'}
OUT['cpu']=[r for r in OUT['cpu'] if r[0].split()[-1] not in CUR]
for k,v in OUT.items(): print(k,len(v),round(len(json.dumps(v,ensure_ascii=False,separators=(',',':')))/1024),'KB')
print(REP)


# ---------- connexions i referències ----------
# Al final de cada línia: connexions|referència del fabricant|ASIN d'Amazon.es|EAN (en base 36). El que la fitxa no diu queda buit
def b36(n):
    s=''
    while n: n,r=divmod(n,36); s='0123456789abcdefghijklmnopqrstuvwxyz'[r]+s
    return s
def outs(v,a):
    # sortides de vídeo: HDMI i DisplayPort
    h=sum(int(n or 1) for n,k in a if k=='h'); d=sum(int(n or 1) for n,k in a if k=='d'); return f'v{h},{d}' if 0<h+d<=6 else ''
def io(k,x,n0):
    o=[]
    if k=='mobo':
        mx=num((x.get('memory') or {}).get('max')); back=[str(p) for p in x.get('back_panel_ports') or []]; bt=' '.join(back)
        if mx and mx>=32: o.append(f'm{int(mx)}')
        w=str(x.get('wireless_networking') or ''); q=re.search(r'wi-?fi ?(\d)\s*(E\b)?',w+' '+n0,re.I)
        has=q or (w and not re.search('none|^no$',w,re.I)) or re.search(r'wi-?fi|wireless|\bax\b|\bac\b|\bbe\b',n0,re.I) or re.search(r'antenna(?! mount)|\d ?x ?wi-?fi|^wi-?fi',bt,re.I)
        if q and q.group(1) in '4567': o.append(f"w{q.group(1)}{'E' if q.group(2) else ''}")
        elif has: o.append('w')
        elif len(back)>=6: o.append('w0')
        e=[float(m.group(1)) for q in x.get('onboard_ethernet') or [] if (m:=re.match(r'([\d.]+) ?Gb',str(q.get('speed'))))]
        if e: o.append(f'n{max(e):g}')
        if (x.get('bios_features') or {}).get('flashback') or re.search(r'flash ?back|q-flash plus|flash bios',bt,re.I): o.append('f')
        h=x.get('fan_headers') or {}
        if num(h.get('case_fan')): o.append(f"h{int(h['case_fan']+(h.get('pump') or 0))}")
        c=[str(p) for p in (x.get('power_connectors') or {}).get('cpu_power') or []]; c8=sum('8' in p for p in c); c4=sum('4' in p for p in c)
        if c8 and c8<=3: o.append(f'e{c8+.5*min(c4,1):g}')
        u=x.get('usb_headers') or {}
        if (u.get('usb_3_2_gen_2') or 0)+(u.get('usb_3_2_gen_2x2') or 0)>0: o.append('c')
        if len(back)>=4:
            a=[]
            for p in back:
                if re.search('hdmi',p,re.I): a.append(((re.match(r'(\d)',p) or [0,1])[1],'h'))
                elif re.search(r'display ?port',p,re.I): a.append(((re.match(r'(\d)',p) or [0,1])[1],'d'))
            v=outs(x,a); 
            if v: o.append(v)
        r=darrere(back)
        if r: o.append('b'+r)
        # Ranures PCIe: llargues i curtes
        ps=[q for q in x.get('pcie_slots') or [] if num(q.get('quantity')) and num(q.get('lanes'))]; nl=int(sum(q['quantity'] for q in ps if q['lanes']>=4)); nc=int(sum(q['quantity'] for q in ps if q['lanes']<4))
        if 0<nl<=5 and nc<=5 and nl+nc<=7: o.append(f'q{nl},{nc}')
    elif k=='psu':
        c=x.get('connectors') or {}
        if num(c.get('eps_8_pin')): o.append(f"e{int(c['eps_8_pin'])}")
        if num(c.get('pcie_6_plus_2_pin')): o.append(f"p{int(c['pcie_6_plus_2_pin'])}")
        if num(c.get('sata')): o.append(f"s{int(c['sata'])}")
        m={'Full':'F','Semi-Modular':'S','Semi':'S','Non-Modular':'N'}.get(x.get('modular'))
        if m: o.append('m'+m)
    elif k=='gpu':
        v=x.get('video_outputs') or {}; g=lambda s:sum(int(n) for q,n in v.items() if q.startswith(s) and isinstance(n,(int,float)))
        s=outs(x,[(g('hdmi'),'h'),(g('displayport'),'d')]) if g('hdmi')+g('displayport') else ''
        if s: o.append(s)
    elif k=='case':
        p=' '.join(map(str,x.get('front_usb_ports') or [])) or str(x.get('front_panel_usb') or '')
        if p.strip(): o.append('c1' if re.search(r'type[- ]?c\b|usb[- ]c\b',p,re.I) else 'c0')
    elif k=='ram':
        p=x.get('profile_support') or []; s=''.join(c for c,n in (('X','XMP'),('E','EXPO')) if n in p)
        if s: o.append('x'+s)
    return ';'.join(o)
FOLD={'case':'PCCase','mobo':'Motherboard','cpu':'CPU','cooler':'CPUCooler','gpu':'GPU','ram':'RAM','psu':'PSU','storage':'Storage'}
CNT={}
def comptes(k):
    # En quantes fitxes surt cada codi: si surt en més d'una, no se sap de quina peça és i no es guarda
    if k not in CNT:
        c=CNT[k]=collections.Counter()
        for x in load(FOLD.get(k,'CaseFan')):
            i=x.get('identifiers') or {}
            c.update({q['value'].strip().upper().lstrip('0') for q in i.get('identifiers') or []}|{q['source_product_id'] for q in i.get('retailer_listings') or [] if q['source']=='amazon' and q['channel']=='es'})
    return CNT[k]
pla=lambda s:re.sub(r'[^a-z0-9]','',s.lower())
def refs(k,x):
    i=x.get('identifiers') or {}; L=i.get('identifiers') or []; c=comptes(k); nm=pla(x['metadata']['name']); un=lambda v:c[v.strip().upper().lstrip('0')]==1
    # Una «referència» que només repeteix el nom no serveix per demanar la peça
    m=next((q['value'].strip() for q in L if q['type']=='mpn' and 5<=len(q['value'].strip())<=26 and re.fullmatch(r'[\w ./+#-]+',q['value'].strip()) and un(q['value']) and pla(q['value']) not in nm),'')
    e=next((q['value'] for q in L if q['type']=='ean' and re.fullmatch(r'\d{12,13}',q['value']) and un(q['value'])),'')
    a=next((q['source_product_id'] for q in i.get('retailer_listings') or [] if q['source']=='amazon' and q['channel']=='es' and re.fullmatch(r'B0[A-Z0-9]{8}',q['source_product_id']) and c[q['source_product_id']]==1),'')
    return f"{m}|{a[2:]}|{b36(int(e)) if e else ''}"
cua=lambda k,x:f"{io(k,x,x['metadata']['name'])}|{refs(k,x)}"
XTRA={}
for k,d in json.load(open(os.path.join(AQUI,'..','src','revisades.json'),encoding='utf8')).items():
    if k=='_': continue
    ix={x['opendb_id']:x for x in load(FOLD[k])}
    for i,v in d.items():
        if v[:4]=='mpn:': XTRA[f'{k}:{i}']=f'|{v[4:]}||'
        elif v in ix: XTRA[f'{k}:{i}']=cua(k,ix[v])
        else: print('revisades.json: ja no hi és',k,i)

import subprocess
rev=subprocess.run(['git','-C',ROOT,'log','-1','--format=%h'],capture_output=True,text=True).stdout.strip()
def enc(k,v):
    ix=[0] if k!='cpu' else []
    if k=='gpu': ix=[0,2]
    tabs=[]; rows=[[*r,cua(k,r.x)] for r in v]
    for i in ix:
        t=sorted({r[i] for r in rows}) if i==0 else [c for c in CO if any(r[i]==c for r in rows)]
        tabs.append(t)
        for r in rows: r[i]=t.index(r[i])
    f=lambda z: ('%g'%z).replace('0.','.',1) if isinstance(z,float) and z<1 else '%g'%z if isinstance(z,(int,float)) else str(z)
    return tabs,'\n'.join('|'.join(f(z) for z in r) for r in rows)
tot=sum(map(len,OUT.values()))
o=[f"""/* ============================================================
   BASE DE DADES AMPLIADA · {tot} peces
   Data from BuildCores OpenDB (https://github.com/buildcores/buildcores-open-db),
   licensed under CC BY-NC-SA 4.0 (https://creativecommons.org/licenses/by-nc-sa/4.0/).
   Source release: commit {rev}. Changes: filtered to current parts, names shortened,
   colour variants merged, units normalised, one manufacturer reference, EAN and Amazon.es code kept per part,
   connectors summarised,
   performance and thermal figures added. This data block stays under the same licence.
   Cada línia és una peça; les columnes es llegeixen a expandDB().
   ============================================================ */""",f"const DB = {{ rev:'{rev}', n:{tot},"]
for k,v in OUT.items():
    t,b=enc(k,v); assert '`' not in b and '${' not in b and '\\' not in b
    o.append(f"  {k}:{{ t:{json.dumps(t,ensure_ascii=False,separators=(',',':'))}, r:`{b}` }},")
o.append('  x:`'+'\n'.join(f'{k}|{v}' for k,v in XTRA.items())+'`\n};')
open(os.path.join(AQUI,'..','src','db.js'),'w',encoding='utf8').write('\n'.join(o)+'\n'); print(tot,len('\n'.join(o))//1024,'KB')
