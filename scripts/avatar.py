# Packs a VRM for the site: python scripts/avatar.py <in.vrm> <out>
# Pictures become WebP of at most 2048 px, the thumbnail goes, and all of it is gzipped.
# Bones, expressions and everything else in the file stay as they are.
import gzip, io, json, struct, sys
from PIL import Image

data = open(sys.argv[1], 'rb').read()
size = struct.unpack_from('<I', data, 12)[0]
doc, body = json.loads(data[20:20 + size]), data[28 + size:]
views, images = doc['bufferViews'], doc['images']
chunks = [body[v.get('byteOffset', 0):][:v['byteLength']] for v in views]
normals = {doc['textures'][m['normalTexture']['index']]['source'] for m in doc['materials'] if 'normalTexture' in m}
thumb = doc['extensions']['VRMC_vrm']['meta'].pop('thumbnailImage', None)

for i, image in enumerate(images):
    picture = Image.open(io.BytesIO(chunks[image['bufferView']]))
    if i == thumb:
        picture = Image.new('RGB', (1, 1))
    bands = picture.convert('RGBA' if 'A' in picture.getbands() or 'transparency' in picture.info else 'RGB').split()
    if picture.width > 2048:
        # Each band by itself, or the colour under clear parts would be lost.
        bands = [b.resize((2048, 2048 * picture.height // picture.width), Image.LANCZOS) for b in bands]
    out = io.BytesIO()
    Image.merge('RGBA' if len(bands) == 4 else 'RGB', bands).save(out, 'WEBP', quality=90, method=6, exact=True, lossless=i in normals or picture.width <= 256)
    chunks[image['bufferView']] = out.getvalue()
    image['mimeType'] = 'image/webp'
for texture in doc['textures']:
    texture.setdefault('extensions', {})['EXT_texture_webp'] = {'source': texture.pop('source')}
for key in 'extensionsUsed', 'extensionsRequired':
    doc[key] = doc.get(key, []) + ['EXT_texture_webp']

packed = bytearray()
for view, chunk in zip(views, chunks):
    packed += b'\0' * (-len(packed) % 4)
    view['byteOffset'], view['byteLength'] = len(packed), len(chunk)
    packed += chunk
packed += b'\0' * (-len(packed) % 4)
doc['buffers'][0]['byteLength'] = len(packed)
text = json.dumps(doc, ensure_ascii=False, separators=(',', ':')).encode()
text += b' ' * (-len(text) % 4)
glb = struct.pack('<4sII', b'glTF', 2, 28 + len(text) + len(packed)) + struct.pack('<I4s', len(text), b'JSON') + text + struct.pack('<I4s', len(packed), b'BIN\0') + packed
open(sys.argv[2], 'wb').write(gzip.compress(glb, 9, mtime=0))
print(len(data), '->', len(glb), '->', len(open(sys.argv[2], 'rb').read()))
