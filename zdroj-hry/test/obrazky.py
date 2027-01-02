# Ořízne snímky her (test/obal.mjs v každé hře) na obrázky karet. python3 test/obrazky.py <složka se snímky>
import sys
from PIL import Image
A=sys.argv[1]+'/'; W,H=930,568
def c(f,x,y,w,n):
    i=Image.open(A+f).convert('RGB'); k=i.width/800; h=w*H/W; i.crop((round(x*k),round(y*k),round((x+w)*k),round((y+h)*k))).resize((W,H),Image.LANCZOS).save('obr/'+n+'.jpg',quality=88,optimize=True)
c('hejkal0.png',150,142,470,'hejkal'); c('pizza0.png',22,0,733,'pizza'); c('stavba1.png',10,14,694,'stavba')
