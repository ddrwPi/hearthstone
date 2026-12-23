"""Repack the editable wilderness scenes with Blender 5.3.

blender --background --factory-startup --python-exit-code 1 --python tools/pack_wilderness.py
Append -- millwater-cave to repack the cave and its landing instead.
"""
from pathlib import Path
import sys

import bpy
from mathutils import Matrix

ROOT = Path(__file__).resolve().parents[1]
if not bpy.app.background:
    raise RuntimeError('Export in background mode to keep the open scene intact.')
name_arg = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
asset = name_arg[0] if name_arg else 'wilderness'
if asset not in {'wilderness', 'millwater-cave'}:
    raise ValueError('Choose wilderness or millwater-cave.')
bpy.ops.wm.open_mainfile(filepath=str(ROOT / f'art-src/models/{asset}.blend'))


def select(objects):
    bpy.ops.object.select_all(action='DESELECT')
    for obj in objects:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]


# The .blend lays out the sites at game scale. Flatten edits relative to each
# placement empty. Separate batches let the game animate water and lift moss.
batches = {}
for obj in bpy.context.scene.objects:
    if obj.type == 'MESH':
        batches.setdefault(obj['batch'], []).append(obj)

models = []
for name, pieces in batches.items():
    assert len({obj.parent for obj in pieces}) == 1
    select(pieces)
    if len(pieces) > 1:
        bpy.ops.object.join()
    obj = bpy.context.object
    obj.data.transform(obj.parent.matrix_world.inverted() @ obj.matrix_world)
    obj.parent = None
    obj.matrix_world = Matrix.Identity(4)
    obj.name = name
    assert len(obj.data.materials) == 1 and obj.data.color_attributes.get('Tint'), name
    # Cancel the glTF V flip. Water UVs follow the drop from the rock lip to the foam.
    for corner in obj.data.uv_layers.active.data:
        corner.uv.y = 1 - corner.uv.y
    models.append(obj)

select(models)
bpy.ops.export_scene.gltf(
    filepath=str(ROOT / f'public/models/{asset}.glb'), export_format='GLB',
    use_selection=True, export_materials='NONE', export_meshopt_compression_enable=True,
    export_vertex_color='ACTIVE', export_animations=False, export_cameras=False, export_lights=False,
)
