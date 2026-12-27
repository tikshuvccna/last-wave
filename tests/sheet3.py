import sys
from PIL import Image
n=['w1','w2','w3','w4','w5','w6','w7','w8']; s=Image.new('RGB',(1920,1440))
for i,k in enumerate(n): s.paste(Image.open(f'tmp/t_{k}.png').convert('RGB').resize((960,540) if 0 else (640,360)),(i%3*640,i//3*360))
s.save('tmp/tour1.png')
