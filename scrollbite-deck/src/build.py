# build Slides batchUpdate requests for one slide
import json,sys
d,num,sha,page,old=sys.argv[1:6]; DY=float(sys.argv[6]) if len(sys.argv)>6 else 0
plan=json.load(open(d+'/plan.json')); P=0.5
base=f"https://raw.githubusercontent.com/RAFAEL14741/demos/{sha}/scrollbite-deck/layers/s{num}/"
rgb=lambda c:{'red':round(c['r']/255,4),'green':round(c['g']/255,4),'blue':round(c['b']/255,4)}
R=[{'deleteObject':{'objectId':o}} for o in old.split(',')]
def ep(x,y,w,h): return {'pageObjectId':page,'size':{'width':{'magnitude':round(w*P,2),'unit':'PT'},'height':{'magnitude':round(h*P,2),'unit':'PT'}},'transform':{'scaleX':1,'scaleY':1,'translateX':round(x*P,2),'translateY':round(y*P,2),'unit':'PT'}}
k=0
for l in plan:
    k+=1; oid=f"sc{num}_{k:03d}"
    if l['kind']=='pagebg':
        R.append({'updatePageProperties':{'objectId':page,'pageProperties':{'pageBackgroundFill':{'solidFill':{'color':{'rgbColor':rgb(l['fill'])}}}},'fields':'pageBackgroundFill.solidFill.color'}})
    elif l['kind']=='pic':
        R.append({'createImage':{'objectId':oid,'url':base+l['file'],'elementProperties':ep(l['px'],l['py'],l['pw'],l['ph'])}})
    elif l['kind']=='shape':
        R.append({'createShape':{'objectId':oid,'shapeType':l['shape'],'elementProperties':ep(l['x'],l['y'],l['w'],l['h'])}})
        sp={'shapeBackgroundFill':{'solidFill':{'color':{'rgbColor':rgb(l['fill'])},'alpha':round(min(1,l['fill']['a']),3)}}}
        f='shapeBackgroundFill.solidFill.color,shapeBackgroundFill.solidFill.alpha,outline'
        if l['fill']['a']<0.005: sp={'shapeBackgroundFill':{'propertyState':'NOT_RENDERED'}}; f='shapeBackgroundFill.propertyState,outline'
        if l.get('border'):
            b=l['border']; sp['outline']={'outlineFill':{'solidFill':{'color':{'rgbColor':rgb(b)},'alpha':round(min(1,b['a']),3)}},'weight':{'magnitude':max(0.25,b['w']*P),'unit':'PT'},'dashStyle':'SOLID'}
        else: sp['outline']={'propertyState':'NOT_RENDERED'}
        R.append({'updateShapeProperties':{'objectId':oid,'shapeProperties':sp,'fields':f}})
    elif l['kind']=='text':
        txt=''.join(r['t'] for r in l['runs'])
        if not txt.strip(): continue
        al={'center':'CENTER','right':'END','end':'END','justify':'JUSTIFIED'}.get(l['align'],'START')
        w=l['w']; slack=max(14,w*0.08); IX,IY=14.4,7.2  # px (= 7.2pt/3.6pt insets)
        bw=w+2*IX+slack; x=l['x']-IX
        if al=='CENTER': x-=slack/2
        elif al=='END': x-=slack
        bh=l['h']+2*IY+8
        ls=100 if not l.get('lhpx') else max(50,min(250,l['lhpx']/l['chH']*100))
        dy=(100-ls)/100*l['chH']*0.7 if ls<100 else 0
        R.append({'createShape':{'objectId':oid,'shapeType':'TEXT_BOX','elementProperties':ep(x,l['y']-IY+dy,bw,bh)}})
        R.append({'insertText':{'objectId':oid,'text':txt,'insertionIndex':0}})
        i=0
        for r in l['runs']:
            n=len(r['t'].encode('utf-16-le'))//2
            if n and r['t'].strip():
                fam=r['fam'] if r['fam'] in ('Outfit','Jost') else 'Outfit'
                sz=r['size']
                if r.get('ls',0)<0:
                    nch=max(len(q) for q in r['t'].split('\n')); sz=sz*max(0.85,l['w']/(l['w']+abs(r['ls'])*nch))
                st={'foregroundColor':{'opaqueColor':{'rgbColor':rgb(r['col'])}},'fontSize':{'magnitude':round(sz*P,1),'unit':'PT'},'weightedFontFamily':{'fontFamily':fam,'weight':int(round(r['w']/100)*100)}}; f='foregroundColor,fontSize,weightedFontFamily'
                if r['it']: st['italic']=True; f+=',italic'
                if r['ul']: st['underline']=True; f+=',underline'
                R.append({'updateTextStyle':{'objectId':oid,'textRange':{'type':'FIXED_RANGE','startIndex':i,'endIndex':i+n},'style':st,'fields':f}})
            i+=n
        if not (al=='START' and abs(ls-100)<1): R.append({'updateParagraphStyle':{'objectId':oid,'textRange':{'type':'ALL'},'style':{'alignment':al,'lineSpacing':round(ls,1)},'fields':'alignment,lineSpacing'}})
json.dump(R,open(f"{d}/req.json",'w'),separators=(',',':')); print(num,len(R),'requests')
