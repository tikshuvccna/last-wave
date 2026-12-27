import sys; from PIL import Image
out,cols,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); ims=[Image.open(f'tmp/{n}.png').convert('RGB') for n in sys.argv[4:]]; h=int(ims[0].height*w/ims[0].width); r=(len(ims)+cols-1)//cols
S=Image.new('RGB',(w*cols,h*r)); [S.paste(i.resize((w,h)),(w*(k%cols),h*(k//cols))) for k,i in enumerate(ims)]; S.save(f'tmp/{out}.png')
