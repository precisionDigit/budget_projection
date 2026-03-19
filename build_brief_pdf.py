import sys, os, re
sys.stdout.reconfigure(encoding='utf-8')
from fpdf import FPDF

MD_PATH = r"C:\Users\hp\.gemini\antigravity\brain\3929116e-a7fb-48db-b7f9-d17267d0e81c\app_brief_powerpoint.md"
OUT_PATH = r"C:\Users\hp\Documents\Stage\Rapport\App_Brief_PowerPoint.pdf"

# Windows system fonts
WINFONTS = r"C:\Windows\Fonts"
ARIAL      = os.path.join(WINFONTS, "arial.ttf")
ARIAL_B    = os.path.join(WINFONTS, "arialbd.ttf")
ARIAL_I    = os.path.join(WINFONTS, "ariali.ttf")
ARIAL_BI   = os.path.join(WINFONTS, "arialbi.ttf")
COUR       = os.path.join(WINFONTS, "cour.ttf")

with open(MD_PATH, encoding='utf-8') as f:
    raw = f.read()

class PDF(FPDF):
    def header(self):
        self.set_font('ar', 'I', 8)
        self.set_text_color(130, 130, 130)
        self.cell(0, 8,
            "Syst\u00e8me de Projection des Recettes Budg\u00e9taires par IA  |  DGBF / DSIB  |  IUGB  |  Mars 2026",
            align='C')
        self.ln(2)
        self.set_draw_color(180, 180, 180)
        self.line(10, self.get_y(), 200, self.get_y())
        self.ln(3)

    def footer(self):
        self.set_y(-15)
        self.set_font('ar', 'I', 8)
        self.set_text_color(150, 150, 150)
        self.cell(0, 10, f'Page {self.page_no()}', align='C')

pdf = PDF(orientation='P', unit='mm', format='A4')
pdf.set_margins(18, 25, 18)
pdf.set_auto_page_break(True, margin=18)

pdf.add_font('ar', '',  ARIAL)
pdf.add_font('ar', 'B', ARIAL_B)
pdf.add_font('ar', 'I', ARIAL_I)
pdf.add_font('ar', 'BI', ARIAL_BI)
pdf.add_font('mo', '', COUR)

pdf.add_page()

def strip_md(text):
    text = re.sub(r'\*\*(.+?)\*\*', r'\1', text)
    text = re.sub(r'\*(.+?)\*', r'\1', text)
    text = re.sub(r'`(.+?)`', r'\1', text)
    return text

lines = raw.split('\n')
in_code = False
i = 0

while i < len(lines):
    line = lines[i]
    stripped = line.strip()

    if stripped.startswith('```'):
        in_code = not in_code
        pdf.ln(2)
        i += 1
        continue

    if in_code:
        pdf.set_font('mo', '', 8)
        pdf.set_text_color(40, 40, 40)
        pdf.set_fill_color(245, 245, 245)
        pdf.cell(0, 5, line.rstrip(), fill=True, ln=True)
        i += 1
        continue

    if re.match(r'^-{3,}$', stripped):
        pdf.set_draw_color(180, 180, 180)
        pdf.line(18, pdf.get_y() + 2, 192, pdf.get_y() + 2)
        pdf.ln(6)
        i += 1
        continue

    if stripped.startswith('>'):
        content = strip_md(stripped[1:].strip())
        pdf.set_font('ar', 'I', 10)
        pdf.set_text_color(50, 60, 120)
        pdf.set_fill_color(235, 240, 252)
        pdf.set_x(20)
        pdf.multi_cell(170, 6, content, fill=True)
        pdf.ln(2)
        i += 1
        continue

    if stripped.startswith('# ') and not stripped.startswith('## '):
        pdf.set_font('ar', 'B', 18)
        pdf.set_text_color(5, 35, 100)
        pdf.ln(4)
        pdf.multi_cell(0, 11, strip_md(stripped[2:]))
        pdf.ln(3)
        i += 1
        continue

    if stripped.startswith('## ') and not stripped.startswith('### '):
        txt = strip_md(stripped[3:])
        pdf.set_font('ar', 'B', 13)
        pdf.set_text_color(10, 55, 130)
        pdf.ln(5)
        pdf.multi_cell(0, 9, txt)
        y = pdf.get_y()
        pdf.set_draw_color(10, 55, 130)
        pdf.line(18, y, 192, y)
        pdf.ln(4)
        i += 1
        continue

    if stripped.startswith('### ') and not stripped.startswith('#### '):
        pdf.set_font('ar', 'B', 11)
        pdf.set_text_color(30, 90, 160)
        pdf.ln(3)
        pdf.multi_cell(0, 7, strip_md(stripped[4:]))
        pdf.ln(1)
        i += 1
        continue

    if stripped.startswith('#### '):
        pdf.set_font('ar', 'B', 10)
        pdf.set_text_color(50, 50, 50)
        pdf.ln(2)
        pdf.multi_cell(0, 6, strip_md(stripped[5:]))
        pdf.ln(1)
        i += 1
        continue

    if stripped.startswith('|') and '|' in stripped[1:]:
        table_rows = []
        while i < len(lines):
            r = lines[i].strip()
            if not (r.startswith('|') and '|' in r[1:]):
                break
            if not all(c in '|-: ' for c in r):
                table_rows.append(r)
            i += 1
        if table_rows:
            pdf.ln(3)
            for ri, row_str in enumerate(table_rows):
                cells = [c.strip() for c in row_str.split('|') if c.strip() != '']
                n = max(len(cells), 1)
                col_w = 170.0 / n
                for ci, cell in enumerate(cells):
                    cell_txt = strip_md(cell)
                    if ri == 0:
                        pdf.set_font('ar', 'B', 9)
                        pdf.set_fill_color(15, 55, 130)
                        pdf.set_text_color(255, 255, 255)
                        pdf.cell(col_w, 7, cell_txt, border=1, fill=True)
                    else:
                        pdf.set_font('ar', '', 9)
                        pdf.set_text_color(30, 30, 30)
                        pdf.set_fill_color(235, 240, 252 if ri % 2 == 0 else 255)
                        pdf.cell(col_w, 6, cell_txt, border=1, fill=True)
                pdf.ln()
            pdf.ln(3)
        continue

    if stripped.startswith('- ') or stripped.startswith('* '):
        content = strip_md(stripped[2:])
        pdf.set_font('ar', '', 10)
        pdf.set_text_color(30, 30, 30)
        pdf.set_x(22)
        pdf.multi_cell(0, 5.5, '\u2022  ' + content)
        i += 1
        continue

    m = re.match(r'^(\d+)[.)]\s+(.*)', stripped)
    if m:
        content = strip_md(m.group(2))
        pdf.set_font('ar', '', 10)
        pdf.set_text_color(30, 30, 30)
        pdf.set_x(22)
        pdf.multi_cell(0, 5.5, m.group(1) + '.  ' + content)
        i += 1
        continue

    if not stripped:
        pdf.ln(3)
        i += 1
        continue

    pdf.set_font('ar', '', 10)
    pdf.set_text_color(30, 30, 30)
    pdf.multi_cell(0, 6, strip_md(stripped))
    i += 1

os.makedirs(os.path.dirname(OUT_PATH), exist_ok=True)
pdf.output(OUT_PATH)
print(f"PDF saved to: {OUT_PATH}")
print(f"Pages: {pdf.page}")
