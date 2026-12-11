import json,sys
from PIL import Image, ImageDraw
d=sys.argv[1]; plan=json.load(open(d+'/plan.json'))
c=Image.new('RGBA',(1920,1080),(255,255,255,255)); dr=ImageDraw.Draw(c,'RGBA')
for l in plan:
    if l['kind']=='pagebg': c.paste(tuple(int(l['fill'][k]) for k in 'rgb')+(255,),(0,0,1920,1080))
    elif l['kind']=='pic':
        im=Image.open(f"{d}/{l['file']}").convert('RGBA'); c.alpha_composite(im,(int(l['px']),int(l['py'])))
    elif l['kind']=='shape':
        f=l['fill']; col=(int(f['r']),int(f['g']),int(f['b']),int(255*min(1,f['a'])))
        ov=Image.new('RGBA',c.size,(0,0,0,0)); od=ImageDraw.Draw(ov)
        box=[l['x'],l['y'],l['x']+l['w'],l['y']+l['h']]
        (od.ellipse if l['shape']=='ELLIPSE' else od.rectangle)(box,fill=col)
        c.alpha_composite(ov)
    elif l['kind']=='text':
        dr.rectangle([l['x'],l['y'],l['x']+l['w'],l['y']+l['h']],outline=(255,0,255,160))
c.convert('RGB').save(d+'/compose.jpg',quality=80)
