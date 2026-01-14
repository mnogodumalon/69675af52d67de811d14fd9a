import { useState, useEffect } from 'react';
import { LivingAppsService, extractRecordId } from '@/services/livingAppsService';
import type { Bestellungen, Auftragsbestaetigungen, Abgleichergebnisse, Bestellpositionen } from '@/types/app';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  AlertCircle,
  CheckCircle,
  Clock,
  FileText,
  TrendingUp,
  TrendingDown,
  Package,
  AlertTriangle,
  Upload
} from 'lucide-react';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';

interface DashboardStats {
  totalBestellungen: number;
  offeneBestellungen: number;
  totalAbgleiche: number;
  kritischeAbweichungen: number;
  abweichungenOffen: number;
  auftragsbestaetigungenHochgeladen: number;
}

interface AbweichungDetail {
  record_id: string;
  bestellnummer?: string;
  artikelbezeichnung?: string;
  abgleichstatus?: string;
  mengenabweichung?: number;
  preisabweichung?: number;
  lieferterminDifferenz?: number;
  kritisch: boolean;
  freigabestatus?: string;
}

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalBestellungen: 0,
    offeneBestellungen: 0,
    totalAbgleiche: 0,
    kritischeAbweichungen: 0,
    abweichungenOffen: 0,
    auftragsbestaetigungenHochgeladen: 0,
  });

  const [kritischeAbweichungen, setKritischeAbweichungen] = useState<AbweichungDetail[]>([]);
  const [recenteABs, setRecenteABs] = useState<Auftragsbestaetigungen[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadDashboardData();
  }, []);

  async function loadDashboardData() {
    try {
      setLoading(true);
      setError(null);

      // Alle Daten parallel laden
      const [
        bestellungen,
        auftragsbestaetigungen,
        abgleichergebnisse,
        bestellpositionen
      ] = await Promise.all([
        LivingAppsService.getBestellungen(),
        LivingAppsService.getAuftragsbestaetigungen(),
        LivingAppsService.getAbgleichergebnisse(),
        LivingAppsService.getBestellpositionen()
      ]);

      // Stats berechnen
      const offeneBestellungen = bestellungen.filter(b =>
        b.fields.status && ['erfasst', 'bestaetigt', 'in_bearbeitung', 'teilweise_geliefert'].includes(b.fields.status)
      ).length;

      const kritischeCount = abgleichergebnisse.filter(a => a.fields.abweichung_kritisch === true).length;

      const offeneAbweichungen = abgleichergebnisse.filter(a =>
        a.fields.freigabestatus && ['offen', 'in_pruefung', 'rueckfrage'].includes(a.fields.freigabestatus)
      ).length;

      setStats({
        totalBestellungen: bestellungen.length,
        offeneBestellungen,
        totalAbgleiche: abgleichergebnisse.length,
        kritischeAbweichungen: kritischeCount,
        abweichungenOffen: offeneAbweichungen,
        auftragsbestaetigungenHochgeladen: auftragsbestaetigungen.length,
      });

      // Kritische Abweichungen mit Details
      const kritischeDetails: AbweichungDetail[] = [];

      for (const abgleich of abgleichergebnisse) {
        if (abgleich.fields.abweichung_kritisch === true) {
          // Bestellposition finden
          const bestellpositionId = extractRecordId(abgleich.fields.bestellposition);
          const bestellposition = bestellpositionId
            ? bestellpositionen.find(bp => bp.record_id === bestellpositionId)
            : undefined;

          // Bestellung finden
          let bestellnummer: string | undefined;
          if (bestellposition) {
            const bestellungId = extractRecordId(bestellposition.fields.bestellung);
            const bestellung = bestellungId
              ? bestellungen.find(b => b.record_id === bestellungId)
              : undefined;
            bestellnummer = bestellung?.fields.bestellnummer;
          }

          kritischeDetails.push({
            record_id: abgleich.record_id,
            bestellnummer,
            artikelbezeichnung: bestellposition?.fields.artikelbezeichnung,
            abgleichstatus: abgleich.fields.abgleichstatus,
            mengenabweichung: abgleich.fields.mengenabweichung_prozent,
            preisabweichung: abgleich.fields.preisabweichung_prozent,
            lieferterminDifferenz: abgleich.fields.liefertermin_differenz_tage,
            kritisch: true,
            freigabestatus: abgleich.fields.freigabestatus,
          });
        }
      }

      setKritischeAbweichungen(kritischeDetails);

      // Letzte 5 hochgeladene ABs
      const sortierteABs = [...auftragsbestaetigungen]
        .sort((a, b) => {
          const dateA = a.fields.upload_datum || a.createdat;
          const dateB = b.fields.upload_datum || b.createdat;
          return new Date(dateB).getTime() - new Date(dateA).getTime();
        })
        .slice(0, 5);

      setRecenteABs(sortierteABs);

    } catch (err) {
      console.error('Fehler beim Laden der Dashboard-Daten:', err);
      setError(err instanceof Error ? err.message : 'Unbekannter Fehler beim Laden der Daten');
    } finally {
      setLoading(false);
    }
  }

  // Helper Funktionen für UI
  function getAbgleichStatusBadge(status?: string) {
    if (!status) return <Badge variant="secondary">Unbekannt</Badge>;

    const statusConfig: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline', icon: any }> = {
      'ok': { variant: 'default', icon: CheckCircle },
      'mengenabweichung': { variant: 'destructive', icon: AlertCircle },
      'preisabweichung': { variant: 'destructive', icon: AlertCircle },
      'lieferterminabweichung': { variant: 'destructive', icon: Clock },
      'mehrfachabweichung': { variant: 'destructive', icon: AlertTriangle },
      'position_fehlt_ab': { variant: 'destructive', icon: AlertCircle },
      'zusaetzliche_position_ab': { variant: 'outline', icon: AlertCircle },
      'artikel_nicht_zuordenbar': { variant: 'destructive', icon: AlertTriangle },
    };

    const config = statusConfig[status] || { variant: 'secondary' as const, icon: AlertCircle };
    const Icon = config.icon;

    return (
      <Badge variant={config.variant} className="flex items-center gap-1">
        <Icon className="h-3 w-3" />
        {getAbgleichStatusLabel(status)}
      </Badge>
    );
  }

  function getAbgleichStatusLabel(status: string): string {
    const labels: Record<string, string> = {
      'ok': 'OK',
      'mengenabweichung': 'Mengenabweichung',
      'preisabweichung': 'Preisabweichung',
      'lieferterminabweichung': 'Liefertermin-Abweichung',
      'mehrfachabweichung': 'Mehrfachabweichung',
      'position_fehlt_ab': 'Position fehlt',
      'zusaetzliche_position_ab': 'Zusätzliche Position',
      'artikel_nicht_zuordenbar': 'Nicht zuordenbar',
    };
    return labels[status] || status;
  }

  function getFreigabestatusBadge(status?: string) {
    if (!status) return <Badge variant="secondary">Offen</Badge>;

    const statusConfig: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
      'offen': 'secondary',
      'in_pruefung': 'outline',
      'akzeptiert': 'default',
      'rueckfrage': 'destructive',
      'abgelehnt': 'destructive',
      'freigegeben': 'default',
    };

    const labels: Record<string, string> = {
      'offen': 'Offen',
      'in_pruefung': 'In Prüfung',
      'akzeptiert': 'Akzeptiert',
      'rueckfrage': 'Rückfrage',
      'abgelehnt': 'Abgelehnt',
      'freigegeben': 'Freigegeben',
    };

    return <Badge variant={statusConfig[status] || 'secondary'}>{labels[status] || status}</Badge>;
  }

  function getVerarbeitungsstatusBadge(status?: string) {
    if (!status) return <Badge variant="secondary">Unbekannt</Badge>;

    const labels: Record<string, string> = {
      'hochgeladen': 'Hochgeladen',
      'ocr_laeuft': 'OCR läuft',
      'extrahiert': 'Extrahiert',
      'abgeglichen': 'Abgeglichen',
      'geprueft': 'Geprüft',
      'freigegeben': 'Freigegeben',
      'fehler': 'Fehler',
    };

    const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
      'hochgeladen': 'secondary',
      'ocr_laeuft': 'outline',
      'extrahiert': 'outline',
      'abgeglichen': 'default',
      'geprueft': 'default',
      'freigegeben': 'default',
      'fehler': 'destructive',
    };

    return <Badge variant={variants[status] || 'secondary'}>{labels[status] || status}</Badge>;
  }

  function formatDate(dateStr?: string): string {
    if (!dateStr) return '-';
    try {
      return format(new Date(dateStr), 'dd.MM.yyyy', { locale: de });
    } catch {
      return dateStr;
    }
  }

  // Loading State
  if (loading) {
    return (
      <div className="min-h-screen bg-background p-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-center h-64">
            <div className="flex flex-col items-center gap-4">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
              <p className="text-muted-foreground">Dashboard wird geladen...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Error State
  if (error) {
    return (
      <div className="min-h-screen bg-background p-8">
        <div className="max-w-7xl mx-auto">
          <Card className="border-destructive">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-destructive">
                <AlertCircle className="h-5 w-5" />
                Fehler beim Laden des Dashboards
              </CardTitle>
              <CardDescription>{error}</CardDescription>
            </CardHeader>
            <CardContent>
              <Button onClick={loadDashboardData}>Erneut versuchen</Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Main Dashboard
  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
              Auftragsbestätigungs-Abgleich
            </h1>
            <p className="text-muted-foreground mt-1">
              Überwachung und Kontrolle von Bestellungen und Auftragsbestätigungen
            </p>
          </div>
          <Button size="lg" onClick={loadDashboardData} className="gap-2">
            <Upload className="h-4 w-4" />
            Aktualisieren
          </Button>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">

          {/* Bestellungen */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Bestellungen gesamt</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalBestellungen}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {stats.offeneBestellungen} offen
              </p>
            </CardContent>
          </Card>

          {/* Auftragsbestätigungen */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Auftragsbestätigungen</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.auftragsbestaetigungenHochgeladen}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Hochgeladen und verarbeitet
              </p>
            </CardContent>
          </Card>

          {/* Abgleiche */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Abgleichergebnisse</CardTitle>
              <CheckCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalAbgleiche}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Durchgeführte Abgleiche
              </p>
            </CardContent>
          </Card>

          {/* Kritische Abweichungen */}
          <Card className="border-destructive">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Kritische Abweichungen</CardTitle>
              <AlertTriangle className="h-4 w-4 text-destructive" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-destructive">{stats.kritischeAbweichungen}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Benötigen sofortige Prüfung
              </p>
            </CardContent>
          </Card>

          {/* Offene Abweichungen */}
          <Card className="border-orange-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Offene Abweichungen</CardTitle>
              <Clock className="h-4 w-4 text-orange-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-500">{stats.abweichungenOffen}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Warten auf Freigabe
              </p>
            </CardContent>
          </Card>

          {/* Abweichungsrate */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Abweichungsrate</CardTitle>
              {stats.kritischeAbweichungen > 0 ? (
                <TrendingUp className="h-4 w-4 text-destructive" />
              ) : (
                <TrendingDown className="h-4 w-4 text-green-500" />
              )}
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {stats.totalAbgleiche > 0
                  ? `${((stats.kritischeAbweichungen / stats.totalAbgleiche) * 100).toFixed(1)}%`
                  : '0%'
                }
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Kritische von gesamt
              </p>
            </CardContent>
          </Card>

        </div>

        {/* Kritische Abweichungen */}
        {kritischeAbweichungen.length > 0 && (
          <Card className="border-destructive">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-destructive" />
                Kritische Abweichungen
              </CardTitle>
              <CardDescription>
                Diese Abweichungen benötigen sofortige Aufmerksamkeit
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {kritischeAbweichungen.map((abweichung) => (
                  <div
                    key={abweichung.record_id}
                    className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-4 border rounded-lg bg-destructive/5"
                  >
                    <div className="space-y-2 flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold">
                          {abweichung.bestellnummer || 'Unbekannte Bestellung'}
                        </h3>
                        {getAbgleichStatusBadge(abweichung.abgleichstatus)}
                        {getFreigabestatusBadge(abweichung.freigabestatus)}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {abweichung.artikelbezeichnung || 'Keine Artikelbezeichnung'}
                      </p>
                      <div className="flex flex-wrap gap-4 text-sm">
                        {abweichung.mengenabweichung !== undefined && abweichung.mengenabweichung !== 0 && (
                          <span className="text-destructive">
                            Menge: {abweichung.mengenabweichung > 0 ? '+' : ''}{abweichung.mengenabweichung.toFixed(1)}%
                          </span>
                        )}
                        {abweichung.preisabweichung !== undefined && abweichung.preisabweichung !== 0 && (
                          <span className="text-destructive">
                            Preis: {abweichung.preisabweichung > 0 ? '+' : ''}{abweichung.preisabweichung.toFixed(1)}%
                          </span>
                        )}
                        {abweichung.lieferterminDifferenz !== undefined && abweichung.lieferterminDifferenz !== 0 && (
                          <span className="text-destructive">
                            Termin: {abweichung.lieferterminDifferenz > 0 ? '+' : ''}{abweichung.lieferterminDifferenz} Tage
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Empty State für kritische Abweichungen */}
        {kritischeAbweichungen.length === 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-green-500" />
                Keine kritischen Abweichungen
              </CardTitle>
              <CardDescription>
                Alle Abgleiche im normalen Bereich
              </CardDescription>
            </CardHeader>
          </Card>
        )}

        {/* Letzte Auftragsbestätigungen */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Letzte Auftragsbestätigungen
            </CardTitle>
            <CardDescription>
              Zuletzt hochgeladene und verarbeitete Dokumente
            </CardDescription>
          </CardHeader>
          <CardContent>
            {recenteABs.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                Noch keine Auftragsbestätigungen hochgeladen
              </div>
            ) : (
              <div className="space-y-3">
                {recenteABs.map((ab) => (
                  <div
                    key={ab.record_id}
                    className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 p-4 border rounded-lg hover:bg-accent/50 transition-colors"
                  >
                    <div className="space-y-1 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">
                          {ab.fields.ab_nummer || 'Keine AB-Nummer'}
                        </span>
                        {getVerarbeitungsstatusBadge(ab.fields.verarbeitungsstatus)}
                      </div>
                      <div className="text-sm text-muted-foreground space-y-1">
                        <p>Lieferant: {ab.fields.lieferant_ab || 'Unbekannt'}</p>
                        <p className="flex items-center gap-2">
                          <Clock className="h-3 w-3" />
                          Hochgeladen: {formatDate(ab.fields.upload_datum)}
                        </p>
                        {ab.fields.ab_datum && (
                          <p>AB-Datum: {formatDate(ab.fields.ab_datum)}</p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

      </div>
    </div>
  );
}
