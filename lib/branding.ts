// Bump only when publishing an installation icon revision. Keep the manifest ID stable.
export const installationIconRevision='symbol-20261211';
export function installationIcon(file:string){return `/branding/${file}?v=${installationIconRevision}`}
