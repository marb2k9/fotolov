import sys
from PIL import Image
D=sys.argv[1]+'/'; w=380; a=[Image.open(D+f+'.png').convert('RGB') for f in sys.argv[3:]]; a=[i.resize((w,i.height*w//i.width)) for i in a]; s=Image.new('RGB',((w+8)*len(a),max(i.height for i in a)),'#222')
for n,i in enumerate(a): s.paste(i,(n*(w+8),0))
s.save(D+sys.argv[2])
