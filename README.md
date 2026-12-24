# GALACTIC BACKSTAB

Ein humorvolles Sci-Fi-Kartenspiel für 2–6 Personen, direkt im Browser.

## Lokal spielen
Einfach `index.html` im Browser öffnen. Der lokale Modus ist sofort spielbar (Hotseat auf einem Gerät).

## Kostenlos online veröffentlichen
1. Dieses Repository mit Cloudflare Pages verbinden: https://pages.cloudflare.com/
2. Framework preset: **None**, Build command leer lassen, Output directory: **/** (Root).
3. Die veröffentlichte Pages-URL kann direkt im Browser geöffnet werden.

## Online-Räume aktivieren (Supabase)
Lege ein kostenloses Projekt unter https://supabase.com/ an und führe `supabase.sql` im SQL Editor aus.
Beim ersten Klick auf „Online-Raum erstellen“ fragt das Spiel nach:
- Project URL (Project Settings → API)
- anon/public key (Project Settings → API)

Nur den öffentlichen anon-Key verwenden, niemals den service_role-Key. Die Werte werden lokal im Browser gespeichert.

Hinweis: Der lokale Spielmodus funktioniert sofort. Online-Räume benötigen die Supabase-Einrichtung.
