from PIL import Image, ImageDraw
im = Image.new('RGBA',(512,512))
d = ImageDraw.Draw(im)
d.rounded_rectangle((0,0,511,511),126,'#08796a')
d.rounded_rectangle((72,126,440,386),43,'white')
d.line([(73,165),(256,289),(439,165)],'#08796a',29,joint='curve')
d.ellipse((308,264,476,432),'#08796a')
d.ellipse((331,287,453,409),'#83f2c4')
for n in [16,32,48,128]:
    im.resize((n,n),Image.Resampling.LANCZOS).save(f'WhoSent/{n}.png')
