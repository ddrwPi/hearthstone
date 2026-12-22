"""Pack the homestead upgrades, or the town cottages with --town.

blender --background --factory-startup --python-exit-code 1 --python tools/pack_house.py
blender --background --factory-startup --python-exit-code 1 --python tools/pack_house.py -- --town
"""
import sys
from pathlib import Path

import bpy
from mathutils import Matrix

ROOT = Path(__file__).resolve().parents[1]
if not bpy.app.background:
    raise RuntimeError("Run in background mode to keep the open scene intact.")
town = '--town' in sys.argv
asset = 'emberhollow-houses' if town else 'homestead'
bpy.ops.wm.open_mainfile(filepath=str(ROOT / 'art-src/models' / (asset + '.blend')))


def select(objects):
    bpy.ops.object.select_all(action='DESELECT')
    for obj in objects:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]


# The source displays the models side by side. Bake all meshes and attachment
# points relative to their own foundation so upgrading never moves the door.
parts = []
objects = bpy.context.scene.objects
if town:
    homes = {obj['export_id'] + '_': obj for obj in objects if 'export_id' in obj}
    assert len(homes) == 18
else:
    homes = {f'Home{level}': objects[f'Home{level}'] for level in range(4)}
for prefix, anchor in sorted(homes.items()):
    inverse = anchor.matrix_world.inverted()
    children = list(anchor.children)
    meshes = [obj for obj in children if obj.type == 'MESH']
    batches = ['Carving', 'Tiles', 'Glass'] if prefix != 'Home0' else ['Carving']
    assert {o['batch'] for o in meshes} == set(batches)
    # Joining a batch removes its original objects from Blender.
    groups = {key: [o for o in meshes if o['batch'] == key] for key in batches}
    for batch, pieces in groups.items():
        select(pieces)
        if len(pieces) > 1:
            bpy.ops.object.join()
        obj = bpy.context.object
        obj.data.transform(inverse @ obj.matrix_world)
        obj.parent = None
        obj.matrix_world = Matrix.Identity(4)
        obj.name = prefix + batch
        assert len(obj.data.materials) == 1 and obj.data.color_attributes.get('Tint'), obj.name
        # Undo the exporter's V flip. The runtime uses the same hand-painted atlas.
        for corner in obj.data.uv_layers.active.data:
            corner.uv.y = 1 - corner.uv.y
        parts.append(obj)

    if prefix != 'Home0':
        for role in (('Flue',) if town else ('Flue', 'Perch')):
            marker = bpy.context.scene.objects[prefix + role]
            assert marker.type == 'EMPTY' and marker.parent == anchor
            local = inverse @ marker.matrix_world
            marker.parent = None
            marker.matrix_world = local
            parts.append(marker)

select(parts)
out = ROOT / 'public/models' / (asset + '.glb')
out.parent.mkdir(parents=True, exist_ok=True)
bpy.ops.export_scene.gltf(
    filepath=str(out), export_format='GLB', use_selection=True, export_materials='NONE',
    export_meshopt_compression_enable=True, export_vertex_color='ACTIVE',
    export_animations=False, export_cameras=False, export_lights=False,
)
