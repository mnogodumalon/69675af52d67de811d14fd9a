// AUTOMATICALLY GENERATED TYPES - DO NOT EDIT

export interface Bestellungen {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    lieferant?: string;
    projektnummer?: string;
    bestelldatum?: string; // Format: YYYY-MM-DD oder ISO String
    status?: 'erfasst' | 'bestaetigt' | 'in_bearbeitung' | 'teilweise_geliefert' | 'vollstaendig_geliefert' | 'abgeschlossen' | 'storniert';
    bestellnummer?: string;
    bemerkungen?: string;
  };
}

export interface Bestellpositionen {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    bestellung?: string; // applookup -> URL zu 'Bestellungen' Record
    positionsnummer?: number;
    artikelnummer?: string;
    artikelbezeichnung?: string;
    menge?: number;
    einheit?: 'stueck' | 'kg' | 'meter' | 'liter' | 'packung' | 'karton' | 'palette';
    einzelpreis?: number;
    preiseinheit?: 'pro_stueck' | 'pro_10_stueck' | 'pro_100_stueck' | 'pro_kg' | 'pro_meter' | 'pro_liter';
    liefertermin?: string; // Format: YYYY-MM-DD oder ISO String
  };
}

export interface Auftragsbestaetigungen {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    bestellung?: string; // applookup -> URL zu 'Bestellungen' Record
    pdf_dokument?: string;
    upload_datum?: string; // Format: YYYY-MM-DD oder ISO String
    lieferant_ab?: string;
    ab_nummer?: string;
    ab_datum?: string; // Format: YYYY-MM-DD oder ISO String
    verarbeitungsstatus?: 'hochgeladen' | 'ocr_laeuft' | 'extrahiert' | 'abgeglichen' | 'geprueft' | 'freigegeben' | 'fehler';
  };
}

export interface ExtrahiertePositionen {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    auftragsbestaetigung?: string; // applookup -> URL zu 'Auftragsbestaetigungen' Record
    positionsnummer_ext?: number;
    artikelnummer_roh?: string;
    artikelnummer_normalisiert?: string;
    artikelbeschreibung_ext?: string;
    menge_ext?: number;
    einheit_ext?: string;
    einzelpreis_ext?: number;
    preiseinheit_ext?: string;
    liefertermin_ext?: string; // Format: YYYY-MM-DD oder ISO String
    extraktionsqualitaet?: 'hoch' | 'mittel' | 'niedrig' | 'manuell_korrigiert';
    validierungsstatus?: 'validiert' | 'fehler' | 'manuelle_pruefung';
  };
}

export interface Abgleichergebnisse {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    bestellposition?: string; // applookup -> URL zu 'Bestellpositionen' Record
    extrahierte_position?: string; // applookup -> URL zu 'ExtrahiertePositionen' Record
    abgleichstatus?: 'ok' | 'mengenabweichung' | 'preisabweichung' | 'lieferterminabweichung' | 'mehrfachabweichung' | 'position_fehlt_ab' | 'zusaetzliche_position_ab' | 'artikel_nicht_zuordenbar';
    mengenabweichung_absolut?: number;
    mengenabweichung_prozent?: number;
    preisabweichung_absolut?: number;
    preisabweichung_prozent?: number;
    liefertermin_differenz_tage?: number;
    abweichung_kritisch?: boolean;
    kommentar?: string;
    bearbeiter?: string;
    pruefungsdatum?: string; // Format: YYYY-MM-DD oder ISO String
    freigabestatus?: 'offen' | 'in_pruefung' | 'akzeptiert' | 'rueckfrage' | 'abgelehnt' | 'freigegeben';
  };
}

export interface Abgleichsprozess {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    bestellung?: string; // applookup -> URL zu 'Bestellungen' Record
    pdf_upload?: string;
    upload_zeitpunkt?: string; // Format: YYYY-MM-DD oder ISO String
    automatischer_abgleich?: boolean;
    toleranz_menge_prozent?: number;
    toleranz_preis_prozent?: number;
    toleranz_liefertermin_tage?: number;
    bearbeiter_name?: string;
    bemerkungen_prozess?: string;
  };
}

export const APP_IDS = {
  BESTELLUNGEN: '69675ac5bada02c87ee882c2',
  BESTELLPOSITIONEN: '69675acc8dbe5955e49fcde0',
  AUFTRAGSBESTAETIGUNGEN: '69675acd70755bedd65b4358',
  EXTRAHIERTE_POSITIONEN: '69675acd41ac29d1ce772835',
  ABGLEICHERGEBNISSE: '69675ace96395e535fb05f27',
  ABGLEICHSPROZESS: '69675acfc4148645edf5884f',
} as const;

// Helper Types for creating new records
export type CreateBestellungen = Bestellungen['fields'];
export type CreateBestellpositionen = Bestellpositionen['fields'];
export type CreateAuftragsbestaetigungen = Auftragsbestaetigungen['fields'];
export type CreateExtrahiertePositionen = ExtrahiertePositionen['fields'];
export type CreateAbgleichergebnisse = Abgleichergebnisse['fields'];
export type CreateAbgleichsprozess = Abgleichsprozess['fields'];