"""Pack the six Blender rooms, the cellar and their reusable furnishings.

blender --background --factory-startup --python-exit-code 1 --python tools/pack_home_interiors.py

Each root's export_id matches a map or prop key. Meshes directly under it share
one material per batch. Linked copies in the other rooms are for editing only.
"""
from pathlib import Path

import bpy
from mathutils import Matrix

ROOT = Path(__file__).resolve().parents[1]
if not bpy.app.background:
    raise RuntimeError("Run in background mode to keep the open scene intact.")
bpy.ops.wm.open_mainfile(filepath=str(ROOT / 'art-src/models/homestead-interiors.blend'))


def select(objects):
    bpy.ops.object.select_all(action='DESELECT')
    for obj in objects:
        obj.hide_set(False)
        obj.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]


roots = {o['export_id']: o for o in bpy.context.scene.objects if 'export_id' in o}
assert {k for k in roots if k.startswith('home_')} == {
    'home_0', 'home_1', 'home_2', 'home_2_up', 'home_3', 'home_3_up',
}
assert 'cellar' in roots
parts = []
for key, root in sorted(roots.items()):
    inverse = root.matrix_world.inverted()
    groups = {}
    for child in root.children:
        if child.type == 'MESH':
            groups.setdefault(child['batch'], []).append(child)
    assert 'Carving' in groups, key
    if key.startswith('home_'):
        assert 'Floor' in groups and (key == 'home_0' or 'Wall' in groups), key
    for batch, meshes in sorted(groups.items()):
        select(meshes)
        obj = meshes[0]
        if obj.data.users > 1:
            obj.data = obj.data.copy()
        if len(meshes) > 1:
            bpy.ops.object.join()
        # Placement, scale and visibility are driven by the map and the save.
        obj.data.transform(inverse @ obj.matrix_world)
        obj.parent = None
        obj.matrix_world = Matrix.Identity(4)
        obj.name = key + '_' + batch
        assert len(obj.data.materials) == 1 and obj.data.color_attributes.get('Tint'), obj.name
        # Undo glTF's V flip for the game's existing texture atlases.
        for uv in obj.data.uv_layers.active.data:
            uv.uv.y = 1 - uv.uv.y
        parts.append(obj)

select(parts)
bpy.ops.export_scene.gltf(
    filepath=str(ROOT / 'public/models/homestead-interiors.glb'),
    export_format='GLB', use_selection=True, export_materials='NONE',
    export_meshopt_compression_enable=True, export_vertex_color='ACTIVE',
    export_animations=False, export_cameras=False, export_lights=False,
)
