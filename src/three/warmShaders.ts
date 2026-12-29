import * as THREE from 'three';

export interface WarmJob { scene: THREE.Scene; camera: THREE.Camera; /** where the scene is drawn: a target and the screen need different programs */ target: THREE.WebGLRenderTarget | null; /** put the materials in the state they are drawn in */ before?: () => void }

/**
 * Builds every shader program a scene will need, off the main thread, and resolves once they are ready to use.
 *
 * three's own `compileAsync` only covers the state a material is in at that moment. The same material needs another
 * program when it is drawn into a target instead of the screen, or see-through instead of solid; those were built at
 * their first use, in the middle of an animation, and froze the page for over a second each.
 */
export async function warmShaders(renderer: THREE.WebGLRenderer, jobs: WarmJob[]): Promise<void> {
  // the info logs are read synchronously, which waits for the compiler: only useful while developing
  renderer.debug.checkShaderErrors = import.meta.env.DEV;
  const programs = new Set<{ isReady(): boolean }>();
  const previous = renderer.getRenderTarget();
  for (const { scene, camera, target, before } of jobs) {
    before?.();
    renderer.setRenderTarget(target);
    renderer.compile(scene, camera).forEach((material) => {
      const { currentProgram } = renderer.properties.get(material) as { currentProgram?: { isReady(): boolean } };
      if (currentProgram) programs.add(currentProgram);
    });
  }
  renderer.setRenderTarget(previous);
  const until = performance.now() + 8000;   // never wait for ever: whatever is missing is then built at first use
  while (performance.now() < until && !renderer.getContext().isContextLost()) {
    programs.forEach((program) => { if (program.isReady()) programs.delete(program); });
    if (!programs.size) return;
    await new Promise((next) => setTimeout(next, 16));
  }
}
