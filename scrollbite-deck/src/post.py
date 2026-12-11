# trim + mask layer PNGs in a slide folder, update plan.json
import json,sys
from PIL import Image, ImageDraw
d=sys.argv[1]; plan=json.load(open(d+'/plan.json')); keep=[]
for l in plan:
    if l['kind']=='pic':
        im=Image.open(f"{d}/{l['file']}").convert('RGBA')
        if l.get('backdrop'):
            m=Image.new('L',im.size,0); ox,oy=l['x']-l['cx'],l['y']-l['cy']
            ImageDraw.Draw(m).rounded_rectangle([ox,oy,ox+l['w']-1,oy+l['h']-1],radius=l.get('rad',0),fill=255)
            a=im.getchannel('A'); from PIL import ImageChops; im.putalpha(ImageChops.multiply(a,m))
        bb=im.getchannel('A').point(lambda v:255 if v>2 else 0).getbbox()
        if not bb: continue
        im=im.crop(bb); im.save(f"{d}/{l['file']}",optimize=True)
        l['px'],l['py'],l['pw'],l['ph']=l['cx']+bb[0],l['cy']+bb[1],bb[2]-bb[0],bb[3]-bb[1]
    keep.append(l)
json.dump(keep,open(d+'/plan.json','w'),indent=1); print(d,len(keep))
