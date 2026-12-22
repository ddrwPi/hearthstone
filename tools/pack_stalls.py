"""Export the market stalls or the pedlar cart from the project root with Blender 5.3.

blender --background --factory-startup --python-exit-code 1 --python tools/pack_stalls.py
blender --background --factory-startup --python-exit-code 1 --python tools/pack_stalls.py -- cart
"""
import sys
from pathlib import Path

import bpy
from mathutils import Matrix, Vector

ROOT = Path(__file__).resolve().parents[1]
if not bpy.app.background:
    raise RuntimeError("Run this exporter in background mode to keep your open scene intact.")

args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
if args not in ([], ['cart']):
    raise ValueError("Expected no arguments or -- cart")
model = 'pedlar-cart' if args else 'market-stalls'
bpy.ops.wm.open_mainfile(filepath=str(ROOT / 'art-src/models' / (model + '.blend')))


def select(objects):
    bpy.ops.object.select_all(action='DESELECT')
    for obj in objects:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]


def combine(name, pieces):
    assert pieces, name
    for piece in pieces:
        if 'layout_offset' in piece:
            # The alternative front rail sits beside the cart in the editing layout.
            piece.location -= Vector(piece['layout_offset'])
            del piece['layout_offset']
        if 'part' in piece:
            del piece['part']
    bpy.context.view_layer.update()
    select(pieces)
    if len(pieces) > 1:
        bpy.ops.object.join()
    obj = bpy.context.object
    obj.name = name
    # Each collection is laid out around its own foot marker in the Blender scene.
    transform = obj.parent.matrix_world.inverted() @ obj.matrix_world
    obj.parent = None
    obj.data.transform(transform)
    obj.matrix_world = Matrix.Identity(4)
    assert obj.data.uv_layers.active and obj.data.color_attributes.get('Tint'), name
    # Cancel glTF's V inversion for the game's existing textures.
    for corner in obj.data.uv_layers.active.data:
        corner.uv.y = 1 - corner.uv.y
    return obj


parts = []
if model == 'pedlar-cart':
    meshes = [o for o in bpy.data.collections['Cart'].objects if o.type == 'MESH']
    names = ('Cart', 'Glass', 'Cloth', 'Rail')
    assert {o['part'] for o in meshes} == set(names)
    groups = {name: [o for o in meshes if o['part'] == name] for name in names}
    for name, pieces in groups.items():
        parts.append(combine(name, pieces))
else:
    for kind in ('Fruit', 'Bakery'):
        meshes = [o for o in bpy.data.collections[kind].objects if o.type == 'MESH']
        body = [o for o in meshes if o.active_material.name == 'Carving']
        glass = [o for o in meshes if o.active_material.name == 'Lantern']
        assert len(body) + len(glass) == len(meshes) and len(glass) == 1, kind
        parts.append(combine(kind, body))
        if kind == 'Fruit':  # The glass is identical in both stalls.
            parts.append(combine('Glass', glass))

select(parts)
out = ROOT / 'public/models' / (model + '.glb')
out.parent.mkdir(parents=True, exist_ok=True)
bpy.ops.export_scene.gltf(
    filepath=str(out), export_format='GLB', use_selection=True, export_materials='NONE',
    export_meshopt_compression_enable=True, export_vertex_color='ACTIVE',
    export_animations=False, export_cameras=False, export_lights=False,
)
