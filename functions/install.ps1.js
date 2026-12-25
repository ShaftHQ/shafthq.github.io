/**
 * Cloudflare Pages Edge Function: GET/HEAD https://docs.automatest.org/install.ps1
 * PowerShell compatibility shim proxying AutomatestHQ/chaos-engine main/install.ps1.
 */
import { handleInstallRequest } from './install.js';

const UPSTREAM_INSTALL_PS1_URL = 'https://raw.githubusercontent.com/AutomatestHQ/chaos-engine/main/install.ps1';

export async function onRequest(context) {
  return handleInstallRequest(context.request, UPSTREAM_INSTALL_PS1_URL);
}

export async function onRequestGet(context) {
  return handleInstallRequest(context.request, UPSTREAM_INSTALL_PS1_URL);
}

export async function onRequestHead(context) {
  return handleInstallRequest(context.request, UPSTREAM_INSTALL_PS1_URL);
}
