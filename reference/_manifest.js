/* ════ _manifest.js — Statistik · window.LP_MANIFEST (v3-Schema) ════
   Einzige Strukturquelle. Wird VOR _game.js/_shell.js geladen. file://-sicher.
   Fortschritt: localStorage-Key "lp_done_statistik" (von _shell.js verwaltet).
   ⚠️ skelett = ASCII-Klartext, KEINE LaTeX-Backslashes (brechen JS-Strings). */
window.LP_MANIFEST = {
  module: {
    id: "statistik",
    title: "Statistik",
    leitprojekt: "Daten-Detektei — ein unbekannter Datensatz wird Station fuer Station (Block A-H) aufgeklaert, von den ersten Spuren bis zum belastbaren statistischen Urteil",
    banner: {
      subtitle: "Daten-Detektei · von den Spuren zum Urteil",
      accent: "#c4a3ff",
      flow: ["0", "A", "B", "C", "D", "E", "F", "G", "H"],
      kicker: "Lernpaket · schriftliche Klausur",
      emoji: "🕵️",
      hubLabel: "Start"
    },
    tools: [
      { icon: "📐", title: "Formelsammlung", desc: "Alle Klausur-Formeln auf einen Blick", file: "reference/formelsammlung.html" },
      { icon: "📊", title: "Verteilungstabellen", desc: "z-, t-, Chi-Quadrat-Tabellen", file: "reference/verteilungstabellen.html" }
    ]
  },
  blocks: [
    { id: "0", title: "Das grosse Bild", desc: "Worum geht es hier — und wie haengen die Themengebiete zusammen?", atoms: [
      { id: "0.1", title: "Das Modul als Prozess", file: "lessons/0-1-das-modul-als-prozess.html",
        skelett: "Daten-Detektei: der Erkenntnisweg A-H als roter Faden — von der Datenbeschreibung (deskriptiv, A-D) ueber den Zufall (E) bis zum induktiven Schluss (F-H). Jeder Block ist eine Station/Baugruppe." },
      { id: "0.2", title: "Daten beschreiben (A-B-C-D)", file: "lessons/0-2-daten-beschreiben.html",
        skelett: "Deskriptiver Teil: A univariat (Lage/Streuung), B bivariat (Zusammenhang), C Regression (Modell), D Indizes/Zeitreihen (ueber die Zeit). Beschreiben, was IST — noch kein Schluss aufs Ganze." },
      { id: "0.3", title: "Den Zufall verstehen (E)", file: "lessons/0-3-zufall-verstehen.html",
        skelett: "Wahrscheinlichkeit/Verteilungen (Binomial, Normal, z-Standardisierung) als Bruecke: vom Beschreiben (deskriptiv) zum Schliessen (induktiv). Modelliert, wie Stichproben schwanken." },
      { id: "0.4", title: "Vom Sample aufs Ganze (F-G-H)", file: "lessons/0-4-vom-sample-aufs-ganze.html",
        skelett: "Induktiver Teil: F schaetzen (Punkt/Konfidenzintervall), G testen (Hypothesen), H Regression induktiv absichern. Vom Stichproben-Befund zum belastbaren Urteil ueber die Grundgesamtheit." }
    ] },
    { id: "A", title: "Univariate Beschreibung", desc: "Einzelne Spuren beschreiben — Lage, Streuung, Form", atoms: [
      { id: "A1", title: "Haeufigkeiten & Verteilungsfunktion", file: "lessons/0001-a1-haeufigkeiten.html",
        skelett: "absolute h_j, relative f_j=h_j/n, kumulierte empirische Verteilungsfunktion F(x). Basis fuer Klassierung und Lagemasse." },
      { id: "A2", title: "Klassierung, Histogramm & Modalklasse", file: "lessons/0002-a2-klassierung-histogramm.html",
        skelett: "Klassen mit Breite b_k, flaechentreue Hoehe = Dichte f_k/b_k; Modalklasse = groesste Dichte (nicht Modus)." },
      { id: "A3", title: "Lagemasse: Mittel, Median, Modus", file: "lessons/0003-a3-lagemasse.html",
        skelett: "arith. Mittel xbar=1/n*sum x_i; Median = 50%-Quantil (robust); Modus = haeufigster Wert." },
      { id: "A4", title: "Quantile & Spannweite", file: "lessons/0004-a4-quantile-spannweite.html",
        skelett: "p-Quantil; Spannweite R=x_max-x_min; Quartilsabstand IQR; Spanne mittlerer 60% = Q0.8-Q0.2." },
      { id: "A5", title: "Streuungsmasse (Varianz, Std, VarKoeff)", file: "lessons/0005-a5-streuungsmasse.html",
        skelett: "unkorrigierte Varianz s^2=1/n*sum x_i^2 - xbar^2 (Verschiebungssatz); s=sqrt(s^2); v=s/xbar." },
      { id: "A6", title: "Streuungszerlegung (klassiert)", file: "lessons/0006-a6-streuungszerlegung.html",
        skelett: "s^2 = interne (1/n sum n_k s_k^2) + externe (1/n sum n_k (xbar_k-xbar)^2) Streuung." },
      { id: "A7", title: "Schiefe & lineare Transformation", file: "lessons/0007-a7-schiefe-transformation.html",
        skelett: "Mittel>Median>Modus = rechtsschief; klassiert approximativ; y=a+bx: ybar=a+b*xbar, s_y^2=b^2 s_x^2." }
    ] },
    { id: "B", title: "Bivariater Zusammenhang", desc: "Spuren verknuepfen — Kontingenz, Kovarianz, Korrelation", atoms: [
      { id: "B1", title: "Kontingenztabellen", file: "lessons/0008-b1-kontingenztabelle.html",
        skelett: "gemeinsame/Rand-/bedingte Haeufigkeiten; erwartete Haeufigkeit bei Unabhaengigkeit = h_i*h_j/n." },
      { id: "B2", title: "Chi-Quadrat & Kontingenzkoeffizienten", file: "lessons/0009-b2-chi-quadrat-kontingenz.html",
        skelett: "chi^2=sum (h_ij - e_ij)^2/e_ij; Phi, Cramer V, Pearson C (korrigiert); Vergleichbarkeitsproblem." },
      { id: "B3", title: "Kovarianz", file: "lessons/0010-b3-kovarianz.html",
        skelett: "s_xy=1/n sum x_i y_i - xbar*ybar; Vorzeichen=Richtung, nicht normiert." },
      { id: "B4", title: "Bravais-Pearson-Korrelation", file: "lessons/0011-b4-korrelation-bravais-pearson.html",
        skelett: "r=s_xy/(s_x s_y) in [-1,1], linearer Zusammenhang; r^2=R^2; Vorzeichen=Steigung b." }
    ] },
    { id: "C", title: "Lineare Regression", desc: "Muster modellieren — KQ-Gerade, Prognose, R-Quadrat", atoms: [
      { id: "C1", title: "KQ-Methode & Regressionsgerade", file: "lessons/0012-c1-kq-methode.html",
        skelett: "yhat=a+bx minimiert sum(y-yhat)^2; b=s_xy/s_x^2; a=ybar-b*xbar; Gerade durch (xbar,ybar)." },
      { id: "C2", title: "Interpretation & Prognose", file: "lessons/0013-c2-interpretation-prognose.html",
        skelett: "b=Aenderung y je Einheit x; a=Wert bei x=0; Prognose yhat0=a+b*x0 (Extrapolation vorsichtig)." },
      { id: "C3", title: "Bestimmtheitsmass R^2", file: "lessons/0014-c3-bestimmtheitsmass.html",
        skelett: "R^2=erklaerte/Gesamtstreuung=r^2 in [0,1]; horizontale Gerade => R^2=0." }
    ] },
    { id: "D", title: "Indizes & Zeitreihen", desc: "Ueber die Zeit ermitteln — Preisindizes, Trends", atoms: [
      { id: "D1", title: "Preisindex nach Laspeyres", file: "lessons/0015-d1-laspeyres.html",
        skelett: "P_L = sum(p_t q_0)/sum(p_0 q_0); Basisjahr-Mengen q_0 (fixer Warenkorb)." },
      { id: "D2", title: "Preisindex nach Paasche", file: "lessons/0016-d2-paasche.html",
        skelett: "P_P = sum(p_t q_t)/sum(p_0 q_t); Berichtsjahr-Mengen q_t; meist Laspeyres>=Paasche." },
      { id: "D3", title: "Gleitende Durchschnitte", file: "lessons/0017-d3-gleitende-durchschnitte.html",
        skelett: "Trend yhat_t = Mittel von 2m+1 Werten (ungerade Ordnung); Randwerte verloren." },
      { id: "D4", title: "Exponentielle Glaettung", file: "lessons/0018-d4-exponentielle-glaettung.html",
        skelett: "yhat_t=alpha*y_t+(1-alpha)*yhat_{t-1}, Start yhat_1=y_1; grosses alpha=reagibel, kleines=traege." }
    ] },
    { id: "E", title: "Zufall & Verteilungen", desc: "Den Zufall verstehen — Wahrscheinlichkeit, Verteilungen", atoms: [
      { id: "E1", title: "Diskrete vs. stetige Zufallsvariablen", file: "lessons/0019-e1-zufallsvariablen.html",
        skelett: "diskret P(X=x); stetig Dichte f(x), P(a<=X<=b)=Integral f; Verteilungsfunktion F(x)=P(X<=x)." },
      { id: "E2", title: "Erwartungswert & Varianz", file: "lessons/0020-e2-erwartungswert-varianz.html",
        skelett: "E(X)=sum x P(x); Var(X)=E(X^2)-(EX)^2; E(aX+b)=aEX+b, Var(aX+b)=a^2 Var(X)." },
      { id: "E3", title: "Binomialverteilung", file: "lessons/0021-e3-binomialverteilung.html",
        skelett: "X~B(n,p), P(X=k)=C(n,k)p^k(1-p)^(n-k); E=np, Var=np(1-p)." },
      { id: "E4", title: "Normalverteilung & z-Standardisierung", file: "lessons/0022-e4-normalverteilung.html",
        skelett: "X~N(mu,sigma^2); Z=(X-mu)/sigma~N(0,1); P(X<=x)=Phi((x-mu)/sigma); Phi(-z)=1-Phi(z)." },
      { id: "E5", title: "Quantile & Verteilungstabelle", file: "lessons/0023-e5-quantile-tabelle.html",
        skelett: "z_p=Phi^{-1}(p), z_0.975=1.96; Rueckwaertssuche in Tabelle; t- und chi^2-Quantile analog." }
    ] },
    { id: "F", title: "Parameterschaetzung", desc: "Vom Sample aufs Ganze schliessen — schaetzen", atoms: [
      { id: "F1", title: "Punktschaetzung & Eigenschaften", file: "lessons/0024-f1-punktschaetzung.html",
        skelett: "erwartungstreu E(thetahat)=theta, konsistent, effizient; korrigierte Varianz s*^2=1/(n-1) sum(x-xbar)^2." },
      { id: "F2", title: "Konfidenzintervall fuer mu", file: "lessons/0025-f2-ki-mittelwert.html",
        skelett: "sigma bekannt: xbar +- z*sigma/sqrt(n); unbekannt: xbar +- t_{n-1}*s*/sqrt(n)." },
      { id: "F3", title: "Konfidenzintervall fuer sigma^2", file: "lessons/0026-f3-ki-varianz.html",
        skelett: "[(n-1)s*^2 / chi^2_{n-1;1-a/2}, (n-1)s*^2 / chi^2_{n-1;a/2}]; chi^2 asymmetrisch." }
    ] },
    { id: "G", title: "Hypothesentests", desc: "Das Urteil faellen — Hypothesen testen", atoms: [
      { id: "G1", title: "Testlogik (H0/H1, Fehler, p-Wert)", file: "lessons/0027-g1-testlogik.html",
        skelett: "H0 vs H1; Fehler 1.Art=alpha, 2.Art=beta; p-Wert=P(Statistik so extrem|H0); p<=alpha => verwerfen." },
      { id: "G2", title: "Binomialtest", file: "lessons/0028-g2-binomialtest.html",
        skelett: "H0: p=p0; Teststatistik = Erfolge ~ B(n,p0); kritischer Bereich/p-Wert aus Binomialverteilung." },
      { id: "G3", title: "Gauss-Test", file: "lessons/0029-g3-gauss-test.html",
        skelett: "Z=(xbar-mu0)/(sigma/sqrt(n))~N(0,1); ein-/zweiseitig vs z_{1-alpha}." },
      { id: "G4", title: "t-Test (Lagealternativen)", file: "lessons/0030-g4-t-test.html",
        skelett: "T=(xbar-mu0)/(s*/sqrt(n))~t_{n-1}; Ein-Stichprobe, oft einseitig; p-Wert aus t-Tabelle." },
      { id: "G5", title: "Vergleich unabhaengiger Stichproben", file: "lessons/0031-g5-stichprobenvergleich.html",
        skelett: "Zwei-Stichproben-t-Test H0: mu1=mu2; gepoolte Varianz bei Varianzgleichheit." },
      { id: "G6", title: "Chi-Quadrat-Unabhaengigkeitstest", file: "lessons/0032-g6-chi-quadrat-test.html",
        skelett: "H0: unabhaengig; chi^2=sum(h-e)^2/e ~ chi^2_{(I-1)(J-1)}; induktives Pendant zu B2." }
    ] },
    { id: "H", title: "Regression: Schaetzen & Testen", desc: "Den Modell-Beweis absichern — Regression induktiv", atoms: [
      { id: "H1", title: "Parameterschaetzung & Standardfehler", file: "lessons/0033-h1-parameterschaetzung.html",
        skelett: "KQ-Schaetzer beta0,beta1; Residualvarianz 1/(n-2) sum(y-yhat)^2; SE(beta1); Modellannahmen." },
      { id: "H2", title: "KI & Signifikanztest der Koeffizienten", file: "lessons/0034-h2-ki-signifikanz-koeffizienten.html",
        skelett: "T=beta1/SE(beta1)~t_{n-2}; H0: beta1=0; KI beta1 +- t_{n-2}*SE." },
      { id: "H3", title: "Prognose", file: "lessons/0035-h3-prognose.html",
        skelett: "Punktprognose yhat0=beta0+beta1*x0; Prognoseintervall breiter als KI des Mittelwerts." }
    ] }
  ]
};
if (typeof module !== "undefined" && module.exports) module.exports = window.LP_MANIFEST;
