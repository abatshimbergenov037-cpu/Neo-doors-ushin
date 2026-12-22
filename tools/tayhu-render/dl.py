import json,sys,os,urllib.request as U
from concurrent.futures import ThreadPoolExecutor as T
def g(u,b=True):
  r=U.urlopen(U.Request(u,headers={'User-Agent':'asset-client'}),timeout=60).read();return r if b else json.loads(r)
def model(a,res='2k'):
  d=f'as/{a}';j=g(f'https://api.polyhaven.com/files/{a}',False)['gltf'];x=j.get(res) or j['1k'];x=x['gltf'];n=os.path.basename(x['url'])
  if os.path.exists(f'{d}/ok'):return a
  L=[(n,x['url'])]+[(k,v['url']) for k,v in x['include'].items()]
  for k,u in L:
    p=os.path.normpath(f'{d}/{k}');assert p.startswith(d+'/');os.makedirs(os.path.dirname(p),exist_ok=True);open(p,'wb').write(g(u))
  open(f'{d}/ok','w').write(n);return a
def tex(a,res='2k'):
  j=g(f'https://api.polyhaven.com/files/{a}',False);d=f'as/{a}';os.makedirs(d,exist_ok=True)
  for m,o in(('Diffuse','d'),('nor_gl','n'),('Rough','r')):
    if m in j:open(f'{d}/{o}.jpg','wb').write(g(j[m][res]['jpg']['url']))
  return a
def hdr(a,res='4k'):
  j=g(f'https://api.polyhaven.com/files/{a}',False)['hdri'][res]['exr' if 'exr' in j_ else 'hdr'] if 0 else g(f'https://api.polyhaven.com/files/{a}',False)['hdri'][res]['hdr']
  open(f'as/{a}.hdr','wb').write(g(j['url']));return a
F=dict(m=model,t=tex,h=hdr)
def run(s):
  k,a=s.split(':');r=a.split('@')
  try:return F[k](*r)
  except Exception as e:return a+' ERR '+repr(e)[:90]
print(*T(10).map(run,sys.argv[1:]))
