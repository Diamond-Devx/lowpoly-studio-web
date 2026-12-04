"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import {
  User,
  Sparkles,
  RotateCw,
  RotateCcw,
  Maximize2,
  Minimize2,
  SlidersHorizontal,
  Focus,
  Eye,
  Copy,
  Check,
  Box,
  X,
  Crosshair,
  Lock,
  Play,
  Pause,
} from "lucide-react";
import {
  FIVEM_ATTACH_PRESETS,
  FiveMAttachSlotId,
  FiveMPedVariant,
  Vec3,
  buildFiveMAttachLuaSnippet,
  getAttachPresetById,
  resolveProductPedPlacement,
} from "@/lib/fivem/attach-presets";
import {
  FiveMPedStyle,
  buildBoneAnchorMarker,
  buildFiveMPed,
  buildStudioPedestalAndRuler,
} from "@/lib/fivem/ped-builder";
import { Watermark } from "@/components/ui/Watermark";
import { useLanguage } from "@/context/LanguageContext";
import { cn } from "@/lib/utils";

export interface FiveMPedPreviewViewerProps {
  modelUrl?: string;
  productName: string;
  productSlug?: string;
  productTags?: string[];
  categorySlug?: string;
  defaultGender?: "male" | "female" | "both";
  className?: string;
  compact?: boolean;
}

function disposeMaterialsOnly(obj: THREE.Object3D) {
  obj.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.material) {
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const mat of mats) {
        mat.dispose();
      }
    }
  });
}

function disposeObject3D(obj: THREE.Object3D) {
  obj.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    if (mesh.material) {
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const mat of mats) {
        const stdMat = mat as THREE.MeshStandardMaterial;
        stdMat.map?.dispose();
        stdMat.normalMap?.dispose();
        stdMat.roughnessMap?.dispose();
        stdMat.metalnessMap?.dispose();
        stdMat.emissiveMap?.dispose();
        mat.dispose();
      }
    }
  });
}

export function FiveMPedPreviewViewer({
  modelUrl = "/models/sample-prop.glb",
  productName,
  productSlug = "prop",
  productTags,
  categorySlug,
  defaultGender = "both",
  className,
  compact = false,
}: FiveMPedPreviewViewerProps) {
  const { locale, t } = useLanguage();
  const isThai = locale === "th";
  const isRu = locale === "ru";

  const placement = useMemo(
    () =>
      resolveProductPedPlacement({
        name: productName,
        slug: productSlug,
        tags: productTags,
        categorySlug,
      }),
    [productName, productSlug, productTags, categorySlug]
  );

  const [pedVariant, setPedVariant] = useState<FiveMPedVariant>(
    defaultGender === "female" ? "female" : "male"
  );
  const [pedStyle, setPedStyle] = useState<FiveMPedStyle>("street");
  const [slotId, setSlotId] = useState<FiveMAttachSlotId>(placement.slotId);
  const [scalePct, setScalePct] = useState<number>(100);
  const [offsetCm, setOffsetCm] = useState<Vec3>({ x: 0, y: 0, z: 0 });
  const [rotYDeg, setRotYDeg] = useState<number>(0);
  const [showBoneMarker, setShowBoneMarker] = useState<boolean>(!placement.locked);
  const [autoRotate, setAutoRotate] = useState<boolean>(false);
  const [playAnimation, setPlayAnimation] = useState<boolean>(true);
  const [hasBakedAnimation, setHasBakedAnimation] = useState<boolean>(false);
  const [showTunePanel, setShowTunePanel] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [copiedLua, setCopiedLua] = useState<boolean>(false);

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<boolean>(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);

  // Three.js mutable refs
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const pedGroupRef = useRef<THREE.Group | null>(null);
  const loadedPedSceneRef = useRef<THREE.Group | null>(null);
  const pedestalRef = useRef<THREE.Group | null>(null);
  const boneMarkerRef = useRef<THREE.Group | null>(null);
  const propAnchorRef = useRef<THREE.Group | null>(null);
  const propMotionGroupRef = useRef<THREE.Group | null>(null);
  const animationMixerRef = useRef<THREE.AnimationMixer | null>(null);
  const playAnimationRef = useRef<boolean>(true);
  const proceduralMotionRef = useRef(placement.proceduralMotion);
  playAnimationRef.current = playAnimation;
  proceduralMotionRef.current = placement.proceduralMotion;
  const rawPropMetricsRef = useRef<{
    maxDim: number;
    center: THREE.Vector3;
    minY: number;
    innerModel: THREE.Object3D;
  } | null>(null);
  const cameraLerpRef = useRef<{
    active: boolean;
    targetPos: THREE.Vector3;
    targetLook: THREE.Vector3;
  }>({
    active: false,
    targetPos: new THREE.Vector3(0.45, 1.35, 2.35),
    targetLook: new THREE.Vector3(0, 0.98, 0),
  });
  const isInViewRef = useRef<boolean>(true);

  const activePreset = useMemo(() => getAttachPresetById(slotId), [slotId]);

  // Reset slot & aim initial camera cleanly when switching product
  useEffect(() => {
    setSlotId(placement.slotId);
    setShowBoneMarker(!placement.locked);
    setScalePct(100);
    setOffsetCm({ x: 0, y: 0, z: 0 });
    setRotYDeg(0);
    if (defaultGender === "female") setPedVariant("female");
    else if (defaultGender === "male") setPedVariant("male");

    if (placement.initialCamera === "back_3q") {
      cameraLerpRef.current = {
        active: true,
        targetPos: new THREE.Vector3(-0.65, 1.36, -2.15),
        targetLook: new THREE.Vector3(0, 1.24, -0.12),
      };
    } else if (placement.initialCamera === "focus") {
      const preset = getAttachPresetById(placement.slotId);
      const anchor = defaultGender === "female" ? preset.femaleAnchor : preset.maleAnchor;
      cameraLerpRef.current = {
        active: true,
        targetPos: new THREE.Vector3(
          anchor.x + preset.focusCameraOffset.x,
          anchor.y + preset.focusCameraOffset.y,
          anchor.z + preset.focusCameraOffset.z
        ),
        targetLook: new THREE.Vector3(anchor.x, anchor.y + 0.06, anchor.z),
      };
    } else {
      cameraLerpRef.current = {
        active: true,
        targetPos: new THREE.Vector3(0.45, 1.25, 2.5),
        targetLook: new THREE.Vector3(0, 0.95, 0),
      };
    }
  }, [placement, defaultGender, modelUrl]);

  const animateCameraTo = useCallback((pos: Vec3, look: Vec3) => {
    cameraLerpRef.current = {
      active: true,
      targetPos: new THREE.Vector3(pos.x, pos.y, pos.z),
      targetLook: new THREE.Vector3(look.x, look.y, look.z),
    };
  }, []);

  const handleFocusSlot = useCallback(() => {
    const anchor =
      pedVariant === "female" ? activePreset.femaleAnchor : activePreset.maleAnchor;
    if (activePreset.id === "ground_side") {
      animateCameraTo(
        { x: -0.25, y: 1.05, z: 2.4 },
        { x: -0.25, y: 0.85, z: 0 }
      );
      return;
    }
    animateCameraTo(
      {
        x: anchor.x + activePreset.focusCameraOffset.x,
        y: anchor.y + activePreset.focusCameraOffset.y,
        z: anchor.z + activePreset.focusCameraOffset.z,
      },
      { x: anchor.x, y: anchor.y + (activePreset.alignY === "bottom" ? 0.1 : 0), z: anchor.z }
    );
  }, [activePreset, animateCameraTo, pedVariant]);

  const handleFullBodyView = useCallback(() => {
    animateCameraTo({ x: 0.45, y: 1.25, z: 2.5 }, { x: 0, y: 0.95, z: 0 });
  }, [animateCameraTo]);

  const handleCameraPreset = useCallback(
    (view: "front" | "side" | "back") => {
      if (view === "front") {
        animateCameraTo({ x: 0, y: 1.18, z: 2.45 }, { x: 0, y: 0.95, z: 0 });
      } else if (view === "side") {
        animateCameraTo({ x: 2.35, y: 1.18, z: 0.2 }, { x: 0, y: 0.95, z: 0 });
      } else {
        animateCameraTo({ x: 0, y: 1.18, z: -2.45 }, { x: 0, y: 0.95, z: 0 });
      }
    },
    [animateCameraTo]
  );

  // Initialize Three.js WebGL scene once
  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host) return;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const width = Math.max(host.clientWidth, 300);
    const height = Math.max(host.clientHeight, 300);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.05, 50);
    camera.position.set(0.45, 1.25, 2.5);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    host.innerHTML = "";
    host.appendChild(renderer.domElement);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    renderer.domElement.style.cursor = "grab";

    // Studio 3-Point Lighting + Hemisphere fill
    const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x0f172a, 1.25);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.75);
    keyLight.position.set(2.4, 4.0, 2.8);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 12;
    keyLight.shadow.camera.left = -2;
    keyLight.shadow.camera.right = 2;
    keyLight.shadow.camera.top = 2.5;
    keyLight.shadow.camera.bottom = -0.5;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x3b9eff, 1.35);
    rimLight.position.set(-2.5, 2.4, -2.5);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0x93c5fd, 0.55);
    fillLight.position.set(-2.2, 1.2, 2.2);
    scene.add(fillLight);

    // Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.target.set(0, 0.95, 0);
    controls.minDistance = 0.45;
    controls.maxDistance = 5.5;
    controls.maxPolarAngle = Math.PI * 0.52;
    controls.autoRotateSpeed = 1.6;
    controlsRef.current = controls;

    // Cancel camera tween whenever user interacts
    const onControlStart = () => {
      cameraLerpRef.current.active = false;
    };
    controls.addEventListener("start", onControlStart);

    // Anchor groups
    const propAnchor = new THREE.Group();
    propAnchor.name = "fivem-prop-anchor";
    scene.add(propAnchor);
    propAnchorRef.current = propAnchor;

    const boneMarker = buildBoneAnchorMarker();
    scene.add(boneMarker);
    boneMarkerRef.current = boneMarker;

    // ResizeObserver for responsive canvas
    const resizeObserver = new ResizeObserver(() => {
      if (!host) return;
      const w = Math.max(host.clientWidth, 1);
      const h = Math.max(host.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(host);

    // IntersectionObserver to pause rendering when scrolled out of view
    const intersectionObserver =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              isInViewRef.current = Boolean(entries[0]?.isIntersecting);
            },
            { threshold: 0.05 }
          )
        : null;
    if (intersectionObserver && containerRef.current) {
      intersectionObserver.observe(containerRef.current);
    }

    // Animation Loop
    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (!isInViewRef.current) return;

      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;

      // Advance baked glTF AnimationMixer (from Blender .glb exports)
      if (animationMixerRef.current && playAnimationRef.current) {
        animationMixerRef.current.update(dt);
      } else if (propMotionGroupRef.current) {
        // Subtle procedural motion fallback for glowing wings / halo / orbit previews
        const motion = proceduralMotionRef.current;
        const mg = propMotionGroupRef.current;
        if (playAnimationRef.current && motion === "wing_flap") {
          const beat = Math.sin(elapsed * 2.6);
          mg.scale.set(1 + beat * 0.045, 1 + Math.cos(elapsed * 2.6) * 0.015, 1 - beat * 0.05);
          mg.position.set(0, Math.sin(elapsed * 2.6) * 0.012, 0);
          mg.rotation.set(beat * 0.04, 0, 0);
        } else if (playAnimationRef.current && motion === "halo_spin") {
          mg.scale.set(1, 1, 1);
          mg.position.set(0, Math.sin(elapsed * 2.2) * 0.015, 0);
          mg.rotation.set(0, elapsed * 0.85, 0);
        } else if (playAnimationRef.current && motion === "orbit_spin") {
          mg.scale.set(1, 1, 1);
          mg.position.set(0, Math.sin(elapsed * 1.8) * 0.02, 0);
          mg.rotation.set(0, elapsed * 0.75, 0);
        } else {
          mg.scale.set(1, 1, 1);
          mg.position.set(0, 0, 0);
          mg.rotation.set(0, 0, 0);
        }
      }

      // Pulse bone marker subtly
      if (boneMarkerRef.current && boneMarkerRef.current.visible) {
        const pulse = 1 + Math.sin(clock.elapsedTime * 4) * 0.12;
        boneMarkerRef.current.scale.setScalar(pulse);
      }

      // Smooth camera transition
      if (cameraLerpRef.current.active) {
        const alpha = Math.min(1, dt * 6.5);
        camera.position.lerp(cameraLerpRef.current.targetPos, alpha);
        controls.target.lerp(cameraLerpRef.current.targetLook, alpha);
        if (
          camera.position.distanceTo(cameraLerpRef.current.targetPos) < 0.012 &&
          controls.target.distanceTo(cameraLerpRef.current.targetLook) < 0.012
        ) {
          cameraLerpRef.current.active = false;
        }
      }

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      intersectionObserver?.disconnect();
      controls.removeEventListener("start", onControlStart);
      controls.dispose();
      disposeObject3D(scene);
      renderer.dispose();
      sceneRef.current = null;
      cameraRef.current = null;
      controlsRef.current = null;
      pedGroupRef.current = null;
      loadedPedSceneRef.current = null;
      pedestalRef.current = null;
      boneMarkerRef.current = null;
      propAnchorRef.current = null;
      propMotionGroupRef.current = null;
      animationMixerRef.current?.stopAllAction();
      animationMixerRef.current = null;
      rawPropMetricsRef.current = null;
    };
  }, []);

  // Sync autoRotate toggle with OrbitControls
  useEffect(() => {
    if (controlsRef.current) {
      controlsRef.current.autoRotate = autoRotate;
    }
  }, [autoRotate]);

  // Load authentic GTA V / FiveM Ped `.glb` once (`/models/fivem-ped.glb`), with procedural fallback
  const [pedModelLoaded, setPedModelLoaded] = useState<boolean>(false);

  useEffect(() => {
    let cancelled = false;
    const loader = new GLTFLoader();

    loader.load(
      "/models/fivem-ped.glb",
      (gltf) => {
        if (cancelled) {
          disposeObject3D(gltf.scene);
          return;
        }
        gltf.scene.traverse((obj) => {
          const mesh = obj as THREE.Mesh;
          if (mesh.isMesh) {
            mesh.castShadow = true;
            mesh.receiveShadow = true;
          }
        });
        loadedPedSceneRef.current = gltf.scene;
        setPedModelLoaded(true);
      },
      undefined,
      () => {
        if (!cancelled) {
          loadedPedSceneRef.current = null;
          setPedModelLoaded(true);
        }
      }
    );

    return () => {
      cancelled = true;
      if (loadedPedSceneRef.current) {
        disposeObject3D(loadedPedSceneRef.current);
        loadedPedSceneRef.current = null;
      }
    };
  }, []);

  // Build / style FiveM Ped character + pedestal whenever model loads, gender or visual style changes
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene || !pedModelLoaded) return;

    if (pedGroupRef.current) {
      scene.remove(pedGroupRef.current);
      if (loadedPedSceneRef.current) {
        disposeMaterialsOnly(pedGroupRef.current);
      } else {
        disposeObject3D(pedGroupRef.current);
      }
      pedGroupRef.current = null;
    }
    if (pedestalRef.current) {
      scene.remove(pedestalRef.current);
      disposeObject3D(pedestalRef.current);
      pedestalRef.current = null;
    }

    const pedHeight = pedVariant === "female" ? 1.73 : 1.82;
    let ped: THREE.Group;

    if (loadedPedSceneRef.current) {
      ped = new THREE.Group();
      ped.name = pedVariant === "male" ? "mp_m_freemode_01" : "mp_f_freemode_01";

      const clone = loadedPedSceneRef.current.clone(true);
      if (pedVariant === "female") {
        clone.scale.set(0.93, 0.955, 0.95);
      }

      if (pedStyle === "hologram") {
        const holoMat = new THREE.MeshStandardMaterial({
          color: 0x3b9eff,
          emissive: 0x1d4ed8,
          emissiveIntensity: 0.75,
          roughness: 0.25,
          metalness: 0.1,
          transparent: true,
          opacity: 0.34,
          depthWrite: false,
        });
        const wireMat = new THREE.MeshBasicMaterial({
          color: 0x60b5ff,
          wireframe: true,
          transparent: true,
          opacity: 0.2,
        });

        clone.traverse((child) => {
          const mesh = child as THREE.Mesh;
          if (mesh.isMesh) {
            mesh.material = holoMat;
            mesh.castShadow = false;
            mesh.receiveShadow = false;
          }
        });

        const wireOverlay = loadedPedSceneRef.current.clone(true);
        if (pedVariant === "female") {
          wireOverlay.scale.set(0.93, 0.955, 0.95);
        }
        wireOverlay.traverse((child) => {
          const mesh = child as THREE.Mesh;
          if (mesh.isMesh) {
            mesh.material = wireMat;
            mesh.castShadow = false;
            mesh.receiveShadow = false;
          }
        });

        ped.add(clone);
        ped.add(wireOverlay);
      } else {
        // Clone materials so disposal on switch doesn't affect cached template
        const studioClayMat = new THREE.MeshStandardMaterial({
          color: 0xc2b9b2,
          roughness: 0.62,
          metalness: 0.04,
        });
        clone.traverse((child) => {
          const mesh = child as THREE.Mesh;
          if (mesh.isMesh) {
            mesh.material = studioClayMat;
            mesh.castShadow = true;
            mesh.receiveShadow = true;
          }
        });
        ped.add(clone);
      }
    } else {
      ped = buildFiveMPed(pedVariant, pedStyle);
    }

    const pedestal = buildStudioPedestalAndRuler(pedHeight);
    scene.add(ped);
    scene.add(pedestal);

    pedGroupRef.current = ped;
    pedestalRef.current = pedestal;
  }, [pedModelLoaded, pedVariant, pedStyle]);

  // Load customer product .glb into the Three.js scene
  useEffect(() => {
    const anchorGroup = propAnchorRef.current;
    if (!anchorGroup) return;

    let cancelled = false;
    setIsLoading(true);
    setLoadError(false);

    // Clear previous prop model & animation mixer
    animationMixerRef.current?.stopAllAction();
    animationMixerRef.current = null;
    propMotionGroupRef.current = null;
    setHasBakedAnimation(false);

    while (anchorGroup.children.length > 0) {
      const child = anchorGroup.children[0];
      anchorGroup.remove(child);
      disposeObject3D(child);
    }
    rawPropMetricsRef.current = null;

    const loader = new GLTFLoader();
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath("https://www.gstatic.com/draco/versioned/decoders/1.5.7/");
    loader.setDRACOLoader(dracoLoader);

    loader.load(
      modelUrl,
      (gltf) => {
        if (cancelled) {
          disposeObject3D(gltf.scene);
          dracoLoader.dispose();
          return;
        }

        const model = gltf.scene;
        model.traverse((obj) => {
          const mesh = obj as THREE.Mesh;
          if (mesh.isMesh) {
            mesh.castShadow = true;
            mesh.receiveShadow = true;
          }
        });

        const box = new THREE.Box3().setFromObject(model);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        box.getSize(size);
        box.getCenter(center);

        const maxDim = Math.max(size.x, size.y, size.z, 0.001);

        const motionGroup = new THREE.Group();
        motionGroup.name = "fivem-prop-motion";
        motionGroup.add(model);
        anchorGroup.add(motionGroup);
        propMotionGroupRef.current = motionGroup;

        // Play baked Blender / glTF animations automatically if present
        if (gltf.animations && gltf.animations.length > 0) {
          const mixer = new THREE.AnimationMixer(model);
          for (const clip of gltf.animations) {
            mixer.clipAction(clip).play();
          }
          animationMixerRef.current = mixer;
          setHasBakedAnimation(true);
        }

        rawPropMetricsRef.current = {
          maxDim,
          center,
          minY: box.min.y,
          innerModel: model,
        };

        setIsLoading(false);
        dracoLoader.dispose();
      },
      undefined,
      (err) => {
        if (cancelled) return;
        console.warn("FiveMPedPreviewViewer failed to load GLB:", modelUrl, err);
        setLoadError(true);
        setIsLoading(false);
        dracoLoader.dispose();
      }
    );

    return () => {
      cancelled = true;
      dracoLoader.dispose();
    };
  }, [modelUrl]);

  // Apply slot attachment position, scale, offset, and rotation whenever parameters change
  useEffect(() => {
    const anchorGroup = propAnchorRef.current;
    const boneMarker = boneMarkerRef.current;
    if (!anchorGroup) return;

    const anchorPos =
      pedVariant === "female" ? activePreset.femaleAnchor : activePreset.maleAnchor;
    const extra = placement.extraOffset || { x: 0, y: 0, z: 0 };

    const finalX = anchorPos.x + extra.x + offsetCm.x / 100;
    const finalY = anchorPos.y + extra.y + offsetCm.y / 100;
    const finalZ = anchorPos.z + extra.z + offsetCm.z / 100;

    anchorGroup.position.set(finalX, finalY, finalZ);
    anchorGroup.rotation.set(
      THREE.MathUtils.degToRad(activePreset.defaultRotationDeg.x),
      THREE.MathUtils.degToRad(activePreset.defaultRotationDeg.y + rotYDeg),
      THREE.MathUtils.degToRad(activePreset.defaultRotationDeg.z)
    );

    if (boneMarker) {
      boneMarker.visible = showBoneMarker && activePreset.boneId !== 0;
      boneMarker.position.set(anchorPos.x, anchorPos.y, anchorPos.z);
    }

    const metrics = rawPropMetricsRef.current;
    if (metrics) {
      const baseTargetSize =
        placement.slotId === activePreset.id && placement.targetSizeMeters
          ? placement.targetSizeMeters
          : activePreset.defaultTargetSize;
      const targetScale = (baseTargetSize * (scalePct / 100)) / metrics.maxDim;
      metrics.innerModel.scale.setScalar(targetScale);

      const offsetY =
        activePreset.alignY === "bottom"
          ? -metrics.minY * targetScale
          : -metrics.center.y * targetScale;

      metrics.innerModel.position.set(
        -metrics.center.x * targetScale,
        offsetY,
        -metrics.center.z * targetScale
      );
    }
  }, [activePreset, placement, pedVariant, scalePct, offsetCm, rotYDeg, showBoneMarker, isLoading]);

  // Track fullscreen
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(document.fullscreenElement === containerRef.current);
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  const handleToggleFullscreen = () => {
    const el = containerRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      el.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  const handleResetAll = () => {
    setScalePct(100);
    setOffsetCm({ x: 0, y: 0, z: 0 });
    setRotYDeg(0);
    handleFullBodyView();
  };

  const handleSelectSlot = (nextSlot: FiveMAttachSlotId) => {
    setSlotId(nextSlot);
    setOffsetCm({ x: 0, y: 0, z: 0 });
    setRotYDeg(0);
    setScalePct(100);

    const preset = getAttachPresetById(nextSlot);
    const anchor = pedVariant === "female" ? preset.femaleAnchor : preset.maleAnchor;
    if (nextSlot === "ground_side") {
      animateCameraTo({ x: -0.25, y: 1.05, z: 2.4 }, { x: -0.25, y: 0.85, z: 0 });
    } else {
      animateCameraTo(
        {
          x: anchor.x + preset.focusCameraOffset.x,
          y: anchor.y + preset.focusCameraOffset.y,
          z: anchor.z + preset.focusCameraOffset.z,
        },
        { x: anchor.x, y: anchor.y + (preset.alignY === "bottom" ? 0.1 : 0), z: anchor.z }
      );
    }
  };

  const luaSnippet = useMemo(
    () =>
      buildFiveMAttachLuaSnippet({
        modelSlug: productSlug,
        preset: activePreset,
        offsetCm,
        rotationYDeg: rotYDeg,
      }),
    [productSlug, activePreset, offsetCm, rotYDeg]
  );

  const handleCopyLua = () => {
    if (typeof navigator === "undefined" || !navigator.clipboard) return;
    navigator.clipboard.writeText(luaSnippet).then(() => {
      setCopiedLua(true);
      setTimeout(() => setCopiedLua(false), 2000);
    });
  };

  const pedHeightLabel = pedVariant === "female" ? "1.73m" : "1.82m";
  const pedModelCode = pedVariant === "female" ? "mp_f_freemode_01" : "mp_m_freemode_01";

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative w-full h-full min-h-[360px] sm:min-h-[460px] flex flex-col overflow-hidden rounded-card-lg bg-surface-2/80 border border-border select-none [-webkit-touch-callout:none]",
        isFullscreen && "rounded-none bg-bg",
        className
      )}
      onContextMenu={(e) => e.preventDefault()}
    >
      {/* Background Studio Atmosphere */}
      <div className="absolute inset-0 ambient-glow opacity-70 pointer-events-none" />

      {/* Three.js WebGL Mount */}
      <div ref={canvasHostRef} className="relative flex-1 w-full h-full z-[5]" />

      {/* Top-Left: Active FiveM Ped & Bone Telemetry */}
      <div className="absolute top-3 left-3 z-20 flex flex-col gap-1.5 pointer-events-none max-w-[60%]">
        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface/85 backdrop-blur-md border border-accent/35 text-[11px] text-text shadow-lg w-fit">
          <Sparkles className="w-3.5 h-3.5 text-accent shrink-0" />
          <span className="font-semibold truncate">
            {isThai ? "เทียบตัวละคร FiveM" : "FiveM Ped Preview"}
          </span>
          <span className="text-border">•</span>
          <span className="font-mono text-accent">{pedHeightLabel}</span>
        </div>

        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface/75 backdrop-blur-md border border-border text-[10px] font-mono text-text-muted w-fit">
          <span>{pedModelCode}</span>
          {activePreset.boneId !== 0 && (
            <>
              <span className="text-border">|</span>
              <span className="text-sky-300">
                {activePreset.boneName} ({activePreset.boneId})
              </span>
            </>
          )}
        </div>
      </div>

      {/* Top-Right: Ped Gender + Style + Fine-Tune Controls */}
      <div className="absolute top-3 right-3 z-20 flex flex-wrap items-center justify-end gap-1.5">
        {/* Gender Toggle */}
        <div className="inline-flex items-center p-0.5 rounded-full bg-surface/85 backdrop-blur-md border border-border shadow-lg">
          <button
            type="button"
            onClick={() => setPedVariant("male")}
            className={cn(
              "px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors",
              pedVariant === "male"
                ? "bg-accent text-white shadow-glow"
                : "text-text-muted hover:text-text"
            )}
          >
            {isThai ? "ชาย" : "Male"}
          </button>
          <button
            type="button"
            onClick={() => setPedVariant("female")}
            className={cn(
              "px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors",
              pedVariant === "female"
                ? "bg-accent text-white shadow-glow"
                : "text-text-muted hover:text-text"
            )}
          >
            {isThai ? "หญิง" : "Female"}
          </button>
        </div>

        {/* Solid / Hologram X-Ray toggle */}
        <button
          type="button"
          onClick={() =>
            setPedStyle((prev) => (prev === "street" ? "hologram" : "street"))
          }
          title={
            pedStyle === "street"
              ? "เปลี่ยนเป็นโหมด Hologram เพื่อเช็กการจม/ทะลุ"
              : "กลับเป็นตัวละครปกติ"
          }
          className={cn(
            "inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full backdrop-blur-md border text-[11px] font-medium shadow-lg transition-colors",
            pedStyle === "hologram"
              ? "bg-sky-500/20 border-sky-400/50 text-sky-300"
              : "bg-surface/85 border-border text-text-muted hover:text-text"
          )}
        >
          <Eye className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">
            {pedStyle === "hologram" ? "Hologram" : isThai ? "โหมดปกติ" : "Solid"}
          </span>
        </button>

        {/* Fine-Tune Position/Scale Drawer Button */}
        <button
          type="button"
          onClick={() => setShowTunePanel((prev) => !prev)}
          className={cn(
            "inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full backdrop-blur-md border text-[11px] font-semibold shadow-lg transition-colors",
            showTunePanel
              ? "bg-accent text-white border-accent shadow-glow"
              : "bg-surface/85 border-border text-text-muted hover:text-accent hover:border-accent/40"
          )}
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">
            {isThai ? "ปรับตำแหน่ง" : "Fine-Tune"}
          </span>
        </button>
      </div>

      {/* Expandable Fine-Tune Panel (Scale, X/Y/Z Offset, Rotation, Lua Snippet) */}
      {showTunePanel && (
        <div className="absolute top-14 right-3 z-30 w-[265px] max-h-[calc(100%-130px)] overflow-y-auto rounded-2xl bg-surface/95 backdrop-blur-xl border border-accent/35 shadow-glow-lg p-3.5 flex flex-col gap-3 text-xs">
          <div className="flex items-center justify-between border-b border-border pb-2">
            <span className="font-bold text-text flex items-center gap-1.5">
              <SlidersHorizontal className="w-3.5 h-3.5 text-accent" />
              <span>{isThai ? "ปรับตำแหน่ง & ขนาด" : "Offset & Scale"}</span>
            </span>
            <button
              type="button"
              onClick={() => setShowTunePanel(false)}
              className="p-1 rounded-lg text-text-muted hover:text-text hover:bg-surface-2"
              aria-label="ปิดแถบปรับตำแหน่ง"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex flex-col gap-2">
            <label className="flex flex-col gap-1">
              <span className="flex justify-between text-[11px] text-text-muted">
                <span>{isThai ? "ขนาดโมเดล (Scale)" : "Scale"}</span>
                <span className="font-mono text-accent">{scalePct}%</span>
              </span>
              <input
                type="range"
                min={40}
                max={220}
                step={5}
                value={scalePct}
                onChange={(e) => setScalePct(Number(e.target.value))}
                className="accent-accent w-full"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="flex justify-between text-[11px] text-text-muted">
                <span>{isThai ? "ซ้าย / ขวา (X)" : "Offset X"}</span>
                <span className="font-mono text-text">{offsetCm.x} cm</span>
              </span>
              <input
                type="range"
                min={-35}
                max={35}
                step={1}
                value={offsetCm.x}
                onChange={(e) =>
                  setOffsetCm((prev) => ({ ...prev, x: Number(e.target.value) }))
                }
                className="accent-accent w-full"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="flex justify-between text-[11px] text-text-muted">
                <span>{isThai ? "ขึ้น / ลง (Y)" : "Offset Y"}</span>
                <span className="font-mono text-text">{offsetCm.y} cm</span>
              </span>
              <input
                type="range"
                min={-35}
                max={35}
                step={1}
                value={offsetCm.y}
                onChange={(e) =>
                  setOffsetCm((prev) => ({ ...prev, y: Number(e.target.value) }))
                }
                className="accent-accent w-full"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="flex justify-between text-[11px] text-text-muted">
                <span>{isThai ? "หน้า / หลัง (Z)" : "Offset Z"}</span>
                <span className="font-mono text-text">{offsetCm.z} cm</span>
              </span>
              <input
                type="range"
                min={-35}
                max={35}
                step={1}
                value={offsetCm.z}
                onChange={(e) =>
                  setOffsetCm((prev) => ({ ...prev, z: Number(e.target.value) }))
                }
                className="accent-accent w-full"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="flex justify-between text-[11px] text-text-muted">
                <span>{isThai ? "หมุนรอบแกน (Rotate)" : "Rotate Y"}</span>
                <span className="font-mono text-text">{rotYDeg}°</span>
              </span>
              <input
                type="range"
                min={-180}
                max={180}
                step={5}
                value={rotYDeg}
                onChange={(e) => setRotYDeg(Number(e.target.value))}
                className="accent-accent w-full"
              />
            </label>
          </div>

          <div className="flex items-center justify-between pt-1 border-t border-border">
            <label className="inline-flex items-center gap-1.5 text-[11px] text-text-muted cursor-pointer">
              <input
                type="checkbox"
                checked={showBoneMarker}
                onChange={(e) => setShowBoneMarker(e.target.checked)}
                className="accent-accent"
              />
              <span>{isThai ? "แสดงจุดยึดกระดูก" : "Show Bone Point"}</span>
            </label>
            <button
              type="button"
              onClick={handleResetAll}
              className="text-[11px] text-accent hover:underline font-medium"
            >
              {isThai ? "รีเซ็ต" : "Reset"}
            </button>
          </div>

          {/* Copyable FiveM Lua Attach Snippet */}
          <div className="pt-2 border-t border-border flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono uppercase tracking-wider text-text-muted">
                FiveM Lua Offset
              </span>
              <button
                type="button"
                onClick={handleCopyLua}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-surface-2 border border-border text-[10px] text-accent hover:border-accent/50"
              >
                {copiedLua ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                <span>{copiedLua ? "คัดลอกแล้ว" : "คัดลอก Lua"}</span>
              </button>
            </div>
            <pre className="p-2 rounded-lg bg-bg/80 border border-border text-[10px] font-mono text-sky-300 overflow-x-auto whitespace-pre-wrap break-all leading-relaxed">
              {luaSnippet}
            </pre>
          </div>
        </div>
      )}

      {/* Loading Overlay */}
      {isLoading && !loadError && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-surface/70 backdrop-blur-sm pointer-events-none">
          <div className="w-12 h-12 rounded-2xl bg-surface-2 border border-border flex items-center justify-center">
            <Box className="w-6 h-6 text-accent animate-pulse" />
          </div>
          <span className="text-xs text-text-muted font-medium">
            {isThai
              ? "กำลังโหลดตัวละคร FiveM และโมเดล 3D..."
              : isRu
                ? "Загрузка персонажа FiveM и 3D-модели..."
                : "Loading FiveM character & 3D model..."}
          </span>
        </div>
      )}

      {/* Error State */}
      {loadError && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-surface/80 p-6 text-center">
          <User className="w-8 h-8 text-accent" />
          <p className="text-sm font-semibold text-text">
            {isThai ? "ไม่สามารถโหลดไฟล์โมเดล .glb ได้" : "Unable to load 3D .glb model"}
          </p>
          <p className="text-xs text-text-muted max-w-xs">
            {isThai
              ? "ตัวละคร FiveM พร้อมใช้งาน แต่ไม่พบไฟล์โมเดลพรีวิวของสินค้านี้"
              : "The FiveM ped loaded, but this item's preview .glb could not be loaded."}
          </p>
        </div>
      )}

      {/* Watermark Overlay positioned cleanly above slot strip */}
      <Watermark
        overlayOnly
        badgeClassName="bottom-[104px] right-4 sm:bottom-[108px] sm:right-5"
      />

      {/* Bottom Area: Slot Selector Strip + Camera / Action Toolbar */}
      <div className="absolute bottom-3 inset-x-3 z-20 flex flex-col gap-2">
        {/* Locked Bone Badge OR Scrollable FiveM Attachment Slots */}
        {placement.locked ? (
          <div className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-surface/88 backdrop-blur-md border border-accent/35 shadow-lg text-[11px]">
            <div className="inline-flex items-center gap-1.5 text-text font-semibold truncate">
              <Lock className="w-3.5 h-3.5 text-accent shrink-0" />
              <span className="truncate">
                {t.pedViewer.lockedSlotPrefix}{" "}
                {isThai ? activePreset.labelTh : activePreset.labelEn}
              </span>
            </div>
            {(hasBakedAnimation || placement.proceduralMotion) && (
              <button
                type="button"
                onClick={() => setPlayAnimation((prev) => !prev)}
                className={cn(
                  "shrink-0 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg border text-[11px] font-semibold transition-colors",
                  playAnimation
                    ? "bg-accent/20 border-accent/45 text-accent"
                    : "bg-surface-2 border-border text-text-muted hover:text-text"
                )}
              >
                {playAnimation ? (
                  <Pause className="w-3 h-3" />
                ) : (
                  <Play className="w-3 h-3" />
                )}
                <span>{playAnimation ? t.pedViewer.animationOn : t.pedViewer.animationOff}</span>
              </button>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 [&::-webkit-scrollbar]:hidden [scrollbar-width:none]">
            <div className="inline-flex items-center gap-1 px-2 py-1 rounded-xl bg-surface/85 backdrop-blur-md border border-border shadow-lg">
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-text-muted px-1.5 shrink-0">
                <Crosshair className="w-3 h-3 text-accent" />
                <span className="hidden sm:inline">{isThai ? "ตำแหน่งติด:" : "Slot:"}</span>
              </span>
              {FIVEM_ATTACH_PRESETS.map((preset) => {
                const active = preset.id === slotId;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectSlot(preset.id)}
                    title={`${isThai ? preset.labelTh : preset.labelEn} (${preset.boneName})`}
                    className={cn(
                      "px-2.5 py-1 rounded-lg text-[11px] font-medium whitespace-nowrap transition-colors",
                      active
                        ? "bg-accent text-white shadow-glow"
                        : "bg-surface-2/80 text-text-muted hover:text-text hover:bg-surface-2"
                    )}
                  >
                    {isThai ? preset.shortTh : preset.shortEn}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Camera Quick Views + Utility Controls */}
        <div
          className={cn(
            "flex items-center justify-between gap-2 px-3 py-1.5 rounded-2xl bg-surface/88 backdrop-blur-md border border-border text-xs text-text-muted shadow-lg",
            compact && "py-1.5"
          )}
        >
          <div className="flex items-center gap-1 overflow-x-auto">
            <button
              type="button"
              onClick={handleFocusSlot}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-accent/15 hover:bg-accent/25 border border-accent/35 text-accent text-[11px] font-semibold whitespace-nowrap transition-colors"
            >
              <Focus className="w-3.5 h-3.5" />
              <span>{isThai ? "ซูมจุดติด" : isRu ? "Фокус" : "Focus Slot"}</span>
            </button>
            <button
              type="button"
              onClick={handleFullBodyView}
              className="px-2.5 py-1 rounded-lg bg-surface-2 hover:bg-surface border border-border text-[11px] font-medium text-text-muted hover:text-text whitespace-nowrap transition-colors"
            >
              {isThai ? "ทั้งตัว" : isRu ? "В полный рост" : "Full Body"}
            </button>
            <button
              type="button"
              onClick={() => handleCameraPreset("front")}
              className="hidden sm:inline-block px-2 py-1 rounded-lg bg-surface-2 hover:bg-surface border border-border text-[11px] text-text-muted hover:text-text transition-colors"
            >
              {isThai ? "หน้า" : isRu ? "Спереди" : "Front"}
            </button>
            <button
              type="button"
              onClick={() => handleCameraPreset("side")}
              className="hidden sm:inline-block px-2 py-1 rounded-lg bg-surface-2 hover:bg-surface border border-border text-[11px] text-text-muted hover:text-text transition-colors"
            >
              {isThai ? "ข้าง" : isRu ? "Сбоку" : "Side"}
            </button>
            <button
              type="button"
              onClick={() => handleCameraPreset("back")}
              className="hidden sm:inline-block px-2 py-1 rounded-lg bg-surface-2 hover:bg-surface border border-border text-[11px] text-text-muted hover:text-text transition-colors"
            >
              {isThai ? "หลัง" : isRu ? "Сзади" : "Back"}
            </button>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setAutoRotate((prev) => !prev)}
              title={autoRotate ? "หยุดหมุนอัตโนมัติ" : "เปิดหมุนอัตโนมัติ"}
              aria-label={autoRotate ? "Pause auto-rotate" : "Enable auto-rotate"}
              aria-pressed={autoRotate}
              className={cn(
                "p-1.5 rounded-lg border transition-colors",
                autoRotate
                  ? "bg-accent/20 border-accent/40 text-accent"
                  : "bg-surface-2 border-border text-text-muted hover:text-text"
              )}
            >
              <RotateCw className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={handleResetAll}
              title="รีเซ็ตมุมกล้องและตำแหน่ง"
              aria-label="Reset camera and offset"
              className="p-1.5 rounded-lg bg-surface-2 border border-border text-text-muted hover:text-text hover:border-accent/40 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={handleToggleFullscreen}
              title={isFullscreen ? "ออกจากเต็มจอ" : "ดูเต็มจอ"}
              aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
              className="p-1.5 rounded-lg bg-surface-2 border border-border text-text-muted hover:text-text hover:border-accent/40 transition-colors"
            >
              {isFullscreen ? (
                <Minimize2 className="w-3.5 h-3.5" />
              ) : (
                <Maximize2 className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
