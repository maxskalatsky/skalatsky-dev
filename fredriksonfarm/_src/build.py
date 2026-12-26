#!/usr/bin/env python3
"""Builds /fredriksonfarm. Run: npm i three@0.170.0 matter-js esbuild, then python3 build.py"""
import json,os,re,subprocess,html,shutil
S=os.path.dirname(os.path.abspath(__file__));R=os.path.dirname(S);A=R+'/a/'
NM=os.environ.get('NM',S+'/node_modules')
for f in os.listdir(A+'js') if os.path.isdir(A+'js') else []: os.remove(A+'js/'+f)
subprocess.run([NM+'/.bin/esbuild','home.js','flavors.js','box.js','stores.js','common.js','--bundle','--minify','--format=esm','--splitting','--target=es2020','--outdir='+A+'js','--chunk-names=c-[hash]','--log-level=warning'],cwd=S,check=True,env={**os.environ,'NODE_PATH':NM})
for f in ('site','home','pages'): subprocess.run([NM+'/.bin/esbuild',f+'.css','--minify','--outfile='+A+f+'.css','--log-level=error'],cwd=S,check=True)
FL=json.loads(subprocess.run(['node','--input-type=module','-e',"import {F,FULL,JAL} from '"+S+"/flavors-data.js';console.log(JSON.stringify({F,FULL,JAL}))"],capture_output=True,text=True,check=True).stdout)
F=FL['F'];e=html.escape
def page(path,title,desc,body,js,css,base,bodyattr='',cur='',extra=''):
    nav=[('Goats',base+'#s1','goats'),('Milk',base+'#s2','milk'),('Cheese',base+'flavors/','cheese'),('Farm',base+'#s4','farm'),('Stores',base+'stores/','stores')]
    c=lambda k:' aria-current="page"' if k==cur else ''
    t=f'''<!DOCTYPE html>
<html lang="en" data-base="{base}"{extra}>
<head>
<meta charset="utf-8">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
<meta name="robots" content="noindex,nofollow">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="icon" href="{base}a/logo.webp">
<link rel="preload" href="{base}a/besley.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{base}a/site.css"><link rel="stylesheet" href="{base}a/{css}.css">
</head>
<body {bodyattr}>
<a class="logo" href="{base}"><img src="{base}a/logo.webp" width="64" height="64" alt="Fredrikson Farm home"></a>
<nav class="nav" aria-label="Main"><button id="mb" aria-expanded="false" aria-controls="menu">Menu</button>{''.join(f'<a href="{u}"{c(k)}>{n}</a>' for n,u,k in nav)}<a class="go" href="{base}box/"{c('box')}>Build a box</a></nav>
<div id="menu"><div class="m">{''.join(f'<a href="{u}">{n}</a>' for n,u,k in nav)}<a href="{base}box/">Build a box</a></div><div class="x"><a href="tel:+12072423226">(207) 242 3226</a><a href="mailto:fredriksonfarm@gmail.com">fredriksonfarm@gmail.com</a>{'<button id="pz" aria-pressed="false">Pause motion</button>' if css=='home' else ''}</div></div>
{body}
<footer><div class="in"><div><h2>Taste the next flavor first</h2><p class="why">One email when a new flavor lands, when the kids arrive in spring, and when there’s a recipe worth making.</p>
<form id="news"><label for="email" class="vh">Email address</label><input id="email" type="email" autocomplete="email" placeholder="you@example.com" required><button class="btn">Put me on the list</button></form><p id="msg" role="status"></p></div>
<div><p>Give us a call or drop us a line.</p><a class="big2" href="tel:+12072423226">(207) 242 3226</a><a class="big2" href="mailto:fredriksonfarm@gmail.com">fredriksonfarm@gmail.com</a></div></div>
<p class="base">© 2026 Fredrikson Farm, China, Maine. Design concept, not the live site.</p></footer>
<script type="module" src="{base}a/js/{js}.js"></script>
</body>
</html>
'''
    os.makedirs(os.path.dirname(R+'/'+path) or R,exist_ok=True);open(R+'/'+path,'w').write(t)
# home
home=open(S+'/home.body.html').read()
grid=''.join(f'<a href="./flavors/{f["slug"]}/"><img data-src="t_{f["k"]}" width="560" height="458" alt=""><h3>{e(f["n"])}</h3></a>' for f in F)
page('index.html','Maine Goat Cheese | Fredrikson Farm','Farmstead chèvre made only with milk from our own Saanen goats in China, Maine. Eight spreadable flavors, in stores across New England.',home.replace('{{GRID}}',grid),'home','home','./')
# flavors
rows=lambda f:''.join(f'<tr><th>{r[0]}</th><td>{r[1]}</td><td>{r[2] if len(r)>2 else ""}</td></tr>' for r in (FL['JAL'] if f['k']=='jal' else FL['FULL']))
for i,f in enumerate(F):
    x=F[(i+1)%8];b='../../';li=lambda a:''.join(f'<li>{e(p)}</li>' for p in a)
    st=f['stat'];num=st[0]+(f'<small>{st[1]}</small>' if st[1] else '')
    body=f'''<div class="bgl" id="fa" style="background:{f['c']};z-index:-2"></div><div class="bgl" id="fb" style="background:{f['c']};z-index:-1"></div>
<main><section class="stage"><h1 id="name" class="scr"><span>{e(f['n'])}</span></h1>
<div class="tb"><img id="shot" src="{b}a/t_{f['k']}.webp" width="560" height="458" alt="Tub of {e(f['n'])} chèvre"><canvas id="gl" aria-hidden="true"></canvas></div>
<div class="info"><div><p id="award">{e(f.get('award',''))}</p><p id="line">{e(f['line'])}</p><div class="act"><a class="btn light st" href="{b}stores/?flavor={f['slug']}">Find it near you</a><a class="btn ln bx" href="{b}box/?add={f['k']}">Add to a box</a></div></div><div class="stat"><span id="num">{num}</span><span id="lab">{st[2]}</span></div></div>
<nav class="rail" aria-label="Flavors">{''.join(f'<a href="{b}flavors/{g["slug"]}/" data-i="{j}"{" aria-current=page" if j==i else ""}>{e(g["n"])}</a>' for j,g in enumerate(F))}</nav></section>
<section class="taste"><p id="taste">{e(f['taste'])}</p><div class="pairs"><h2>Goes with</h2><ul id="pair">{li(f['pair'])}</ul></div></section>
<section class="rec"><div><h2 id="rt">{e(f['rec'][0])}</h2><p id="rm">{f['rec'][2]}</p><ol id="rs">{li(f['rec'][1])}</ol><p class="draft">Draft recipe. Needs a kitchen test before launch.</p></div><img id="rimg" src="{b}a/t_{f['k']}.webp" width="560" height="458" alt="" loading="lazy"></section>
<section class="facts2"><div><h2>What’s in it</h2><p id="ing">{e(f['ing'])}.</p><p style="margin-top:14px">In the lineup now. Contains milk.</p></div><div><h2>Per ounce</h2><table id="nt">{rows(f)}</table></div></section>
<section class="two"><a class="st" href="{b}stores/?flavor={f['slug']}"><span>Find <span class="fnm">{e(f['n'])}</span> near you</span></a><a class="bx" href="{b}box/?add={f['k']}">Start a box with it</a></section>
<a id="next" data-i="{(i+1)%8}" href="{b}flavors/{x['slug']}/" style="background:{x['c']}">Next flavor<span>{e(x['n'])}</span></a></main>'''
    page(f'flavors/{f["slug"]}/index.html',f['n']+' Chèvre | Fredrikson Farm',f['line']+' Spreadable goat cheese from China, Maine.',body,'flavors','pages',b,f'class="fx" data-i="{i}"','cheese',f' style="--c:{f["c"]};--d:{f["d"]}"')
page('flavors/index.html','Eight Flavors of Chèvre | Fredrikson Farm','Honey Blueberry, Jalapeño Popper, Cranberry Orange, Thyme, Dill, Garlic + Herb, Chive and Plain.','<main class="wall"><h1 class="vh">Eight flavors of chèvre</h1>'+''.join(f'<a href="./{f["slug"]}/" style="background:{f["c"]}"><span>{e(f["n"])}</span><img src="../a/t_{f["k"]}.webp" width="560" height="458" alt=""></a>' for f in F)+'</main>','common','pages','../','','cheese')
picks=''.join(f'<div class="pick" style="--c:{f["c"]}"><button class="add" aria-label="Add {e(f["n"])}"><img src="../a/t_{f["k"]}.webp" width="560" height="458" alt="">{e(f["n"])}<b></b></button><button class="sub" aria-label="Remove one {e(f["n"])}">−</button></div>' for f in F)
page('box/index.html','Build a Box | Fredrikson Farm','Pick four, six or eight tubs of farmstead chèvre.',f'''<main class="bxl"><section class="see"><h1>Build a box</h1><canvas id="gl" aria-label="Your box. Tap a tub to take it out."></canvas><div id="flatbox" aria-hidden="true"></div><div id="count">0 of 6</div></section>
<section class="do"><h2>How many tubs?</h2><div class="seg" id="size"><button data-n="4">4</button><button data-n="6">6</button><button data-n="8">8</button></div>
<h2>Fill it</h2><p id="left" style="margin:-6px 0 12px"></p><div class="picks">{picks}</div><p style="margin-top:8px"><button class="lnk" id="mixit">Fill it for me</button><button class="lnk" id="clear">Start over</button></p><p id="say" class="vh" role="status"></p>
<h2>Make it yours</h2><div class="togs"><button class="tog" id="gift"><span>Gift wrap<small>Ribbon and a card with your note</small></span><i></i></button><button class="tog" id="club"><span>Cheese club<small>The same box, every month, stop any time</small></span><i></i></button></div>
<h2>Pick a ship week</h2><div class="seg" id="weeks"></div>
<div class="total"><p class="pr">Price: the farm decides</p><p id="sum"></p><p id="ship"></p><button class="btn" id="save"></button><p id="saved" role="status" class="cn"></p></div>
<p class="cn" style="margin-top:18px">Concept only. Box sizes, gift wrap, the club, ship days and prices all wait on the farm. Online ordering isn’t open.</p></section></main>''','box','pages','../','class="bxp"','box')
page('stores/index.html','Find a Store | Fredrikson Farm','Find Fredrikson Farm goat cheese at Hannaford, markets, cooperatives and restaurants.',f'''<main class="stl"><section class="p"><h1>Look for the goat</h1><form id="find"><label class="vh" for="q">Zip code or town</label><input id="q" list="towns" placeholder="Zip or town" autocomplete="off"><datalist id="towns"></datalist><button class="btn">Find it</button></form><p id="err" role="alert"></p>
<div class="chips" id="fls" role="group" aria-label="Flavor"><button data-f="" aria-pressed="true">Any flavor</button>{''.join(f'<button data-f="{f["slug"]}" style="--c:{f["c"]}">{e(f["n"])}</button>' for f in F)}</div><p id="want"></p>
<div class="chips" id="kinds" role="group" aria-label="Kind of place" style="margin-top:8px"><button data-k="-1" aria-pressed="true">Everywhere</button><button data-k="0">Hannaford</button><button data-k="1">Markets</button><button data-k="2">On the menu</button></div>
<h2 id="head" aria-live="polite">Finding stores</h2><p id="sub"></p><ol id="list"></ol><p class="cn" style="margin-top:20px">Hannaford towns come from Hannaford’s store directory. The farm says it is in every Hannaford. Other places come from the farm’s own list. Call ahead before a long drive.</p></section><section class="mp" aria-label="Map"><svg id="map" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Map of stores in New England and New York"></svg></section></main>''','stores','pages','../','class="stp"','stores')
print('built')
