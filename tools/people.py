# Genera los personajes a partir de los datos CC0 de MakeHuman.
import gzip,struct,json,sys,os,subprocess
import numpy as np
from PIL import Image,ImageEnhance
A=os.environ.get('MH','makehuman-assets')+'/'
DT=dict(Uint32Array='<u4',Float32Array='<f4',Uint8Array='u1',Uint16Array='<u2')
def pack(f):
  b=gzip.open(A+f).read();n=struct.unpack('<I',b[4:8])[0];h=json.loads(b[8:8+n]);o=8+n;o=(o+3)//4*4
  best=None
  for base in(8+n,o):
    try:return h['meta'],{a['name']:np.frombuffer(b,DT[a['type']],a['length'],base+a['offset']) for a in h['arrays']}
    except Exception as e:best=e
  raise best
BM,B=pack('base.pack');TM,TT=pack('targets.pack');T=TM['targets'];CAT=json.load(open(A+'catalog.json'))
BP=B['positions'].reshape(-1,3).astype(float);NV=len(BP)
def tgt(n):
  # índices y desplazamientos codificados en diferencias
  o,l,s=T[n];i=np.cumsum(TT['idx'][o:o+l].astype(np.int64))
  c=lambda k:np.cumsum(TT[k+'lo'][o:o+l].astype(np.int64)|(TT[k+'hi'][o:o+l].astype(np.int64)<<8)).astype(np.uint16).astype(np.int16)
  return i,np.stack([c('x'),c('y'),c('z')],1)*s
def add(P,n,w):
  if n not in T: raise KeyError(n)
  i,d=tgt(n);P[i]+=d*w
# huesos del juego
GB=['pelvis','spine','chest','neck','head','eyeL','eyeR','clavL','armL','foreL','handL','fingL','thumbL','clavR','armR','foreR','handR','fingR','thumbR','thighL','shinL','footL','thighR','shinR','footR']
PAR=[-1,0,1,2,3,4,4,2,7,8,9,10,10,2,13,14,15,16,16,0,19,20,0,22,23]
def gmap(n):
  s='L' if n.endswith('.L') else 'R';b=n.split('.')[0]
  if b in('root','pelvis'):return 'pelvis'
  if b in('spine05','spine04'):return 'spine'
  if b in('spine03','spine02','spine01','breast'):return 'chest'
  if b.startswith('neck'):return 'neck'
  if b=='eye':return 'eye'+s
  if b=='clavicle' or b=='shoulder01':return 'clav'+s
  if b.startswith('upperarm'):return 'arm'+s
  if b.startswith('lowerarm'):return 'fore'+s
  if b=='wrist' or b.startswith('metacarpal'):return 'hand'+s
  if b.startswith('finger1'):return 'thumb'+s
  if b.startswith('finger'):return 'fing'+s
  if b.startswith('upperleg'):return 'thigh'+s
  if b.startswith('lowerleg'):return 'shin'+s
  if b.startswith('foot') or b.startswith('toe'):return 'foot'+s
  return 'head'
BI=np.array([GB.index(gmap(b['name'])) for b in BM['bones']])
WG=np.zeros((NV,len(GB)));_v=np.repeat(np.arange(NV),np.diff(B['wOff'].astype(int)));np.add.at(WG,(_v,BI[B['wBone']]),B['wVal']);WG/=np.maximum(WG.sum(1,keepdims=True),1e-9)
JH=dict(pelvis='root',spine='spine04',chest='spine02',neck='neck01',head='head',eyeL='eye.L',eyeR='eye.R',clavL='clavicle.L',armL='upperarm01.L',foreL='lowerarm01.L',handL='wrist.L',fingL='finger3-1.L',thumbL='finger1-1.L',thighL='upperleg01.L',shinL='lowerleg01.L',footL='foot.L')
for k in list(JH):
  if k.endswith('L') : JH[k[:-1]+'R']=JH[k].replace('.L','.R')
PC={}
def px(f):
  if f not in PC:PC[f]=pack(f)
  return PC[f]
def fit(f,P,W):
  m,a=px(f);r=a['refs'].reshape(-1,3).astype(int);w=a['weights'].reshape(-1,3);o=a['offsets'].reshape(-1,3).astype(float)
  s=np.array([abs(P[int(q[0])][k]-P[int(q[1])][k])/q[2] if q else 1. for k,q in enumerate(m.get('scale') or [None]*3)])
  return (P[r]*w[...,None]).sum(1)+o*s,(W[r]*w[...,None]).sum(1)
def tris(sz,fv,fu):
  st=np.concatenate([[0],np.cumsum(sz.astype(int))[:-1]]);V=[];U=[]
  for k in range(1,int(sz.max())-1):
    m=sz.astype(int)>k+1;a=st[m];V.append(np.stack([fv[a],fv[a+k],fv[a+k+1]],1));U.append(np.stack([fu[a],fu[a+k],fu[a+k+1]],1))
  return np.concatenate(V).astype(int),np.concatenate(U).astype(int)
def rotz(a):c,s=np.cos(a),np.sin(a);return np.array([[c,-s,0],[s,c,0],[0,0,1.]])
def rot_to(a,b):
  a=a/np.linalg.norm(a);b=b/np.linalg.norm(b);v=np.cross(a,b);c=a@b;K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);return np.eye(3)+K+K@K/(1+c)
def cat(kind,i):return next(x for x in CAT[kind] if x['id']==i)
EXPR=dict(open=['mouth-open'],blink=['eye-left-closure','eye-right-closure'],smile=['mouth-corner-puller','eye-left-slit','eye-right-slit'])
def build(o,out,TEX=1024):
  P=BP.copy();g=o['g'];e=o.get('eth','caucasian');ages=o.get('age',{'young':1});mu=o.get('muscle','averagemuscle');we=o.get('weight','averageweight')
  for a,w in ages.items():
    add(P,f'macrodetails/{e}-{g}-{a}',w)
    n=f'macrodetails/universal-{g}-{a}-{mu}-{we}'
    if n in T:add(P,n,w)
    h=o.get('height',0)
    if h:
      n=f"macrodetails/height/{g}-{a}-{mu}-{we}-{'max' if h>0 else 'min'}height"
      if n in T:add(P,n,w*abs(h))
  for n,w in o.get('mod',{}).items():add(P,n,w)
  if o.get('seed') is not None:
    R=np.random.default_rng(o['seed']);k=o.get('vary',.34)
    pairs=[('chin/chin-width',),('chin/chin-prominent',),('chin/chin-height',),('chin/chin-bones',),('nose/nose-scale-horiz',),('nose/nose-scale-vert',),('nose/nose-hump',),('nose/nose-point-width',),('nose/nose-volume',),('nose/nose-width2',),('mouth/mouth-scale-horiz',),('mouth/mouth-upperlip-volume',),('mouth/mouth-lowerlip-volume',),('head/head-scale-horiz',),('head/head-scale-vert',),('head/head-fat',),('forehead/forehead-scale-vert',),('forehead/forehead-temple',),('cheek/l-cheek-bones','cheek/r-cheek-bones'),('cheek/l-cheek-volume','cheek/r-cheek-volume'),('eyes/l-eye-scale','eyes/r-eye-scale'),('eyes/l-eye-height2','eyes/r-eye-height2'),('ears/l-ear-scale','ears/r-ear-scale')]
    for q in pairs:
      w=float(np.clip(R.normal(0,k),-1,1))
      for n in q:
        n+='-incr' if w>0 else '-decr'
        if n in T:add(P,n,abs(w)*(.4 if 'eye' in n else .8))
    n='head/head-'+['oval','round','square','triangular','rectangular','diamond','invertedtriangular'][R.integers(7)];add(P,n,.12+.25*R.random())
    n=['nose/nose-curve-concave','nose/nose-curve-convex','nose/nose-point-up','nose/nose-point-down'][R.integers(4)];add(P,n,.5*R.random())
  joint=lambda n,P:P[BM['joints'][n+'____head']].mean(0)
  J=np.array([joint(JH[b],P) for b in GB])
  # brazos relajados a los lados
  def relax(P,W,J):
    Q=P.copy();RJ=J.copy()
    for s,q in(('L',1),('R',-1)):
      a,f,h=[GB.index(k+s) for k in('arm','fore','hand')];sub=[a,f,h,h+1,h+2]
      R=rot_to(J[f]-J[a],np.array([q*.17,-1,.02]));w=W[:,sub].sum(1)[:,None];Q=Q*(1-w)+((Q-J[a])@R.T+J[a])*w
      for k in sub[1:]:RJ[k]=R@(RJ[k]-J[a])+J[a]
      # antebrazo alineado
      R2=rot_to(RJ[h]-RJ[f],np.array([q*.10,-1,.16]));w=W[:,sub[1:]].sum(1)[:,None];p=RJ[f].copy();Q=Q*(1-w)+((Q-p)@R2.T+p)*w
      for k in sub[2:]:RJ[k]=R2@(RJ[k]-p)+p
    for s,q in(('L',1),('R',-1)):
      a,f=[GB.index(k+s) for k in('thigh','shin')];sub=[a,f,f+1];R=rot_to(J[f+1]-J[a],np.array([q*.035,-1,-.01]));w=W[:,sub].sum(1)[:,None];Q=Q*(1-w)+((Q-J[a])@R.T+J[a])*w
      for k in sub[1:]:RJ[k]=R@(RJ[k]-J[a])+J[a]
    return Q,RJ
  ex='caucasian' if e not in('african','asian') else e
  ME={}
  for k,ns in EXPR.items():
    Q=P.copy()
    for n in ns:add(Q,f'expression/units/{ex}/{n}',1 if k!='smile' or 'corner' in n else .25)
    ME[k]=Q
  parts=[];dele=np.zeros(NV,bool)
  def tex(f):return Image.open(A+'textures/'+f).convert('RGBA')
  def tint(im,c,k=1,keepw=False):
    if not c:return im
    a=np.asarray(im).astype(float);c=np.array([int(c[i:i+2],16) for i in(1,3,5)])/255;l=(a[...,:3]@[.3,.59,.11])[...,None]/255;m=max(.05,(l[...,0]*(a[...,3]>99)).sum()/max(1,(a[...,3]>99).sum()));t=np.clip(l/m,0,1.9)*c*255;mx=a[...,:3].max(-1);sat=(mx-a[...,:3].min(-1))/np.maximum(mx,1);kk=(k*(1-np.clip((mx/255-.55)/.15,0,1)*np.clip((.3-sat)/.12,0,1)) if keepw else np.full(mx.shape,k))[...,None];a[...,:3]=np.clip(a[...,:3]*(1-kk)+t*kk,0,255);return Image.fromarray(a.astype('uint8'))
  cl=[]
  for kind,key in(('outfits','outfit'),('shoes','shoes'),('hats','hat')):
    if o.get(key):
      i=o[key];c=None;t='diffuse'
      if isinstance(i,(list,tuple)):i,c,*r=i;t=r[0] if r else t
      m=cat(kind,i);f=m['file'];dele[px(f)[1]['deleteVerts'].astype(int)]=True;im=tex(m['material'].get(t) or m['material']['diffuse']);cl.append((f,tint(im,c,o.get('dye',.85),not o.get('dyeall')),.85 if key=='outfit' else .5,m['material'].get('alpha')!='opaque'))
  fv,fu=tris(np.full(len(B['faceVerts'])//4,4),B['faceVerts'],B['faceUVs']);reg=B['regions']
  keep=~dele[fv].all(1);W0=WG
  # cuerpo: sólo piel (los auxiliares están fuera de los primeros 13380 vértices)
  keep&=(fv<13380).all(1);fv=fv[keep];fu=fu[keep];uv=B['uvs'].reshape(-1,2)
  hw=W0[:,[GB.index(k) for k in('head','neck','eyeL','eyeR')]].sum(1);hd=hw[fv].mean(1)>.5
  skin=tex(cat('skins',o['skin'])['material']['diffuse'])
  if o.get('stint'):skin=Image.fromarray(np.clip(np.asarray(skin).astype(float)*np.array(list(o['stint'])+[1]),0,255).astype('uint8'))
  S=TEX
  def emit(P0,W,M,fv,fu,uv,im,rect,mat,crop=False,shoe=False):
    u=uv.copy();lo=np.zeros(2);hi=np.ones(2)
    if crop:
      q=uv[np.unique(fu)];lo=np.maximum(q.min(0)-.004,0);hi=np.minimum(q.max(0)+.004,1);w,h=im.size;im=im.crop((int(lo[0]*w),int((1-hi[1])*h),int(np.ceil(hi[0]*w)),int(np.ceil((1-lo[1])*h))));
    x,y,w,h=[int(r*S) for r in rect];atlas.paste(im.resize((w,h),Image.LANCZOS),(x,y));p=.75/S
    u=(u-lo)/(hi-lo) if crop else np.mod(u,1.00001);u=np.stack([rect[0]+p+u[:,0]*(rect[2]-2*p),1-(rect[1]+rect[3])+p+u[:,1]*(rect[3]-2*p)],1)
    key=fv.astype(np.int64)*1000003+fu;un,inv=np.unique(key.ravel(),return_inverse=True);vi=un//1000003;ui=un%1000003
    parts.append(dict(p=P0[vi],w=W[vi],m={k:M[k][vi] for k in M},u=u[ui],f=inv.reshape(-1,3),mat=mat,shoe=shoe))
  atlas=Image.new('RGBA',(S,S),(90,70,60,0))
  R=relax(P,W0,J);PR,JR=R;MR={k:relax(ME[k],W0,J)[0] for k in ME}
  emit(PR,W0,MR,fv[hd],fu[hd],uv,skin,(0,0,.5,.5),0,True)
  bd=~hd
  if o.get('under'):
    ch=W0[:,[GB.index(k) for k in('chest','spine','pelvis','clavL','clavR','armL','armR','neck')]].sum(1)[fv].mean(1)>.5;ch&=PR[fv].mean(1)[:,1]<JR[GB.index('neck')][1]+.55
    c=tuple(int(o['under'][i:i+2],16) for i in(1,3,5));un=bd&ch;bd=bd&~ch
    vn=np.zeros_like(PR);fn=np.cross(PR[fv[:,1]]-PR[fv[:,0]],PR[fv[:,2]]-PR[fv[:,0]])
    for q_ in range(3):np.add.at(vn,fv[:,q_],fn)
    vn/=np.maximum(np.linalg.norm(vn,axis=1,keepdims=True),1e-9);PU=PR-vn*.13*np.clip((JR[GB.index('neck')][1]-.1-PR[:,1:2])/.6,0,1);emit(PU,W0,MR,fv[un],fu[un],uv,Image.new('RGBA',(8,8),c+(255,)),(.75,.875,.125,.125),1)
  if bd.any():emit(PR,W0,MR,fv[bd],fu[bd],uv,skin,(.5,.5,.25,.25),0,True)
  hatb=[None]
  def prox(f,im,rect,mat,crop=False,shoe=False,hair=False):
    m,a=px(f);q,w=fit(f,P,W0);q2=relax(q,w,J)[0];mm={k:relax(fit(f,ME[k],W0)[0],w,J)[0] for k in ME};v,u=tris(a['faceSizes'],a['faceVerts'],a['faceUVs']);
    if 'hats_' in f or 'fedora' in f:hatb[0]=q2
    if hair and hatb[0] is not None:
      hb=hatb[0];lo=hb[:,1].min()+.12*(np.ptp(hb[:,1]));k=q2[v].mean(1)[:,1]<lo+.1;v=v[k];u=u[k]
    emit(q2,w,mm,v,u,a['uvs'].reshape(-1,2).astype(float),im,rect,mat,crop,shoe)
  n=0
  for f,im,ro,al in cl:
    prox(f,im,(.5,0,.5,.5) if n==0 else (.75,.5,.25,.25) if n==1 else (.75,.75,.25,.125),1,n>0,'shoes_' in f);n+=1
  if o.get('hair'):
    i=o['hair'];c=None
    if isinstance(i,(list,tuple)):i,c=i
    m=cat('hair',i);prox(m['file'],tint(tex(m['material'].get('dye' if c else 'diffuse') or m['material']['diffuse']),c,.92),(0,.5,.5,.5),2,hair=True)
  # ojos
  prox('proxies/eyes_high-poly.pack',tex(cat('eyes',o.get('eye','brown'))['material']['diffuse']),(.5,.75,.125,.125),3)
  m=cat('eyebrows',o.get('brow','eyebrow001'));prox(m['file'],tint(tex(m['material']['diffuse']),o.get('browc'),.8),(.5,.875,.125,.125),2)
  m=cat('eyelashes','eyelashes01');prox(m['file'],tex(m['material']['diffuse']),(.625,.75,.125,.125),2)
  m=cat('teeth','teeth_base');prox(m['file'],tex(m['material']['diffuse']),(.625,.875,.125,.125),4)
  # unir
  off=0;C={k:[] for k in 'pwufm'};MM={k:[] for k in ME}
  for q in parts:
    C['p'].append(q['p']);C['w'].append(q['w']);C['u'].append(q['u']);C['f'].append(q['f']+off);C['m'].append(np.full(len(q['p']),q['mat']))
    for k in ME:MM[k].append(q['m'][k])
    off+=len(q['p'])
  p,w,u,f,mt=[np.concatenate(C[k]) for k in 'pwufm'];y0=p[mt==0][:,1].min() if not o.get('shoes') else min(q['p'][:,1].min() for q in parts if q.get('shoe'));p[:,1]=np.maximum(p[:,1],y0+.02);sc=o['tall']/(p[mt==0][:,1].max()-y0)
  # normales suaves soldando por posición
  _,inv=np.unique(np.round(p*2000).astype(np.int64),axis=0,return_inverse=True);inv=inv.ravel()
  def nor(p):
    fn=np.cross(p[f[:,1]]-p[f[:,0]],p[f[:,2]]-p[f[:,0]]);N=np.zeros((inv.max()+1,3))
    for k in range(3):np.add.at(N,inv[f[:,k]],fn)
    N=N[inv];return N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9)
  n=nor(p);top=np.argsort(-w,1)[:,:4];tw=np.take_along_axis(w,top,1);tw/=tw.sum(1,keepdims=True)
  tb=np.round(tw*255).astype(int);tb[:,0]+=255-tb.sum(1)
  P1=(p-[0,y0,0])*sc;JJ=(JR-[0,y0,0])*sc
  mor=np.concatenate([(np.concatenate(MM[k])-p)*sc for k in('open','blink','smile')],1);ms=max(1e-6,np.abs(mor).max())
  json.dump(dict(n=len(p),f=len(f),ms=ms,lo=P1.min(0).tolist(),hi=P1.max(0).tolist(),bones=JJ.round(4).tolist(),par=PAR,names=GB),open(out+'.meta','w'))
  lo,hi=P1.min(0),P1.max(0)
  with open(out+'.raw','wb') as F:
    F.write(P1.astype('<f4').tobytes());F.write(n.astype('<f4').tobytes());F.write(u.astype('<f4').tobytes());F.write(top.astype('u1').tobytes());F.write(tb.astype('u1').tobytes());F.write(np.round(mor/ms*127).astype('i1').tobytes());F.write(mt.astype('u1').tobytes());F.write(f.astype('<u4').tobytes())
  # sangrado del color bajo el alfa
  a=np.asarray(atlas).astype(float);al=a[...,3:]/255
  from PIL import ImageFilter
  pm=Image.fromarray(np.uint8(a[...,:3]*al));am=Image.fromarray(np.uint8(al[...,0]*255));acc=np.asarray(pm).astype(float);ac=np.asarray(am).astype(float)
  for r in(2,6,16):
    b1=np.asarray(pm.filter(ImageFilter.GaussianBlur(r))).astype(float);b2=np.asarray(am.filter(ImageFilter.GaussianBlur(r))).astype(float);miss=(ac<30);acc[miss]+=0;fill=b1/np.maximum(b2[...,None]/255,.02);acc=np.where((ac<60)[...,None]&(b2>3)[...,None],fill,acc);ac=np.where((ac<60)&(b2>3),100,ac)
  rgb=np.where(al>.25,a[...,:3],np.clip(acc,0,255));Image.fromarray(np.uint8(np.concatenate([rgb,a[...,3:]],-1))).save(out+'.png')
  return len(p),len(f)
def hand(o,out,S=1024):
  # mano derecha suelta: dedos hacia -z, pulgar +y, dorso +x
  P=BP.copy();e=o['eth'];add(P,f"macrodetails/{e}-{o['g']}-young",1);add(P,f"macrodetails/universal-{o['g']}-young-averagemuscle-averageweight",1)
  names=[b['name'] for b in BM['bones']];hb=['wrist.R','lowerarm02.R']+[f'finger{f}-{k}.R' for f in(1,2,3,4,5) for k in(1,2,3)]
  jt=lambda n,t='head':P[BM['joints'][f'{n}____{t}']].mean(0)
  W=np.zeros((NV,len(names)));np.add.at(W,(_v,B['wBone']),B['wVal']);W/=np.maximum(W.sum(1,keepdims=True),1e-9)
  idx=[names.index(n) for n in hb];meta=[i for i,n in enumerate(names) if n.startswith('metacarpal') and n.endswith('.R')];fo=[i for i,n in enumerate(names) if n.startswith('lowerarm') and n.endswith('.R')]
  w=np.stack([W[:,[idx[0]]+meta].sum(1),W[:,fo].sum(1)]+[W[:,i] for i in idx[2:]],1)
  fv,fu=tris(np.full(len(B['faceVerts'])//4,4),B['faceVerts'],B['faceUVs']);k=(w[fv].sum(2)>.6).all(1)&(fv<13380).all(1)
  wr=jt('wrist.R');mc=np.mean([jt(f'finger{f}-1.R') for f in(2,3,4,5)],0);z=wr-mc;L_=np.linalg.norm(z);z/=L_;th=jt('finger2-1.R')-jt('finger5-1.R');y=th-(th@z)*z;y/=np.linalg.norm(y);x=np.cross(y,z);R=np.stack([x,y,z]);sc=.092/L_
  k&=(((P[fv].mean(1)-wr)@R.T)[:,2]*sc<.09);fv=fv[k];fu=fu[k]
  f=lambda p:(p-wr)@R.T*sc+np.array([0,0,.043])
  key=fv.astype(np.int64)*1000003+fu;un,inv=np.unique(key.ravel(),return_inverse=True);vi=un//1000003;ui=un%1000003;F=inv.reshape(-1,3);p=f(P[vi]);uv=B['uvs'].reshape(-1,2)[ui];lo=uv.min(0)-.004;hi=uv.max(0)+.004
  im=Image.open(A+'textures/'+cat('skins',o['skin'])['material']['diffuse']).convert('RGB');iw,ih=im.size;im.crop((int(lo[0]*iw),int((1-hi[1])*ih),int(hi[0]*iw),int((1-lo[1])*ih))).resize((S,S),Image.LANCZOS).convert('RGBA').save(out+'.png');uv=(uv-lo)/(hi-lo)
  # subdivisión no necesaria: ya hay detalle suficiente
  n=np.zeros_like(p);_,q=np.unique(vi,return_inverse=True);fn=np.cross(p[F[:,1]]-p[F[:,0]],p[F[:,2]]-p[F[:,0]]);N=np.zeros((q.max()+1,3))
  for c in range(3):np.add.at(N,q[F[:,c]],fn)
  n=N[q];n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9);w=w[vi];top=np.argsort(-w,1)[:,:4];tw=np.take_along_axis(w,top,1);tw/=tw.sum(1,keepdims=True);tb=np.round(tw*255).astype(int);tb[:,0]+=255-tb.sum(1)
  J=[f(jt(h)) for h in hb]+[np.zeros(3)]*(25-len(hb));par=[-1,0]+sum([[0,2+3*i,3+3*i] for i in range(5)],[])+[0]*(25-17)
  json.dump(dict(n=len(p),f=len(F),ms=1e-4,lo=p.min(0).tolist(),hi=p.max(0).tolist(),bones=np.array(J).round(5).tolist(),par=par,names=hb),open(out+'.meta','w'))
  print('mano',len(p),len(F),'dedos',np.array(J)[2:17:3].round(3).tolist(),'det',np.linalg.det(R))
  with open(out+'.raw','wb') as H:
    for a in(p.astype('<f4'),n.astype('<f4'),uv.astype('<f4'),top.astype('u1'),tb.astype('u1'),np.zeros((len(p),9),'i1'),np.zeros(len(p),'u1'),F.astype('<u4')):H.write(a.tobytes())
if __name__=='__main__':
  spec=json.load(open(sys.argv[1]));od=sys.argv[2];os.makedirs(od,exist_ok=True)
  only=sys.argv[3:]
  for k,o in spec.items():
    if only and k not in only:continue
    if k=='mano':hand(o,od+'/'+k);continue
    print(k,build(o,od+'/'+k,o.get('tex',1024)),flush=True)
