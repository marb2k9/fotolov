import sys; from PIL import Image
# kolaz.py složka výstup šířkaxvýškaxsloupce soubory…
D,out,roz=sys.argv[1:4]; w,h,n=map(int,roz.split('x')); F=sys.argv[4:]; r=(len(F)+n-1)//n; s=Image.new('RGB',(w*n+6*(n-1),h*r+6*(r-1)),'#fff')
for i,f in enumerate(F): s.paste(Image.open(D+'/'+f).convert('RGB').resize((w,h),Image.LANCZOS),((i%n)*(w+6),(i//n)*(h+6)))
s.save(D+'/'+out)
