"""Vlad III con rostro: cuerpo base de MakeHuman (CC0, github.com/makehumancommunity/makehuman, en ~/ext/mh),
rasgos con sus targets, pose por cinemática directa + piel con pesos (numpy), pelo/bigote/cejas en curvas,
ojos con la malla y textura de MakeHuman, armadura, guantes, botas, capa de terciopelo y gorro con perlas.
Uso desde un escenario:  from vlad3d import vlad_mh;  info=vlad_mh(pose='sentado'|'pie'|'colgado', pies_z=0.4, x=0, y=0)
Devuelve dict con posiciones útiles (asiento, reposabrazos, cabeza, ojos) para colocar trono y cámara.
Descarga de los datos (una vez):  git clone --depth 1 --filter=blob:none --sparse https://github.com/makehumancommunity/makehuman ~/ext/mh
  y  git sparse-checkout set makehuman/data/3dobjs makehuman/data/rigs makehuman/data/targets/{macrodetails,nose,chin,eyebrows,head,cheek} makehuman/data/eyes"""
from piezas import *
import json
MH = os.path.expanduser('~/ext/mh/makehuman/data/')
_C = {}

def _obj(path):
    V = []; F = []; G = []; UV = []; FU = []; g = None
    for l in open(path):
        if l.startswith('v '): V.append([float(a) for a in l.split()[1:4]])
        elif l.startswith('vt '): UV.append([float(a) for a in l.split()[1:3]])
        elif l.startswith('g '): g = l.split()[1]
        elif l.startswith('f '):
            p = [q.split('/') for q in l.split()[1:]]
            F.append([int(q[0]) - 1 for q in p]); FU.append([int(q[1]) - 1 if len(q) > 1 and q[1] else 0 for q in p]); G.append(g)
    return np.array(V, np.float64), F, G, (np.array(UV) if UV else None), FU

def _target(n):
    D = []
    for l in open(MH + 'targets/' + n + '.target'):
        if l[:1].isdigit(): a = l.split(); D.append((int(a[0]), float(a[1]), float(a[2]), float(a[3])))
    return D

RASGOS = [('macrodetails/universal-male-young-averagemuscle-averageweight', .5), ('macrodetails/universal-male-young-maxmuscle-averageweight', .3),
          ('macrodetails/universal-male-old-averagemuscle-averageweight', .2), ('macrodetails/caucasian-male-young', .8), ('macrodetails/caucasian-male-old', .2),
          ('nose/nose-scale-vert-incr', .55), ('nose/nose-hump-incr', .7), ('nose/nose-point-down', .35), ('nose/nose-scale-depth-incr', .35), ('nose/nose-width2-decr', .2),
          ('chin/chin-prominent-incr', .35), ('chin/chin-width-incr', .2), ('cheek/l-cheek-bones-incr', .45), ('cheek/r-cheek-bones-incr', .45),
          ('cheek/l-cheek-volume-decr', .4), ('cheek/r-cheek-volume-decr', .4), ('head/head-square', .35), ('head/head-age-incr', .45),
          ('eyebrows/eyebrows-trans-down', .35), ('eyebrows/eyebrows-angle-down', .5)]

def B(v):  # MakeHuman (dm, Y arriba, mira a +Z) -> Blender (m, Z arriba, mira a -Y)
    v = np.asarray(v); return np.stack([v[..., 0], -v[..., 2], v[..., 1]], -1) * .1

def _base():
    if 'base' in _C: return _C['base']
    V, F, G, UV, FU = _obj(MH + '3dobjs/base.obj')
    for n, w in RASGOS:
        for i, dx, dy, dz in _target(n): V[i] += w * np.array((dx, dy, dz))
    sk = json.load(open(MH + 'rigs/default.mhskel')); W = json.load(open(MH + 'rigs/default_weights.mhw'))['weights']
    J = {k: B(V[v].mean(0)) for k, v in sk['joints'].items()}
    _C['base'] = (V, F, G, sk, W, J); return _C['base']

def _rot(a, b):
    a = a / np.linalg.norm(a); b = b / np.linalg.norm(b); v = np.cross(a, b); c = float(np.dot(a, b))
    if np.linalg.norm(v) < 1e-9: return np.eye(3)
    X = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]]); return np.eye(3) + X + X @ X / (1 + c)

def _ax(eje, g):
    g = math.radians(g); c, s = math.cos(g), math.sin(g)
    return {'x': np.array([[1, 0, 0], [0, c, -s], [0, s, c]]), 'y': np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]]), 'z': np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])}[eje]

def POSES(p):
    """bone -> ('apunta', dirección en el mundo) | ('gira', matriz 3x3 en ejes de reposo)"""
    P = {}
    if p == 'sentado':
        for s, l in ((1, 'L'), (-1, 'R')):
            P['upperleg01.' + l] = ('apunta', (s * .10, -1, .04)); P['lowerleg01.' + l] = ('apunta', (s * .03, -.12, -1))
            P['upperarm01.' + l] = ('apunta', (s * .30, .10, -1)); P['lowerarm01.' + l] = ('apunta', (s * .06, -1, -.06))
            P['wrist.' + l] = ('apunta', (s * .05, -1, -.25))
        P['head'] = ('gira', _ax('x', 7)); P['spine03'] = ('gira', _ax('x', -3))
    elif p == 'pie':
        for s, l in ((1, 'L'), (-1, 'R')):
            P['upperarm01.' + l] = ('apunta', (s * .16, .03, -1)); P['lowerarm01.' + l] = ('apunta', (s * .10, -.22, -1))
        P['head'] = ('gira', _ax('x', 5))
    elif p == 'colgado':
        for s, l in ((1, 'L'), (-1, 'R')):
            P['upperarm01.' + l] = ('apunta', (s * .35, .1, -1)); P['lowerarm01.' + l] = ('apunta', (s * .1, .05, -1))
            P['upperleg01.' + l] = ('apunta', (s * .08, -.25, -1)); P['lowerleg01.' + l] = ('apunta', (s * .02, .25, -1))
        P['head'] = ('gira', _ax('x', 38)); P['neck01'] = ('gira', _ax('x', 12)); P['spine02'] = ('gira', _ax('x', 10))
    return P

def posar(pose):
    """devuelve (vértices del cuerpo en Blender, caras, matrices 4x4 por hueso, hueso dominante por vértice, índices del cuerpo)"""
    key = 'pose_' + pose
    if key in _C: return _C[key]
    V, F, G, sk, W, J = _base(); bones = sk['bones']; P = POSES(pose); M = {}
    hijos = {}
    for b, d in bones.items(): hijos.setdefault(d['parent'], []).append(b)
    def fk(b, Mp):
        d = bones[b]; h = J[d['head']]; t = J[d['tail']]; R = np.eye(3)
        if b in P:
            k, val = P[b]
            if k == 'apunta': R = _rot(t - h, np.linalg.inv(Mp[:3, :3]) @ np.array(val, float))
            else: R = val
        L = np.eye(4); L[:3, :3] = R; L[:3, 3] = h - R @ h; M[b] = Mp @ L
        for c in hijos.get(b, []): fk(c, M[b])
    for r in hijos[None]: fk(r, np.eye(4))
    VB = B(V); n = len(VB); acc = np.zeros((n, 3)); ws = np.zeros(n); dom = np.full(n, '', object); dw = np.zeros(n)
    for b, L in W.items():
        if b not in M: continue
        idx = np.array([a for a, _ in L]); w = np.array([c for _, c in L])
        Mb = M[b]; acc[idx] += w[:, None] * (VB[idx] @ Mb[:3, :3].T + Mb[:3, 3]); ws[idx] += w
        m = w > dw[idx]; dom[idx[m]] = b; dw[idx[m]] = w[m]
    VP = np.where(ws[:, None] > 0, acc / np.maximum(ws, 1e-9)[:, None], VB)
    body = sorted({i for f, g in zip(F, G) if g == 'body' for i in f}); FB = [f for f, g in zip(F, G) if g == 'body']
    _C[key] = (VP, FB, M, dom, body, VB); return _C[key]

def _malla(nom, V, F, m=None, cols=None):
    used = sorted({i for f in F for i in f}); re = {o: i for i, o in enumerate(used)}
    me = bpy.data.meshes.new(nom); me.from_pydata([tuple(V[i]) for i in used], [], [[re[i] for i in f] for f in F]); me.update()
    if cols is not None:
        at = me.color_attributes.new('pinta', 'FLOAT_COLOR', 'POINT')
        for j, i in enumerate(used): at.data[j].color = (*cols[i], 1)
    for p in me.polygons: p.use_smooth = True
    o = bpy.data.objects.new(nom, me); bpy.context.collection.objects.link(o)
    if m: o.data.materials.append(m)
    return o

def _subsurf(o, n=2):
    s = o.modifiers.new('s', 'SUBSURF'); s.levels = 1; s.render_levels = n; return o

def _capa_desplazada(nom, V, F, dom, grupos, d, m, n=2):
    FF = [f for f in F if sum(1 for i in f if dom[i] in grupos or any(dom[i].startswith(g.rstrip('*')) for g in grupos if g.endswith('*'))) >= 1]
    o = _malla(nom, V, FF, m); x = o.modifiers.new('d', 'DISPLACE'); x.strength = d; x.mid_level = 0; x.direction = 'NORMAL'; return _subsurf(o, n)

def _pelo_mat():
    m = bpy.data.materials.get('pelo_mh')
    if m: return m
    m = bpy.data.materials.new('pelo_mh'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    h = nt.nodes.new('ShaderNodeBsdfHairPrincipled'); h.parametrization = 'MELANIN'; h.inputs['Melanin'].default_value = .93; h.inputs['Roughness'].default_value = .38
    try: h.inputs['Radial Roughness'].default_value = .6
    except Exception: pass
    o = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(h.outputs[0], o.inputs['Surface']); return m

def _curvas(nom, tiras, grosor, M4, m):
    cu = bpy.data.curves.new(nom, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = grosor; cu.bevel_resolution = 0; cu.use_fill_caps = False
    for P in tiras:
        sp = cu.splines.new('POLY'); sp.points.add(len(P) - 1)
        for i, p in enumerate(P): sp.points[i].co = (*p, 1); sp.points[i].radius = 1 - .7 * i / (len(P) - 1)
    o = bpy.data.objects.new(nom, cu); bpy.context.collection.objects.link(o); cu.materials.append(m); o.matrix_world = Matrix(M4.tolist()); return o

def _piel_mat():
    m = bpy.data.materials.get('piel_pintada')
    if m: return m
    m = bpy.data.materials.new('piel_pintada'); m.use_nodes = True; nt = m.node_tree; p = nt.nodes['Principled BSDF']
    at = nt.nodes.new('ShaderNodeAttribute'); at.attribute_name = 'pinta'
    tc = nt.nodes.new('ShaderNodeTexCoord'); no = nt.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 90; no.inputs['Detail'].default_value = 8
    nt.links.new(tc.outputs['Object'], no.inputs['Vector'])
    mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = .35
    nt.links.new(at.outputs['Color'], mx.inputs[6]); nt.links.new(no.outputs['Color'], mx.inputs[7]); nt.links.new(mx.outputs[2], p.inputs['Base Color'])
    p.inputs['Roughness'].default_value = .46; p.inputs['Subsurface Weight'].default_value = .35; p.inputs['Subsurface Radius'].default_value = (.9, .35, .2)
    try: p.inputs['Subsurface Scale'].default_value = .006
    except Exception: pass
    po = nt.nodes.new('ShaderNodeTexNoise'); po.inputs['Scale'].default_value = 900; nt.links.new(tc.outputs['Object'], po.inputs['Vector'])
    bu = nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = .12; bu.inputs['Distance'].default_value = .0006
    nt.links.new(po.outputs['Fac'], bu.inputs['Height']); nt.links.new(bu.outputs['Normal'], p.inputs['Normal']); return m

def _pintura(VB, dom, body, J):
    """color de piel por vértice: labios, sombra de barba, ojeras, rubor en nariz y pómulos"""
    C = np.tile(np.array((.60, .42, .34)), (len(VB), 1))
    hd = np.array([i for i in body if dom[i] in ('head', 'jaw') or dom[i].startswith(('oris', 'levator', 'oculi', 'orbicularis', 'risorius', 'temporalis', 'special'))])
    HV = VB[hd]; ez = (J['eye.L____head'][2] + J['eye.R____head'][2]) / 2
    fr = HV[(HV[:, 2] > ez - .075) & (HV[:, 2] < ez - .02)]; nt = fr[np.argmin(fr[:, 1])]
    m0 = np.array((nt[0], nt[1] + .018, nt[2] - .036))
    for i, v in zip(hd, HV):
        c = C[i]; d = v - m0
        lab = (d[0] / .026) ** 2 + (d[2] / .0105) ** 2
        if lab < 1 and v[1] < m0[1] + .012: C[i] = c * (1 - .55 * (1 - lab)) + np.array((.56, .24, .23)) * .55 * (1 - lab); continue
        if v[2] < nt[2] - .010 and v[2] > nt[2] - .12 and abs(v[0]) < .075 and v[1] < m0[1] + .05: C[i] = c * .62 + np.array((.26, .22, .22)) * .38
        for e in (J['eye.L____head'], J['eye.R____head']):
            de = np.linalg.norm((v - e) * (1, .6, 1.3))
            if de < .03: C[i] = C[i] * (.78 + .22 * de / .03)
        dn = np.linalg.norm(v - nt)
        if dn < .025: C[i] = C[i] * (1 - .3 * (1 - dn / .025)) + np.array((.68, .36, .30)) * .3 * (1 - dn / .025)
        for sx in (1, -1):
            dc = np.linalg.norm(v - np.array((nt[0] + sx * .045, nt[1] + .035, nt[2] + .005)))
            if dc < .03: C[i] = C[i] * (1 - .2 * (1 - dc / .03)) + np.array((.66, .36, .30)) * .2 * (1 - dc / .03)
    return C

def vlad_mh(pose='sentado', x=0, y=0, pies_z=0, giro=0, detalle=True, capa=True, sombra=False):
    from mathutils import kdtree
    V, F, G, sk, W, J = _base(); VP, FB, MB, dom, body, VB = posar(pose); r = R(17)
    VP = VP.copy(); off = np.array([0, 0, pies_z - VP[body][:, 2].min()])
    T4 = np.eye(4); T4[:3, 3] = off
    if giro: Rz = np.eye(4); Rz[:3, :3] = _ax('z', giro); T4 = Rz @ T4
    T4[:3, 3] += (x, y, 0); VP = (np.c_[VP, np.ones(len(VP))] @ T4.T)[:, :3]
    cols = _pintura(VB, dom, body, J)
    piel = _piel_mat() if not sombra else M('silueta')
    cuerpo = _subsurf(_malla('vlad_cuerpo', VP, FB, piel, cols)); O = [cuerpo]
    if not detalle: return dict(obj=O)
    acero = mat('acero_v', (.055, .055, .06), (.018, .018, .02), rug=.30, metal=1, esc=26, bump=.25)
    cuero = mat('cuero_v', (.045, .028, .018), (.012, .008, .006), rug=.55, esc=14, bump=.35)
    tela = mat('tela_v', (.03, .022, .02), (.008, .006, .006), rug=.8, esc=9, bump=.3)
    oro = mat('oro_v', (.78, .55, .22), rug=.25, metal=1)
    tercio = tela_mat('terciopelo_v', (.34, .018, .025), (.10, .005, .008), .58)
    O.append(_capa_desplazada('vlad_coraza', VP, FB, dom, ['spine0*', 'breast*', 'clavicle*', 'shoulder01*', 'pelvis*', 'root'], .016, acero))
    O.append(_capa_desplazada('vlad_mangas', VP, FB, dom, ['upperarm0*', 'lowerarm0*'], .009, tela))
    O.append(_capa_desplazada('vlad_guantes', VP, FB, dom, ['wrist*', 'metacarpal*', 'finger*'], .0035, cuero))
    O.append(_capa_desplazada('vlad_calzas', VP, FB, dom, ['upperleg0*'], .007, tela))
    O.append(_capa_desplazada('vlad_botas', VP, FB, dom, ['lowerleg0*', 'foot*', 'toe*'], .011, cuero))
    jp = lambda b, cab='head': (T4 @ MB[b] @ np.r_[J[sk['bones'][b][cab]], 1])[:3]
    s3, s5, sp1 = jp('spine03'), jp('spine05'), jp('spine01'); ch_ = jp('neck01') + (0, .01, -.21)
    O.append(esf(tuple(ch_ + (0, -.07, .0)), 1, acero, (.175, .085, .17)))
    O.append(tubo('cresta', [tuple(ch_ + (0, -.154 * math.sqrt(max(0, 1 - t * t)) - .002, .15 * t)) for t in np.linspace(-.92, .92, 14)], .005, oro, res=4))
    O.append(tubo('borde_peto', [tuple(ch_ + (.17 * math.sin(a), -.07 - .085 * math.cos(a), -.12)) for a in np.linspace(-1.45, 1.45, 24)], .006, oro, res=4))
    for k in range(3): O.append(tubo('faldar', [tuple(sp1 + (.20 * math.sin(a), -.11 * math.cos(a) + .01, -.03 - .055 * k)) for a in np.linspace(-1.9, 1.9, 30)], .022, acero, res=6))
    O.append(tubo('cinto', [tuple(sp1 + (.19 * math.sin(a), -.105 * math.cos(a) + .01, .03)) for a in np.linspace(-3.1, 3.1, 40)], .016, cuero, res=6)); O.append(caja(tuple(sp1 + (0, -.118, .03)), (.05, .012, .04), oro, .004))
    # hombreras
    for l, s in (('L', 1), ('R', -1)):
        h = (T4 @ MB['upperarm01.' + l] @ np.r_[J[sk['bones']['upperarm01.' + l]['head']], 1])[:3]
        O.append(esf(tuple(h + (s * .012, 0, .022)), .088, acero, (1.08, 1.0, .70)))
        O.append(tubo('hombrera_o', [tuple(h + (s * .012 + .092 * math.cos(a) * 1.08, .092 * math.sin(a), .022 - .012 * abs(math.cos(a)))) for a in np.linspace(0, 6.283, 36)], .006, oro, res=4))
    MH4 = T4 @ MB['head']  # todo lo de la cabeza se arma en reposo y se lleva con la cabeza
    hd = np.array([i for i in body if dom[i] in ('head', 'jaw') or dom[i].startswith(('oris', 'levator', 'oculi', 'orbicularis', 'risorius', 'temporalis', 'special', 'eye'))])
    HV = VB[hd]; c = HV.mean(0); c0 = c.copy(); zmax = HV[:, 2].max(); ez = (J['eye.L____head'][2] + J['eye.R____head'][2]) / 2
    kd = kdtree.KDTree(len(HV))
    for i, p in enumerate(HV): kd.insert(p, i)
    kd.balance()
    def piel_en(p):
        rq = np.mean([np.linalg.norm(np.array(q) - c0) for q, _, _ in kd.find_n(p, 4)]); d = p - c0; return c0 + d / np.linalg.norm(d) * (rq + .0015)
    # ojos (malla y textura de MakeHuman, ajustada con su mhclo)
    EV, EF, EG, EUV, EFU = _obj(MH + 'eyes/high-poly/high-poly.obj'); txt = open(MH + 'eyes/high-poly/high-poly.mhclo').read().split('\n')
    sc = {}
    for l in txt:
        a = l.split()
        if a and a[0] in ('x_scale', 'y_scale', 'z_scale'): sc[a[0][0]] = (int(a[1]), int(a[2]), float(a[3]))
    k0 = txt.index('verts 0') + 1; Vmh = V
    S = np.array([abs(Vmh[sc[q][0]][j] - Vmh[sc[q][1]][j]) / sc[q][2] for j, q in enumerate('xyz')])
    EP = []
    for l in txt[k0:k0 + len(EV)]:
        a = l.split(); i3 = [int(q) for q in a[:3]]; w3 = [float(q) for q in a[3:6]]; o3 = np.array([float(q) for q in a[6:9]])
        EP.append(sum(w * Vmh[i] for w, i in zip(w3, i3)) + o3 * S)
    EP = B(np.array(EP)); me = bpy.data.meshes.new('ojos'); me.from_pydata([tuple(p) for p in EP], [], EF); me.update()
    uvl = me.uv_layers.new(); k = 0
    for poly, fu in zip(me.polygons, EFU):
        for j, li in enumerate(poly.loop_indices): uvl.data[li].uv = tuple(EUV[fu[j]])
    for p in me.polygons: p.use_smooth = True
    mo = bpy.data.materials.new('ojo_mh'); mo.use_nodes = True; nt = mo.node_tree; pb = nt.nodes['Principled BSDF']; im = nt.nodes.new('ShaderNodeTexImage'); im.image = bpy.data.images.load(MH + 'eyes/materials/brown_eye.png')
    nt.links.new(im.outputs[0], pb.inputs['Base Color']); pb.inputs['Roughness'].default_value = .08
    try: pb.inputs['Coat Weight'].default_value = 1
    except Exception: pass
    oj = bpy.data.objects.new('ojos', me); bpy.context.collection.objects.link(oj); me.materials.append(mo); oj.matrix_world = Matrix(MH4.tolist()); O.append(oj)
    pm = _pelo_mat()
    # melena larga y ondulada hasta los hombros
    brim = ez + .062; tiras = []
    raices = [p for p in HV if ez - .005 < p[2] < brim + .012 and (p[1] - c[1]) > -.012 and np.hypot(p[0] - c[0], p[1] - c[1]) > .05]
    rx = np.abs(HV[:, 0] - c[0]).max(); ry = np.abs(HV[:, 1] - c[1]).max(); zb = HV[:, 2].min()
    for n in range(5200):
        p0 = piel_en(np.array(raices[r.integers(len(raices))]) + r.normal(0, .006, 3)); dh = p0[:2] - c[:2]; dh /= np.linalg.norm(dh); tg = np.array([-dh[1], dh[0]])
        L = r.uniform(.24, .34) if dh[1] > -.3 else r.uniform(.17, .26); ph = r.uniform(0, 6.28); P = []; jr = r.uniform(0, .014); jz = r.normal(0, .006)
        for k in range(14):
            t = k / 13; z = p0[2] - L * t; rel = max(0, min(1, (c[2] - z) / (c[2] - zb + 1e-6)))
            el = np.hypot(rx * dh[0], ry * dh[1]) * math.sqrt(max(.15, 1 - ((z - c[2]) / (zmax - c[2] + .02)) ** 2)) if z > c[2] - .02 else np.hypot(rx * dh[0], ry * dh[1]) * (.95 - .25 * rel)
            rr = max(np.linalg.norm(p0[:2] - c[:2]) + .004, el + .008) + jr * min(1, t * 3) + .018 * t * t + .006 * math.sin(t * 8 + ph) * t
            q = c[:2] + dh * rr + tg * .007 * math.sin(t * 10 + ph) * t
            P.append((q[0], q[1], z + jz * t))
        tiras.append(P)
    O.append(_curvas('melena', tiras, .00062, MH4, pm))
    # bigote largo y caído
    fr = HV[(HV[:, 2] > ez - .075) & (HV[:, 2] < ez - .02)]; nt_ = fr[np.argmin(fr[:, 1])]; tiras = []
    for n in range(2200):
        xx = r.uniform(-.022, .022); s = 1 if xx >= 0 else -1; z0 = nt_[2] - .019 - .006 * abs(xx) / .021 + r.uniform(-.004, .002)
        p0 = piel_en(np.array((nt_[0] + xx, nt_[1] + .016, z0))); a = abs(xx) / .021; lf = r.uniform(.8, 1.15)
        Q = [p0, p0 + (s * .010, -.004, -.005), (nt_[0] + s * (.024 + .006 * a), p0[1] + .002, z0 - .016 * lf), (nt_[0] + s * (.037 + .004 * a), p0[1] + .010, z0 - .036 * lf), (nt_[0] + s * (.043 + .003 * a), p0[1] + .016, z0 - .060 * lf)]
        tiras.append([tuple(np.array(q) + r.normal(0, .0016, 3) * (i > 0)) for i, q in enumerate(Q)])
    O.append(_curvas('bigote', tiras, .0006, MH4, pm))
    # cejas espesas
    tiras = []
    for jn, s in (('eye.L____head', 1), ('eye.R____head', -1)):
        e = J[jn]
        for n in range(1400):
            u = r.uniform(0, 1); p0 = piel_en(np.array((e[0] + s * (-.018 + .044 * u), e[1] - .03, e[2] + .015 + .006 * math.sin(u * math.pi) - .003 * u + r.uniform(-.003, .003))))
            d = np.array((s * .9, -.15, .35 - .5 * u)); d /= np.linalg.norm(d); Lc = r.uniform(.007, .012)
            tiras.append([tuple(p0), tuple(p0 + d * Lc * .5 + (0, -.0012, 0)), tuple(p0 + d * Lc + (0, -.0008, -.001))])
    O.append(_curvas('cejas', tiras, .0006, MH4, pm))
    # gorro de terciopelo con perlas, broche y pluma
    ring = HV[np.abs(HV[:, 2] - brim) < .008]; rb = np.percentile(np.abs(ring[:, 0] - c[0]), 96) * 1.08; y5, y95 = np.percentile(ring[:, 1], [4, 96]); ey_ = min(1.35, max(1.0, (y95 - y5) / 2 * 1.08 / rb)); cyh = (y5 + y95) / 2 - .004; c = np.array((c[0], cyh, c[2]))
    gorro = [cil((c[0], c[1] + .004, brim + .055), rb, .11, tercio, rb * 1.10), cil((c[0], c[1] + .004, brim + .006), rb * 1.07, .035, mat('piel_marta', (.03, .02, .015), (.01, .007, .005), rug=.9, esc=60, bump=.8), rb * 1.07)]
    perla = mat('perla_v', (.86, .82, .74), rug=.18)
    for i in range(7):
        a = math.pi * (1.15 + .7 * i / 6)
        for j in range(5): gorro.append(esf((c[0] + rb * 1.075 * math.cos(a), c[1] + .004 + rb * ey_ * 1.075 * math.sin(a), brim + .035 + .016 * j), .0055, perla))
    gorro[0].scale.y *= ey_; gorro[1].scale.y *= ey_
    fx, fy = c[0], c[1] + .004 - rb * ey_ * 1.12; gorro += [cil((fx, fy, brim + .07), .022, .008, oro, .022, rot=(math.pi / 2, 0, 0)), esf((fx, fy - .007, brim + .07), .011, mat('rubi', (.35, .01, .02), rug=.05, spec=1))]
    for i in range(8): a = i / 8 * 6.283; gorro.append(tubo('estrella', [(fx, fy - .004, brim + .07), (fx + .035 * math.cos(a), fy - .004, brim + .07 + .035 * math.sin(a))], .003, oro, r=[1, .2]))
    gorro.append(tubo('pluma', [(fx, fy, brim + .075), (fx + .006, fy + .025, brim + .13), (fx + .012, fy + .07, brim + .165), (fx + .02, fy + .12, brim + .175)], .007, mat('pluma_v', (.20, .18, .17), rug=.8, esc=40, bump=.5), r=[.5, 1, .7, .15]))
    for o in gorro: o.matrix_world = Matrix(MH4.tolist()) @ o.matrix_basis
    O += gorro
    # cuello de piel y medallón (Orden del Dragón)
    n1 = (T4 @ MB['neck01'] @ np.r_[J[sk['bones']['neck01']['head']], 1])[:3]
    anillo = [(n1[0] + .095 * math.cos(a), n1[1] + .02 + .075 * math.sin(a), n1[2] - .02 + .01 * math.sin(a)) for a in np.linspace(0, 6.283, 40)]
    O.append(tubo('cuello_piel', anillo, .03, mat('piel_marta', (.03, .02, .015)), res=6))
    ch = [(n1[0] + .06 * math.cos(a), n1[1] - .03 * 0 + .05 * math.sin(a) - .03, n1[2] - .03 - .17 * max(0, -math.sin(a)) ** 1.5) for a in np.linspace(math.pi * .05, math.pi * .95, 24)]
    ch = [(p[0], min(p[1], n1[1] - .02), p[2]) for p in ch]
    O.append(tubo('cadena', ch, .004, oro, res=4))
    md = np.array(ch[len(ch) // 2]) + (0, -.045, -.02); O.append(cil(tuple(md), .03, .008, oro, .03, rot=(math.pi / 2 - .2, 0, 0)))
    O.append(tubo('dragon', [tuple(md + (.018 * math.cos(a), -.006, .018 * math.sin(a) * .8)) for a in np.linspace(0, 5.2, 18)], .0035, oro, r=list(np.linspace(1, .3, 18)), res=3))
    info = dict(obj=O, M=MB, T4=T4, J=J, sk=sk)
    def jpos(b, cab='head'): return (T4 @ MB[b] @ np.r_[J[sk['bones'][b][cab]], 1])[:3]
    info['jpos'] = jpos; info['cabeza'] = (MH4 @ np.r_[c, 1])[:3]; info['ojos'] = (MH4 @ np.r_[(J['eye.L____head'] + J['eye.R____head']) / 2, 1])[:3]
    info['VP'] = VP; info['dom'] = dom; info['body'] = body
    # capa de terciopelo (técnica de tela del Rey: rejilla con pliegues)
    if capa:
        hL, hR = jpos('shoulder01.L'), jpos('shoulder01.R'); zS = (hL[2] + hR[2]) / 2 + .03; cx = (hL[0] + hR[0]) / 2; cy = (hL[1] + hR[1]) / 2 + .02
        zfin = info.get('capa_hasta', pies_z + (.45 if pose == 'sentado' else .03)); H = zS - zfin
        def cp(u, w):
            a = math.pi * (-.16 + 1.32 * u); f = 1 + .045 * math.sin(a * 13 + w * 3) * w + .02 * ruido(u * 9, w * 4)
            rxx = (.25 + (.22 if pose == 'sentado' else .30) * w ** .8) * f; ryy = (.15 + (.18 if pose == 'sentado' else .26) * w ** .8) * f
            return (cx + rxx * math.cos(a), cy + .03 + ryy * math.sin(a), zS - H * w + .03 * math.sin(a) * (1 - w))
        o = rejilla('capa_v', 120, 90, cp, tercio); _subsurf(o, 1); O.append(o)
        borde = [cp(u, 0) for u in np.linspace(0, 1, 50)]; O.append(tubo('capa_piel', borde, .028, mat('piel_marta', (.03, .02, .015)), res=6))
    return info

def silueta_colgada():
    """malla ligera de un cuerpo colgado (para instanciar cientos lejos): devuelve la malla (datos) en origen, pies en z=0"""
    VP, FB, M, dom, body, VB = posar('colgado'); VP = VP - np.array([VP[body][:, 0].mean(), VP[body][:, 1].mean(), VP[body][:, 2].min()])
    o = _malla('colgado_base', VP, FB, M('silueta') if False else None); d = o.modifiers.new('dec', 'DECIMATE'); d.ratio = .12
    dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bpy.data.objects.remove(o)
    for p in me.polygons: p.use_smooth = True
    return me
