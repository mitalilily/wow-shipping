let boot:Promise<void>|undefined;

/** One recovered animation owner; React owns the stable section structure. */
export function startHomepage():Promise<void> {
  if(boot)return boot;
  boot=(async()=>{
    if(document.fonts)await document.fonts.ready;
    const runtimeURL='/assets/wow-runtime/main.js?rev=freight-handoff-20261209';
    await import(/* @vite-ignore */ runtimeURL);
  })().catch((error:unknown)=>{
    window.__UC_BOOT_ERROR__=String(error);
    console.error('Homepage runtime initialization failed',error);
    throw error;
  });
  return boot;
}

export function stopHomepage() {
  window.__UC_RECONSTRUCTION__?.destroy();
}
