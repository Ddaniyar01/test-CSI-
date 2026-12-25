"""Regenerate the committed training PDF. Requires reportlab and DejaVu Sans."""
import json
from pathlib import Path
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas
from reportlab.platypus import Paragraph
from xml.sax.saxutils import escape

root = Path(__file__).resolve().parent.parent
order = json.loads((root / 'src/order.json').read_text())
pdfmetrics.registerFont(TTFont('DejaVu', '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'))
pdfmetrics.registerFont(TTFont('DejaVuBold', '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'))
c = canvas.Canvas(str(root / 'public/materials/invoice-demo.pdf'), pagesize=A4)
w,h = A4
ink = colors.HexColor('#17263b')
muted = colors.HexColor('#596a80')
def line(x,y,text,size=10,font='DejaVu',color=ink):
    c.setFillColor(color); c.setFont(font,size); c.drawString(x,h-y,text)
def rub(n):
    return f'{n/100:,.2f}'.replace(',', ' ').replace('.', ',')
line(38,48,'УЧЕБНЫЙ СЧЁТ',22,'DejaVuBold')
line(38,73,order['invoice']['number'] + ' / Заявка №' + order['number'],11)
c.setFillColor(colors.HexColor('#fff1d5')); c.roundRect(38,h-113,w-76,25,5,fill=1,stroke=0)
line(47,105,'Вымышленные данные. Не для реальных платежей.',10)
line(38,138,'Поставщик: ООО Учебный поставщик')
p=order['payer']
line(38,156,'Плательщик: '+p['name'])
line(38,173,'ИНН '+p['inn']+' / КПП '+p['kpp'])
line(38,190,p['address']+' / '+p['email'])
line(38,207,'Банковские реквизиты не указаны: документ учебный.',9,color=muted)
c.setFillColor(colors.HexColor('#e9eef6')); c.rect(38,h-239,w-76,23,fill=1,stroke=0)
for x,t in [(43,'Товар поставщика'),(345,'Кол-во'),(405,'Цена, ₽'),(483,'Сумма, ₽')]: line(x,231,t,8,'DejaVuBold')
y=246
style=ParagraphStyle('cell',fontName='DejaVu',fontSize=8,leading=11,textColor=ink)
for item in order['items']:
    if item['status'] != 'matched': continue
    para=Paragraph(escape(item['supplierName']),style)
    _,ph=para.wrap(291,80)
    para.drawOn(c,43,h-y-ph)
    line(345,y+9,str(item['quantity'])+' шт.',8)
    line(405,y+9,rub(item['unitPriceKopecks']),8)
    line(483,y+9,rub(item['lineTotalKopecks']),8)
    y+=max(ph,13)+9
    c.setStrokeColor(colors.HexColor('#dce3ec')); c.line(38,h-y,w-38,h-y)
    y+=5
line(38,y+23,'Итого: '+rub(order['totalKopecks'])+' ₽',15,'DejaVuBold')
line(38,y+45,'Позиция 10: Тройник DN160/110 45°, 4 шт. Ожидает подбора.',9)
line(38,y+61,'В счёт не включена. Отдельное начисление НДС не предусмотрено.',9)
line(38,y+77,'Статус оплаты: не оплачено.',9,color=muted)
c.showPage(); c.save()
