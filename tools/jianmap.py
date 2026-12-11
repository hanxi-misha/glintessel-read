import json, math
d=json.load(open('tools/china.json'))
def dec(s,off,sc=1024):
    px,py=off;out=[]
    for i in range(0,len(s),2):
        x=ord(s[i])-64;y=ord(s[i+1])-64
        x=(x>>1)^(-(x&1));y=(y>>1)^(-(y&1));x+=px;y+=py;px,py=x,y
        out.append((x/sc,y/sc))
    return out
W,H=680,500
L0,L1,B0,B1=73,135.5,17.5,54
k=math.cos(math.radians(35))
sx=W/((L1-L0)*k); sy=H/(B1-B0); s=min(sx,sy)
ox=(W-(L1-L0)*k*s)/2
def P(lon,lat): return (ox+(lon-L0)*k*s, (B1-lat)*s)
# inset for 南海诸岛 (lon 105-123, lat 3-23) bottom-right
IX,IY,IW=W-92,H-128,86
def PI(lon,lat): sc=IW/((122-106)*k); return (IX+(lon-106)*k*sc, IY+(23.5-lat)*sc)
main=[];ins=[]
for f in d['features']:
    g=f['geometry'];polys=g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]
    offs=g['encodeOffsets'] if g['type']=='MultiPolygon' else [g['encodeOffsets']]
    for poly,of in zip(polys,offs):
        for ring,o in zip(poly,of):
            pts=dec(ring,o)
            lat=sum(p[1] for p in pts)/len(pts)
            for fn,acc,thr in ((P,main,1.2),(PI,ins,.6)):
                if fn is P and lat<B0: continue
                if fn is PI and not (lat<23.5 and pts[0][0]>106): continue
                q=[];last=None
                for lo,la in pts:
                    x,y=fn(lo,la)
                    if last is None or abs(x-last[0])+abs(y-last[1])>thr: q.append((x,y));last=(x,y)
                if len(q)>2: acc.append('M'+'L'.join(f'{x:.1f},{y:.1f}' for x,y in q)+'Z')
S=json.load(open('tools/jianmap-sites.json'))
R=(108.6,115.6,27.6,32.7)
inR=lambda t:R[0]<t['lon']<R[1] and R[2]<t['lat']<R[3]
ZW=680;zs=ZW/((R[1]-R[0])*k);ZH=round((R[3]-R[2])*zs)
def PZ(lon,lat): return ((lon-R[0])*k*zs,(R[3]-lat)*zs)
zl=[]
for f in d['features']:
    g=f['geometry'];polys=g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]
    offs=g['encodeOffsets'] if g['type']=='MultiPolygon' else [g['encodeOffsets']]
    for poly,of in zip(polys,offs):
        for ring,o in zip(poly,of):
            q=[];last=None
            for lo,la in dec(ring,o):
                x,y=PZ(lo,la)
                if last is None or abs(x-last[0])+abs(y-last[1])>1.5: q.append((x,y));last=(x,y)
            if len(q)>2 and any(-50<x<ZW+50 and -50<y<ZH+50 for x,y in q): zl.append('M'+'L'.join(f'{x:.0f},{y:.0f}' for x,y in q)+'Z')
ZO=json.load(open('tools/jianmap-zoom-offsets.json'))
zm=[]
for i,t in enumerate(S,1):
    if not inR(t): continue
    x,y=PZ(t['lon'],t['lat']); dx,dy=ZO.get(str(i),[0,0]); lx,ly=x+dx,y+dy
    line=f'<line x1="{x:.1f}" y1="{y:.1f}" x2="{lx:.1f}" y2="{ly:.1f}"/><circle class="pt" cx="{x:.1f}" cy="{y:.1f}" r="2.5"/>' if dx or dy else ''
    zm.append(f'<g class="s {t["e"]}" data-i="{i}" tabindex="0" role="button" aria-label="{i} {t["n"]}">{line}<circle cx="{lx:.1f}" cy="{ly:.1f}" r="13"/><text class="z" x="{lx:.1f}" y="{ly+5:.1f}">{i}</text></g>')
cities=[('云梦',113.75,31.02),('荆州',112.19,30.33),('长沙',112.98,28.2),('随州',113.38,31.72),('信阳',114.07,32.13),('荆门',112.2,31.03),('益阳',112.35,28.55),('里耶',109.45,28.97),('武汉',114.3,30.6),('郢陈 →',115.2,32.2)]
zc='<text class="pv" x="'+f'{PZ(111.2,31.6)[0]:.0f}'+'" y="'+f'{PZ(111.2,31.6)[1]:.0f}'+'">湖北</text><text class="pv" x="'+f'{PZ(111.0,28.3)[0]:.0f}'+'" y="'+f'{PZ(111.0,28.3)[1]:.0f}'+'">湖南</text>'+''.join(f'<text class="ct" x="{PZ(lo,la)[0]+6:.0f}" y="{PZ(lo,la)[1]-6:.0f}">{n}</text>' for n,lo,la in cities[:-1])
zsvg=f'<svg viewBox="0 0 {ZW} {ZH}" role="img" aria-label="湖北湖南简牍出土地放大图"><path class="land" d="{"".join(zl)}"/>{zc}{"".join(zm)}<text class="il" x="{ZW-8}" y="{ZH-10}" style="text-anchor:end">湖北 · 湖南 放大</text></svg>'

mk=[]
for i,t in enumerate(S,1):
    if inR(t):
        x,y=P(t['lon'],t['lat']); mk.append(f'<g class="s {t["e"]} mini" data-i="{i}"><circle cx="{x:.1f}" cy="{y:.1f}" r="2.6"/></g>'); continue
    x,y=P(t['lon'],t['lat']); dx,dy=t.get('o',[0,0]); lx,ly=x+dx,y+dy
    line=f'<line x1="{x:.1f}" y1="{y:.1f}" x2="{lx:.1f}" y2="{ly:.1f}"/>' if dx or dy else ''
    dot=f'<circle class="pt" cx="{x:.1f}" cy="{y:.1f}" r="2"/>' if dx or dy else ''
    mk.append(f'<g class="s {t["e"]}" data-i="{i}" tabindex="0" role="button" aria-label="{i} {t["n"]}">{line}{dot}<circle cx="{lx:.1f}" cy="{ly:.1f}" r="8"/><text x="{lx:.1f}" y="{ly+3.6:.1f}">{i}</text></g>')
svg=(f'<svg viewBox="0 0 {W} {H}" role="img" aria-label="全国主要简牍出土地点示意图">'
 f'<path class="land" d="{"".join(main)}"/>'
 f'<rect class="inset" x="{IX-4}" y="{IY-4}" width="{IW+8}" height="{128}" rx="4"/><path class="land" d="{"".join(ins)}"/><text class="il" x="{IX+IW/2}" y="{H-8}">南海诸岛</text>'
 + f'<rect class="zr" x="{P(R[0],R[3])[0]:.1f}" y="{P(R[0],R[3])[1]:.1f}" width="{P(R[1],R[2])[0]-P(R[0],R[3])[0]:.1f}" height="{P(R[1],R[2])[1]-P(R[0],R[3])[1]:.1f}"/>' + ''.join(mk)+'</svg>')
era={'zg':'战国','qin':'秦','han':'汉','oth':'跨代 / 三国'}
rows=''.join(f'<tr data-i="{i}" class="{t["e"]}"><td>{i}</td><td><a class="jl" href="{t["u"]}" target="_blank" rel="noopener"><b>{t["n"]}</b> ↗</a><br><span>{t["p"]}</span><i>{t["s"]}</i></td><td>{t["d"]}</td><td>{t["c"]}</td><td>{t["m"]}</td></tr>' for i,t in enumerate(S,1))
html=f'''<!-- 章节内容片段：由 /assets/book.js 载入。可用的样式见 /docs/components.md。 -->
<div class="head"><h2>补充 · 全国简牍出土地图</h2><span>战国—三国</span></div>
 <p class="q">书里反复引用的睡虎地、里耶，以及其他重要简牍，都出土在哪里？什么时候挖出来的？记的是哪个年代的事？</p>
 <p style="margin:6px 0 0;font-size:13px;color:var(--mute)"><span class="tg sp">补充</span> 书外资料，据考古报道和常见资料整理。点地图上的编号或表格的行，两边会对应高亮；点简牍名称会打开它的资料出处。</p>
 <div class="jmap" data-widget="jianmap">
  <div class="jleg"><span class="zg"><i></i>战国</span><span class="qin"><i></i>秦</span><span class="han"><i></i>汉</span><span class="oth"><i></i>跨代 / 三国</span></div>
  <div class="jfig">{svg}</div>
  <div class="jfig jz">{zsvg}</div>
  <p class="jcap">点一个编号查看详情</p>
 </div>
 <p style="margin:8px 0 0;font-size:12px;color:var(--mute)">示意图，边界已简化，不作为国界依据。湖北、湖南的地点集中在虚线框里，放大图在下面；云梦、荆州、长沙几处挨得很近，编号用引线拉开。</p>
 <div class="jwrap"><table class="tbl jt">
  <thead><tr><th>#</th><th>简牍 / 出土地</th><th>发掘</th><th>内容年代</th><th>主要内容</th></tr></thead>
  <tbody>{rows}</tbody>
 </table></div>
 <details class="bg"><summary><div><b>补充 · 为什么秦楚简多在湖北湖南，汉简多在西北</b><span>点开查看</span></div><i aria-hidden="true">＋</i></summary>
  <div class="bgin"><div class="rows">
   <div><b>江汉、洞庭一带</b><p>墓葬深埋在饱水的青膏泥里，隔绝空气，竹木几千年不腐。楚地墓葬本来就有随葬文书的习惯。</p></div>
   <div><b>西北边塞</b><p>居延、敦煌极其干燥，烽燧和驿站丢弃的木简直接在沙土里保存下来，所以多是公文和屯戍档案。</p></div>
   <div><b>没收入的</b><p>岳麓秦简、清华简、上博简、北大藏简等也很重要，但都是从文物市场购回或受赠，出土地点不明，图上没有标。</p></div>
  </div></div>
 </details>
'''
open('books/qin-mi/jian.html','w').write(html)
print(len(html))
