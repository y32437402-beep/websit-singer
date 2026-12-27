import './layout/AudioReactiveScene.css'
import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import * as dat from 'dat.gui'
import fragmentShader from '../shaders/musicReactive.frag?raw'

const vertexShader = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`

const initial = {
  baseSpeed: 1,
  idleSpeed: 0.1,
  bassReactivity: 0.4,
  midReactivity: 0.5,
  highReactivity: 0.4,
  kickReactivity: 0.6,
  bounceIntensity: 0.15,
  waveIntensity: 0.08,
  waveComplexity: 2.2,
  rippleIntensity: 0.25,
  lineThickness: 1.8,
  lineStraightness: 2.53,
  idleWaveHeight: 0.01,
  transitionSmoothness: 0.03,
  colorPreset: 'Warm',
  bgColorDown: [40, 20, 10],
  bgColorUp: [20, 10, 5],
  color1In: [255, 200, 0],
  color1Out: [255, 100, 0],
  color2In: [255, 100, 100],
  color2Out: [200, 50, 50],
  color3In: [255, 150, 50],
  color3Out: [200, 100, 0],
  enableGrain: true,
  grainIntensity: 0.075,
  grainSpeed: 2,
  grainMean: 0,
  grainVariance: 0.5,
  grainBlendMode: 'Additive',
  showGui: true,
  showDebug: false
}

const presets = {
  Default: {
    bgColorDown: [51, 25, 25],
    bgColorUp: [25, 25, 51],
    color1In: [255, 128, 0],
    color1Out: [255, 0, 0],
    color2In: [0, 128, 255],
    color2Out: [0, 0, 255],
    color3In: [0, 255, 128],
    color3Out: [0, 200, 100]
  },
  Neon: {
    bgColorDown: [10, 10, 20],
    bgColorUp: [5, 5, 15],
    color1In: [255, 0, 255],
    color1Out: [128, 0, 255],
    color2In: [0, 255, 255],
    color2Out: [0, 128, 255],
    color3In: [255, 255, 0],
    color3Out: [255, 128, 0]
  },
  Warm: {
    bgColorDown: [40, 20, 10],
    bgColorUp: [20, 10, 5],
    color1In: [255, 200, 0],
    color1Out: [255, 100, 0],
    color2In: [255, 100, 100],
    color2Out: [200, 50, 50],
    color3In: [255, 150, 50],
    color3Out: [200, 100, 0]
  },
  Cool: {
    bgColorDown: [10, 20, 30],
    bgColorUp: [5, 10, 20],
    color1In: [100, 200, 255],
    color1Out: [0, 100, 200],
    color2In: [100, 255, 200],
    color2Out: [0, 150, 100],
    color3In: [150, 200, 255],
    color3Out: [50, 100, 200]
  },
  Monochrome: {
    bgColorDown: [10, 10, 10],
    bgColorUp: [20, 20, 20],
    color1In: [200, 200, 200],
    color1Out: [150, 150, 150],
    color2In: [255, 255, 255],
    color2Out: [100, 100, 100],
    color3In: [180, 180, 180],
    color3Out: [120, 120, 120]
  },
  Cyberpunk: {
    bgColorDown: [20, 0, 40],
    bgColorUp: [0, 20, 40],
    color1In: [255, 0, 128],
    color1Out: [200, 0, 100],
    color2In: [0, 255, 128],
    color2Out: [0, 200, 100],
    color3In: [255, 255, 0],
    color3Out: [200, 200, 0]
  }
}

export default function AudioReactiveScene({
  audioRef,
  playing,
  onTogglePlayback,
  trackKey
}) {
  const host = useRef(null)
  const fps = useRef(null)
  const cursor = useRef(null)
  const debug = useRef(null)

  const playingRef = useRef(playing)
  const graph = useRef(null)
  const toggleRef = useRef(onTogglePlayback)

  const guiRef = useRef(null)
  const guiMountRef = useRef(null)

  const [controlsOpen, setControlsOpen] = useState(false)

  // Open / close the dedicated controls panel
  useEffect(() => {
    const gui = guiRef.current
    const mount = guiMountRef.current

    if (!gui || !mount) return

    let hideTimer = 0
    let frame = 0

    if (controlsOpen) {
      mount.style.display = 'block'
      mount.setAttribute('aria-hidden', 'false')

      gui.open()

      frame = requestAnimationFrame(() => {
        mount.classList.add('is-open')
      })
    } else {
      mount.classList.remove('is-open')
      mount.setAttribute('aria-hidden', 'true')

      hideTimer = window.setTimeout(() => {
        if (guiMountRef.current === mount) {
          mount.style.display = 'none'
        }
      }, 260)
    }

    return () => {
      if (hideTimer) window.clearTimeout(hideTimer)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [controlsOpen])

  useEffect(() => {
    playingRef.current = playing
  }, [playing])

  useEffect(() => {
    toggleRef.current = onTogglePlayback
  }, [onTogglePlayback])

  // Main visualizer
  useEffect(() => {
    const root = host.current
    const audio = audioRef.current

    if (!root) return

    setControlsOpen(false)

    let renderer
    let material
    let geometry
    let gui
    let guiMount
    let raf = 0
    let disposed = false

    let transition = 0
    let time = 0
    let idle = 0
    let frames = 0
    let lastFps = performance.now()

    let low = 0
    let mid = 0
    let high = 0
    let kick = 0
    let kickDetected = false
    let impact = 0
    let lastKick = 0
    let beatTime = 0
    let beatInterval = 0
    let beatPhase = 0

    const bands = Array(8).fill(0)
    const histories = Array.from({ length: 8 }, () => [])

    const settings = { ...initial }

    const uniforms = {
      iResolution: { value: new THREE.Vector2(1, 1) },
      iTime: { value: 0 },
      iMouse: { value: new THREE.Vector2(0.5, 0.5) },

      lowFreq: { value: 0 },
      midFreq: { value: 0 },
      highFreq: { value: 0 },

      isPlaying: { value: false },
      transitionFactor: { value: 0 },

      lineStraightness: { value: settings.lineStraightness },
      idleAnimation: { value: 0 },
      idleWaveHeight: { value: settings.idleWaveHeight },

      kickEnergy: { value: 0 },
      beatPhase: { value: 0 },
      bounceEffect: { value: 0 },

      baseSpeed: { value: settings.baseSpeed },
      idleSpeed: { value: settings.idleSpeed },

      bassReactivity: { value: settings.bassReactivity },
      midReactivity: { value: settings.midReactivity },
      highReactivity: { value: settings.highReactivity },
      kickReactivity: { value: settings.kickReactivity },

      bounceIntensity: { value: settings.bounceIntensity },
      waveIntensity: { value: settings.waveIntensity },
      waveComplexity: { value: settings.waveComplexity },
      rippleIntensity: { value: settings.rippleIntensity },
      lineThickness: { value: settings.lineThickness },

      enableGrain: { value: settings.enableGrain },
      grainIntensity: { value: settings.grainIntensity },
      grainSpeed: { value: settings.grainSpeed },
      grainMean: { value: settings.grainMean },
      grainVariance: { value: settings.grainVariance },
      grainBlendMode: { value: 0 },

      bgColorDown: { value: new THREE.Vector3() },
      bgColorUp: { value: new THREE.Vector3() },

      color1In: { value: new THREE.Vector3() },
      color1Out: { value: new THREE.Vector3() },
      color2In: { value: new THREE.Vector3() },
      color2Out: { value: new THREE.Vector3() },
      color3In: { value: new THREE.Vector3() },
      color3Out: { value: new THREE.Vector3() }
    }

    const colorKeys = [
      'bgColorDown',
      'bgColorUp',
      'color1In',
      'color1Out',
      'color2In',
      'color2Out',
      'color3In',
      'color3Out'
    ]

    const updateColors = () => {
      colorKeys.forEach(key => {
        uniforms[key].value.set(
          ...settings[key].map(value => value / 255)
        )
      })
    }

    const applyPreset = name => {
      const preset = presets[name]
      if (!preset) return

      Object.keys(preset).forEach(key => {
        settings[key] = [...preset[key]]
      })

      settings.colorPreset = name
      updateColors()

      if (gui) {
        Object.values(gui.__folders).forEach(folder => {
          folder.__controllers.forEach(controller => {
            controller.updateDisplay()
          })
        })
      }
    }

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false
      })

      renderer.setPixelRatio(
        Math.min(window.devicePixelRatio || 1, 2)
      )

      renderer.setSize(
        root.clientWidth || window.innerWidth,
        root.clientHeight || window.innerHeight
      )

      root.appendChild(renderer.domElement)

      const scene = new THREE.Scene()

      const camera = new THREE.OrthographicCamera(
        -1, 1, 1, -1, 0, 1
      )

      camera.position.z = 1

      material = new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader,
        uniforms
      })

      geometry = new THREE.PlaneGeometry(2, 2)

      scene.add(
        new THREE.Mesh(geometry, material)
      )

      const resize = () => {
        const width = root.clientWidth || window.innerWidth
        const height = root.clientHeight || window.innerHeight

        renderer.setSize(width, height, false)
        uniforms.iResolution.value.set(width, height)
      }

      const observer = new ResizeObserver(resize)
      observer.observe(root)
      resize()

      const mouse = event => {
        uniforms.iMouse.value.set(
          event.clientX,
          event.clientY
        )

        if (cursor.current) {
          cursor.current.style.left = event.clientX + 'px'
          cursor.current.style.top = event.clientY + 'px'
        }
      }

      window.addEventListener('mousemove', mouse, {
        passive: true
      })

      updateColors()

      // Create a dedicated dat.GUI container
      guiMount = document.createElement('div')
      guiMount.className = 'visualizer-controls-mount'
      guiMount.id = 'audio-visualizer-controls'

      guiMount.setAttribute(
        'aria-label',
        'Visualizer controls'
      )

      guiMount.setAttribute('aria-hidden', 'true')
      guiMount.style.display = 'none'

      gui = new dat.GUI({
        width: 320,
        autoPlace: false
      })

      gui.domElement.classList.add('visualizer-dat-gui')

      gui.domElement.setAttribute(
        'aria-label',
        'Visualizer settings'
      )

      guiMount.appendChild(gui.domElement)

      root.parentElement?.appendChild(guiMount)

      guiRef.current = gui
      guiMountRef.current = guiMount

      const add = (folder, key, min, max, label) => {
        folder
          .add(settings, key, min, max)
          .name(label)
          .onChange(value => {
            if (uniforms[key]) {
              uniforms[key].value = value
            }
          })
      }

      // Animation controls
      const animation = gui.addFolder('Animation')

      add(animation, 'baseSpeed', 0.1, 3, 'Motion speed')
      add(animation, 'idleSpeed', 0.01, 0.5, 'Idle speed')

      // Audio controls
      const audioFolder = gui.addFolder('Audio Reactivity')

      add(audioFolder, 'bassReactivity', 0, 3, 'Bass response')
      add(audioFolder, 'midReactivity', 0, 3, 'Mid response')
      add(audioFolder, 'highReactivity', 0, 3, 'Treble response')

      // Beat controls
      const kickFolder = gui.addFolder('Kick/Beat Effects')

      add(kickFolder, 'kickReactivity', 0, 3, 'Beat strength')
      add(kickFolder, 'bounceIntensity', 0, 1, 'Bounce intensity')
      add(kickFolder, 'rippleIntensity', 0, 2, 'Wave intensity')

      // Visual controls
      const visual = gui.addFolder('Visual Settings')

      add(visual, 'waveIntensity', 0.01, 1, 'Wave intensity')
      add(visual, 'waveComplexity', 0.5, 3, 'Wave complexity')
      add(visual, 'lineThickness', 0.5, 3, 'Line thickness')
      add(visual, 'lineStraightness', 0.1, 5, 'Line smoothness')

      // Transition controls
      const trans = gui.addFolder('Transition Settings')

      add(trans, 'idleWaveHeight', 0, 0.1, 'Idle wave height')

      trans
        .add(settings, 'transitionSmoothness', 0.01, 0.1)
        .name('Transition smoothness')

      // Color controls
      const colors = gui.addFolder('Color Settings')

      const presetLabels = {
        Default: 'Default',
        Neon: 'Neon',
        Warm: 'Warm',
        Cool: 'Cool',
        Monochrome: 'Monochrome',
        Cyberpunk: 'Cyberpunk'
      }

      const presetControl = {
        mode: presetLabels[settings.colorPreset]
      }

      colors
        .add(presetControl, 'mode', Object.values(presetLabels))
        .name('Color mode')
        .onChange(label => {
          const key = Object.keys(presetLabels).find(
            name => presetLabels[name] === label
          )

          applyPreset(key)
        })

      const colorNames = {
        bgColorDown: 'Background color — bottom',
        bgColorUp: 'Background color — top',
        color1In: 'Color 1 — start',
        color1Out: 'Color 1 — end',
        color2In: 'Color 2 — start',
        color2Out: 'Color 2 — end',
        color3In: 'Color 3 — start',
        color3Out: 'Color 3 — end'
      }

      colorKeys.forEach(key => {
        colors
          .addColor(settings, key)
          .name(colorNames[key])
          .onChange(updateColors)
      })

      settings.resetColors = () => {
        applyPreset(settings.colorPreset)
      }

      colors
        .add(settings, 'resetColors')
        .name('Reset colors')

      // Film grain controls
      const grain = gui.addFolder('Film Grain')

      grain
        .add(settings, 'enableGrain')
        .name('Enable grain')
        .onChange(value => {
          uniforms.enableGrain.value = value
        })

      add(grain, 'grainIntensity', 0, 0.3, 'Grain intensity')
      add(grain, 'grainSpeed', 0.1, 5, 'Grain speed')
      add(grain, 'grainMean', -0.5, 0.5, 'Mean')
      add(grain, 'grainVariance', 0.1, 1, 'Variance')

      const blendModes = [
        'Additive',
        'Lighten',
        'Overlay',
        'Soft light',
        'Lighten only'
      ]

      grain
        .add(settings, 'grainBlendMode', blendModes)
        .name('Blend mode')
        .onChange(value => {
          uniforms.grainBlendMode.value =
            blendModes.indexOf(value)
        })

      // Advanced controls
      const advanced = gui.addFolder('Advanced')

      advanced
        .add(settings, 'showGui')
        .name('Show settings panel')
        .onChange(value => {
          setControlsOpen(value)
        })

      advanced
        .add(settings, 'showDebug')
        .name('Show debug info')
        .onChange(value => {
          if (debug.current) {
            debug.current.style.display = value ? 'block' : 'none'
          }
        })

      applyPreset('Warm')

      if (debug.current) {
        debug.current.style.display = 'none'
      }

      // Keyboard shortcuts
      const onKeys = event => {
        const activeTag = document.activeElement?.tagName

        if (
          event.code === 'Space' &&
          !['BUTTON', 'INPUT', 'TEXTAREA', 'SELECT'].includes(activeTag) &&
          !document.activeElement?.isContentEditable &&
          !event.repeat
        ) {
          event.preventDefault()
          toggleRef.current?.()
        }

        if (event.code === 'KeyG') {
          setControlsOpen(open => !open)
        }

        if (event.code === 'KeyD') {
          settings.showDebug = !settings.showDebug

          if (debug.current) {
            debug.current.style.display =
              settings.showDebug ? 'block' : 'none'
          }
        }
      }

      window.addEventListener('keydown', onKeys)

      // Web Audio analyser
      const ensureAudio = async () => {
        if (!audio || disposed) return

        if (!graph.current) {
          const AudioContextClass =
            window.AudioContext || window.webkitAudioContext

          if (!AudioContextClass) return

          const context = new AudioContextClass()
          const analyser = context.createAnalyser()

          analyser.fftSize = 1024

          const source =
            context.createMediaElementSource(audio)

          source.connect(analyser)
          analyser.connect(context.destination)

          graph.current = {
            context,
            analyser,
            source,
            data: new Uint8Array(
              analyser.frequencyBinCount
            )
          }
        }

        await graph.current.context.resume()
      }

      const onPlay = () => {
        ensureAudio().catch(error => {
          console.warn('Audio analyser unavailable', error)
        })
      }

      audio?.addEventListener('play', onPlay)

      if (playingRef.current) {
        ensureAudio().catch(() => {})
      }

      const average = array => {
        if (!array.length) return 0

        let sum = 0
        let max = 0

        array.forEach(number => {
          const value = number / 255

          max = Math.max(max, value)
          sum += Math.pow(value, 1.5)
        })

        return (
          (sum / array.length) * 0.7 +
          max * 0.3
        )
      }

      const updateAudio = () => {
        const currentGraph = graph.current

        if (!playingRef.current || !currentGraph) return

        currentGraph.analyser.getByteFrequencyData(
          currentGraph.data
        )

        const ranges = [
          [1, 4],
          [4, 9],
          [9, 20],
          [20, 40],
          [40, 80],
          [80, 160],
          [160, 300],
          [300, 500]
        ]

        ranges.forEach(([start, end], index) => {
          bands[index] = average(
            currentGraph.data.slice(start, end)
          )

          histories[index].unshift(bands[index])

          if (histories[index].length > 4) {
            histories[index].pop()
          }
        })

        const k = bands[1]
        const history = histories[1].slice(1)

        const recent =
          history.reduce((sum, value) => sum + value, 0) /
          (history.length || 1)

        const jump = k - recent
        const now = performance.now()

        if (
          jump > 0.06 &&
          k > 0.15 &&
          (!kickDetected || now - lastKick > 150)
        ) {
          kickDetected = true
          kick = Math.min(1, k * 2)
          impact = 10

          if (lastKick) {
            const interval = now - lastKick

            if (interval > 200 && interval < 2000) {
              beatInterval =
                beatInterval * 0.7 +
                interval * 0.3
            }
          }

          lastKick = now
          beatTime = 0
        } else {
          kick *= 0.8

          if (kick < 0.05) {
            kickDetected = false
          }

          if (impact > 0) {
            impact--
          }
        }

        if (beatInterval > 0) {
          beatTime += 16.67
          beatPhase = (beatTime % beatInterval) / beatInterval
        }

        let bounce =
          impact > 0
            ? Math.pow(impact / 10, 0.6) * 0.03
            : 0

        bounce += kick * 0.025

        const bass =
          (bands[1] * 1.2 + bands[2]) / 2.2

        low =
          bass > low * 1.1
            ? low * 0.3 + bass * 0.7
            : low * 0.85 + bass * 0.15

        const middle = (bands[3] + bands[4]) / 2

        mid =
          middle > mid * 1.1
            ? mid * 0.4 + middle * 0.6
            : mid * 0.8 + middle * 0.2

        const treble =
          (bands[5] + bands[6] + bands[7]) / 3

        high =
          treble > high * 1.05
            ? high * 0.5 + treble * 0.5
            : high * 0.8 + treble * 0.2

        low = Math.max(low, kick * 0.6)

        uniforms.lowFreq.value = low
        uniforms.midFreq.value = mid
        uniforms.highFreq.value = high

        uniforms.kickEnergy.value = kick
        uniforms.beatPhase.value = beatPhase
        uniforms.bounceEffect.value = bounce

        if (settings.showDebug && debug.current) {
          debug.current.textContent =
            'Transition ' + transition.toFixed(2) +
            ' | Beat ' + kick.toFixed(2) +
            ' | Bass ' + low.toFixed(2) +
            ' | Mid ' + mid.toFixed(2) +
            ' | Treble ' + high.toFixed(2)
        }
      }

      // Animation loop
      const animate = stamp => {
        if (disposed) return

        time += 0.01
        idle += 0.01

        uniforms.iTime.value = time
        uniforms.idleAnimation.value = idle
        uniforms.isPlaying.value = playingRef.current

        if (playingRef.current && transition < 1) {
          transition = Math.min(
            1,
            transition + settings.transitionSmoothness
          )
        } else if (!playingRef.current && transition > 0) {
          transition = Math.max(
            0,
            transition - settings.transitionSmoothness
          )

          if (transition === 0) {
            low = 0
            mid = 0
            high = 0
            kick = 0

            uniforms.lowFreq.value = 0
            uniforms.midFreq.value = 0
            uniforms.highFreq.value = 0
            uniforms.kickEnergy.value = 0
            uniforms.bounceEffect.value = 0
          }
        }

        uniforms.transitionFactor.value = transition

        updateAudio()

        renderer.render(scene, camera)

        frames++

        if (stamp - lastFps >= 1000) {
          if (fps.current) {
            fps.current.textContent =
              'FPS: ' +
              Math.round(
                (frames * 1000) / (stamp - lastFps)
              )
          }

          frames = 0
          lastFps = stamp
        }

        raf = requestAnimationFrame(animate)
      }

      raf = requestAnimationFrame(animate)

      // Cleanup
      return () => {
        disposed = true

        cancelAnimationFrame(raf)
        observer.disconnect()

        window.removeEventListener('mousemove', mouse)
        window.removeEventListener('keydown', onKeys)

        audio?.removeEventListener('play', onPlay)

        gui?.destroy()
        guiRef.current = null

        if (guiMount) {
          guiMount.remove()

          if (guiMountRef.current === guiMount) {
            guiMountRef.current = null
          }
        }

        if (graph.current) {
          graph.current.source.disconnect()
          graph.current.analyser.disconnect()

          graph.current.context.close().catch(() => {})

          graph.current = null
        }

        geometry?.dispose()
        material?.dispose()
        renderer?.dispose()
        renderer?.domElement.remove()
      }
    } catch (error) {
      console.error(
        'Visualizer failed to initialize',
        error
      )

      renderer?.dispose()
    }
  }, [audioRef, trackKey])

  return (
    <>
      <div
        className="audio-reactive-scene"
        ref={host}
        aria-hidden="true"
      />

      <button
        className={`open-controls-button ${
          controlsOpen ? 'is-open' : ''
        }`}
        type="button"
        aria-expanded={controlsOpen}
        aria-controls="audio-visualizer-controls"
        onClick={() => {
          setControlsOpen(open => !open)
        }}
      >
     

        <span>
          {controlsOpen ? 'CLOSE CONTROLS' : 'OPEN CONTROLS'}
        </span>

      </button>

      <div
        className="visualizer-cursor"
        ref={cursor}
        aria-hidden="true"
      />



      <div
        className="visualizer-debug"
        ref={debug}
      />
    </>
  )
}
