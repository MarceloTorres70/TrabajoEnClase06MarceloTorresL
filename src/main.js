import './style.css'
import {
  Color3,
  Color4,
  DirectionalLight,
  Engine,
  HemisphericLight,
  MeshBuilder,
  PointLight,
  Scene,
  SpotLight,
  StandardMaterial,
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
    scene.collisionsEnabled = true
    scene.gravity = new Vector3(0, -9.81, 0)

    const camera = new UniversalCamera(
      'debugCamera',
      new Vector3(0, 5, -10),
      scene,
    )
    camera.setTarget(Vector3.Zero())
    camera.attachControl(this.canvas, true)
    camera.checkCollisions = true
    camera.applyGravity = true
    camera.ellipsoid = new Vector3(1, 1, 1)

    this.#setupLighting(scene)
    this.#buildHouse(scene)

    return scene
  }

  #createCollidableBox(name, options, position, scene) {
    const mesh = MeshBuilder.CreateBox(name, options, scene)
    mesh.position.copyFrom(position)
    mesh.checkCollisions = true
    return mesh
  }

  #buildHouse(scene) {
    const houseWidth = 16
    const houseDepth = 12
    const wallHeight = 4
    const wallThick = 0.3
    const halfW = houseWidth / 2
    const halfD = houseDepth / 2

    const groundMat = new StandardMaterial('groundMat', scene)
    groundMat.diffuseColor = new Color3(0.12, 0.14, 0.1)
    groundMat.specularColor = Color3.Black()

    const wallMat = new StandardMaterial('wallMat', scene)
    wallMat.diffuseColor = new Color3(0.35, 0.33, 0.3)
    wallMat.specularColor = new Color3(0.05, 0.05, 0.05)

    const floorMat = new StandardMaterial('floorMat', scene)
    floorMat.diffuseColor = new Color3(0.28, 0.22, 0.16)
    floorMat.specularColor = Color3.Black()

    const stairMat = new StandardMaterial('stairMat', scene)
    stairMat.diffuseColor = new Color3(0.4, 0.38, 0.34)
    stairMat.specularColor = Color3.Black()

    const ground = MeshBuilder.CreateGround(
      'ground',
      { width: 50, height: 50 },
      scene,
    )
    ground.checkCollisions = true
    ground.material = groundMat

    const wallY = wallHeight / 2

    const frontWall = this.#createCollidableBox(
      'wallFront',
      { width: houseWidth, height: wallHeight, depth: wallThick },
      new Vector3(0, wallY, -halfD),
      scene,
    )
    frontWall.material = wallMat

    const backWall = this.#createCollidableBox(
      'wallBack',
      { width: houseWidth, height: wallHeight, depth: wallThick },
      new Vector3(0, wallY, halfD),
      scene,
    )
    backWall.material = wallMat

    const leftWall = this.#createCollidableBox(
      'wallLeft',
      { width: wallThick, height: wallHeight, depth: houseDepth },
      new Vector3(-halfW, wallY, 0),
      scene,
    )
    leftWall.material = wallMat

    const rightWall = this.#createCollidableBox(
      'wallRight',
      { width: wallThick, height: wallHeight, depth: houseDepth },
      new Vector3(halfW, wallY, 0),
      scene,
    )
    rightWall.material = wallMat

    const mezzanineY = wallHeight + 0.1
    const mezzThick = 0.2
    const stairHoleW = 3
    const stairHoleD = 4
    const holeMinX = halfW - stairHoleW
    const holeMaxZ = -halfD + stairHoleD

    const westSlabW = holeMinX - -halfW
    const westSlab = this.#createCollidableBox(
      'mezzanineWest',
      { width: westSlabW, height: mezzThick, depth: houseDepth },
      new Vector3((-halfW + holeMinX) / 2, mezzanineY, 0),
      scene,
    )
    westSlab.material = floorMat

    const eastSlabD = houseDepth - stairHoleD
    const eastSlab = this.#createCollidableBox(
      'mezzanineEast',
      { width: stairHoleW, height: mezzThick, depth: eastSlabD },
      new Vector3(holeMinX + stairHoleW / 2, mezzanineY, (holeMaxZ + halfD) / 2),
      scene,
    )
    eastSlab.material = floorMat

    const floor2Y = wallHeight + wallHeight / 2

    const frontWall2 = this.#createCollidableBox(
      'wallFront2',
      { width: houseWidth, height: wallHeight, depth: wallThick },
      new Vector3(0, floor2Y, -halfD),
      scene,
    )
    frontWall2.material = wallMat

    const backWall2 = this.#createCollidableBox(
      'wallBack2',
      { width: houseWidth, height: wallHeight, depth: wallThick },
      new Vector3(0, floor2Y, halfD),
      scene,
    )
    backWall2.material = wallMat

    const leftWall2 = this.#createCollidableBox(
      'wallLeft2',
      { width: wallThick, height: wallHeight, depth: houseDepth },
      new Vector3(-halfW, floor2Y, 0),
      scene,
    )
    leftWall2.material = wallMat

    const rightWall2 = this.#createCollidableBox(
      'wallRight2',
      { width: wallThick, height: wallHeight, depth: houseDepth },
      new Vector3(halfW, floor2Y, 0),
      scene,
    )
    rightWall2.material = wallMat

    const stepCount = 8
    const stepRise = wallHeight / stepCount
    const stepDepth = stairHoleD / stepCount
    const stairCenterX = holeMinX + stairHoleW / 2

    for (let i = 0; i < stepCount; i++) {
      const step = this.#createCollidableBox(
        `stairStep${i}`,
        { width: stairHoleW - 0.2, height: stepRise, depth: stepDepth },
        new Vector3(
          stairCenterX,
          stepRise / 2 + i * stepRise,
          -halfD + stepDepth / 2 + i * stepDepth,
        ),
        scene,
      )
      step.material = stairMat
    }

    const roof = this.#createCollidableBox(
      'roof',
      { width: houseWidth, height: mezzThick, depth: houseDepth },
      new Vector3(0, wallHeight * 2 + mezzThick / 2, 0),
      scene,
    )
    roof.material = floorMat
  }

  #setupLighting(scene) {
    const ambient = new HemisphericLight(
      'ambient',
      new Vector3(0, 1, 0),
      scene,
    )
    ambient.intensity = 0.05
    ambient.groundColor = new Color3(0.02, 0.02, 0.05)
    ambient.diffuse = new Color3(0.05, 0.05, 0.1)

    const moon = new DirectionalLight(
      'moon',
      new Vector3(-1, -2, 1).normalize(),
      scene,
    )
    moon.intensity = 0.3
    moon.diffuse = Color3.FromHexString('#aaccff')

    const interior = new PointLight(
      'interior',
      new Vector3(0, 2.5, 0),
      scene,
    )
    interior.intensity = 0.8
    interior.diffuse = new Color3(1, 0.55, 0.15)
    interior.range = 15

    const facadeSpot = new SpotLight(
      'facadeSpot',
      new Vector3(0, 9, -18),
      new Vector3(0, -0.4, 1).normalize(),
      Math.PI / 3,
      2,
      scene,
    )
    facadeSpot.intensity = 0.7
    facadeSpot.diffuse = new Color3(0.7, 0.75, 0.95)
    facadeSpot.range = 30
  }
}

const canvas = document.getElementById('renderCanvas')
new Game(canvas)
