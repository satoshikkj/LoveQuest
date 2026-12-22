"""Build the original LoveQuest display typeface from hand-authored 5×7 letterforms."""
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from pathlib import Path
import unicodedata
G = {
'A':'01110/11011/11011/11111/11011/11011/11011','B':'11110/11011/11011/11110/11011/11011/11110','C':'01111/11000/11000/11000/11000/11000/01111','D':'11110/11011/11011/11011/11011/11011/11110','E':'11111/11000/11000/11110/11000/11000/11111','F':'11111/11000/11000/11110/11000/11000/11000','G':'01111/11000/11000/11011/11011/11011/01111','H':'11011/11011/11011/11111/11011/11011/11011','I':'11111/00100/00100/00100/00100/00100/11111','J':'00111/00011/00011/00011/11011/11011/01110','K':'11011/11011/11110/11100/11110/11011/11011','L':'11000/11000/11000/11000/11000/11000/11111','M':'10001/11011/11111/10101/10101/10101/10101','N':'11001/11101/11101/11011/11011/11011/11001','O':'01110/11011/11011/11011/11011/11011/01110','P':'11110/11011/11011/11110/11000/11000/11000','Q':'01110/11011/11011/11011/11011/11110/01111','R':'11110/11011/11011/11110/11100/11010/11011','S':'01111/11000/11000/01110/00011/00011/11110','T':'11111/00100/00100/00100/00100/00100/00100','U':'11011/11011/11011/11011/11011/11011/01110','V':'11011/11011/11011/11011/11011/01010/00100','W':'10001/10101/10101/10101/10101/11111/01010','X':'11011/11011/01010/00100/01010/11011/11011','Y':'11011/11011/01010/00100/00100/00100/00100','Z':'11111/00011/00110/00100/01100/11000/11111',
'0':'01110/11011/11011/11011/11011/11011/01110','1':'00100/01100/00100/00100/00100/00100/01110','2':'01110/11011/00011/00110/01100/11000/11111','3':'11110/00011/00011/01110/00011/00011/11110','4':'11011/11011/11011/11111/00011/00011/00011','5':'11111/11000/11000/11110/00011/00011/11110','6':'01111/11000/11000/11110/11011/11011/01110','7':'11111/00011/00110/00100/01100/01100/01100','8':'01110/11011/11011/01110/11011/11011/01110','9':'01110/11011/11011/01111/00011/00011/11110',
' ':'00000/00000/00000/00000/00000/00000/00000','&':'01100/10100/10100/01000/10101/10010/01101','-':'00000/00000/00000/11111/00000/00000/00000','!':'00100/00100/00100/00100/00100/00000/00100','?':'01110/10001/00001/00110/00100/00000/00100','/':'00001/00001/00010/00100/01000/10000/10000',':':'00000/00100/00100/00000/00100/00100/00000','.':'00000/00000/00000/00000/00000/00100/00100'
}
fb = FontBuilder(1000,isTTF=True); glyphs={}; metrics={}; cmap={}
def rect(p,x,y,w=110,h=110):
    p.moveTo((x,y));p.lineTo((x,y+h));p.lineTo((x+w,y+h));p.lineTo((x+w,y));p.closePath()
def glyph(name,pattern,mark=''):
    p=TTGlyphPen(None)
    for y,line in enumerate(pattern.split('/')):
        for x,b in enumerate(line):
            if b=='1':rect(p,x*110+35,(6-y)*110)
    if mark=='acute':rect(p,365,815);rect(p,475,925,110,65)
    if mark=='grave':rect(p,145,925,110,65);rect(p,255,815)
    if mark=='circ':rect(p,145,815);rect(p,255,925,110,65);rect(p,365,815)
    if mark=='tilde':rect(p,145,815);rect(p,255,870,110,65);rect(p,365,815)
    if mark=='dia':rect(p,145,855);rect(p,365,855)
    if mark=='cedilla':rect(p,255,-110);rect(p,145,-165)
    glyphs[name]=p.glyph();metrics[name]=(690,35)
glyph('.notdef',G['?'])
for c,pattern in G.items():
    name='uni%04X'%ord(c);glyph(name,pattern);cmap[ord(c)]=name
    if c.isalpha():cmap[ord(c.lower())]=name
for c in 'ÁÀÂÃÄÉÊËÍÏÓÔÕÖÚÜÇ':
    mark={'\u0301':'acute','\u0300':'grave','\u0302':'circ','\u0303':'tilde','\u0308':'dia','\u0327':'cedilla'}[unicodedata.normalize('NFD',c)[1]]
    name='uni%04X'%ord(c);glyph(name,G[unicodedata.normalize('NFD',c)[0]],mark);cmap[ord(c)]=name;cmap[ord(c.lower())]=name
fb.setupGlyphOrder(list(glyphs));fb.setupCharacterMap(cmap);fb.setupGlyf(glyphs);fb.setupHorizontalMetrics(metrics);fb.setupHorizontalHeader(ascent=1020,descent=-180);fb.setupOS2(sTypoAscender=1020,sTypoDescender=-180,usWinAscent=1020,usWinDescent=180);fb.setupNameTable({'familyName':'LoveQuest Pixel','styleName':'Regular','uniqueFontIdentifier':'LoveQuestPixelV6','fullName':'LoveQuest Pixel','psName':'LoveQuestPixel'});fb.setupPost();fb.setupMaxp();fb.font.flavor='woff';fb.save(Path(__file__).with_name('lovequest-pixel.woff'))
