import { usePlaygroundTheme } from '../theme/PlaygroundThemeContext'
import { tidalInstruments } from './tidal/instruments'
import {
  BoxGeometry, BufferGeometry, Color, CylinderGeometry, DoubleSide, Float32BufferAttribute,
  Quaternion, SphereGeometry, TorusGeometry, Vector3,
} from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

const brass = '#f9bd71'
const enamel = '#14243b'
const pearl = '#fff2bd'
const tau = 2 * Math.PI

// Build once in local units. The parent scales with the lab's size slider.
// All fittings on an object share a draw and leave picking to the original body.
function fittings() {
  const parts: BufferGeometry[] = []
  function add(g: BufferGeometry, tint = brass) {
    const rgb = new Color(tint)
    const colors = new Float32Array(3 * g.attributes.position.count)
    for (let i = 0; i < colors.length; i += 3) rgb.toArray(colors, i)
    g.setAttribute('color', new Float32BufferAttribute(colors, 3))
    parts.push(g)
  }
  function ring(r: number, tube: number, z: number, tint = brass) {
    add(new TorusGeometry(r, tube, 6, 48).translate(0, 0, z), tint)
  }
  function dial(r: number, z: number, count: number) {
    add(new CylinderGeometry(r, r, .05*r, 48).rotateX(Math.PI/2).translate(0,0,z), enamel)
    ring(r, .047*r, z+.02*r)
    ring(.66*r, .014*r, z+.03*r)
    for (let i = 0; i < count; i++) {
      const major = i % (count/4) === 0
      const mark = new BoxGeometry(.028*r, (major ? .2 : .09)*r, .022*r)
      add(mark.translate(0,.835*r,z+.036*r).rotateZ(tau*i/count), major ? pearl : brass)
    }
    // Alternating long and short lozenges form the compass rose.
    for (let i = 0; i < 8; i++) {
      const h = r*(i % 2 ? .4 : .63)
      const point = new CylinderGeometry(0,.115*r,h,4)
      add(point.translate(0,h/2,z+.055*r).rotateZ(i*tau/8), i%2 ? brass : pearl)
    }
    add(new SphereGeometry(.12*r,10,6).translate(0,0,z+.1*r), brass)
  }
  return { add, ring, dial, finish: () => mergeGeometries(parts) }
}

function globe() {
  const { add, ring, dial, finish } = fittings()
  // Meridian hoops and paired polar caps, in units of sphere radius.
  for (const angle of [-.94,.94]) {
    add(new TorusGeometry(1,.014,5,48).rotateY(angle))
  }
  for (const sign of [-1,1]) {
    const y = sign*.71
    add(new CylinderGeometry(.671,.747,.08,48,1,true)
      .rotateZ(sign < 0 ? Math.PI : 0).translate(0,y,0), enamel)
    for (const edge of [-.04,.04]) {
      const latitude = y + edge
      add(new TorusGeometry(Math.sqrt(1-latitude**2),.016,6,48)
        .rotateX(Math.PI/2).translate(0,latitude,0))
    }
  }
  ring(.466,.011,.888)
  dial(.365,1,32)
  // Taper the dial into the curved enamel shell.
  add(new CylinderGeometry(.365,.403,.09,48,1,true).rotateX(Math.PI/2).translate(0,0,.956))
  return finish()
}

function prism() {
  const { add, finish } = fittings()
  const up = new Vector3(0,1,0)
  for (let i = 0; i < 4; i++) {
    const a = i*Math.PI/2
    const p = new Vector3(.25*Math.cos(a),0,.25*Math.sin(a))
    const q = new Vector3(-p.z,0,p.x)
    for (const end of [q, new Vector3(0,.49,0), new Vector3(0,-.49,0)]) {
      const axis = end.clone().sub(p)
      const rod = new CylinderGeometry(.009,.012,axis.length(),6)
      rod.applyQuaternion(new Quaternion().setFromUnitVectors(up,axis.normalize()))
      const mid = p.clone().lerp(end,.5)
      add(rod.translate(mid.x,mid.y,mid.z))
    }
    add(new SphereGeometry(.024,8,6).translate(p.x,0,p.z), pearl)
  }
  for (const y of [-.415,.415]) {
    add(new CylinderGeometry(.052,.052,.036,8).translate(0,y,0))
  }
  return finish()
}

function key() {
  const { add, finish } = fittings()
  for (const y of [-.46,-.41,.076,.117]) {
    add(new BoxGeometry(.258,.022,.14).translate(0,y,0))
  }
  for (const sign of [-1,1]) {
    add(new BoxGeometry(.146,.44,.008).translate(0,-.17,sign*.061), enamel)
    for (let i = 0; i < 7; i++) {
      add(new BoxGeometry(i % 3 ? .052 : .102,.009,.01).translate(0,-.33+i*.055,sign*.066))
    }
  }
  const head = fittings()
  head.dial(.128,.129,16)
  const badge = head.finish().translate(0,.29,0)
  return mergeGeometries([finish(), badge])
}

function waypoint() {
  const { add, finish } = fittings()
  add(new TorusGeometry(.97,.025,5,40).rotateX(Math.PI/2))
  for (let i = 0; i < 32; i++) {
    const major = i % 8 === 0
    add(new BoxGeometry(major ? .055 : .022,.018,major ? .28 : .10)
      .translate(0,0,major ? .78 : .85).rotateY(i*tau/32), major ? pearl : brass)
  }
  return finish()
}

// Inlaid sighting table, in metres relative to the centre of the desk top.
function bench() {
  const { add, finish } = fittings()
  function bar(w: number, h: number, d: number, x: number, y: number, z: number, tint = brass) {
    add(new BoxGeometry(w,h,d).translate(x,y,z),tint)
  }
  bar(1.45,.014,.78,0,.007,0,enamel)
  for (const s of [-1,1]) {
    bar(1.452,.008,.005,0,.012,s*.389)
    bar(.005,.008,.78,s*.723,.012,0)
    bar(1.45,.009,.004,0,-.038,s*.391)
    bar(1.36,.002,.002,0,.015,s*.341)
    bar(.002,.002,.682,s*.68,.015,0)
    for (const y of [.028,.183,.22]) {
      bar(.108,.009,.33,s*.52,y,-.08)
    }
    for (let i = -2; i <= 2; i++) {
      bar(.005,.128,.005,s*.52+i*.016,.105,.081)
    }
    for (const z of [-.362,.362]) {
      add(new CylinderGeometry(.009,.009,.004,10).translate(s*.697,.016,z))
    }
  }
  for (let i = -40; i <= 40; i++) {
    bar(.002,.002,i%5 ? .014 : .032,i*.016,.015,.316)
  }
  for (const r of [.111,.219,.231,.289]) {
    add(new TorusGeometry(r,.0016,4,64).rotateX(Math.PI/2).translate(0,.015,-.04))
  }
  for (let i = 0; i < 60; i++) {
    add(new BoxGeometry(.003,.002,i%5 ? .012 : .032)
      .translate(0,.015,.256).rotateY(i*tau/60).translate(0,0,-.04))
  }
  return finish()
}

const builders = { bench, globe, prism, key, waypoint }
type Kind = keyof typeof builders
const cache: Partial<Record<Kind, BufferGeometry>> = {}
const tidalCache: Partial<Record<Kind, BufferGeometry>> = {}

export function Instrument({ kind, scale }: { kind: Kind; scale: number }) {
  const tidal = usePlaygroundTheme().id === 'tidal-archive'
  if (tidal) {
    const geometry = tidalCache[kind] ??= tidalInstruments[kind]()
    return (
      <mesh geometry={geometry} scale={scale} raycast={() => null}>
        <meshBasicMaterial vertexColors side={DoubleSide} toneMapped={false} />
      </mesh>
    )
  }
  const geometry = cache[kind] ??= builders[kind]()
  return (
    <mesh geometry={geometry} scale={scale} raycast={() => null}>
      <meshStandardMaterial vertexColors roughness={.36} metalness={.22} />
    </mesh>
  )
}
