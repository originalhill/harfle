// Gezegen Harfle bölümleri (sırayla, her şehirde 10 tane). Yeni bölümü listenin SONUNA ekleyin.
// letters: çarktaki harfler · words: [kelime, sütun, satır, "a" yatay / "d" dikey]
// bonus: bulmacada olmayan ama kabul edilen kelimeler
window.GEZEGEN_BOLUMLER = [
 {
  "letters": "amad",
  "w": 5,
  "h": 3,
  "words": [
   [
    "adam",
    0,
    2,
    "a"
   ],
   [
    "dam",
    3,
    0,
    "d"
   ],
   [
    "ama",
    0,
    0,
    "d"
   ],
   [
    "ada",
    2,
    0,
    "a"
   ]
  ],
  "bonus": "dama"
 },
 {
  "letters": "uolk",
  "w": 4,
  "h": 3,
  "words": [
   [
    "okul",
    0,
    1,
    "a"
   ],
   [
    "kol",
    0,
    0,
    "d"
   ],
   [
    "kul",
    2,
    0,
    "d"
   ]
  ],
  "bonus": "lok oklu oku olu oluk"
 },
 {
  "letters": "amelk",
  "w": 5,
  "h": 5,
  "words": [
   [
    "kalem",
    0,
    4,
    "a"
   ],
   [
    "mal",
    2,
    2,
    "d"
   ],
   [
    "elma",
    0,
    2,
    "a"
   ],
   [
    "kel",
    1,
    0,
    "d"
   ],
   [
    "kale",
    1,
    0,
    "a"
   ]
  ],
  "bonus": "alem amel ela elk emlak kal kam kame kelam kem kemal lak lake lam lame meal"
 },
 {
  "letters": "imnla",
  "w": 6,
  "h": 5,
  "words": [
   [
    "liman",
    1,
    1,
    "a"
   ],
   [
    "iman",
    2,
    1,
    "d"
   ],
   [
    "ilan",
    0,
    3,
    "a"
   ],
   [
    "mal",
    4,
    0,
    "d"
   ],
   [
    "mil",
    0,
    2,
    "d"
   ]
  ],
  "bonus": "ali alim amil amin ani ila ilam ima imal imla lain lam lan lim mai mail main mali mani nail nal nam nim"
 },
 {
  "letters": "aarys",
  "w": 6,
  "h": 5,
  "words": [
   [
    "saray",
    0,
    0,
    "a"
   ],
   [
    "yara",
    4,
    0,
    "d"
   ],
   [
    "sara",
    0,
    0,
    "d"
   ],
   [
    "ayar",
    2,
    3,
    "a"
   ],
   [
    "yas",
    2,
    2,
    "d"
   ],
   [
    "ray",
    0,
    2,
    "a"
   ]
  ],
  "bonus": "ara arsa arya asa asar asra aya sar say saya yar yasa"
 },
 {
  "letters": "kaipt",
  "w": 5,
  "h": 5,
  "words": [
   [
    "kitap",
    0,
    4,
    "a"
   ],
   [
    "takip",
    4,
    0,
    "d"
   ],
   [
    "kat",
    2,
    0,
    "a"
   ],
   [
    "kap",
    2,
    0,
    "d"
   ],
   [
    "tip",
    0,
    2,
    "a"
   ],
   [
    "ait",
    0,
    0,
    "d"
   ]
  ],
  "bonus": "akit ati atik ika ita kati katip kip kit pak pakt pat pati patik pik tak tap tapi tik"
 },
 {
  "letters": "romna",
  "w": 5,
  "h": 5,
  "words": [
   [
    "orman",
    0,
    2,
    "a"
   ],
   [
    "mor",
    0,
    1,
    "d"
   ],
   [
    "roman",
    2,
    0,
    "d"
   ],
   [
    "oran",
    1,
    0,
    "a"
   ],
   [
    "nar",
    4,
    2,
    "d"
   ]
  ],
  "bonus": "amor mano marn maron nam nom norm oma ona onar ora ram rom"
 },
 {
  "letters": "zidne",
  "w": 5,
  "h": 5,
  "words": [
   [
    "deniz",
    0,
    0,
    "a"
   ],
   [
    "zen",
    4,
    0,
    "d"
   ],
   [
    "dize",
    0,
    0,
    "d"
   ],
   [
    "din",
    2,
    2,
    "a"
   ],
   [
    "diz",
    2,
    2,
    "d"
   ]
  ],
  "bonus": "den deni dizen edi edin ide izne zinde"
 },
 {
  "letters": "rklata",
  "w": 6,
  "h": 5,
  "words": [
   [
    "kartal",
    0,
    0,
    "a"
   ],
   [
    "kral",
    0,
    0,
    "d"
   ],
   [
    "tarla",
    3,
    0,
    "d"
   ],
   [
    "arka",
    2,
    2,
    "a"
   ],
   [
    "kart",
    2,
    4,
    "a"
   ],
   [
    "alt",
    5,
    2,
    "d"
   ]
  ],
  "bonus": "aka akar akla aktar ala ara arak arat ark art ata atak atla kal kar kara karla kartla kat katar katla lak laka lata tak taka takla tal talak talk tar tara tarak"
 },
 {
  "letters": "imenas",
  "w": 7,
  "h": 6,
  "words": [
   [
    "sinema",
    1,
    3,
    "a"
   ],
   [
    "amin",
    3,
    0,
    "d"
   ],
   [
    "mine",
    3,
    1,
    "a"
   ],
   [
    "isme",
    1,
    2,
    "d"
   ],
   [
    "sen",
    0,
    5,
    "a"
   ],
   [
    "mesai",
    6,
    0,
    "d"
   ]
  ],
  "bonus": "anemi ani anime asi eman emin esim esin esma ima iman inme ise isem isen ismen mai main mani mas men meni mis nam name nas nem nema nesim nim nisa sam san sanem sem sema semai sena sim sima sin sine"
 },
 {
  "letters": "mnaike",
  "w": 6,
  "h": 7,
  "words": [
   [
    "makine",
    0,
    0,
    "a"
   ],
   [
    "imkan",
    3,
    0,
    "d"
   ],
   [
    "ekim",
    2,
    2,
    "a"
   ],
   [
    "emin",
    0,
    4,
    "a"
   ],
   [
    "inek",
    0,
    2,
    "d"
   ],
   [
    "mekan",
    5,
    2,
    "d"
   ],
   [
    "keman",
    1,
    6,
    "a"
   ]
  ],
  "bonus": "akemi akim akne amin anemi anemik ani anime ekin eman enik ika ikame iken ikna ima iman inme inmek kaim kain kam kame kan kani kem kim kin mai main maki mani men meni mika mine mink nam name nem nema nim"
 },
 {
  "letters": "akypra",
  "w": 6,
  "h": 6,
  "words": [
   [
    "yaprak",
    0,
    5,
    "a"
   ],
   [
    "ark",
    5,
    3,
    "d"
   ],
   [
    "kara",
    2,
    3,
    "a"
   ],
   [
    "kap",
    2,
    3,
    "d"
   ],
   [
    "para",
    3,
    0,
    "d"
   ],
   [
    "yara",
    0,
    1,
    "a"
   ],
   [
    "ayak",
    0,
    0,
    "d"
   ]
  ],
  "bonus": "aka akar apak apar ara arak arap arka arp arpa arya aya ayar kapa kar kay kaya kayra pak park parka parya pay rap ray yak yaka yakar yap yapak yar yarak"
 },
 {
  "letters": "atkıys",
  "w": 7,
  "h": 6,
  "words": [
   [
    "yastık",
    1,
    5,
    "a"
   ],
   [
    "yatık",
    6,
    1,
    "d"
   ],
   [
    "yakıt",
    2,
    3,
    "a"
   ],
   [
    "kısa",
    3,
    0,
    "d"
   ],
   [
    "sayı",
    0,
    1,
    "a"
   ],
   [
    "yat",
    1,
    0,
    "d"
   ],
   [
    "kas",
    3,
    0,
    "a"
   ]
  ],
  "bonus": "aks aksı akı akıt ask askı ast astık ası asık atkı atık ayı ayık kast kasıt kat katı kay kayıt kıs kıt kıta kıy kıyas sat satı say sık tak takı tas tay tık tıka tıs yak yakı yas yatsı yatı yık yıka yıkat ıska"
 },
 {
  "letters": "rakzi",
  "w": 6,
  "h": 5,
  "words": [
   [
    "kiraz",
    0,
    0,
    "a"
   ],
   [
    "zira",
    4,
    0,
    "d"
   ],
   [
    "kar",
    0,
    0,
    "d"
   ],
   [
    "kira",
    2,
    2,
    "a"
   ],
   [
    "kaz",
    2,
    2,
    "d"
   ],
   [
    "arz",
    0,
    4,
    "a"
   ]
  ],
  "bonus": "ari ark ika ikaz irk kari kir kriz rika zar zir"
 },
 {
  "letters": "rkalits",
  "w": 8,
  "h": 6,
  "words": [
   [
    "kristal",
    0,
    3,
    "a"
   ],
   [
    "risk",
    2,
    2,
    "d"
   ],
   [
    "sirk",
    0,
    0,
    "d"
   ],
   [
    "lastik",
    4,
    0,
    "d"
   ],
   [
    "asil",
    6,
    0,
    "d"
   ],
   [
    "taksi",
    3,
    1,
    "a"
   ],
   [
    "sal",
    0,
    0,
    "a"
   ],
   [
    "kira",
    4,
    5,
    "a"
   ]
  ],
  "bonus": "ait akil akis akit akli aks aksi aktris ali alt ari ark art asi asit ask asli asri ast astik ati atik ika ila ilk irk irs isal ita kail kal kalsit kar kari karst kart kas kast kasti kat kati katil katli kil kir kist kit klas kral laik lak laski lika lir lira raks rast rika saik sair saki sakil salik salt sar sari sark sat satir sik sil silk sit ski star stil tak tal tali talik talk tar tarik tas tik tras"
 },
 {
  "letters": "sıamtra",
  "w": 8,
  "h": 7,
  "words": [
   [
    "tasarım",
    1,
    4,
    "a"
   ],
   [
    "tasma",
    3,
    2,
    "d"
   ],
   [
    "satır",
    2,
    6,
    "a"
   ],
   [
    "sırt",
    0,
    2,
    "a"
   ],
   [
    "masa",
    0,
    0,
    "d"
   ],
   [
    "sarma",
    7,
    1,
    "d"
   ],
   [
    "astar",
    5,
    0,
    "d"
   ],
   [
    "mars",
    0,
    0,
    "a"
   ]
  ],
  "bonus": "ama ara arat arma arsa art artma artı artım arı arıt arıtma asa asar asma asra asrı ast astım astır ası asım asır ata atası atma atım mart martı mas mastar mat mısra ram rast saat sam sar sara sarı sarım sat satma satı satım star sır sıra sırat sırma sıtma taam tam tar tara tarım tas tasa tasarı tasım tras tımar tır tırsma tıs"
 },
 {
  "letters": "alkainfr",
  "w": 8,
  "h": 7,
  "words": [
   [
    "karanfil",
    0,
    3,
    "a"
   ],
   [
    "kira",
    0,
    3,
    "d"
   ],
   [
    "kanal",
    3,
    2,
    "d"
   ],
   [
    "fark",
    5,
    3,
    "d"
   ],
   [
    "filan",
    7,
    1,
    "d"
   ],
   [
    "akla",
    1,
    0,
    "d"
   ],
   [
    "kalan",
    0,
    0,
    "a"
   ]
  ],
  "bonus": "afaki afi afla afra aka akan akar akil akli akran ala alan alfa ali alkan alna ana anal ani anla ara arak aran ari arif ark arka arnika faal faik fail fak fakir fal fala falan fan fani fanila far fil filar final frak frank ifa ika ikna ila ilan ilk inkar irfan irk kafa kafi kafir kail kain kal kalfa kan kana kani kar kara karan kari karina karla karna karni kil kin kir kirala klan kral laf laik lain lak laka lakin lan lif lika link lir lira nafi naif nail nakil nakli nal nar nara nifak raf rika rina"
 },
 {
  "letters": "dsiarek",
  "w": 9,
  "h": 8,
  "words": [
   [
    "karides",
    0,
    7,
    "a"
   ],
   [
    "daire",
    5,
    3,
    "d"
   ],
   [
    "asker",
    2,
    3,
    "d"
   ],
   [
    "direk",
    0,
    3,
    "d"
   ],
   [
    "idare",
    4,
    3,
    "a"
   ],
   [
    "adres",
    7,
    1,
    "d"
   ],
   [
    "kedi",
    2,
    5,
    "a"
   ],
   [
    "deri",
    4,
    0,
    "d"
   ],
   [
    "kader",
    1,
    1,
    "a"
   ]
  ],
  "bonus": "adi akdi akide akis aks aksi ari ark asi aside ask askeri asri dair dar dek dekar der ders dik dikse dire dirsek disk eda edi edik eksi erdik eri erik erika erk esir eski esrik iade ide idea idrak ika irade irk irs ise isek kadir kadri kaide kar kare kari kas kase kaside ker kersi kes kesir kesri kir kira kredi raks reis rika risk sade sadik saik sair saki sar sari sark seda sedir sek seki ser sera serdik seri sik sirk sirke ski"
 },
 {
  "letters": "dvmrneie",
  "w": 8,
  "h": 7,
  "words": [
   [
    "merdiven",
    0,
    2,
    "a"
   ],
   [
    "verim",
    2,
    0,
    "d"
   ],
   [
    "medeni",
    2,
    4,
    "a"
   ],
   [
    "devir",
    0,
    0,
    "a"
   ],
   [
    "din",
    7,
    0,
    "d"
   ],
   [
    "dev",
    4,
    4,
    "d"
   ],
   [
    "demir",
    0,
    0,
    "d"
   ],
   [
    "evren",
    3,
    6,
    "a"
   ]
  ],
  "bonus": "dem deme den dene deni denim denme der dere deren deri derin derme deve devim devin deviren devirme devre devri devrim devrime devrin devrine dire direme diren direnme dren ede eden eder ederim edi edim edin edinme ediver emdir emdiren emen emin emir emre emredin emri emrin emrinde emrine ender ene erdem eren eri erim erime erin erme ermin ever evin evre evrim ide inme ivme mede meden men meni merde meri mide minder mine mir nedim nedime nem nere nev nevri nevrim nim remi rende ver verem veren veri verme"
 },
 {
  "letters": "ptokraal",
  "w": 10,
  "h": 7,
  "words": [
   [
    "portakal",
    2,
    2,
    "a"
   ],
   [
    "toprak",
    3,
    1,
    "d"
   ],
   [
    "parlak",
    8,
    1,
    "d"
   ],
   [
    "plak",
    5,
    6,
    "a"
   ],
   [
    "olta",
    5,
    0,
    "d"
   ],
   [
    "kalp",
    6,
    4,
    "a"
   ],
   [
    "ortak",
    0,
    5,
    "a"
   ],
   [
    "rota",
    4,
    0,
    "a"
   ],
   [
    "park",
    1,
    3,
    "d"
   ],
   [
    "kol",
    6,
    4,
    "d"
   ]
  ],
  "bonus": "aka akar akla akor akort aktar ala alo alp alt alto aort apak apar aport aptal ara arak arap arat ark arka arp arpa art ata atak atla kal kap kapa kapat kapla kapora kaporta kar kara karla karo kart kartal kartla kat katar katla klapa klor kola kop kopar kopart kor kora koral kort kot kota kotra kral lak laka lakap lap lapa lata lok lop lor lort lot lota ola olarak opal ora orak oral orta ortakla ortala otla otlak pak pakla pakt pal pala palto para parka parla parlat parola pat pata patla patlak plaka plato polar polat polka portal pot pota rap roka rol rop rot tak taka takla tal talak talk tap tapa tar tara tarak tarla tok toka tol top topak topakla topal topalak toparla toparlak topla toprakla tor torak trap trok trol"
 }
];
