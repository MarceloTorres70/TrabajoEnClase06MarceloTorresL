import './style.css'
import {
  Color4,
  Engine,
  Scene,
  UniversalCamera,
  Vector3,
} from '@babylonjs/core'

class Game {
  constructor(canvas) {
    this.canvas = canvas
    this.engine = new Engine(this.canvas, true)
    this.scene = this.createScene()

    window.addEventListener('resize', () => {
      this.engine.resize()
    })

    this.engine.runRenderLoop(() => {
      this.scene.render()
    })
  }

  createScene() {
    const scene = new Scene(this.engine)
    scene.clearColor = new Color4(0, 0, 0x22 / 255, 1)

    const camera = new UniversalCamera(
      'debugCamera',
      new Vector3(0, 1, -10),
      scene,
    )
    camera.setTarget(Vector3.Zero())
    camera.attachControl(this.canvas, true)

    return scene
  }
}

const canvas = document.getElementById('renderCanvas')
new Game(canvas)
