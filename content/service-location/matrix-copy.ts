import type { DistrictMatrixPracticeSlug, Locale } from '@/lib/constants';
import type { DistrictSlug } from '@/lib/location-directory';

export interface ServiceMatrixUiCopy {
  overviewHeading: string;
  scopeHeading: string;
  forumContextHeading: string;
  recordsHeading: string;
  practicalConsiderationsHeading: string;
  advocateRoleHeading: string;
  faqsHeading: string;
  officeCoordinationHeading: string;
  otherServicesInLocationHeading: string;
  otherLocationsForServiceHeading: string;
  relatedDistrictGuideHeading: string;
  locationPageLinkLabelPrefix: string;
  serviceOverviewLinkLabelPrefix: string;
  districtHubLinkLabelPrefix: string;
  allAreasServedLabel: string;
  officialCorrespondenceHeading: string;
  officialCorrespondenceBody: string;
  writtenEnquiryLabel: string;
  officeParticularsLabel: string;
  disclaimerNote: string;
}

export type LocationClusterKind = 'hq' | 'corridor' | 'agrarian' | 'highland';

const LOCATION_CLUSTER_MAP: Record<string, LocationClusterKind> = {
  dhule: 'hq',
  nandurbar: 'hq',
  nashik: 'hq',
  pune: 'hq',
  haveli: 'corridor',
  maval: 'corridor',
  shirur: 'corridor',
  khed: 'corridor',
  malegaon: 'corridor',
  sinnar: 'corridor',
  niphad: 'corridor',
  shirpur: 'corridor',
  shahada: 'corridor',
  sakri: 'agrarian',
  shindkheda: 'agrarian',
  yeola: 'agrarian',
  nandgaon: 'agrarian',
  chandwad: 'agrarian',
  deola: 'agrarian',
  baramati: 'agrarian',
  daund: 'agrarian',
  indapur: 'agrarian',
  purandar: 'agrarian',
  junnar: 'agrarian',
  ambegaon: 'agrarian',
  taloda: 'agrarian',
  navapur: 'agrarian',
  mulshi: 'highland',
  bhor: 'highland',
  velhe: 'highland',
  baglan: 'highland',
  kalwan: 'highland',
  dindori: 'highland',
  peth: 'highland',
  surgana: 'highland',
  igatpuri: 'highland',
  trimbakeshwar: 'highland',
  akkalkuwa: 'highland',
  akrani: 'highland',
};

const LOCATION_LOCAL_CONTEXT: Record<
  string,
  { civic: Record<Locale, string>; community: Record<Locale, string> }
> = {
  dhule: {
    civic: {
      en: 'Dhule Municipal Corporation precincts, Deopur-Sakri Road wards, and Khandesh District Sessions headquarters',
      mr: 'धुळे महानगरपालिका विभाग, देवपूर-साक्री रोड वॉर्ड आणि खान्देश जिल्हा व सत्र न्यायालय मुख्यालय',
    },
    community: {
      en: 'cotton-oilmill merchants, highway transport operators along NH-52/NH-53, and district institutional offices',
      mr: 'कापूस व तेलगिरणी व्यापारी, राष्ट्रीय महामार्ग ५२/५३ वाहतूकदार आणि जिल्हास्तरीय संस्था',
    },
  },
  sakri: {
    civic: {
      en: 'Sakri kasba taluka courts, Pimpalner Shivaji Maharaj Chowk surroundings, and Nizampur-Kan river basin villages',
      mr: 'साक्री तालुका न्यायालय, पिंपळनेर छत्रपती शिवाजी महाराज चौक परिसर आणि निजामपूर-कान खोरे गावे',
    },
    community: {
      en: 'solar-wind energy vendors, Pimpalner grain-timber traders, and western Dhule rural families',
      mr: 'पवन व सौर ऊर्जा प्रकल्प कंत्राटदार, पिंपळनेर धान्य-लाकूड बाजारपेठ आणि पश्चिम धुळे नागरिक',
    },
  },
  shirpur: {
    civic: {
      en: 'Shirpur-Warwade municipal council wards, Karvand naka educational campuses, and Madhya Pradesh border checkpoints',
      mr: 'शिरपूर-वरवाडे नगरपरिषद प्रभाग, करवंद नाका शैक्षणिक संकुले आणि मध्य प्रदेश सीमा नाका पट्टा',
    },
    community: {
      en: 'spinning mills, Tapi basin farmers, Boradi-Thalner market guilds, and highway logistics operators',
      mr: 'सूतगिरणी कामगार, तापी खोरे शेतकरी, बोराडी-थाळनेर बाजारपेठ आणि महामार्ग वाहतूक व्यावसायिक',
    },
  },
  shindkheda: {
    civic: {
      en: 'Shindkheda civil-magisterial courts, Dondaicha-Warwade municipal wards, and Chimthana-Nardana railway stations',
      mr: 'शिंदखेडा दिवाणी-दंडाधिकारी न्यायालय, दोंडाईचा-वरवाडे नगरपरिषद आणि चिमठाणा-नरडाणा रेल्वे परिसर',
    },
    community: {
      en: 'Dondaicha textile ginning units, wholesale pulse brokers, and Tapi southern canal cultivators',
      mr: 'दोंडाईचा जिनिंग-प्रेसिंग उद्योग, कडधान्य आडत व्यापारी आणि तापी दक्षिण कालवा पट्ट्यातील नागरिक',
    },
  },
  nandurbar: {
    civic: {
      en: 'Nandurbar collectorate administrative wing, Korit-Dhekwad urban extensions, and Tapi railway junction precincts',
      mr: 'नंदुरबार जिल्हाधिकारी व सत्र संकुल, कोरीट-ढेकवड नागरी विस्तार आणि रेल्वे जंक्शन परिसर',
    },
    community: {
      en: 'chilli-spice wholesale mandis, interstate Surat freight contractors, and Khandesh tribal-welfare offices',
      mr: 'मिरची व मसाला बाजार समिती, सुरत मालवाहतूक कंत्राटदार आणि खान्देश जिल्हा सेवा क्षेत्र',
    },
  },
  shahada: {
    civic: {
      en: 'Shahada municipal divisions, Prakasha Gomai-Tapi confluence circles, and Mhasawad-Mandane revenue blocks',
      mr: 'शहादा नगरपरिषद प्रभाग, प्रकाशा गोमाई-तापी संगम परिसर आणि म्हसावद-मंदाणे तालुका रस्ते',
    },
    community: {
      en: 'cooperative sugar factories, Gomai dairy unions, and northern Nandurbar trading establishments',
      mr: 'सहकारी साखर कारखाने, गोमाई दुग्ध संघ आणि उत्तर नंदुरबार व्यापार पेठा',
    },
  },
  taloda: {
    civic: {
      en: 'Taloda municipal limits, Somawal-Ranzani rural tracts, and Dhanora-Borad foothill transit lanes',
      mr: 'तळोदा नगरपरिषद हद्द, सोमवाल-रांझणी ग्रामीण परिसर आणि धनोरा-बोराड सातपुडा पायथा मार्ग',
    },
    community: {
      en: 'horticultural produce suppliers, Satpura timber-bamboo traders, and local civic households',
      mr: 'फळबाग उत्पादक व्यापारी, सातपुडा वनउपज व्यवसाय आणि स्थानिक नागरी कुटुंबे',
    },
  },
  navapur: {
    civic: {
      en: 'Navapur town interstate railway border, Chinchpada-Visarwadi NH-53 corridor, and western Gujarat frontier points',
      mr: 'नवापूर आंतरराज्य रेल्वे सीमा, चिंचपाडा-विसरवाडी एनएच-५३ पट्टा आणि गुजरात सरहद्द नाके',
    },
    community: {
      en: 'poultry feed enterprises, Surat textile job-work commuters, and highway transit carriage firms',
      mr: 'कुक्कुटपालन व खाद्य उद्योजक, सुरत वस्त्रोद्योग प्रवासी कामगार आणि महामार्ग वाहतूक संस्था',
    },
  },
  akkalkuwa: {
    civic: {
      en: 'Akkalkuwa tahsil court complex, Khapar-Molgi border lanes, and Narmada valley resettlement clusters',
      mr: 'अक्कलकुवा तहसील व दंडाधिकारी संकुल, खापर-मोलगी सीमा मार्ग आणि नर्मदा पुनर्वसन वसाहती',
    },
    community: {
      en: 'education campus staff, Sardar Sarovar rehabilitation families, and weekly forest-produce hats',
      mr: 'शैक्षणिक संस्था कर्मचारी, सरदार सरोवर पुनर्वसित कुटुंबे आणि स्थानिक आठवडे बाजार व्यापारी',
    },
  },
  akrani: {
    civic: {
      en: 'Akrani (Dhadgaon) high Satpura plateau courts, Toranmal ghat passes, and Roshmal-Mandvi hill hamlets',
      mr: 'अक्राणी (धडगाव) सातपुडा पठार न्यायालय, तोरणमाळ घाट मार्ग आणि रोषमाळ-मांडवी डोंगरी पाडे',
    },
    community: {
      en: 'Ashram school employees, hill forest-gatherers, and remote northern administrative staff',
      mr: 'आश्रमशाळा कर्मचारी, डोंगरी आदिवासी कुटुंबे आणि उत्तर सातपुडा शासकीय कर्मचारी',
    },
  },
  nashik: {
    civic: {
      en: 'Nashik District and Family Courts at Panchavati, Nashik Road-College Road wards, and Satpur-Ambad belts',
      mr: 'नाशिक जिल्हा व कौटुंबिक न्यायालये, पंचवटी-नाशिक रोड प्रभाग आणि सातपूर-अंबड नागरी विभाग',
    },
    community: {
      en: 'precision engineering suppliers, urban residential associations, banking branches, and service professionals',
      mr: 'अभियांत्रिकी पुरवठादार, नागरी गृहनिर्माण सभासद, बँक शाखा आणि नोकरदार कुटुंबे',
    },
  },
  malegaon: {
    civic: {
      en: 'Malegaon Additional Sessions division, Mosam-Girna river wards, and Camp-Soygaon municipal circles',
      mr: 'मालेगाव अतिरिक्त सत्र न्यायालय, मोसम-गिरणा प्रभाग आणि कॅम्प-सोयगाव महानगर क्षेत्र',
    },
    community: {
      en: 'powerloom sizing workshops, yarn traders, wholesale cloth merchants, and Dabhadi market families',
      mr: 'यंत्रमाग व सायझिंग कारखानदार, सूत व्यापारी, कापड बाजार आणि दाभाडी परिसर नागरिक',
    },
  },
  sinnar: {
    civic: {
      en: 'Sinnar Pune-Nashik highway courts, Musalgaon-Malegaon industrial belts, and Gondegaon-Wavi village blocks',
      mr: 'सिन्नर पुणे-नाशिक महामार्ग न्यायालय, मुसळगाव-मालेगाव औद्योगिक परिसर आणि गोंदेगाव-वावी पट्टा',
    },
    community: {
      en: 'automotive component fabricators, wind-sector vendors, warehouse operators, and rural households',
      mr: 'वाहन सुटेभाग कारखानदार, गोदाम चालक, पवन-ऊर्जा पुरवठादार आणि ग्रामीण कुटुंबे',
    },
  },
  niphad: {
    civic: {
      en: 'Niphad Civil-Magisterial seat, Pimpalgaon Baswant-Lasalgaon railway towns, and Kadwa-Godavari irrigated tracts',
      mr: 'निफाड दिवाणी-फौजदारी न्यायालय, पिंपळगाव बसवंत-लासलगाव रेल्वे गावे आणि गोदावरी-कादवा खोरे',
    },
    community: {
      en: 'grape export packhouses, onion APMC commission agents, cold-storage operators, and agrarian families',
      mr: 'द्राक्ष निर्यातदार पॅकहाऊस, कांदा बाजार अडते, शीतगृह चालक आणि शेतकरी कुटुंबे',
    },
  },
  yeola: {
    civic: {
      en: 'Yeola eastern highway borders toward Kopargaon, Nagarsul-Andarsul circles, and Manmad-Ahmednagar rail lines',
      mr: 'येवला तालुका न्यायालय, नगरसूल, अंदरसूल व बाभूळगाव महसूल मंडळे आणि कोपरगाव मनमाड मार्ग',
    },
    community: {
      en: 'Paithani handloom weaver families, silk-zari suppliers, agro-grain merchants, and municipal households',
      mr: 'पैठणी हातमाग विणकर कुटुंबे, रेशीम व जरी व्यावसायिक, कापड दलाल आणि धान्य बाजार व्यापारी',
    },
  },
  nandgaon: {
    civic: {
      en: 'Nandgaon subdivision, Manmad broad-gauge rail junction wards, and Bolthan-Sakore eastern roads',
      mr: 'नांदगाव दिवाणी व फौजदारी न्यायालय, मनमाड रेल्वे जंक्शन, बोलठाण व साकोरे पूर्व सीमा गावे',
    },
    community: {
      en: 'railway division employees, fuel-depot contractors, pulse warehouse dealers, and dryland farming families',
      mr: 'मनमाड रेल्वे कर्मचारी, इंधन डेपो वाहतूक कंत्राटदार, कडधान्य गोदामे आणि कोरडवाहू शेतकरी',
    },
  },
  chandwad: {
    civic: {
      en: 'Chandwad NH-60 mountain-pass plateau, Rahud-Vadalibhoi market hubs, and central Nashik rural crossings',
      mr: 'चांदवड न्यायदंडाधिकारी न्यायालय, राहुड, वडाळीभोई व सोग्रस राष्ट्रीय महामार्ग साठ घाट पठार',
    },
    community: {
      en: 'toll-corridor transporters, tomato-onion crate dealers, Sogras highway hotels, and local households',
      mr: 'महामार्ग टोल वाहतूक कंत्राटदार, टोमॅटो व कांदा क्रेट व्यापारी, सोग्रस मार्ग विक्रेते आणि नागरिक',
    },
  },
  deola: {
    civic: {
      en: 'Deola Umrane trading junctions, Lohoner-Khalap Girna circles, and Satana-Chandwad connecting corridors',
      mr: 'देवळा तालुका न्यायालय, उमराणे कृषी उपबाजार, लोहोनेर व खालप गिरणा खोरे ग्रामीण रस्ते',
    },
    community: {
      en: 'maize-pomegranate marketing societies, rural credit cooperatives, and Bhawade valley farming households',
      mr: 'मका व डाळिंब बाजार समित्या, ग्रामीण सहकारी पतसंस्था, उमराणे अडते आणि भावडे खोरे रहिवासी',
    },
  },
  baglan: {
    civic: {
      en: 'Satana municipal council wards, Taharabad-Nampur-Jaykheda Aram river belts, and Mulher northern borders',
      mr: 'सटाणा नगरपरिषद प्रभाग, ताहराबाद, नामपूर, जायखेडा आरम खोरे आणि मुल्हेर उत्तर सीमा पट्टा',
    },
    community: {
      en: 'pomegranate-onion grower cooperatives, Satana taluka wholesale merchants, and northern taluka households',
      mr: 'डाळिंब व कांदा उत्पादक संस्था, सटाणा घाऊक बाजारपेठ व्यापारी, आडते आणि उत्तर नाशिक रहिवासी',
    },
  },
  kalwan: {
    civic: {
      en: 'Kalwan Abhona upper Girna seat, Saptashringi Garh foothill pilgrims, and Surgana-Dindori cross-roads',
      mr: 'कळवण दिवाणी न्यायालय, अभोणा गिरणा खोरे, सप्तशृंगी गड नांदुरी रस्ता आणि देवळा जोडणी मार्ग',
    },
    community: {
      en: 'temple-town guesthouses, upper Girna canal growers, Bej-Desrane merchants, and tribal welfare staff',
      mr: 'नांदुरी धर्मशाळा चालक, वरची गिरणा कालवा शेतकरी, बेज व देसराणे व्यापारी आणि नागरी कुटुंबे',
    },
  },
  dindori: {
    civic: {
      en: 'Dindori Vani-Ozar road courts, Karanjwan reservoir villages, and northern Nashik agro-processing belts',
      mr: 'दिंडोरी तालुका न्यायालय, वणी, ओझर, कोचरगाव मार्ग, करंजवण धरण गावे आणि तळेगाव वणी पट्टा',
    },
    community: {
      en: 'winery and vineyard contractors, flower-polyhouse units, Ozar aerospace workers, and rural families',
      mr: 'द्राक्ष व वाईनरी उद्योजक, पॉलीहाऊस फुलशेती उत्पादक, ओझर विमानतळ कर्मचारी आणि ग्रामीण कुटुंबे',
    },
  },
  peth: {
    civic: {
      en: 'Peth western Sahyadri forest ghat headquarters, Harsul-Karanjali roads, and Gujarat Valsad-Dang frontiers',
      mr: 'पेठ न्यायदंडाधिकारी न्यायालय, सह्याद्री डोंगरी तालुका, हरसूल, करंजाळी रस्ते आणि गुजरात डांग सीमा',
    },
    community: {
      en: 'paddy-nagli forest communities, Gujarat border timber-transport drivers, and local block employees',
      mr: 'भात व नाचणी उत्पादक आदिवासी कुटुंबे, गुजरात वलसाड लाकूड वाहतूक चालक आणि तालुका कर्मचारी',
    },
  },
  surgana: {
    civic: {
      en: 'Surgana Barhe-Umbharthan border ranges, Hatgad-Bansda frontier tracks, and northwestern forested hills',
      mr: 'सुरगाणा तालुका न्यायालय, बाऱ्हे, उंबरठाण डोंगररांग, हातगड व बांसदा गुजरात सीमा रस्ते',
    },
    community: {
      en: 'Dang border bamboo cooperatives, seasonal cashew-mango suppliers, and hill hamlet residents',
      mr: 'डांग सीमा बांबू सहकारी संस्था, काजू व आंबा उत्पादक, करंजूल पाडे आणि डोंगरी गाव कुटुंबे',
    },
  },
  igatpuri: {
    civic: {
      en: 'Igatpuri Thal Ghat Mumbai-Agra expressway courts, Ghoti town markets, and Kasara mountain pass stations',
      mr: 'इगतपुरी थळ घाट न्यायालय, घोटी खुर्द बाजार, कसारा रेल्वे घाट व दारणा धरण परिसर गावे',
    },
    community: {
      en: 'hospitality resort managers, Darna-Vaitarna service contractors, and Mumbai-Nashik daily commuters',
      mr: 'हॉटेल व रिसॉर्ट सेवा कर्मचारी, दारणा व वैतरणा कंत्राटदार, तसेच इगतपुरी ते कसारा प्रवासी वर्ग',
    },
  },
  trimbakeshwar: {
    civic: {
      en: 'Trimbakeshwar Brahmagiri heritage municipality, Kushavarta civic wards, and Anjaneri-Harsul western roads',
      mr: 'त्र्यंबकेश्वर ब्रह्मगिरी नगरपरिषद प्रभाग, कुशावर्त तीर्थ, अंजनेरी डोंगर व हरसूल पहिने मार्ग',
    },
    community: {
      en: 'charitable religious endowments, dharmashala trustees, pilgrim lodge operators, and hillside households',
      mr: 'धार्मिक न्यास व विश्वस्त संस्था, यात्री निवास व्यवस्थापक, पुजारी कुटुंबे आणि पहिने ग्रामस्थ',
    },
  },
  pune: {
    civic: {
      en: 'Pune Shivajinagar District and Family Courts, Camp-Kothrud-Deccan wards, and municipal administrative precincts',
      mr: 'पुणे शिवाजीनगर जिल्हा व कौटुंबिक न्यायालये, कॅम्प, कोथरूड, डेक्कन भाग आणि महानगरपालिका क्षेत्र',
    },
    community: {
      en: 'software-enterprise service vendors, housing society federations, institutional lenders, and city professionals',
      mr: 'माहिती तंत्रज्ञान पुरवठादार, सहकारी गृहनिर्माण संस्था, बँक वित्त अधिकारी आणि नागरी व्यावसायिक',
    },
  },
  haveli: {
    civic: {
      en: 'Haveli Wagholi-Undri-Khadakwasla-Hadapsar metropolitan fringe rings and Pune suburban magistrate jurisdictions',
      mr: 'हवेली उपनगर व पुणे महानगर परिघ, वाघोली, उंड्री, खडकवासला, हडपसर व केसनंद ग्रामीण मंडळे',
    },
    community: {
      en: 'suburban apartment associations, Wagholi logistics builders, hardware dealers, and commuter families',
      mr: 'नवीन सहकारी गृहनिर्माण संस्था, वाघोली गोदामे व बांधकाम कंत्राटदार, लोणी काळभोर रहिवासी कुटुंबे',
    },
  },
  maval: {
    civic: {
      en: 'Vadgaon Maval court headquarters, Talegaon Dabhade-Kamshet-Lonavala Expressway stretch, and Indrayani valley',
      mr: 'वडगाव मावळ न्यायालय, तळेगाव दाभाडे, कामशेत, लोणावळा द्रुतगती महामार्ग व इंद्रायणी खोरे',
    },
    community: {
      en: 'Talegaon automotive plants, Lonavala hospitality establishments, warehousing fleets, and commuter families',
      mr: 'तळेगाव कारखाना कामगार व पुरवठादार, लोणावळा व खंडाळा पर्यटन व्यावसायिक आणि स्थानिक कुटुंबे',
    },
  },
  mulshi: {
    civic: {
      en: 'Paud Mulshi taluka court seat, Hinjewadi Phase sectors, and Pirangut-Tamhini mountain corridor',
      mr: 'पौड मुळशी तालुका न्यायालय, हिंजवडी, माण, मारुंजी प्रभाग आणि पिरंगुट व ताम्हिणी घाट मार्ग',
    },
    community: {
      en: 'Hinjewadi IT professionals, Pirangut plant contractors, Lavale university campuses, and valley households',
      mr: 'हिंजवडी माहिती तंत्रज्ञान अभियंते, पिरंगुट व कासारसाई कारखाना कंत्राटदार, लवले विद्यार्थी कुटुंबे',
    },
  },
  shirur: {
    civic: {
      en: 'Shirur Ghodnadi judicial courts, Ranjangaon-Karegaon industrial estate clusters, and Shikrapur NH-753F route',
      mr: 'शिरूर घोडनदी न्यायालय, रांजणगाव, कारेगाव औद्योगिक कारखाने, शिक्रापूर व तळेगाव ढमढेरे मार्ग',
    },
    community: {
      en: 'Ranjangaon OEM ancillaries, appliance plant workers, Shikrapur freight movers, and Ghod basin growers',
      mr: 'रांजणगाव सुटेभाग उत्पादक, शिक्रापूर मालवाहतूक चालक, न्हावरा व्यापारी आणि घोडनदी शेतकरी',
    },
  },
  baramati: {
    civic: {
      en: 'Baramati Karha basin civil-criminal courts, Vidyanagari educational hub, and Malegaon Budruk cooperative circle',
      mr: 'बारामती कऱ्हा खोरे दिवाणी व फौजदारी न्यायालय, विद्यानगरी संकुल, माळेगाव बुद्रुक व सुपा परिसर',
    },
    community: {
      en: 'cooperative sugar and textile mills, engineering institutions, APMC dairy federations, and city traders',
      mr: 'माळेगाव व सोमेश्वर सहकारी साखर कारखाने, वस्त्रोद्योग घटक, दूध संकलन संघ आणि बाजार व्यापारी',
    },
  },
  daund: {
    civic: {
      en: 'Daund major Western Railway junction wards, Patas-Kedgaon-Yavat NH-65 stretch, and Bhima river tracts',
      mr: 'दौंड मध्य रेल्वे जंक्शन प्रभाग, पाटस, केडगाव, यवत पुणे सोलापूर महामार्ग आणि भीमा नदी काठ',
    },
    community: {
      en: 'railway yard staff, Kurkumbh chemical-pharma employees, highway milk chillers, and canal households',
      mr: 'दौंड रेल्वे यार्ड कर्मचारी, कुरकुंभ रसायन कारखाना कामगार, वरवंड दूध उत्पादक आणि ग्रामीण कुटुंबे',
    },
  },
  indapur: {
    civic: {
      en: 'Indapur Bhigwan-Nimgaon Ketki Ujani backwater towns, Bavda border roads, and Bhima-Nira eastern plains',
      mr: 'इंदापूर दिवाणी न्यायालय, भिगवण, निमगाव केतकी, उजनी जलाशय काठ, बावडा आणि भीमा नीरा संगम',
    },
    community: {
      en: 'Ujani fishery cooperatives, highway sugar mills, transport brokers, and eastern Pune families',
      mr: 'उजनी मत्स्य सहकारी संस्था, नीरा साखर कारखाना पुरवठादार, इंदापूर महामार्ग वाहतूकदार व कुटुंबे',
    },
  },
  bhor: {
    civic: {
      en: 'Bhor Nira valley courts, Nasrapur-Khed Shivapur NH-48 intersections, and Bhatghar dam rural circles',
      mr: 'भोर नीरा नदी न्यायालय, नसरापूर, खेड शिवापूर महामार्ग चौक आणि भाटघर धरण व अंबावडे भाग',
    },
    community: {
      en: 'industrial chemical units along Nasrapur-Bhor road, reservoir villages, and Pune-Satara commuters',
      mr: 'नसरापूर व भोर औद्योगिक घटक, भाटघर धरण पुनर्वसित गावे, तसेच पुणे ते सातारा प्रवासी कुटुंबे',
    },
  },
  velhe: {
    civic: {
      en: 'Velhe Rajgad Fort valley hamlets, Panshet-Warasgaon reservoir roads, and Pasli-Karanjawane rural blocks',
      mr: 'वेल्हे राजगड पायथा न्यायालय, पानशेत व वरसगाव धरण रस्ते, पासली आणि करंजावणे डोंगरी गावे',
    },
    community: {
      en: 'mountain eco-tourism homestay operators, reservoir catchment cultivators, and remote valley families',
      mr: 'डोंगरी निसर्ग पर्यटन व्यावसायिक, पानशेत पाणलोट भागातील शेतकरी आणि वेल्हे खोरे कुटुंबे',
    },
  },
  purandar: {
    civic: {
      en: 'Purandar Saswad judicial complex, Jejuri town municipal limits, and Walha-Dive ghat corridor roads',
      mr: 'पुरंदर सासवड न्यायालय संकुल, जेजुरी नगरपरिषद प्रभाग, वाल्हा, दिवे घाट व निरा शिवतक्रार रस्ते',
    },
    community: {
      en: 'Jejuri manufacturing plants, Saswad fig-custard-apple cooperatives, pilgrim trustees, and town families',
      mr: 'जेजुरी औद्योगिक वसाहत कामगार, सासवड अंजीर व सीताफळ बागायतदार, जेजुरी विश्वस्त व नागरिक',
    },
  },
  khed: {
    civic: {
      en: 'Khed Rajgurunagar magistrate seat, Chakan-Alandi-Chimbali NH-60 corridor, and Bhama-Chaskaman belts',
      mr: 'खेड राजगुरूनगर दंडाधिकारी न्यायालय, चाकण, आळंदी, चिंबळी नाशिक महामार्ग व भामा चासकमान धरण',
    },
    community: {
      en: 'Chakan automobile assembly vendors, Alandi pilgrim charities, contract workforce, and industrial suppliers',
      mr: 'चाकण वाहन सुटेभाग कंत्राटदार, आळंदी वारकरी संस्था, मेदनकरवाडी कामगार व औद्योगिक पुरवठादार',
    },
  },
  junnar: {
    civic: {
      en: 'Junnar Kukadi-Mina plains, Narayangaon-Alephata Pune-Nashik highway crossroads, and Shivneri foothills',
      mr: 'जुन्नर कुकडी व मीना नदी खोरे न्यायालय, नारायणगाव, आळेफाटा चौक, ओतूर आणि शिवनेरी पायथा',
    },
    community: {
      en: 'Alephata onion-grape transport syndicates, Narayangaon telescope-science staff, and valley households',
      mr: 'आळेफाटा कांदा व द्राक्ष वाहतूकदार, खोडद व नारायणगाव तांत्रिक कर्मचारी आणि कुकडी रहिवासी',
    },
  },
  ambegaon: {
    civic: {
      en: 'Ambegaon Manchar administrative courts, Ghodegaon-Dimbhe tribal foothill belt, and Bhimashankar slopes',
      mr: 'आंबेगाव मंचर तालुका न्यायालय, घोडेगाव, डिंभे धरण डोंगरी पट्टा, पारगाव आणि भीमाशंकर पायथा',
    },
    community: {
      en: 'Manchar potato-milk cooperative unions, Dimbhe dam rural blocks, and Awasari college households',
      mr: 'मंचर बटाटा व दुग्ध सहकारी संघ, अवसरी तांत्रिक महाविद्यालय कर्मचारी आणि डिंभे खोरे कुटुंबे',
    },
  },
};

export function getLocationLocalContext(locSlug: string, locale: Locale) {
  const rec = LOCATION_LOCAL_CONTEXT[locSlug];
  return {
    civic: rec?.civic[locale] ?? '',
    community: rec?.community[locale] ?? '',
  };
}

const SERVICE_CLUSTER_NOTE: Record<
  DistrictMatrixPracticeSlug,
  Record<
    LocationClusterKind,
    Record<Locale, (locDisplay: string, districtName: string, subregionLabel: string) => string>
  >
> = {
  'civil-law': {
    hq: {
      en: (locDisplay, districtName, subregionLabel) =>
        `As a district-seat urban court centre (${subregionLabel}), civil claims in ${locDisplay} distinguish between Small Causes, Commercial Divisions, and Civil Judge courts at ${districtName}.`,
      mr: (locDisplay, districtName, subregionLabel) =>
        `${locDisplay} (${subregionLabel}) परिसरातील दिवाणी प्रकरणांत लघुवाद, व्यावसायिक व ${districtName} दिवाणी न्यायालयांचे आर्थिक अधिकारक्षेत्र तपासले जाते.`,
    },
    corridor: {
      en: (locDisplay, districtName, subregionLabel) =>
        `Across commercial and industrial transit belts (${subregionLabel}), civil documentation in ${locDisplay} prioritises vendor contracts, statutory notice replies, and limitation compliance before ${districtName} courts.`,
      mr: (locDisplay, districtName, subregionLabel) =>
        `${locDisplay} (${subregionLabel}) परिसरातील दिवाणी वादांत व्यापार करार, वैधानिक नोटिसा व ${districtName} न्यायालयांतील मुदत कायदा तपासला जातो.`,
    },
    agrarian: {
      en: (locDisplay, districtName, subregionLabel) =>
        `In taluka and market-town civil courts (${subregionLabel}), disputes linked with ${locDisplay} examine written acknowledgements, easement or partition records, and pecuniary appeals to ${districtName}.`,
      mr: (locDisplay, districtName, subregionLabel) =>
        `${locDisplay} (${subregionLabel}) तालुका दिवाणी प्रकरणांत करार पावत्या, हक्क-वाटप कागदपत्रे व ${districtName} जिल्हा अपिले यांचा समन्वय तपासला जातो.`,
    },
    highland: {
      en: (locDisplay, districtName, subregionLabel) =>
        `Within regional subdivisions (${subregionLabel}), civil proceedings tied to ${locDisplay} account for prior demand notices, local registry particulars, and scheduling distance from ${districtName} appellate courts.`,
      mr: (locDisplay, districtName, subregionLabel) =>
        `${locDisplay} (${subregionLabel}) उपविभागातील दिवाणी प्रकरणांत पूर्वनोटीस, स्थानिक अभिलेख व ${districtName} अपिलीय न्यायालयाच्या सुनावणी अंतराचा विचार केला जातो.`,
    },
  },
  'criminal-law': {
    hq: {
      en: (locDisplay, districtName, subregionLabel) =>
        `Across metropolitan and district-seat policing divisions (${subregionLabel}), criminal defence in ${locDisplay} separates bailable magistrate dockets from Sessions-triable and economic offence proceedings at ${districtName}.`,
      mr: (locDisplay, districtName, subregionLabel) =>
        `${locDisplay} (${subregionLabel}) परिसरातील फौजदारी प्रकरणांत पोलीस ठाणे कार्यक्षेत्र, न्यायदंडाधिकारी जामीन आणि ${districtName} सत्र न्यायालयाचे अधिकारक्षेत्र पाहिले जाते.`,
    },
    corridor: {
      en: (locDisplay, districtName, subregionLabel) =>
        `Along industrial and highway transit stations (${subregionLabel}), criminal instructions in ${locDisplay} prioritise immediate arrest/remand verification, bail bonds, and Sessions coordination at ${districtName}.`,
      mr: (locDisplay, districtName, subregionLabel) =>
        `${locDisplay} (${subregionLabel}) महामार्ग व औद्योगिक पट्ट्यातील फौजदारी प्रकरणांत अटक व रिमांड नोंदी, जामीन अटी आणि ${districtName} सत्र न्यायालयीन समन्वय तपासला जातो.`,
    },
    agrarian: {
      en: (locDisplay, districtName, subregionLabel) =>
        `At taluka police station and JMFC levels (${subregionLabel}), criminal matters in ${locDisplay} focus on statutory remand compliance, private complaint scrutiny, and bail filings before ${districtName} Sessions Court.`,
      mr: (locDisplay, districtName, subregionLabel) =>
        `${locDisplay} (${subregionLabel}) तालुका पातळीवर पोलीस स्टेशन रिमांड, खाजगी तक्रार कार्यवाही आणि ${districtName} सत्र न्यायालयातील अटकपूर्व जामीन प्रक्रिया महत्त्वाची ठरते.`,
    },
    highland: {
      en: (locDisplay, districtName, subregionLabel) =>
        `In distant taluka policing circles (${subregionLabel}), criminal matters from ${locDisplay} require timely coordination between local JMFC remand orders and anticipatory bail hearings in ${districtName} Sessions Court.`,
      mr: (locDisplay, districtName, subregionLabel) =>
        `${locDisplay} (${subregionLabel}) भागातील फौजदारी प्रकरणांत स्थानिक दंडाधिकारी रिमांड सुनावणी व ${districtName} सत्र न्यायालयातील जामीन अर्जांचा वेळेत समन्वय आवश्यक असतो.`,
    },
  },
  'family-law': {
    hq: {
      en: (locDisplay, districtName, subregionLabel) =>
        `At dedicated district seats (${subregionLabel}), matrimonial and custody filings from ${locDisplay} follow Family Court counselling protocols, income disclosure affidavits, and interim support hearings at ${districtName}.`,
      mr: (locDisplay, districtName, subregionLabel) =>
        `${locDisplay} (${subregionLabel}) येथे कौटुंबिक न्यायालयातील समुपदेशन, उत्पन्न प्रतिज्ञापत्रे व अंतरिम पोटगी सुनावणी ${districtName} मुख्यपीठावर पार पडते.`,
    },
    corridor: {
      en: (locDisplay, districtName, subregionLabel) =>
        `In residential and employment belts (${subregionLabel}), family litigation in ${locDisplay} emphasises matrimonial domicile proof, Rajnesh v. Neha asset disclosures, and mediation coordination with ${districtName} forums.`,
      mr: (locDisplay, districtName, subregionLabel) =>
        `${locDisplay} (${subregionLabel}) पट्ट्यातील कौटुंबिक प्रकरणांत निवासस्थान पुरावे, आर्थिक उत्पन्न विवरणपत्र व ${districtName} कौटुंबिक न्यायालयाशी समन्वय महत्त्वाचा ठरतो.`,
    },
    agrarian: {
      en: (locDisplay, districtName, subregionLabel) =>
        `Across taluka judicial divisions (${subregionLabel}), family matters in ${locDisplay} address BNSS 144 maintenance, domestic protection applications, and Civil Judge Senior Division matrimonial dockets linked with ${districtName}.`,
      mr: (locDisplay, districtName, subregionLabel) =>
        `${locDisplay} (${subregionLabel}) तालुका कार्यक्षेत्रात पोटगी अर्ज, कौटुंबिक संरक्षण कार्यवाही व ${districtName} जिल्हा पातळीवरील वैवाहिक दावे तपासले जातात.`,
    },
    highland: {
      en: (locDisplay, districtName, subregionLabel) =>
        `In outlying subdivisions (${subregionLabel}), family representation from ${locDisplay} clarifies residential forum eligibility and confidential mediation terms prior to contested hearings in ${districtName}.`,
      mr: (locDisplay, districtName, subregionLabel) =>
        `${locDisplay} (${subregionLabel}) परिसरातील कौटुंबिक दाव्यांत अधिकारक्षेत्राचा राहता पत्ता, गोपनीय मध्यस्थी व ${districtName} येथील सुनावणीचे नियोजन केले जाते.`,
    },
  },
  'property-law': {
    hq: {
      en: (locDisplay, districtName, subregionLabel) =>
        `As a district-seat urban registry belt (${subregionLabel}), property scrutiny in ${locDisplay} covers City Survey property cards, housing society conveyance, ancestral or inherited flat partition, civil injunctions, and ${districtName} civil or revenue appeals (noting 7/12 extracts are fiscal records and do not alone establish ownership).`,
      mr: (locDisplay, districtName, subregionLabel) =>
        `${locDisplay} (${subregionLabel}) परिसरातील शहरी मिळकत पत्रिका, सोसायटी हस्तांतरण, कौटुंबिक मालमत्ता वाटप व मनाई हुकूम दावे ${districtName} दिवाणी-महसूल मंचांत चालतात; सातबारा अंतिम मालकी देत नाही.`,
    },
    corridor: {
      en: (locDisplay, districtName, subregionLabel) =>
        `Across industrial and urbanising transit belts (${subregionLabel}), property diligence in ${locDisplay} prioritises NA permissions, layout sanctions, family settlement or inheritance devolution, civil injunction protection against third-party alienation, and registered conveyance records in ${districtName}, recognizing that revenue entries alone never confer title.`,
      mr: (locDisplay, districtName, subregionLabel) =>
        `${locDisplay} (${subregionLabel}) पट्ट्यातील अकृषिक लेआऊट, वारसा हक्क, परस्पर विक्रीवरील मनाई हुकूम व नोंदणीकृत दस्त ${districtName} हद्दीत तपासले जातात.`,
    },
    agrarian: {
      en: (locDisplay, districtName, subregionLabel) =>
        `Within agrarian circles (${subregionLabel}), immovable title review in ${locDisplay} correlates historical 7/12 extracts, 8A holdings, Ferfar mutations, and Sub-Registrar deeds alongside ancestral partition, inheritance rights, possession recovery, civil injunctions, and ${districtName} revenue forums—bearing in mind that 7/12 extracts do not by themselves confer legal ownership.`,
      mr: (locDisplay, districtName, subregionLabel) =>
        `${locDisplay} (${subregionLabel}) भागातील शेतजमीन वाटप, ८अ व ७/१२ फेरफार नोंदी, ताबा रक्षण व महसूल अपिले ${districtName} अंतर्गत पाहिली जातात.`,
    },
    highland: {
      en: (locDisplay, districtName, subregionLabel) =>
        `In foothill and revenue subdivisions (${subregionLabel}), property matters in ${locDisplay} examine statutory land-tenure covenants, ancestral heirship and inheritance devolution, possession stability, civil injunctions, survey boundaries, and revenue records at ${districtName}, distinguishing fiscal 7/12 entries from civil title.`,
      mr: (locDisplay, districtName, subregionLabel) =>
        `${locDisplay} (${subregionLabel}) परिसरातील मोजणी नकाशे, वैधानिक जमीन हक्क, वारसा व ताबा संरक्षण दावे ${districtName} न्यायिक क्षेत्रात चालतात.`,
    },
  },
  'legal-drafting': {
    hq: {
      en: (locDisplay, districtName, subregionLabel) =>
        `At district-seat commercial centres (${subregionLabel}), legal drafting in ${locDisplay} covers commercial agreements, statutory notices, wills, and stamp-compliant instruments for ${districtName} registries and courts.`,
      mr: (locDisplay, districtName, subregionLabel) =>
        `${locDisplay} (${subregionLabel}) परिसरातील दस्तऐवज लेखनात व्यावसायिक करार, वैधानिक नोटिसा व ${districtName} येथील मुद्रांक नियमांची पूर्तता तपासली जाते.`,
    },
    corridor: {
      en: (locDisplay, districtName, subregionLabel) =>
        `Across enterprise and transit corridors (${subregionLabel}), drafting review in ${locDisplay} focuses on lease covenants, supply indemnity terms, and clear dispute-resolution clauses under ${districtName} jurisdiction.`,
      mr: (locDisplay, districtName, subregionLabel) =>
        `${locDisplay} (${subregionLabel}) औद्योगिक पट्ट्यातील मसुद्यांत भाडेकरार अटी, पुरवठा करार व ${districtName} अधिकारक्षेत्र कलमे स्पष्ट केली जातात.`,
    },
    agrarian: {
      en: (locDisplay, districtName, subregionLabel) =>
        `Within taluka market circles (${subregionLabel}), legal drafting in ${locDisplay} checks accurate party schedules, partition/release terms, and Maharashtra Stamp Act execution formalities before ${districtName} offices.`,
      mr: (locDisplay, districtName, subregionLabel) =>
        `${locDisplay} (${subregionLabel}) परिसरातील मसुद्यांत पक्षांचे अचूक तपशील, हक्कसोड/वाटणीपत्र अटी व ${districtName} नोंदणी नियम तपासले जातात.`,
    },
    highland: {
      en: (locDisplay, districtName, subregionLabel) =>
        `In outlying subdivisions (${subregionLabel}), instrument drafting for ${locDisplay} confirms statutory execution compliance, witness attestation requirements, and unambiguous notice terms prior to ${districtName} filing.`,
      mr: (locDisplay, districtName, subregionLabel) =>
        `${locDisplay} (${subregionLabel}) भागातील दस्तऐवज लेखनात वैधानिक स्वाक्षरी अटी, साक्षीदार नोंदी व ${districtName} कार्यवाहीसाठी स्पष्ट शब्दरचना पाहिली जाते.`,
    },
  },
  'banking-finance': {
    hq: {
      en: (locDisplay, districtName, subregionLabel) =>
        `In ${locDisplay} (${subregionLabel}), Section 138 and recovery filings examine payee-branch rules and ${districtName} Commercial dockets.`,
      mr: (locDisplay, districtName, subregionLabel) =>
        `${locDisplay} (${subregionLabel}) मध्ये कलम १३८ व वसुली प्रकरणे प्राप्तकर्ता बँक शाखा आणि ${districtName} व्यावसायिक न्यायालयात पाहतात.`,
    },
    corridor: {
      en: (locDisplay, districtName, subregionLabel) =>
        `Across ${locDisplay} trade belts (${subregionLabel}), banking claims check supplier cheque returns and ${districtName} summary recovery.`,
      mr: (locDisplay, districtName, subregionLabel) =>
        `${locDisplay} (${subregionLabel}) पट्ट्यात पुरवठादार धनादेश परतावा मुदती आणि ${districtName} संक्षिप्त वसुली दावे तपासतात.`,
    },
    agrarian: {
      en: (locDisplay, districtName, subregionLabel) =>
        `For ${locDisplay} cooperative loans (${subregionLabel}), banking disputes cover Section 101/91 ledgers and ${districtName} JMFC dockets.`,
      mr: (locDisplay, districtName, subregionLabel) =>
        `${locDisplay} (${subregionLabel}) सहकारी कर्जासाठी कलम १०१/९१ खातेनोंदी व ${districtName} न्यायदंडाधिकारी प्रकरणे पाहतात.`,
    },
    highland: {
      en: (locDisplay, districtName, subregionLabel) =>
        `In ${locDisplay} (${subregionLabel}), banking work audits notice service dates, sanction papers, and ${districtName} JMFC coordination.`,
      mr: (locDisplay, districtName, subregionLabel) =>
        `${locDisplay} (${subregionLabel}) बँकिंग कामात नोटीस तामिली तारखा, कर्ज मंजुरी व ${districtName} सुनावणी समन्वय तपासतात.`,
    },
  },
};

export interface ServiceDomainTemplate {
  en: {
    statuteScopeNote: string;
    courtForumHq: (locDisplay: string, districtName: string) => string;
    courtForumTaluka: (locDisplay: string, districtName: string) => string;
    tailoredScopePoint: (locDisplay: string, districtName: string, subregionLabel: string) => string;
    documentsReviewNote: (locDisplay: string, districtName: string) => string;
    practicalConsiderations: (
      locDisplay: string,
      districtName: string,
      subregionLabel: string,
      locSlug: string
    ) => string[];
  };
  mr: {
    statuteScopeNote: string;
    courtForumHq: (locDisplay: string, districtName: string) => string;
    courtForumTaluka: (locDisplay: string, districtName: string) => string;
    tailoredScopePoint: (locDisplay: string, districtName: string, subregionLabel: string) => string;
    documentsReviewNote: (locDisplay: string, districtName: string) => string;
    practicalConsiderations: (
      locDisplay: string,
      districtName: string,
      subregionLabel: string,
      locSlug: string
    ) => string[];
  };
}

function getClusterNote(
  serviceSlug: DistrictMatrixPracticeSlug,
  locSlug: string,
  locale: Locale,
  locDisplay: string,
  districtName: string,
  subregionLabel: string
): string {
  const cluster = LOCATION_CLUSTER_MAP[locSlug] ?? 'agrarian';
  return SERVICE_CLUSTER_NOTE[serviceSlug][cluster][locale](locDisplay, districtName, subregionLabel);
}

export const SERVICE_MATRIX_UI: Record<Locale, ServiceMatrixUiCopy> = {
  en: {
    overviewHeading: 'Scope of Service & Court Coverage Overview',
    scopeHeading: 'How Counsel Assists in This Practice Domain',
    forumContextHeading: 'Local Court, Statutory & Procedural Context',
    recordsHeading: 'Records & Documents Commonly Examined',
    practicalConsiderationsHeading: 'Practical Procedural Considerations',
    advocateRoleHeading: 'Assigned Advocate & Office Coordination',
    faqsHeading: 'Frequently Asked Questions',
    officeCoordinationHeading: 'Central Office Coordination & Professional Notice',
    otherServicesInLocationHeading: 'Other Practices in',
    otherLocationsForServiceHeading: 'Other Locations in',
    relatedDistrictGuideHeading: 'District Practice Guide',
    locationPageLinkLabelPrefix: 'Location Overview:',
    serviceOverviewLinkLabelPrefix: 'Practice Domain Overview:',
    districtHubLinkLabelPrefix: 'District Coverage:',
    allAreasServedLabel: 'All Areas (Maharashtra)',
    officialCorrespondenceHeading: 'Enquiry & Document Review',
    officialCorrespondenceBody:
      'Enquiries may be initiated via +91 7887512383 (WhatsApp and telephone) or the written Contact form (Office Hours: 08:00 AM – 7:00 PM, All days; Availability: 24/7). See the Office page for official office particulars, and avoid sending confidential records prior to formal engagement.',
    writtenEnquiryLabel: 'Send Written Enquiry',
    officeParticularsLabel: 'View Office Particulars',
    disclaimerNote:
      'This page presents factual practice and court coverage information only. It does not constitute legal advice, advertisement, solicitation, or any assurance of case outcome.',
  },
  mr: {
    overviewHeading: 'विधी सेवा व्याप्ती व कार्यक्षेत्र परिचय',
    scopeHeading: 'या कार्यक्षेत्रातील विधी सहाय्याचे स्वरूप',
    forumContextHeading: 'स्थानिक न्यायालय व प्रक्रियात्मक संदर्भ',
    recordsHeading: 'प्राथमिक तपासणीसाठी आवश्यक कागदपत्रे',
    practicalConsiderationsHeading: 'प्रक्रियात्मक व व्यावहारिक बाबी',
    advocateRoleHeading: 'नियुक्त अधिवक्ता व कार्यालय समन्वय',
    faqsHeading: 'नेहमीचे प्रश्न',
    officeCoordinationHeading: 'मुख्य कार्यालय समन्वय व व्यावसायिक सूचना',
    otherServicesInLocationHeading: 'येथील इतर विधी विभाग —',
    otherLocationsForServiceHeading: 'जिल्ह्यातील इतर ठिकाणे —',
    relatedDistrictGuideHeading: 'जिल्हास्तरीय सविस्तर मार्गदर्शक',
    locationPageLinkLabelPrefix: 'ठिकाण आढावा:',
    serviceOverviewLinkLabelPrefix: 'विधी विषय सविस्तर माहिती:',
    districtHubLinkLabelPrefix: 'जिल्हा कार्यक्षेत्र:',
    allAreasServedLabel: 'सर्व सेवा क्षेत्रे (महाराष्ट्र)',
    officialCorrespondenceHeading: 'संपर्क व कागदपत्र तपासणी',
    officialCorrespondenceBody:
      'चौकशीसाठी +91 7887512383 (व्हॉट्सअ‍ॅप व दूरध्वनी) किंवा संपर्क पृष्ठावरील लेखी नमुना वापरता येतो (कार्यालयीन वेळ: सकाळी ०८:०० ते सायंकाळी ०७:००, सर्व दिवस; चौकशी उपलब्धता: २४/७). अधिकृत कार्यालय तपशील कार्यालय पृष्ठावर पहा; औपचारिक नेमणुकीपूर्वी गोपनीय कागदपत्रे पाठवू नयेत.',
    writtenEnquiryLabel: 'लेखी चौकशी पाठवा',
    officeParticularsLabel: 'कार्यालय तपशील पहा',
    disclaimerNote:
      'हे पृष्ठ केवळ वस्तुनिष्ठ माहितीसाठी असून कायदेशीर सल्ला, जाहिरात किंवा निकालाची कोणतीही हमी देत नाही.',
  },
};

export const HQ_CITY_SLUGS = new Set<DistrictSlug>(['dhule', 'nashik', 'pune', 'nandurbar']);

export const SERVICE_DOMAIN_TEMPLATES: Record<DistrictMatrixPracticeSlug, ServiceDomainTemplate> = {
  'civil-law': {
    en: {
      statuteScopeNote:
        'Civil proceedings require careful verification of cause of action, limitation under the Limitation Act, valuation, court-fee compliance, and documentary admissibility under the Code of Civil Procedure.',
      courtForumHq: (locDisplay, districtName) =>
        `For matters connected with ${locDisplay}, original civil claims, commercial disputes, injunctions, and appellate challenges generally come before the Civil Judge (Junior Division / Senior Division) and the District Court at ${districtName}, depending on pecuniary limits and statutory jurisdiction.`,
      courtForumTaluka: (locDisplay, districtName) =>
        `In ${locDisplay} (${districtName} District), civil disputes within pecuniary and territorial limits are generally instituted before the Civil Court at the taluka headquarters, while higher-valuation suits and civil appeals proceed before the District Court in ${districtName}.`,
      tailoredScopePoint: (locDisplay, districtName, subregionLabel) =>
        `Assessing limitation, territorial jurisdiction, and plaint/written-statement structure for contractual, injunction, and recovery disputes connected with ${locDisplay} (${subregionLabel}, ${districtName} District).`,
      documentsReviewNote: (locDisplay, districtName) =>
        `Before advising on civil remedies in ${locDisplay} (${districtName} District), counsel reviews executed contracts, correspondence timelines, prior legal notices, and revenue or municipal records relevant to possession or monetary claims.`,
      practicalConsiderations: (locDisplay, districtName, subregionLabel, locSlug) => [
        `Limitation periods, valuation, and contract correspondence timelines establish civil maintainability for ${locDisplay} (${subregionLabel}).`,
        getClusterNote('civil-law', locSlug, 'en', locDisplay, districtName, subregionLabel),
      ],
    },
    mr: {
      statuteScopeNote:
        'दिवाणी दाव्यांमध्ये वादकारणाची तारीख, मुदत कायद्यातील कालमर्यादा, दाव्याचे मूल्यांकन, न्यायालय शुल्क आणि दिवाणी प्रक्रिया संहितेनुसार कागदपत्रांची ग्राह्यता या बाबी महत्त्वाच्या असतात.',
      courtForumHq: (locDisplay, districtName) =>
        `${locDisplay} येथील दिवाणी वाद, मनाई हुकूम, आर्थिक वसुली दावे आणि दिवाणी अपिले ही आर्थिक मर्यादा व अधिकारक्षेत्रानुसार ${districtName} येथील दिवाणी न्यायाधीश (कनिष्ठ व वरिष्ठ स्तर) तसेच जिल्हा न्यायालयापुढे चालवली जातात.`,
      courtForumTaluka: (locDisplay, districtName) =>
        `${locDisplay} (${districtName} जिल्हा) मधील दिवाणी दावे अधिकारक्षेत्रानुसार तालुका दिवाणी न्यायालयात दाखल होतात, तर उच्च मूल्याचे दावे व अपिले ${districtName} जिल्हा न्यायालयात चालतात.`,
      tailoredScopePoint: (locDisplay, districtName, subregionLabel) =>
        `${locDisplay} (${subregionLabel}, ${districtName} जिल्हा) परिसरातील करार, ताबा, मनाई हुकूम व वसुली वादांसाठी अधिकारक्षेत्र, मुदत व लेखी जबाबाची तपासणी.`,
      documentsReviewNote: (locDisplay, districtName) =>
        `${locDisplay} (${districtName}) येथील दिवाणी प्रकरणात मूळ करार, कायदेशीर नोटिसा, पत्रव्यवहार आणि संबंधित मालमत्ता किंवा व्यवहार नोंदी तपासल्यानंतरच पुढील प्रक्रिया निश्चित केली जाते.`,
      practicalConsiderations: (locDisplay, districtName, subregionLabel, locSlug) => [
        `${locDisplay} (${subregionLabel}) संदर्भातील दिवाणी दाव्यांत करार व पावत्यांच्या तारखांवरून मुदत कायदा तपासला जातो.`,
        getClusterNote('civil-law', locSlug, 'mr', locDisplay, districtName, subregionLabel),
      ],
    },
  },
  'criminal-law': {
    en: {
      statuteScopeNote:
        'Criminal representation demands strict attention to statutory safeguards, custody and bail timelines, remand papers, charge-sheet materials, and evidentiary scrutiny at trial or appellate stages.',
      courtForumHq: (locDisplay, districtName) =>
        `Criminal complaints, bail applications, sessions trials, and statutory revisions arising from ${locDisplay} are heard before the Judicial Magistrate First Class Courts and the Sessions Court in ${districtName} according to offence classification.`,
      courtForumTaluka: (locDisplay, districtName) =>
        `In ${locDisplay} (${districtName} District), regular bail, remand opposition, and magisterial trials typically proceed before the Judicial Magistrate First Class Court locally, whereas anticipatory bail, sessions-triable offences, and revisions come before the Sessions Court at ${districtName}.`,
      tailoredScopePoint: (locDisplay, districtName, subregionLabel) =>
        `Evaluating FIR recitals, remand grounds, bail eligibility, or private complaint maintainability for matters connected with ${locDisplay} (${subregionLabel}, ${districtName} District).`,
      documentsReviewNote: (locDisplay, districtName) =>
        `Prior to appearing or advising on criminal proceedings connected with ${locDisplay} (${districtName} District), counsel reviews certified copies of the FIR, arrest/remand papers, prior bail orders, and charge-sheet enclosures.`,
      practicalConsiderations: (locDisplay, districtName, subregionLabel, locSlug) => [
        `FIR registration details, remand chronology, and prior bail orders anchor criminal procedural scrutiny in ${locDisplay} (${subregionLabel}).`,
        getClusterNote('criminal-law', locSlug, 'en', locDisplay, districtName, subregionLabel),
      ],
    },
    mr: {
      statuteScopeNote:
        'फौजदारी कामकाजात वैधानिक संरक्षण, अटक व जामीन मुदती, रिमांड नोंदी, दोषारोपपत्र आणि पुराव्यांची काटेकोर तपासणी अत्यावश्यक असते.',
      courtForumHq: (locDisplay, districtName) =>
        `${locDisplay} येथील फौजदारी तक्रारी, जामीन अर्ज, सत्र खटले आणि पुनरीक्षण अर्ज हे गुन्ह्याच्या स्वरूपानुसार प्रथम वर्ग न्यायदंडाधिकारी न्यायालये व ${districtName} सत्र न्यायालयापुढे चालतात.`,
      courtForumTaluka: (locDisplay, districtName) =>
        `${locDisplay} (${districtName} जिल्हा) मधील रिमांड सुनावणी व प्रथम वर्ग खटले स्थानिक न्यायदंडाधिकारी न्यायालयात, तर अटकपूर्व जामीन, सत्र खटले व अपिले ${districtName} सत्र न्यायालयासमोर सुनावली जातात.`,
      tailoredScopePoint: (locDisplay, districtName, subregionLabel) =>
        `${locDisplay} (${subregionLabel}, ${districtName} जिल्हा) संदर्भातील प्रथम माहिती अहवाल, रिमांड नोंदी, जामीन अर्ज किंवा फौजदारी तक्रारींचे कायदेशीर परीक्षण.`,
      documentsReviewNote: (locDisplay, districtName) =>
        `${locDisplay} (${districtName}) मधील फौजदारी प्रकरणात प्रथम माहिती अहवालाची प्रत, रिमांड आदेश, पूर्वीचे जामीन आदेश व दोषारोपपत्रातील कागदपत्रे तपासून मार्गदर्शन केले जाते.`,
      practicalConsiderations: (locDisplay, districtName, subregionLabel, locSlug) => [
        `${locDisplay} (${subregionLabel}) फौजदारी प्रकरणांत एफआयआर तपशील व रिमांड नोंदी गोपनीयता राखून तपासल्या जातात.`,
        getClusterNote('criminal-law', locSlug, 'mr', locDisplay, districtName, subregionLabel),
      ],
    },
  },
  'family-law': {
    en: {
      statuteScopeNote:
        'Matrimonial, maintenance, child custody, and succession matters require measured procedural handling aligned with statutory jurisdiction, personal law provisions, and sensitivity to family records.',
      courtForumHq: (locDisplay, districtName) =>
        `Matrimonial petitions, mutual-consent proceedings, maintenance claims, domestic violence applications, and custody disputes linked with ${locDisplay} come before the Family Court, Civil Courts, or Magisterial Courts in ${districtName}.`,
      courtForumTaluka: (locDisplay, districtName) =>
        `In ${locDisplay} (${districtName} District), maintenance and domestic-protection applications proceed before the local Magisterial or Civil Court, while Family Court petitions or district appeals are filed before the designated forum in ${districtName}.`,
      tailoredScopePoint: (locDisplay, districtName, subregionLabel) =>
        `Preparing matrimonial petitions, maintenance statements of assets/liabilities, or family settlement terms for clients connected with ${locDisplay} (${subregionLabel}, ${districtName} District).`,
      documentsReviewNote: (locDisplay, districtName) =>
        `Initial review in family matters connected with ${locDisplay} (${districtName} District) examines marriage proof, residence particulars establishing jurisdiction, prior notices or orders, and succession records where inheritance is involved.`,
      practicalConsiderations: (locDisplay, districtName, subregionLabel, locSlug) => [
        `Marriage proofs, residence history, and confidential asset disclosures determine forum eligibility for ${locDisplay} (${subregionLabel}) family proceedings.`,
        getClusterNote('family-law', locSlug, 'en', locDisplay, districtName, subregionLabel),
      ],
    },
    mr: {
      statuteScopeNote:
        'वैवाहिक विवाद, पोटगी, बालक ताबा आणि कौटुंबिक वारसा प्रकरणांमध्ये संबंधित वैयक्तिक कायदे, राहत्या ठिकाणाचे अधिकारक्षेत्र व संवेदनशील कागदपत्र तपासणी आवश्यक असते.',
      courtForumHq: (locDisplay, districtName) =>
        `${locDisplay} येथील विवाह विच्छेदन, संमतीने घटस्फोट, पोटगी, कौटुंबिक हिंसाचार प्रतिबंध व बालक ताबा अर्ज हे कौटुंबिक न्यायालय, दिवाणी न्यायालय व न्यायदंडाधिकारी न्यायालयासमोर ${districtName} येथे चालतात.`,
      courtForumTaluka: (locDisplay, districtName) =>
        `${locDisplay} (${districtName} जिल्हा) मधील पोटगी व संरक्षण अर्ज स्थानिक न्यायदंडाधिकारी किंवा दिवाणी न्यायालयात, तर कौटुंबिक न्यायालयातील दावे व अपिले ${districtName} येथील सक्षम मंचावर चालवली जातात.`,
      tailoredScopePoint: (locDisplay, districtName, subregionLabel) =>
        `${locDisplay} (${subregionLabel}, ${districtName} जिल्हा) संदर्भातील वैवाहिक दावे, पोटगी तपशील, बालक ताबा अर्ज व कौटुंबिक तडजोड मसुद्यांचे संकलन.`,
      documentsReviewNote: (locDisplay, districtName) =>
        `${locDisplay} (${districtName}) मधील कौटुंबिक प्रकरणांत विवाह नोंदणी पुरावे, अधिकारक्षेत्राचा राहता पत्ता, पूर्वीचे न्यायालयीन आदेश व वारसा नोंदी तपासून मार्गदर्शन केले जाते.`,
      practicalConsiderations: (locDisplay, districtName, subregionLabel, locSlug) => [
        `${locDisplay} (${subregionLabel}) परिसरातील कौटुंबिक दाव्यांत विवाह व राहत्या पत्त्याचे पुरावे आणि गोपनीयता जपली जाते.`,
        getClusterNote('family-law', locSlug, 'mr', locDisplay, districtName, subregionLabel),
      ],
    },
  },
  'property-law': {
    en: {
      statuteScopeNote:
        'Property work hinges on verifying uninterrupted title chain, revenue mutations, encumbrances, statutory land permissions, and registered conveyance instruments before transactions or litigation.',
      courtForumHq: (locDisplay, districtName) =>
        `Title declarations, partition suits, housing society disputes, and revenue appeals arising in ${locDisplay} proceed before Civil Courts, the Sub-Registrar, Municipal/Survey offices, and Revenue Appellate authorities in ${districtName}.`,
      courtForumTaluka: (locDisplay, districtName) =>
        `In ${locDisplay} (${districtName} District), mutation and 7/12 (Ferfar) disputes come before the Tahsildar and Sub-Divisional Officer, while partition, specific performance, and possession suits proceed before Civil Courts in ${locDisplay} or ${districtName}.`,
      tailoredScopePoint: (locDisplay, districtName, subregionLabel) =>
        `Scrutinising available Sub-Registrar index entries, 7/12 extracts, city-survey records, and statutory permissions for immovable assets in ${locDisplay} (${subregionLabel}, ${districtName} District).`,
      documentsReviewNote: (locDisplay, districtName) =>
        `Title verification or boundary dispute assessment for land or buildings in ${locDisplay} (${districtName} District) begins with current 7/12 or PR Card extracts, mutation entries (Ferfar), prior sale/gift deeds, and sanctioned layout papers.`,
      practicalConsiderations: (locDisplay, districtName, subregionLabel, locSlug) => [
        `Current 7/12 or PR Card extracts, mutation entries, and Sub-Registrar searches frame property due diligence in ${locDisplay} (${subregionLabel}).`,
        getClusterNote('property-law', locSlug, 'en', locDisplay, districtName, subregionLabel),
      ],
    },
    mr: {
      statuteScopeNote:
        'मालमत्ता व्यवहारांत अखंड मालकी हक्क साखळी, फेरफार व महसुली नोंदी, बोजा तपासणी आणि नोंदणीकृत दस्तऐवजांची काटेकोर पडताळणी अत्यंत महत्त्वाची असते.',
      courtForumHq: (locDisplay, districtName) =>
        `${locDisplay} येथील मालमत्ता हक्क दावे, वाटप, सहकारी गृहनिर्माण संस्था वाद व महसूल अपिले ही ${districtName} मधील दिवाणी न्यायालये, दुय्यम निबंधक कार्यालये व महसूल अपिलीय अधिकाऱ्यांसमोर चालतात.`,
      courtForumTaluka: (locDisplay, districtName) =>
        `${locDisplay} (${districtName} जिल्हा) मधील सातबारा व फेरफार तक्रारी तहसीलदार व उपविभागीय अधिकाऱ्यांपुढे, तर वाटप, करार अंमलबजावणी व ताबा दावे तालुका किंवा जिल्हा दिवाणी न्यायालयापुढे चालवले जातात.`,
      tailoredScopePoint: (locDisplay, districtName, subregionLabel) =>
        `${locDisplay} (${subregionLabel}, ${districtName} जिल्हा) येथील सातबारा, मिळकत पत्रिका, फेरफार नोंदी, निबंधक शोध अहवाल आणि कायदेशीर परवानग्यांची तपासणी.`,
      documentsReviewNote: (locDisplay, districtName) =>
        `${locDisplay} (${districtName}) मधील जमीन किंवा बांधकाम विषयक प्रकरणांत ताजे सातबारा/नगर भूमापन उतारे, मागील खरेदीखते, फेरफार उतारे व मोजणी कागदपत्रे तपासली जातात.`,
      practicalConsiderations: (locDisplay, districtName, subregionLabel, locSlug) => [
        `${locDisplay} (${subregionLabel}) मालमत्तेकरिता ताजे सातबारा, फेरफार व निबंधक शोध नोंदी तपासल्या जातात.`,
        getClusterNote('property-law', locSlug, 'mr', locDisplay, districtName, subregionLabel),
      ],
    },
  },
  'legal-drafting': {
    en: {
      statuteScopeNote:
        'Effective legal instruments require unambiguous expression of party intent, accurate property or obligation descriptions, proper Maharashtra Stamp Act assessment, and statutory execution formalities.',
      courtForumHq: (locDisplay, districtName) =>
        `Written contracts, conveyance deeds, statutory notices, affidavits, and pleadings prepared for parties in ${locDisplay} must satisfy Indian Contract Act, Registration Act, and Maharashtra Stamp Act requirements applicable across ${districtName} offices and courts.`,
      courtForumTaluka: (locDisplay, districtName) =>
        `Instruments executed in ${locDisplay} (${districtName} District) — including sale, gift, partition, release deeds, leave-and-licence agreements, and revenue affidavits — require exact schedule descriptions aligned with local Taluka Sub-Registrar and revenue records.`,
      tailoredScopePoint: (locDisplay, districtName, subregionLabel) =>
        `Drafting or vetting agreements, release/partition deeds, wills, powers of attorney, and statutory legal notices tailored to transactions in ${locDisplay} (${subregionLabel}, ${districtName} District).`,
      documentsReviewNote: (locDisplay, districtName) =>
        `Before drafting or vetting any deed or contract for ${locDisplay} (${districtName} District), counsel verifies identity particulars, prior title or corporate authorization documents, agreed consideration terms, and prior correspondence.`,
      practicalConsiderations: (locDisplay, districtName, subregionLabel, locSlug) => [
        `Verified schedules, stamp-duty valuation, and registration particulars govern instrument drafting in ${locDisplay} (${subregionLabel}).`,
        getClusterNote('legal-drafting', locSlug, 'en', locDisplay, districtName, subregionLabel),
      ],
    },
    mr: {
      statuteScopeNote:
        'कायदेशीर मसुद्यामध्ये दोन्ही पक्षांच्या अटींची स्पष्ट नोंद, मालमत्तेचे किंवा व्यवहाराचे अचूक वर्णन, महाराष्ट्र मुद्रांक अधिनियम पूर्तता व नोंदणी प्रक्रिया यांचा समावेश आवश्यक असतो.',
      courtForumHq: (locDisplay, districtName) =>
        `${locDisplay} मधील व्यवहार, करार, नोटिसा, प्रतिज्ञापत्रे आणि न्यायालयीन अर्ज हे भारतीय करार कायदा, नोंदणी कायदा व महाराष्ट्र मुद्रांक कायद्यानुसार ${districtName} मधील कार्यालये व न्यायालयांसाठी तयार केले जातात.`,
      courtForumTaluka: (locDisplay, districtName) =>
        `${locDisplay} (${districtName} जिल्हा) येथे नोंदविल्या जाणाऱ्या खरेदीखत, वाटणीपत्र, हक्कसोड पत्र, भाडेकरार व महसुली अर्जांचे मसुदे स्थानिक दुय्यम निबंधक व सातबारा नोंदींशी अचूक जुळणारे असणे आवश्यक असते.`,
      tailoredScopePoint: (locDisplay, districtName, subregionLabel) =>
        `${locDisplay} (${subregionLabel}, ${districtName} जिल्हा) मधील मालमत्ता व व्यावसायिक व्यवहारांसाठी करार, हक्कसोड/वाटणीपत्र, मृत्युपत्र व कायदेशीर नोटिसांचा मसुदा तयार करणे.`,
      documentsReviewNote: (locDisplay, districtName) =>
        `${locDisplay} (${districtName}) मधील दस्तऐवज मसुदा लेखनापूर्वी पक्षांची ओळख, मालमत्ता उतारे, पूर्वीचे करार व व्यवहार अटी यांची पडताळणी केली जाते.`,
      practicalConsiderations: (locDisplay, districtName, subregionLabel, locSlug) => [
        `${locDisplay} (${subregionLabel}) मधील दस्तऐवज लेखनासाठी चतुःसीमा, गट नोंदी व मुद्रांक शुल्क अचूक असणे महत्त्वाचे आहे.`,
        getClusterNote('legal-drafting', locSlug, 'mr', locDisplay, districtName, subregionLabel),
      ],
    },
  },
  'banking-finance': {
    en: {
      statuteScopeNote:
        'Cheque dishonour complaints and recovery defences depend on strict statutory notice timelines and certified loan accounts.',
      courtForumHq: (locDisplay, districtName) =>
        `Section 138 NI Act complaints, recovery suits, and mortgage defences for ${locDisplay} come before JMFC and Commercial Courts in ${districtName}.`,
      courtForumTaluka: (locDisplay, districtName) =>
        `In ${locDisplay} (${districtName} District), cheque dishonour complaints follow Section 142(2) NI Act jurisdiction (ordinarily payee's collecting bank branch JMFC), alongside ${districtName} Civil/cooperative recovery suits.`,
      tailoredScopePoint: (locDisplay, districtName, subregionLabel) =>
        `Auditing dishonoured cheques, statutory timelines (30d notice from return memo, 15d drawer cure, 30d complaint filing), and loan security papers in ${locDisplay} (${subregionLabel}, ${districtName} District).`,
      documentsReviewNote: (locDisplay, districtName) =>
        `Banking review in ${locDisplay} (${districtName} District) examines original cheques, bank return memos, Section 138 notices, postal proofs, and loan sanction papers.`,
      practicalConsiderations: (locDisplay, districtName, subregionLabel, locSlug) => [
        `Return memos, postal service dates, and Section 138/142(2) compliance frame banking steps in ${locDisplay} (${subregionLabel}).`,
        getClusterNote('banking-finance', locSlug, 'en', locDisplay, districtName, subregionLabel),
      ],
    },
    mr: {
      statuteScopeNote:
        'धनादेश अनादर खटले व वसुली दाव्यांत वैधानिक नोटीस मुदती आणि प्रमाणित कर्ज खाते विवरण महत्त्वाचे असते.',
      courtForumHq: (locDisplay, districtName) =>
        `${locDisplay} येथील कलम १३८ तक्रारी, वसुली व तारण दावे ${districtName} मधील न्यायदंडाधिकारी व व्यावसायिक न्यायालयांमध्ये चालतात.`,
      courtForumTaluka: (locDisplay, districtName) =>
        `${locDisplay} (${districtName} जिल्हा) मधील खाते-पेयी धनादेश खटले कलम १४२(२) नुसार (धनादेश जमा बँक शाखा न्यायदंडाधिकारी), व सहकारी वसुली ${districtName} न्यायालयात चालते.`,
      tailoredScopePoint: (locDisplay, districtName, subregionLabel) =>
        `${locDisplay} (${subregionLabel}, ${districtName}) येथील धनादेश, वैधानिक मुदती (मेमोनंतर ३० दिवसांत नोटीस, १५ दिवसांत देय, ३० दिवसांत तक्रार) व कर्ज कागदपत्र तपासणी.`,
      documentsReviewNote: (locDisplay, districtName) =>
        `${locDisplay} (${districtName}) बँकिंग तपासणीत मूळ धनादेश, रिटर्न मेमो, कलम १३८ नोटीस, टपाल पावती व कर्ज मंजुरी कागदपत्रे पाहतात.`,
      practicalConsiderations: (locDisplay, districtName, subregionLabel, locSlug) => [
        `${locDisplay} (${subregionLabel}) बँकिंग कामात रिटर्न मेमो, टपाल तारीख व कलम १३८/१४२(२) मुदत पालन तपासतात.`,
        getClusterNote('banking-finance', locSlug, 'mr', locDisplay, districtName, subregionLabel),
      ],
    },
  },
};
