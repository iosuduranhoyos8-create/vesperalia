import json,sys,os,numpy as np
from PIL import Image
from concurrent.futures import ProcessPoolExecutor as X
src,out=sys.argv[1:3]
def one(a):
  id,S=a.split(':');S=int(S);ms=json.load(open(f'{out}/{id}.json'));M=len(ms);D=np.zeros((S,S,4));R=np.zeros((S,S,3))
  for k,m in enumerate(ms):
    x0,x1=S*k//M,S*(k+1)//M;ld=lambda f:np.asarray(Image.open(f'{src}/{id}/1k/{f}').convert('RGB').resize((x1-x0,S),Image.LANCZOS)).astype(float)
    d=ld(m['d']);r=ld(m['r']) if m['r'] else np.dstack([d[...,0]*0+255,d[...,0]*0+150,d[...,0]*0]);n=ld(m['n']) if m['n'] else np.dstack([d[...,0]*0+128,d[...,0]*0+128,d[...,0]*0])
    ao=r[...,0] if r[...,0].mean()<254 else r[...,0]*0+255
    D[:,x0:x1,:3]=d*(.55+.45*ao[...,None]/255);D[:,x0:x1,3]=255-r[...,2];R[:,x0:x1]=np.dstack([n[...,0],n[...,1],r[...,1]])
  # alfa=255 no metálico (así el color no se pierde al comprimir)
  Image.fromarray(np.uint8(np.clip(D,0,255))[::-1]).save(f'{out}/{id}.webp',quality=82,method=5,exact=True);Image.fromarray(np.uint8(np.clip(R,0,255))[::-1]).save(f'{out}/{id}n.webp',quality=82,method=5);os.remove(f'{out}/{id}.json');return id,os.path.getsize(f'{out}/{id}.webp')>>10,os.path.getsize(f'{out}/{id}n.webp')>>10
if __name__=='__main__':
  with X() as e:print(list(e.map(one,sys.argv[3:])))
