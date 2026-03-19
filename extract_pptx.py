from pptx import Presentation
from pptx.util import Inches, Pt, Emu
import os

prs = Presentation(r'C:\Users\hp\OneDrive\Stage DSIB\capfront\Projection_Recettes_Budgetaires_IA.pptx')

output_dir = r'C:\Users\hp\OneDrive\Stage DSIB\capfront\extracted_images'
os.makedirs(output_dir, exist_ok=True)

for i, slide in enumerate(prs.slides):
    for shape in slide.shapes:
        if shape.shape_type == 13:  # Picture
            image = shape.image
            ext = image.content_type.split('/')[-1]
            if ext == 'jpeg':
                ext = 'jpg'
            filename = f'slide_{i+1}_{shape.name.replace(" ", "_")}.{ext}'
            filepath = os.path.join(output_dir, filename)
            with open(filepath, 'wb') as f:
                f.write(image.blob)
            print(f'Saved: {filename}')

print('Done extracting images.')
