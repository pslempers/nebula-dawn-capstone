import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { Timer } from 'three/src/core/Timer.js'

/**
 * Base
 */
// Debug
// const gui = new GUI()

// Canvas
const canvas = document.querySelector('canvas.webgl')

// Scene
const scene = new THREE.Scene()

/**
 * Raycaster
 */
const raycaster = new THREE.Raycaster()

/**
 * Mouse
 */
const mouse = new THREE.Vector2()
const cursor = document.querySelector('.cursor')


window.addEventListener('mousemove', (event) => 
{
  mouse.x = event.clientX / sizes.width * 2 - 1
  mouse.y = - (event.clientY / sizes.height) * 2 + 1
})

/**
 * Loaders
 */
const gltfLoader = new GLTFLoader()

/**
 * Models
 */
let model = null

gltfLoader.load(
  './models/dt-low-poly.glb',
  (gltf) =>
  {
    model = gltf.scene
    model.position.y = - 1.2
    scene.add(model)
  }
)

/**
 * Lights
 */
const ambientLight = new THREE.AmbientLight('#ffffff', 0.9)
scene.add(ambientLight)
const directionalLight = new THREE.DirectionalLight(0xffffff, 1.5);
directionalLight.position.set(5, 10, 7.5);
scene.add(directionalLight);

/**
 * Sizes
 */
const sizes = {
  width: window.innerWidth,
  height: window.innerHeight
}

window.addEventListener('resize', () =>
{
  // Update sizes
  sizes.width = window.innerWidth
  sizes.height = window.innerHeight

  // Update camera
  camera.aspect = sizes.width / sizes.height
  camera.updateProjectionMatrix()

  // Update renderer
  renderer.setSize(sizes.width, sizes.height)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

})

window.addEventListener('mousemove', (event) => 
{
  mouse.x = event.clientX / sizes.width * 2 - 1
  mouse.y = - (event.clientY / sizes.height) * 2 + 1
})

/**
 * Camera
 */

// Base camera
const camera = new THREE.PerspectiveCamera(75, sizes.width / sizes.height, 0.1, 100)
camera.position.set(0, 0, 1)
scene.add(camera)

// Controls
const controls = new OrbitControls(camera, canvas)
controls.enableDamping = true
controls.maxZoom = 1.5
controls.maxDistance = 1.2

/**
 * Renderer
 */
const renderer = new THREE.WebGLRenderer({
    canvas: canvas
})
renderer.setSize(sizes.width, sizes.height)
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
document.body.appendChild(canvas)

// Interactable names
const stationNames = [
  'dt-stellar-orientation',
  'dt-hd-propulsion',
  'dt-life-support',
  'dt-oracle',
  'dt-stellar-shield-matrix',
  'dt-qf-calibrator',
  'dt-omni-core',
  'dt-door'
];

/**
 * Modal Windows
 */

// Array containing data for available modal windows
const modalWindows = [
  { title: "dt-stellar-orientation", content: "Stellar orientation details here." },
  { title: "dt-hd-propulsion", content: "Modify HD propulsion settings." },
  { title: "dt-life-support", content: "Life support module details." },
  { title: "dt-oracle", content: "Oracle module details." },
  { title: "dt-stellar-shield-matrix", content: "Stellar shield matrix details." },
  { title: "dt-qf-calibrator", content: "QF calibrator details." },
  { title: "dt-omni-core", content: "Omni core details." },
  { title: "dt-door", content: "Door module details." }
];

// Single, global click listener for opening modals
window.addEventListener('click', () => {
  // If a modal is already open, or the model hasn't loaded, do nothing
  if (!model || modal.open) return;

  // Cast a ray from the current mouse position
  raycaster.setFromCamera(mouse, camera);
  const intersects = raycaster.intersectObject(model, true);

  if (intersects.length > 0) {
    let currentObject = intersects[0].object;
    let target = null;

    // Traverse up to find a valid station name
    while (currentObject) {
      if (stationNames.includes(currentObject.name)) {
        target = currentObject;
        break;
      }
      currentObject = currentObject.parent;
    }

    // If a valid target was clicked, open the modal
    if (target) {
      console.log('Clicked:', target.name);
      const modalData = modalWindows.find(m => m.title === target.name);
      
      if (modalData) {
        modalTitle.textContent = modalData.title;
        modalContent.textContent = modalData.content;
        modal.showModal();
        console.log('opening modal');
      }
    }
  }
});

// Target structural elements
const modal = document.getElementById('dynamic-modal');
const modalTitle = document.getElementById('modal-title');
const modalContent = document.getElementById('modal-content');
const closeBtn = document.getElementById('close-btn');

// Close functionality via explicit close button click
closeBtn.addEventListener('click', () => {
  modal.close();
  console.log('closing modal');
});

// Close functionality via backdrop clicking
modal.addEventListener('click', (event) => {
  if (event.target === modal) {
    modal.close();
  }
});

// Selection variable
let selectOffset = null
let selectBool = false
let initScale = new THREE.Vector3(0, 0, 0)
let initObject = null
let initTime = null

/**
 * Animate
 */
const timer = new Timer()
timer.connect(document)

const tick = (timestamp) =>
{
  timer.update(timestamp)

  const elapsedTime = timer.getElapsed()

  // When model is loaded & modal window is not open, check for raycasting
  if (model && !modal.open) {
    // Cast a ray
    raycaster.setFromCamera(mouse, camera)

    // Test Ray intersections, with the model and its children
    const intersects = raycaster.intersectObject(model, true)

    if (intersects.length > 0) {
      let currentObject = intersects[0].object
      let target = null

      while (currentObject) {
        if (stationNames.includes(currentObject.name)) {
          target = currentObject
          break
        }
        currentObject = currentObject.parent
      }

      
      // If the mouse is hovering a valid target
      if (target) {
        if (!initObject) {
          initTime = elapsedTime
          initObject = target
          initScale = target.scale.clone()
        }
        // Log target name on click
        window.addEventListener('click', (e) => {
          console.log(target.name);
        })

        // console.log(`Hovered over: ${target.name}`)
        selectOffset = - Math.sin((elapsedTime - initTime) * 5) * 0.002

        target.scale.x += selectOffset
        target.scale.y += selectOffset
        target.scale.z += selectOffset
        selectBool = true
        // console.log(selectOffset)
        document.body.style.cursor = 'pointer'
      } 
      else {
        // If the mouse is not hovering a valid target, reset the scale of the previously hovered target
        if (selectBool && initScale.x) {
          // Reset the scale of the previously hovered target
          initObject.scale.copy(initScale)
          initObject = null
          initScale.set(0,0,0)
          selectBool = false
          document.body.style.cursor = 'default'
        }
      }
    }
  }


  // Update controls
  controls.update()


  // Go through each point
  // for (const point of points)
  // {
  //   const screenPosition = point.position.clone()
  //   screenPosition.project(camera)

  //   const translateX = screenPosition.x * sizes.width * 0.5
  //   const translateY = screenPosition.y * sizes.height * 0.5
  //   point.element.style.transform = `translateX(${translateX}px)`
  //   point.element.style.transform = `translateY(${translateY}px)`
  // }

    // Render
  renderer.render(scene, camera)

  // Call tick again on the next frame
  window.requestAnimationFrame(tick)
}

tick()