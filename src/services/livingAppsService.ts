// AUTOMATICALLY GENERATED SERVICE
import { APP_IDS } from '@/types/app';
import type { Bestellungen, Bestellpositionen, Auftragsbestaetigungen, ExtrahiertePositionen, Abgleichergebnisse, Abgleichsprozess } from '@/types/app';

// Base Configuration
const API_BASE_URL = 'https://my.living-apps.de/rest';

// --- HELPER FUNCTIONS ---
export function extractRecordId(url: string | null | undefined): string | null {
  if (!url) return null;
  // Extrahiere die letzten 24 Hex-Zeichen mit Regex
  const match = url.match(/([a-f0-9]{24})$/i);
  return match ? match[1] : null;
}

export function createRecordUrl(appId: string, recordId: string): string {
  return `https://my.living-apps.de/rest/apps/${appId}/records/${recordId}`;
}

async function callApi(method: string, endpoint: string, data?: any) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',  // Nutze Session Cookies für Auth
    body: data ? JSON.stringify(data) : undefined
  });
  if (!response.ok) throw new Error(await response.text());
  // DELETE returns often empty body or simple status
  if (method === 'DELETE') return true;
  return response.json();
}

export class LivingAppsService {
  // --- BESTELLUNGEN ---
  static async getBestellungen(): Promise<Bestellungen[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.BESTELLUNGEN}/records`);
    return Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    }));
  }
  static async getBestellungenEntry(id: string): Promise<Bestellungen | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.BESTELLUNGEN}/records/${id}`);
    return { record_id: data.id, ...data };
  }
  static async createBestellungenEntry(fields: Bestellungen['fields']) {
    return callApi('POST', `/apps/${APP_IDS.BESTELLUNGEN}/records`, { fields });
  }
  static async updateBestellungenEntry(id: string, fields: Partial<Bestellungen['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.BESTELLUNGEN}/records/${id}`, { fields });
  }
  static async deleteBestellungenEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.BESTELLUNGEN}/records/${id}`);
  }

  // --- BESTELLPOSITIONEN ---
  static async getBestellpositionen(): Promise<Bestellpositionen[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.BESTELLPOSITIONEN}/records`);
    return Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    }));
  }
  static async getBestellpositionenEntry(id: string): Promise<Bestellpositionen | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.BESTELLPOSITIONEN}/records/${id}`);
    return { record_id: data.id, ...data };
  }
  static async createBestellpositionenEntry(fields: Bestellpositionen['fields']) {
    return callApi('POST', `/apps/${APP_IDS.BESTELLPOSITIONEN}/records`, { fields });
  }
  static async updateBestellpositionenEntry(id: string, fields: Partial<Bestellpositionen['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.BESTELLPOSITIONEN}/records/${id}`, { fields });
  }
  static async deleteBestellpositionenEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.BESTELLPOSITIONEN}/records/${id}`);
  }

  // --- AUFTRAGSBESTAETIGUNGEN ---
  static async getAuftragsbestaetigungen(): Promise<Auftragsbestaetigungen[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.AUFTRAGSBESTAETIGUNGEN}/records`);
    return Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    }));
  }
  static async getAuftragsbestaetigungenEntry(id: string): Promise<Auftragsbestaetigungen | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.AUFTRAGSBESTAETIGUNGEN}/records/${id}`);
    return { record_id: data.id, ...data };
  }
  static async createAuftragsbestaetigungenEntry(fields: Auftragsbestaetigungen['fields']) {
    return callApi('POST', `/apps/${APP_IDS.AUFTRAGSBESTAETIGUNGEN}/records`, { fields });
  }
  static async updateAuftragsbestaetigungenEntry(id: string, fields: Partial<Auftragsbestaetigungen['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.AUFTRAGSBESTAETIGUNGEN}/records/${id}`, { fields });
  }
  static async deleteAuftragsbestaetigungenEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.AUFTRAGSBESTAETIGUNGEN}/records/${id}`);
  }

  // --- EXTRAHIERTE_POSITIONEN ---
  static async getExtrahiertePositionen(): Promise<ExtrahiertePositionen[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.EXTRAHIERTE_POSITIONEN}/records`);
    return Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    }));
  }
  static async getExtrahiertePositionenEntry(id: string): Promise<ExtrahiertePositionen | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.EXTRAHIERTE_POSITIONEN}/records/${id}`);
    return { record_id: data.id, ...data };
  }
  static async createExtrahiertePositionenEntry(fields: ExtrahiertePositionen['fields']) {
    return callApi('POST', `/apps/${APP_IDS.EXTRAHIERTE_POSITIONEN}/records`, { fields });
  }
  static async updateExtrahiertePositionenEntry(id: string, fields: Partial<ExtrahiertePositionen['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.EXTRAHIERTE_POSITIONEN}/records/${id}`, { fields });
  }
  static async deleteExtrahiertePositionenEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.EXTRAHIERTE_POSITIONEN}/records/${id}`);
  }

  // --- ABGLEICHERGEBNISSE ---
  static async getAbgleichergebnisse(): Promise<Abgleichergebnisse[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.ABGLEICHERGEBNISSE}/records`);
    return Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    }));
  }
  static async getAbgleichergebnisseEntry(id: string): Promise<Abgleichergebnisse | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.ABGLEICHERGEBNISSE}/records/${id}`);
    return { record_id: data.id, ...data };
  }
  static async createAbgleichergebnisseEntry(fields: Abgleichergebnisse['fields']) {
    return callApi('POST', `/apps/${APP_IDS.ABGLEICHERGEBNISSE}/records`, { fields });
  }
  static async updateAbgleichergebnisseEntry(id: string, fields: Partial<Abgleichergebnisse['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.ABGLEICHERGEBNISSE}/records/${id}`, { fields });
  }
  static async deleteAbgleichergebnisseEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.ABGLEICHERGEBNISSE}/records/${id}`);
  }

  // --- ABGLEICHSPROZESS ---
  static async getAbgleichsprozess(): Promise<Abgleichsprozess[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.ABGLEICHSPROZESS}/records`);
    return Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    }));
  }
  static async getAbgleichsprozes(id: string): Promise<Abgleichsprozess | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.ABGLEICHSPROZESS}/records/${id}`);
    return { record_id: data.id, ...data };
  }
  static async createAbgleichsprozes(fields: Abgleichsprozess['fields']) {
    return callApi('POST', `/apps/${APP_IDS.ABGLEICHSPROZESS}/records`, { fields });
  }
  static async updateAbgleichsprozes(id: string, fields: Partial<Abgleichsprozess['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.ABGLEICHSPROZESS}/records/${id}`, { fields });
  }
  static async deleteAbgleichsprozes(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.ABGLEICHSPROZESS}/records/${id}`);
  }

}