/* ════ _manifest.js — Single Source der Modulstruktur · Modul Statistik ════
   window.LP_MANIFEST wird VOR _game.js geladen und speist Copy-Kontext,
   Fortschrittsleiste und Fabrik-Map. file://-sicher (kein fetch).
   ⚠️ skelett-Felder = Klartext (KEINE LaTeX-Backslashes, die brechen JS-Strings). */
window.LP_MANIFEST = {
  moduleKey: "statistik",
  moduleName: "Statistik",
  projectName: "Daten-Detektei",
  scenario: "Du bist Analystin in der Daten-Detektei: ein frischer, unbekannter Datensatz landet auf dem Tisch und wird Station fuer Station aufgeklaert — von den ersten Spuren (beschreiben) ueber Zusammenhaenge und Modelle bis zum belastbaren Urteil (Hypothesentest). Jede Station ist ein Block A–H.",
  blocks: [
    { id:"A", title:"Univariate Beschreibung", short:"Univariate Beschreibung",
      uebersicht:"../lessons/landkarte-a.html", boss:"boss-a.html", drill:"transfer-drill-a.html", atoms:[
      { id:"A1", title:"Haeufigkeiten & Verteilungsfunktion", file:"0001-a1-haeufigkeiten.html", skelett:"absolute h_j, relative f_j=h_j/n, kumulierte empirische Verteilungsfunktion F(x). Basis fuer Klassierung und Lagemasse." },
      { id:"A2", title:"Klassierung, Histogramm & Modalklasse", file:"0002-a2-klassierung-histogramm.html", skelett:"Klassen mit Breite b_k, flaechentreue Hoehe = Dichte f_k/b_k; Modalklasse = groesste Dichte (nicht Modus)." },
      { id:"A3", title:"Lagemasse: Mittel, Median, Modus", file:"0003-a3-lagemasse.html", skelett:"arith. Mittel xbar=1/n*sum x_i; Median = 50%-Quantil (robust); Modus = haeufigster Wert." },
      { id:"A4", title:"Quantile & Spannweite", file:"0004-a4-quantile-spannweite.html", skelett:"p-Quantil; Spannweite R=x_max-x_min; Quartilsabstand IQR; Spanne mittlerer 60% = Q0.8-Q0.2." },
      { id:"A5", title:"Streuungsmasse (Varianz, Std, VarKoeff)", file:"0005-a5-streuungsmasse.html", skelett:"unkorrigierte Varianz s^2=1/n*sum x_i^2 - xbar^2 (Verschiebungssatz); s=sqrt(s^2); v=s/xbar." },
      { id:"A6", title:"Streuungszerlegung (klassiert)", file:"0006-a6-streuungszerlegung.html", skelett:"s^2 = interne (1/n sum n_k s_k^2) + externe (1/n sum n_k (xbar_k-xbar)^2) Streuung." },
      { id:"A7", title:"Schiefe & lineare Transformation", file:"0007-a7-schiefe-transformation.html", skelett:"Mittel>Median>Modus = rechtsschief; klassiert approximativ; y=a+bx: ybar=a+b*xbar, s_y^2=b^2 s_x^2." } ] },
    { id:"B", title:"Bivariater Zusammenhang", short:"Bivariater Zusammenhang",
      uebersicht:"../lessons/landkarte-b.html", boss:"boss-b.html", drill:"transfer-drill-b.html", atoms:[
      { id:"B1", title:"Kontingenztabellen", file:"0008-b1-kontingenztabelle.html", skelett:"gemeinsame/Rand-/bedingte Haeufigkeiten; erwartete Haeufigkeit bei Unabhaengigkeit = h_i*h_j/n." },
      { id:"B2", title:"Chi-Quadrat & Kontingenzkoeffizienten", file:"0009-b2-chi-quadrat-kontingenz.html", skelett:"chi^2=sum (h_ij - e_ij)^2/e_ij; Phi, Cramer V, Pearson C (korrigiert); Vergleichbarkeitsproblem." },
      { id:"B3", title:"Kovarianz", file:"0010-b3-kovarianz.html", skelett:"s_xy=1/n sum x_i y_i - xbar*ybar; Vorzeichen=Richtung, nicht normiert." },
      { id:"B4", title:"Bravais-Pearson-Korrelation", file:"0011-b4-korrelation-bravais-pearson.html", skelett:"r=s_xy/(s_x s_y) in [-1,1], linearer Zusammenhang; r^2=R^2; Vorzeichen=Steigung b." } ] },
    { id:"C", title:"Lineare Regression", short:"Lineare Regression",
      uebersicht:"../lessons/landkarte-c.html", boss:"boss-c.html", drill:"transfer-drill-c.html", atoms:[
      { id:"C1", title:"KQ-Methode & Regressionsgerade", file:"0012-c1-kq-methode.html", skelett:"yhat=a+bx minimiert sum(y-yhat)^2; b=s_xy/s_x^2; a=ybar-b*xbar; Gerade durch (xbar,ybar)." },
      { id:"C2", title:"Interpretation & Prognose", file:"0013-c2-interpretation-prognose.html", skelett:"b=Aenderung y je Einheit x; a=Wert bei x=0; Prognose yhat0=a+b*x0 (Extrapolation vorsichtig)." },
      { id:"C3", title:"Bestimmtheitsmass R^2", file:"0014-c3-bestimmtheitsmass.html", skelett:"R^2=erklaerte/Gesamtstreuung=r^2 in [0,1]; horizontale Gerade => R^2=0." } ] },
    { id:"D", title:"Indizes & Zeitreihen", short:"Indizes & Zeitreihen",
      uebersicht:"../lessons/landkarte-d.html", boss:"boss-d.html", drill:"transfer-drill-d.html", atoms:[
      { id:"D1", title:"Preisindex nach Laspeyres", file:"0015-d1-laspeyres.html", skelett:"P_L = sum(p_t q_0)/sum(p_0 q_0); Basisjahr-Mengen q_0 (fixer Warenkorb)." },
      { id:"D2", title:"Preisindex nach Paasche", file:"0016-d2-paasche.html", skelett:"P_P = sum(p_t q_t)/sum(p_0 q_t); Berichtsjahr-Mengen q_t; meist Laspeyres>=Paasche." },
      { id:"D3", title:"Gleitende Durchschnitte", file:"0017-d3-gleitende-durchschnitte.html", skelett:"Trend yhat_t = Mittel von 2m+1 Werten (ungerade Ordnung); Randwerte verloren." },
      { id:"D4", title:"Exponentielle Glaettung", file:"0018-d4-exponentielle-glaettung.html", skelett:"yhat_t=alpha*y_t+(1-alpha)*yhat_{t-1}, Start yhat_1=y_1; grosses alpha=reagibel, kleines=traege." } ] },
    { id:"E", title:"Zufall & Verteilungen", short:"Zufall & Verteilungen",
      uebersicht:"../lessons/landkarte-e.html", boss:"boss-e.html", drill:"transfer-drill-e.html", atoms:[
      { id:"E1", title:"Diskrete vs. stetige Zufallsvariablen", file:"0019-e1-zufallsvariablen.html", skelett:"diskret P(X=x); stetig Dichte f(x), P(a<=X<=b)=Integral f; Verteilungsfunktion F(x)=P(X<=x)." },
      { id:"E2", title:"Erwartungswert & Varianz", file:"0020-e2-erwartungswert-varianz.html", skelett:"E(X)=sum x P(x); Var(X)=E(X^2)-(EX)^2; E(aX+b)=aEX+b, Var(aX+b)=a^2 Var(X)." },
      { id:"E3", title:"Binomialverteilung", file:"0021-e3-binomialverteilung.html", skelett:"X~B(n,p), P(X=k)=C(n,k)p^k(1-p)^(n-k); E=np, Var=np(1-p)." },
      { id:"E4", title:"Normalverteilung & z-Standardisierung", file:"0022-e4-normalverteilung.html", skelett:"X~N(mu,sigma^2); Z=(X-mu)/sigma~N(0,1); P(X<=x)=Phi((x-mu)/sigma); Phi(-z)=1-Phi(z)." },
      { id:"E5", title:"Quantile & Verteilungstabelle", file:"0023-e5-quantile-tabelle.html", skelett:"z_p=Phi^{-1}(p), z_0.975=1.96; Rueckwaertssuche in Tabelle; t- und chi^2-Quantile analog." } ] },
    { id:"F", title:"Parameterschaetzung", short:"Parameterschaetzung",
      uebersicht:"../lessons/landkarte-f.html", boss:"boss-f.html", drill:"transfer-drill-f.html", atoms:[
      { id:"F1", title:"Punktschaetzung & Eigenschaften", file:"0024-f1-punktschaetzung.html", skelett:"erwartungstreu E(thetahat)=theta, konsistent, effizient; korrigierte Varianz s*^2=1/(n-1) sum(x-xbar)^2." },
      { id:"F2", title:"Konfidenzintervall fuer mu", file:"0025-f2-ki-mittelwert.html", skelett:"sigma bekannt: xbar +- z*sigma/sqrt(n); unbekannt: xbar +- t_{n-1}*s*/sqrt(n)." },
      { id:"F3", title:"Konfidenzintervall fuer sigma^2", file:"0026-f3-ki-varianz.html", skelett:"[(n-1)s*^2 / chi^2_{n-1;1-a/2}, (n-1)s*^2 / chi^2_{n-1;a/2}]; chi^2 asymmetrisch." } ] },
    { id:"G", title:"Hypothesentests", short:"Hypothesentests",
      uebersicht:"../lessons/landkarte-g.html", boss:"boss-g.html", drill:"transfer-drill-g.html", atoms:[
      { id:"G1", title:"Testlogik (H0/H1, Fehler, p-Wert)", file:"0027-g1-testlogik.html", skelett:"H0 vs H1; Fehler 1.Art=alpha, 2.Art=beta; p-Wert=P(Statistik so extrem|H0); p<=alpha => verwerfen." },
      { id:"G2", title:"Binomialtest", file:"0028-g2-binomialtest.html", skelett:"H0: p=p0; Teststatistik = Erfolge ~ B(n,p0); kritischer Bereich/p-Wert aus Binomialverteilung." },
      { id:"G3", title:"Gauss-Test (sigma bekannt)", file:"0029-g3-gauss-test.html", skelett:"Z=(xbar-mu0)/(sigma/sqrt(n))~N(0,1); ein-/zweiseitig vs z_{1-alpha}." },
      { id:"G4", title:"t-Test (sigma unbekannt)", file:"0030-g4-t-test.html", skelett:"T=(xbar-mu0)/(s*/sqrt(n))~t_{n-1}; Ein-Stichprobe, oft einseitig; p-Wert aus t-Tabelle." },
      { id:"G5", title:"Vergleich unabhaengiger Stichproben", file:"0031-g5-stichprobenvergleich.html", skelett:"Zwei-Stichproben-t-Test H0: mu1=mu2; gepoolte Varianz bei Varianzgleichheit." },
      { id:"G6", title:"Chi-Quadrat-Unabhaengigkeitstest", file:"0032-g6-chi-quadrat-test.html", skelett:"H0: unabhaengig; chi^2=sum(h-e)^2/e ~ chi^2_{(I-1)(J-1)}; induktives Pendant zu B2." } ] },
    { id:"H", title:"Regression: Schaetzen & Testen", short:"Regression induktiv",
      uebersicht:"../lessons/landkarte-h.html", boss:"boss-h.html", drill:"transfer-drill-h.html", atoms:[
      { id:"H1", title:"Parameterschaetzung & Standardfehler", file:"0033-h1-parameterschaetzung.html", skelett:"KQ-Schaetzer beta0,beta1; Residualvarianz 1/(n-2) sum(y-yhat)^2; SE(beta1); Modellannahmen." },
      { id:"H2", title:"KI & Signifikanztest der Koeffizienten", file:"0034-h2-ki-signifikanz-koeffizienten.html", skelett:"T=beta1/SE(beta1)~t_{n-2}; H0: beta1=0; KI beta1 +- t_{n-2}*SE." },
      { id:"H3", title:"Prognose", file:"0035-h3-prognose.html", skelett:"Punktprognose yhat0=beta0+beta1*x0; Prognoseintervall breiter als KI des Mittelwerts." } ] }
  ]
};
if (typeof module !== "undefined" && module.exports) module.exports = window.LP_MANIFEST;
