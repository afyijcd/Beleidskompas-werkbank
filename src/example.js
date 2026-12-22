/* ---------- verzonnen voorbeelddossier ---------- */
function exampleState(){
  const nu = today(); const later = new Date(nu); later.setMonth(later.getMonth() + 12);
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  return {v:1, voorbeeld:true, d:{
    naam:'Voorbeeld: batterijen in het restafval', aanleidingType:'Kamermotie',
    belanghebbenden:'Afvalbedrijven, winkeliers, gemeenten en huishoudens.', kennisdragers:'Brancheorganisatie van afvalbedrijven; onderzoekers circulaire economie.', betrekken:'Kennistafel bij de probleemanalyse, daarna internetconsultatie.',
    aanleiding:'De Kamer vraagt de regering iets te doen aan branden door batterijen in afvalwagens en sorteerbedrijven.',
    weten:'Afvalbedrijven melden branden. Over de aantallen verschillen de opgaven.',
    probleem:'Lege batterijen belanden in het restafval en veroorzaken daar branden.',
    oorzaken:'Mensen herkennen niet in welke producten een batterij zit\nEr is geen inleverpunt in de buurt\nWegwerpproducten met een ingebouwde batterij worden steeds vaker verkocht',
    gevolgenProbleem:'Branden bij afvalbedrijven\nGevaar voor medewerkers\nGrondstoffen gaan verloren',
    omvang:'Naar schatting 40 branden per jaar bij afvalbedrijven.',
    doelStrategisch:'Batterijen komen veilig bij een inleverpunt in plaats van in het restafval.',
    doelSpecifiek:'Het aantal branden daalt van 40 naar 20 per jaar in 2030\nMeer mensen leveren batterijen in',
    voorkeur:'Meer inleverpunten bij winkels, gecombineerd met een duidelijk symbool op producten.',
    risicos:'Winkeliers hebben weinig ruimte voor veilige opslag.'
  }, t:{
    probleem:{doel:{o0:'Mensen herkennen producten met een batterij', o1:'Inleveren kan op de gewone looproute', g0:'Veiliger werken bij afvalbedrijven'}},
    extra:{genoemd:['3','7b','9','10c'], items:[{t:'Verdeling: mensen zonder auto kunnen minder makkelijk inleveren', o:'nieuw', bij:'Gedragsdeskundige'}]},
    tegenspraak:{a:{fez0:{s:'nee', t:'Raming nog opvragen bij FEZ.'}, uitv2:{s:'deels', t:'Gemeenten nog niet gesproken.'}, kamer0:{s:'ja', t:'Het aantal wegwerpproducten neemt toe.'}}},
    startscan:{besluit:iso(later), q:{regel:'ja', burgers:'ja', bedrijven:'ja', mkb:'ja', decentraal:'ja', uitvoering:'ja', persoon:'nee', milieu:'ja', subsidie:'onbekend', sanctie:'onbekend', priv:'nee', markt:'nee'}},
    claimcheck:{tekst:'Batterijen in het restafval veroorzaken veel branden. Naar schatting zijn er 40 branden per jaar. Mensen weten niet waar zij batterijen kunnen inleveren. Een extra inleverpunt zorgt voor minder branden.', items:[
      {t:'Batterijen in het restafval veroorzaken veel branden.', k:'aanname', bron:'Navragen bij brancheorganisatie van afvalbedrijven'},
      {t:'Naar schatting zijn er 40 branden per jaar.', k:'', bron:''},
      {t:'Mensen weten niet waar zij batterijen kunnen inleveren.', k:'aanname', bron:'Gedragsonderzoek'},
      {t:'Een extra inleverpunt zorgt voor minder branden.', k:'', bron:''}]},
    opties:{list:[
      {naam:'Niets doen', soort:INSTRUMENTEN[0], theorie:'Huidige inzameling blijft; het aantal wegwerpproducten bepaalt de uitkomst.', recht:'0', effect:'-2', doelm:'0', uitv:'2'},
      {naam:'Inleverpunten bij winkels', soort:INSTRUMENTEN[5], theorie:'Inleveren wordt makkelijker, dus verdwijnt minder in het restafval.', aanname:'Afstand is nu de belangrijkste drempel.', recht:'1', effect:'1', doelm:'1', uitv:'0'},
      {naam:'Symbool op producten', soort:INSTRUMENTEN[2], theorie:'Mensen herkennen dat er een batterij in zit.', aanname:'Wie het symbool ziet, handelt ernaar.', recht:'0', effect:'0', doelm:'1', uitv:'1'}]},
    sessie:{type:'Probleemverkenning', duur:'120', start:'10:00', actoren:['Bedrijven en brancheverenigingen','Decentrale overheden','Wetgevingsjuristen']},
    rapporten:{vragen:'Waardoor ontstaan de branden?\nWat werkte bij inzameling?', list:[
      {titel:'Evaluatie A (verzonnen)', jaar:'2024', tekst:'De meeste branden ontstaan wanneer batterijen in de perswagen worden geplet. Inzameling werkte beter waar het inleverpunt op de looproute lag.'},
      {titel:'Onderzoek B (verzonnen)', jaar:'2025', tekst:'Branden ontstaan vooral bij het sorteren. Campagnes over inzameling gaven alleen een tijdelijk effect.'}], cel:{}},
    bundelen:{list:[
      {code:'D1', items:[{th:'7b', r:'-', z:'waarschijnlijk', t:'Winkeliers krijgen extra handelingen voor opslag'},{th:'10c', r:'+', z:'zeker', t:'Meer grondstoffen worden teruggewonnen'},{th:'9', r:'+', z:'waarschijnlijk', t:'Minder branden bij afvalbedrijven'}]},
      {code:'D2', items:[{th:'9', r:'-', z:'onzeker', t:'Opslag in winkels geeft een nieuw brandrisico'},{th:'7b', r:'-', z:'zeker', t:'Meer regeldruk voor kleine winkels'},{th:'3', r:'-', z:'onzeker', t:'Kosten kunnen in de productprijs terechtkomen'}]}]},
    doenvermogen:{persoon:'Iemand van 78 zonder auto, die niet weet dat in een muzikale wenskaart een batterij zit.', list:[
      {wat:'Herkennen dat er een batterij in het product zit', kanaal:'Thuis of onderweg', mis:'geen'},
      {wat:'Batterij of product bewaren en wegbrengen', kanaal:'Balie of in persoon', nodig:'vervoer', mis:'geen'}], dv:{0:'nee'}},
    consistentie:{list:[
      {naam:'Nota', tekst:'Het aantal branden daalt van 40 naar 20 per jaar in 2030. De maatregel kost € 3 miljoen per jaar.'},
      {naam:'Kamerbrief', tekst:'Wij willen het aantal branden terugbrengen van 40 naar 25 per jaar in 2030. Voor de maatregel is € 3 miljoen per jaar beschikbaar.'}]},
    adviezen:{list:[
      {van:'Brancheorganisatie winkeliers (verzonnen)', punt:'Houd rekening met de beperkte opslagruimte in kleine winkels.', b:'deels', reactie:'Winkels onder een nog te bepalen oppervlakte krijgen een lichtere eis.', waar:'Paragraaf 7'},
      {van:'Brancheorganisatie winkeliers (verzonnen)', punt:'Geef een overgangstermijn van twee jaar.', b:'', reactie:'', waar:''}]},
    actoren:{list:[
      {groep:'Burgers', rol:'direct', wie:'huishoudens, ook zonder auto', belang:'Makkelijk kunnen inleveren', hoe:'Gesprekken in de buurt, voor de keuze van de optie'},
      {groep:'Bedrijven', rol:'direct', wie:'winkeliers en afvalbedrijven', belang:'Ruimte voor opslag; veilig werken', hoe:'Kennistafel bij de probleemanalyse'},
      {groep:'Uitvoeringsorganisaties', rol:'', wie:'', belang:'', hoe:''}]},
    kennisscan:{list:[{vraag:'Hoeveel branden zijn er per jaar?', stand:'gat', bekend:'', waar:'Brancheorganisatie van afvalbedrijven', voor:''}]},
    doelen:{list:[
      {niveau:'strategisch', doel:'Batterijen komen veilig bij een inleverpunt in plaats van in het restafval.', indicator:'', nul:'', streef:'', jaar:'', bw:'SDG 12'},
      {niveau:'specifiek', doel:'Minder branden bij afvalbedrijven', indicator:'aantal branden per jaar', nul:'40 (schatting)', streef:'20', jaar:'2030', bw:''},
      {niveau:'gedrag', doel:'Meer mensen leveren batterijen in', indicator:'', nul:'', streef:'', jaar:'', bw:''}]},
    regeldruk:{list:[{plicht:'Winkeliers nemen lege batterijen in.', voor:'mkb', wijziging:'nieuw', handeling:'innemen en opslaan', aantal:'', keer:'', minuten:'', tarief:'', extra:'', duur:'jaarlijks', bron:''}]},
    geheugen:{list:[{datum:iso(nu), soort:'besluit', wat:'Eerst een kennistafel, daarna pas opties', waarom:'De opgaven over het aantal branden verschillen', wie:'Projectteam (verzonnen)', bron:''}]}
  }};
}

boot();
