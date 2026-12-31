"""Validate only local assets. Deliberate inventory refresh requires --refresh."""
import struct,sys,hashlib,re,zipfile,gzip,base64,json,csv
from pathlib import Path
root=Path(sys.argv[1])
def check(ok,message):
 if not ok: raise SystemExit(message)
check(not root.is_symlink(),'Linked site directory')
paths={}
for p in sorted(root.rglob('*')):
 check(not p.is_symlink(),'Symlink in site')
 if not p.is_file():continue
 name=p.relative_to(root).as_posix()
 check(not any(i.startswith('.') for i in Path(name).parts),'Hidden path')
 check(p.suffix in ('.html','.js','.svg','.css','.webp','.stp','.glb','.png','.xlsx','.pdf','.csv','.zip'),'Unexpected file type '+name)
 paths[name]=hashlib.sha256(p.read_bytes()).hexdigest()
for name in ('gui','gui_connect','gui_poweron','gui_panel','firmware','ams-menu','ams-id','process-data','plc-status','declare','attach','linked'):
 image=root/'media/setup'/f'msr-{name}.png'
 check(image.is_file() and image.read_bytes().startswith(b'\x89PNG\r\n\x1a\n'),'Check setup screenshot '+name)
for model in ('C6920','EK1100'):
 b=(root/'media'/(model+'-preview.glb')).read_bytes()
 magic,version,length,n,kind=struct.unpack_from('<4sIIII',b)
 check((magic,version,length,kind)==(b'glTF',2,len(b),0x4E4F534A),'Invalid GLB header')
 g=json.loads(b[20:20+n])
 check(g['buffers']==[{'byteLength':len(b)-28-n}],'Bad GLB buffer')
 check(len(g['accessors'])==3 and len({a['count'] for a in g['accessors']})==1,'Check preview mesh')
 check(g['accessors'][0]['count']%3==0 and g['accessors'][0]['count']>0,'Missing triangles')
 check(all(v['byteOffset']+v['byteLength']<=len(b)-28-n for v in g['bufferViews']),'Mesh exceeds buffer')
html=(root/'index.html').read_text()
for n in re.findall('(?:src|href)="([^"#]+)"',html):
 check(n.split('?')[0] in paths,'Missing asset '+n)
for k in range(2):
 for i in range(32):check('media/white/%d-%d.webp'%(k,i) in paths,'Missing rotation frame')
data=json.loads((root/'data.js').read_text().split('=',1)[1].strip().rstrip(';'))
check(len(data['cad'])==72 and len(data['bom'])==138,'Unexpected design inventory')
for row in data['cad']:
 check(row[7] in paths,'Missing STEP '+row[0])
for path in re.findall(r'src="([^"]+)"',str(data['docs'])):
 check(path in paths,'Missing figure '+path)
machining=root/'machining'
drawings=json.loads((machining/'index.js').read_text().split('=',1)[1].strip().rstrip(';'))
check(len(drawings)==len({d['id'] for d in drawings})==29 and sum(d['sheets'] for d in drawings)==38,'Check drawing inventory')
with zipfile.ZipFile(machining/'Machining Drawings.zip') as z:
 check(z.read('index.csv')==(machining/'index.csv').read_bytes(),'Drawing index mismatch')
 for d in drawings:
  check(any(d['id']==r[0] and d['file'].endswith('-'+r[1]+'.pdf') for r in data['cad']),'Check drawing to STEP mapping')
  check(z.read(d['original'])==(machining/d['file']).read_bytes(),'Drawing mismatch '+d['id'])
yellow=root/'guides/yellow'
for archive,items in [
 (yellow/'MSR-Excel-BOMs.zip',{p.name:p for p in yellow.rglob('*.xlsx')}),
 (yellow/'MSR-guides-yellow.zip',{p.relative_to(yellow).as_posix():p for p in yellow.rglob('*.pdf')}),
 (root/'files/MSR-STEP.zip',{r[7][6:]:root/r[7] for r in data['cad']})]:
 with zipfile.ZipFile(archive) as z:
  check(z.testzip() is None,'Damaged archive')
  for n,p in items.items():check(z.read(n)==p.read_bytes(),'Bundle mismatch '+n)
check(len(list(yellow.rglob('*.xlsx')))==6 and len(list(yellow.rglob('*.pdf')))==3,'Wrong guide or BOM count')
with zipfile.ZipFile(root/'files/MSR-PCB-projects.zip') as z:
 members=set()
 for board in ('TMCT0120','ALED00110','KIT3032S'):
  with zipfile.ZipFile(root/'files'/(board+'.zip')) as each:
   check(any(n.lower().endswith('.prjpcb') for n in each.namelist()),'Missing Altium project')
   for n in each.namelist():
    check(z.read(n)==each.read(n),'PCB mismatch '+n)
    members.add(n)
 check(set(z.namelist())==members,'Unexpected PCB file')
for r in data['cad']:
 key=r[0]
 check('media/'+key+'.webp' in paths,'Missing thumbnail')
 m=re.fullmatch(r'MSRpreview\("'+re.escape(key)+r'","([\w+/=]+)"\);',(root/'models'/(key+'.js')).read_text().strip())
 check(m and len(gzip.decompress(base64.b64decode(m[1],validate=True)))%18==0,'Invalid mesh '+key)
for key in 'TMCT0120 ALED00110 KIT3032S DEN-XCR-E chain driverChain indicatorChain lightChain limitChain pedalChain powerChain sensorChain sliderChain stationChain stopChain'.split():
 s=(root/'assemblies'/(key+'.js')).read_text()
 raw=gzip.decompress(base64.b64decode(s.split('window.pcbaMeshes["'+key+'"]="')[1].split('"')[0],validate=True))
 check(raw and len(raw)%21==0,'Invalid board scene '+key)
folder=root/'downloads'
check({p.name for p in folder.iterdir()}==set('MSR-engineering.xlsx MSR-guides.zip assembly.pdf electronics.pdf integration.pdf parts.csv interfaces.csv routes.csv axes.csv verification.csv'.split()),'Unexpected downloads')
with zipfile.ZipFile(folder/'MSR-guides.zip') as z:
 check(sorted(z.namelist())==['assembly.pdf','electronics.pdf','integration.pdf'],'Unexpected ZIP entries')
 for n in z.namelist():check(z.read(n)==(folder/n).read_bytes(),'Guide mismatch')
with zipfile.ZipFile(folder/'MSR-engineering.xlsx') as z:
 check(not any(n.startswith(('docProps/','xl/media','xl/externalLinks')) or b'TargetMode="External"' in z.read(n) for n in z.namelist()),'Check workbook metadata')
r=list(csv.reader((folder/'routes.csv').open(encoding='utf-8-sig')))
check(len(r)==30 and r[28][4]=='MOTOR4 DCX16S' and r[29][3]=='MOTOR4 ENX 32' and r[24][4]=='MOTOR2 DCX16S','Check channel records')
receipt=Path('site.sha256')
expected=''.join(d+'  '+n+'\n' for n,d in paths.items())
if sys.argv[2:]==['--refresh']:receipt.write_text(expected)
check(receipt.read_text()==expected,'Review site changes and update receipt')
print(len(paths),'files verified')
