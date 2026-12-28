# Draws the two approved pictures with Heartside's own card code. python3 cards.py <growth checkout> <out folder>
import sys,importlib.util
from pathlib import Path
from PIL import Image,features
root=Path(sys.argv[1]).resolve();out=Path(sys.argv[2]);sys.path.insert(0,str(root))
assert features.check('raqm'),'Pillow needs raqm to set the type as approved'
from engine import media
E='assets/heartside-examples-2026-10-29/'
src={'logo':{'path':'docs/brand/official/heartside-icon-master.png'},'display_font':{'path':'engine/fonts/Brygada1918-wght.ttf'},'body_font':{'path':'engine/fonts/Brygada1918-wght.ttf'},'gift':{'path':E+'mockups/frenchie-hilarious-portrait/hand-4x5.png'}}
media.assets.local_path=lambda r,p:Path(r)/p
rec=[]
media.card(root,src,{'asset':'gift','headline':'Your dog loves you too.','text':'Terrible at shopping, though.'},(1080,1350),record=rec).save(out/'social-card-1080x1350.png')
print(rec)
s=importlib.util.spec_from_file_location('endcard',root/'docs/briefs/2026-11-18-influencer/endcard.py');m=importlib.util.module_from_spec(s);s.loader.exec_module(m)
p=Image.open(root/(E+'paintings/doodle-over_the_top-portrait.png')).convert('RGB')
m.frame(p,[.5,.27]).save(out/'end-card-1080x1920.png');print(m.words()[1],m.placed(p.size,[.5,.27]))
