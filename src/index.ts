import {
  AssetManifest,
  AssetType,
  Mesh,
  MeshBasicMaterial,
  TorusGeometry,
  SessionMode,
  AssetManager,
  World,
  RayInteractable,
  OneHandGrabbable,
  DistanceGrabbable,
  PhysicsBody,
  PhysicsShape,
  PhysicsState,
  PhysicsShapeType,
  BoxGeometry,
  SphereGeometry,
  PhysicsManipulation,
} from "@iwsdk/core";

import { EnvironmentType, LocomotionEnvironment } from "@iwsdk/core";


const assets: AssetManifest = {
/*   chimeSound: {
    url: "/audio/chime.mp3",
    type: AssetType.Audio,
    priority: "background",
  },
  webxr: {
    url: "/textures/webxr.png",
    type: AssetType.Texture,
    priority: "critical",
  }, */
  plant: {
    url: "./gltf/plantSansevieria/plantSansevieria.gltf",
    type: AssetType.GLTF,
    priority: "critical",
  },
  environmentDesk: {
    url: "./gltf/color_boss/scene.gltf",
    type: AssetType.GLTF,
    priority: "critical",
  },
};

World.create(document.getElementById("scene-container") as HTMLDivElement, {
  assets,
  xr: {
    sessionMode: SessionMode.ImmersiveVR,
    offer: "always",
    // Optional structured features; layers/local-floor are offered by default
    features: { handTracking: true, layers: true },
  },
  features: {
    locomotion: { useWorker: true },
    grabbing: { useHandPinchForGrab: true },
    physics: true,
  },
}).then((world) => {
  const { camera } = world;
  camera.position.set(0, 1.5, 5);

  // Визуальное окружение — без LocomotionEnvironment
  const { scene: envMesh } = AssetManager.getGLTF("environmentDesk")!;
  envMesh.position.set(0, -0.1, 0);
  envMesh.scale.setScalar(0.2);
  world.createTransformEntity(envMesh);

  // Растение
  const { scene: plantMesh } = AssetManager.getGLTF("plant")!;
  plantMesh.position.set(-1, 0.5, 2.9);
  world.createTransformEntity(plantMesh)
  .addComponent(RayInteractable)
  .addComponent(DistanceGrabbable)
  .addComponent(PhysicsShape, {
  shape: PhysicsShapeType.ConvexHull,
  density: 1.0,
  friction: 0.8,
})
 .addComponent(PhysicsBody, {
  state: PhysicsState.Dynamic,
  linearDamping: 0.4,
  angularDamping: 0.8,
 });

  // Мяч
  const ball = new SphereGeometry(0.15);
  const ballMesh = new Mesh(
    ball,
    new MeshBasicMaterial({ color: '#cc9600' })
  );
  ballMesh.position.set(-1, 0.5, -2.9);

  world
    .createTransformEntity(ballMesh)
    .addComponent(RayInteractable)
    .addComponent(DistanceGrabbable)
    .addComponent(PhysicsShape, {
      shape: PhysicsShapeType.Sphere,
      dimensions: [0.15, 0, 0], // радиус
      density: 0.7,
      friction: 0.8,
      restitution: 0.8,
    })
    .addComponent(PhysicsBody, {
      state: PhysicsState.Dynamic,
      linearDamping: 0.1,
      angularDamping: 0.2,
    });

  // Стена
  const wall = new BoxGeometry(1, 5, 3);
  const wallMesh = new Mesh(
    wall,
    new MeshBasicMaterial({ color: '#000000' })
  );
  wallMesh.position.set(2.5, 2.5, 2);

  world
    .createTransformEntity(wallMesh)
    .addComponent(PhysicsShape, {
      shape: PhysicsShapeType.Box,
      dimensions: [1, 5, 3],
      friction: 0.8,
      restitution: 0.1,
    })
    .addComponent(PhysicsBody, {
      state: PhysicsState.Static,
    })
    .addComponent(LocomotionEnvironment, {
    type: EnvironmentType.STATIC,
  });

  // Тор на стене
  const hoopGeo = new TorusGeometry(0.35, 0.03, 16, 64);
  const hoopMesh = new Mesh(
    hoopGeo,
    new MeshBasicMaterial({ color: '#ff6600' })
  );
  hoopMesh.rotation.x = Math.PI / 2;

  // ставим рядом со стеной
  hoopMesh.position.set(1.62, 2.2, 2);

  world
    .createTransformEntity(hoopMesh)
    .addComponent(PhysicsShape, {
      shape: PhysicsShapeType.TriMesh,
      friction: 0.8,
      restitution: 0.2,
    })
    .addComponent(PhysicsBody, {
      state: PhysicsState.Static,
    })
    .addComponent(LocomotionEnvironment, {
      type: EnvironmentType.STATIC,
    });


  // Невидимая плоскость-пол для локомоции
  const floorGeo = new BoxGeometry(10, 0.2, 10);
  const floorMesh = new Mesh(floorGeo, new MeshBasicMaterial({ visible: false }));
  floorMesh.position.set(0, 0.1, 0); // та же высота

  world
    .createTransformEntity(floorMesh)
    .addComponent(PhysicsShape, {
      shape: PhysicsShapeType.Box,
      dimensions: [10, 0.12, 10]
    })
    .addComponent(PhysicsBody, {
      state: PhysicsState.Static,
    })
    .addComponent(LocomotionEnvironment, { type: EnvironmentType.STATIC });
});

