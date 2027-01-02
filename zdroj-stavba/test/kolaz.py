import sys
from PIL import Image
d=sys.argv[1]; out=sys.argv[2]; W,H,c=map(int,sys.argv[3].split('x')); n=sys.argv[4:]
r=-(-len(n)//c); s=Image.new('RGB',(c*(W+8),r*(H+8)),'#222')
for i,f in enumerate(n): s.paste(Image.open(d+'/'+f).convert('RGB').resize((W,H)),((i%c)*(W+8),(i//c)*(H+8)))
s.save(d+'/'+out)
