# Version 1.2

Die Einkaufsübersicht übernimmt die aktuellen Mengen unverändert. Nur der Button «Nährwerte optimieren» startet die Nährwertoptimierung mit exaktem Energieziel (sofern möglich). Keine Modusauswahl. Leeren erfolgt ohne Rückfrage. Fixierungen und Portionsgrenzen bleiben erhalten.

## Frühere Versionen (historisch)

# Kochbaukasten 0.5
Statische PWA ohne Backend. Persönliche Daten ausschliesslich in localStorage des jeweiligen Browserprofils und der jeweiligen Website-Adresse. Keine Synchronisierung. Backup unter Einstellungen exportieren/importieren; Browserdaten können gelöscht werden. Alte private/profile.json aus Version 0.4 kann importiert werden, niemals hochladen.

## GitHub Pages
Neues öffentliches Repository erstellen, ZIP entpacken und dessen Inhalt (index.html direkt im Repository-Wurzelordner) hochladen. Settings > Pages > Deploy from a branch > main > / (root) > Save. HTTPS-Adresse öffnen. Android Chrome: App installieren; iOS Safari: Teilen > Zum Home-Bildschirm. Nach erstmaligem vollständigem Laden Offline-Nutzung testen. Updates werden beim nächsten Laden erkannt; alte App-Fenster schliessen und erneut öffnen. Lokal Starten.bat mit Python 3 verwenden.

## Daten
203 Einträge, davon 55 neu. Standardrezepte mit angenommenen Gar-Ausbeuten und gerundeten Zutatenwerten. Kohlenhydrate ohne Ballaststoffe; Energie 4/4/9/2. Mengen sind Richtwerte, Wasser zum Kochen bei einfachen Getreiden nicht als Einkauf erfasst. Quellen zur Orientierung: https://fdc.nal.usda.gov/ ; https://www.naehrwertdaten.ch/ ; https://spicesimmersite.com/reference/foods/cereal-grains-and-pasta ; https://www.glnc.org.au/wp-content/uploads/2023/11/Ready-Reckoner-Grains.pdf . Nicht jeder Wert einzeln abgeglichen. Maniok nur geschält und vollständig nach Packungsanweisung zubereiten; getrocknete Bohnen nach Packungsanweisung einweichen und vollständig kochen.

## Version 0.6
Fixierte Navigation auf Desktop und kompakte mobile Nährwertleiste (Prozent der jeweiligen Ziele). Beim Wechsel zum Einkauf werden die Mengen proportional auf das Kalorienziel skaliert; erneute Anpassung ist optional. Rundung auf 0,1 g. Persönliche Daten bleiben im bisherigen localStorage-Schlüssel.

### Version 0.8
Kompakte mobile Bausteinliste; Details per Antippen des Namens. Desktop und lokaler Speicher unverändert.

## Version 0.9 – Filter
Mehrfachauswahl innerhalb jeder Reihe (ODER), zwischen Reihen UND. Saison und Ernährungsart bleiben beim Schrittwechsel erhalten. Saison: Schweizer Richtwerte inklusive Lagerware; eine Jahreszeit trifft zu, wenn mindestens ein Monat passt. Aktuelle Saison verwendet den Gerätemonat. Trockenvorräte sind saisonneutral, frische Import-Hauptzutaten ohne Schweizer Saison werden bei Saisonfiltern ausgeblendet. Bei Mischrezepten zählt die gemeinsame Verfügbarkeit. Unspezifisches Gemüse saisonal wählen. Ernährungslabels gelten für Standardrezepte unter der Voraussetzung geeigneter Produktvarianten (z.B. Gemüsebouillon, Käse ohne tierisches Lab, Currypaste ohne Fisch). Parmesan ist konservativ nicht vegetarisch eingeordnet. Keine Zertifizierung. Quellen: https://www.schweizerbauern.ch/saisonkalender/ ; https://www.swissmilk.ch/de/rezepte-kochideen/saisonkalender/ ; https://www.wwf.ch/de/fruechte-und-gemueseratgeber ; https://www.swissveg.ch/de/definitionen .

## Version 1.0 – Mengenoptimierung
Beim Eintritt in den Einkauf werden Mengen individuell optimiert. Modi: Ausgewogen, Nährwertoptimiert, Proportional. Fixieren schützt die jeweilige Menge auch ausserhalb des Richtbereichs. Manuelle Eingaben sind möglich; danach bei Bedarf erneut optimieren. Die Einkaufsgewichte werden aus den aktuellen Mengen berechnet. Die 203 Portionsbereiche sind heuristische Richtwerte aus Standardportion und Lebensmittelgruppe, keine individuell validierten Ernährungsempfehlungen. Die Optimierung verwendet gewichtete quadratische Abweichungen ausserhalb der Toleranzbereiche und eine Strafe für Abweichungen von Standardportionen. Sie garantiert keine exakte Zielerreichung. Individuelle Mengen werden auf 5 g gerundet (fixierte Mengen bleiben exakt); die Bewertung erfolgt nach Rundung. Makroanteile beziehen sich auf KH/Protein/Fett-Energie, Gesamtenergie enthält auch Ballaststoffe. Alles läuft lokal und offline. Der Speicherschlüssel bleibt unverändert.

## Version 1.1
Engere Portionsrichtbereiche; exaktes Kalorienziel (sofern mit fixierten Mengen möglich), keine Standardportionsstrafe. Bei unvereinbaren Grenzen werden diese gelockert und Abweichungen angezeigt.

### Version 1.3
Die manuelle Optimierung startet mit Standardportionen. Referenzmengen werden innerhalb der Portionsgrenzen optimiert; anschliessend werden alle freien Mengen gemeinsam ohne Portionsgrenzen auf das Energieziel skaliert. Fixierte Mengen bleiben unverändert. Bei fixierten Mengen berücksichtigt die Zielfunktion deren Beitrag nach Skalierung; Ballaststoffe werden ebenfalls auf die endgültige Portion bezogen.

### Version 1.4
Referenzgrenzen nach Lebensmittelgruppe angepasst (Beilagen ±30 %, max. 100–150 g Spannweite; Protein ±35 %, max. 100 g; Gemüse ±40 %, max. 100 g; Saucen ±25 %, max. 30 g; Extras ±20 %, max. 40 g). Bei mehreren Bausteinen einer Hauptgruppe werden die Referenzportionen und Grenzen durch deren Anzahl geteilt. Fixierte Mengen bleiben unverändert. Extras und vollständige Menüs werden nicht geteilt. Abschliessende Kalorienskalierung bleibt unbeschränkt. Grenzen sind heuristische Richtwerte.

## Version 1.5
Allergen-Ausschlussfilter (UND), über Schritte aktiv. Rezeptbasierte Kennzeichnung, unklare Zutaten werden vorsorglich ausgeschlossen. Hinweise sind keine geprüften Ersatzrezepte. Zwei separate Pasta-Alternativen mit geschätzten Nährwerten. Fruktose/Histamin sind grobe Prüfhilfen, keine medizinische Eignungsbewertung. Produktetiketten und Kreuzkontakt prüfen. Quelle: https://www.blv.admin.ch/de/lebensmitteletikette
