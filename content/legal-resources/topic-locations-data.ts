import type { TopicLocationSeed } from './topics-data';

/**
 * Curated selective Topic × Location combinations (§15 & §32).
 * Only combinations where the legal topic carries concrete local procedural relevance,
 * substantive differentiated guidance, verified advocate ownership, and strict compliance approval
 * are entered into the indexable matrix (~20–50 target: 18 pairs × 2 locales = 36 pages).
 */
export const SELECTIVE_TOPIC_LOCATION_SEEDS: readonly TopicLocationSeed[] = [
  // Pune District (Adv. Yugandhara Gadage — 6 pairs)
  {
    topicSlug: 'property-disputes',
    locationSlug: 'pune',
    districtSlug: 'pune',
    indexabilityStatus: 'INDEXABLE',
    verified: true,
    approvedForPublication: true,
    approvedForIndexing: true,
    en: {
      seoTitle: 'Property Disputes in Pune | Shirsath & Associates',
      seoDescription:
        'Property disputes, housing society conveyance, partition suits, and title claims in Pune City overseen by Adv. Yugandhara Gadage.',
      h1: 'Property Disputes in Pune City',
      subtitle:
        'Immovable property title, housing society conveyance, and civil dispute considerations for Pune matters under Adv. Yugandhara Gadage.',
      localFocusParagraph:
        'In Pune City, immovable property controversies frequently span deemed conveyance disputes of cooperative housing societies, co-heir apartment partitions, agreement enforcement claims, and competing boundary or easement assertions before Pune Civil Courts and City Survey authorities.',
      localForumConsiderations: [
        'Substantive title declaration, cancellation, and partition suits proceed before Pune Civil Judge (Junior/Senior Division) Courts at Shivajinagar.',
        'Housing society share, bylaw, and deemed conveyance issues engage Deputy Registrar Cooperative forums alongside Civil Courts where title clouds arise.',
      ],
      documentsLocalNote:
        'For Pune City properties, review typically correlates Pune Municipal Property Card (City Survey / Milkat Patrika) extracts, society share certificates, registered agreements, and prior builder conveyance chains.',
      faqQuestion: 'Who oversees property dispute matters in Pune at Shirsath & Associates?',
      faqAnswer:
        'Adv. Yugandhara Gadage oversees property dispute matters arising in Pune City and across all 14 Pune District locations.',
    },
    mr: {
      seoTitle: 'पुणे शहरातील मालमत्ता वाद | शिरसाठ अँड असोसिएट्स',
      seoDescription:
        'पुणे शहरातील गृहनिर्माण संस्था कन्व्हेयन्स, मालकी हक्क, वाटप दावे व ताबा वादांबाबत अ‍ॅड. युगंधरा गाडगे यांचे मार्गदर्शन.',
      h1: 'पुणे शहरातील मालमत्ता वाद — माहिती',
      subtitle:
        'पुणे शहरातील मालमत्ता हक्क, सोसायटी कन्व्हेयन्स व दिवाणी वादांसाठी अ‍ॅड. युगंधरा गाडगे यांच्या समन्वयाने कायदेशीर माहिती.',
      localFocusParagraph:
        'पुणे शहरामध्ये स्थावर मालमत्ता वाद प्रामुख्याने सहकारी गृहनिर्माण संस्थांचे डीम्ड कन्व्हेयन्स, वारसा व सह-मालकांमधील फ्लॅट/प्लॉट वाटप, करार पूर्तता आणि नगर भूमापन हद्द तक्रारींशी संबंधित असतात.',
      localForumConsiderations: [
        'मालकी हक्काची घोषणा, खरेदीखत रद्दबातल दावे व वाटप दावे पुणे येथील दिवाणी न्यायाधीश (वरिष्ठ/कनिष्ठ स्तर) न्यायालयात चालतात.',
        'गृहनिर्माण संस्थांचे कन्व्हेयन्स व सभासद वाद सहकार उपनिबंधक मंच तसेच आवश्यकतेनुसार दिवाणी न्यायालयापुढे येतात.',
      ],
      documentsLocalNote:
        'पुणे शहरातील प्रकरणांसाठी नगर भूमापन मिळकत पत्रिका (Property Card), सोसायटी भाग प्रमाणपत्र व नोंदणीकृत करारांची साखळी तपासली जाते.',
      faqQuestion: 'पुणे शहरातील मालमत्ता वादांचे कामकाज कोणते अधिवक्ता पाहतात?',
      faqAnswer:
        'शिरसाठ अँड असोसिएट्सतर्फे पुणे शहर व संपूर्ण पुणे जिल्ह्यातील मालमत्ता वादांची जबाबदारी अ‍ॅड. युगंधरा गाडगे पाहतात.',
    },
  },
  {
    topicSlug: 'sale-deed',
    locationSlug: 'haveli',
    districtSlug: 'pune',
    indexabilityStatus: 'INDEXABLE',
    verified: true,
    approvedForPublication: true,
    approvedForIndexing: true,
    en: {
      seoTitle: 'Sale Deed & Registration in Haveli | Shirsath & Associates',
      seoDescription:
        'Sale deed drafting, 7/12 and NA order scrutiny, and Sub-Registrar registration checks in Haveli taluka, Pune by Adv. Yugandhara Gadage.',
      h1: 'Sale Deeds & Conveyance in Haveli, Pune',
      subtitle:
        'Suburban plotting, NA approval checks, and registered sale-deed preparation across Haveli taluka under Adv. Yugandhara Gadage.',
      localFocusParagraph:
        'Across fast-developing peri-urban belts of Haveli surrounding Pune City, conveyance safety requires verifying Collector Non-Agricultural (NA) orders, PMRDA/town-planning layout sanctions, and Fragmentation compliance prior to registration.',
      localForumConsiderations: [
        'Execution and stamping of Haveli conveyances occur before the concerned Haveli Sub-Registrar offices following GRAS assessment.',
        'Revenue mutations arising post-registration proceed before Haveli Circle / Tahsildar offices across affected revenue villages.',
      ],
      documentsLocalNote:
        'Haveli conveyance checks focus strictly on recent Form 7/12 extracts, zone confirmation certificates, sanctioned building/layout orders, and Sub-Registrar Index II encumbrance history.',
      faqQuestion: 'Why is layout and Fragmentation scrutiny especially relevant before registering a Haveli plot Sale Deed?',
      faqAnswer:
        'Peri-urban sub-divisions in Haveli frequently carry agricultural or Zone restrictions that invalidate irregular plotting unless proper permissions exist on record.',
    },
    mr: {
      seoTitle: 'हवेली तालुक्यातील खरेदीखत व नोंदणी | शिरसाठ अँड असोसिएट्स',
      seoDescription:
        'पुणे जिल्ह्यातील हवेली परिसरातील प्लॉट-फ्लॅट खरेदीखत, अकृषिक (NA) आदेश व दुय्यम निबंधक नोंदणीबाबत अ‍ॅड. युगंधरा गाडगे यांची माहिती.',
      h1: 'हवेली तालुक्यातील खरेदीखत व दस्त नोंदणी',
      subtitle:
        'हवेली तालुक्यातील उपनगर व ग्रामीण पट्ट्यातील खरेदीखत तपासणी व नोंदणीबाबत अ‍ॅड. युगंधरा गाडगे यांचे मार्गदर्शन.',
      localFocusParagraph:
        'पुणे शहरालगतच्या हवेली तालुक्यात वेगाने विकसित होणाऱ्या भागांमुळे खरेदीखतापूर्वी अकृषिक (NA) आदेश, पीएमआरडीए/नगररचना मंजुरी व तुकडेबंदी नियमांची काटेकोर पडताळणी अत्यंत महत्त्वाची असते.',
      localForumConsiderations: [
        'हवेलीमधील मालमत्तांची दस्त नोंदणी संबंधित हवेली दुय्यम निबंधक कार्यालयांमध्ये होते.',
        'नोंदणीनंतरची महसुली नोंद संबंधित मंडळ अधिकारी व हवेली तहसीलदार कार्यालयांमार्फत फेरफार प्रक्रियेतून होते.',
      ],
      documentsLocalNote:
        'हवेली व्यवहारांसाठी अद्ययावत सातबारा, झोन दाखला, मंजूर लेआऊट नकाशा व इंडेक्स २ शोध नोंदी तपासणे उपयुक्त ठरते.',
      faqQuestion: 'हवेली तालुक्यात प्लॉट खरेदीखतापूर्वी एनए आणि तुकडेबंदी तपासणी का गरजेची असते?',
      faqAnswer:
        'पुणे महानगर परिघात छोटे प्लॉट किंवा अकृषिक न झालेल्या जमिनींच्या व्यवहारांत कायदेशीर अटी पूर्ण नसल्यास नोंदणी व भविष्यातील बांधकामास अडथळे येऊ शकतात.',
    },
  },
  {
    topicSlug: 'civil-disputes',
    locationSlug: 'pune',
    districtSlug: 'pune',
    indexabilityStatus: 'INDEXABLE',
    verified: true,
    approvedForPublication: true,
    approvedForIndexing: true,
    en: {
      seoTitle: 'Civil Disputes & Suits in Pune | Shirsath & Associates',
      seoDescription:
        'Civil suits, commercial contract claims, injunctions, and appellate filings in Pune City overseen by Adv. Yugandhara Gadage.',
      h1: 'Civil Disputes & Original Suits in Pune',
      subtitle:
        'Commercial recovery, injunctive suits, and civil representation in Pune courts coordinated by Adv. Yugandhara Gadage.',
      localFocusParagraph:
        'As Western Maharashtra’s commercial and technological centre, civil litigation in Pune routinely entails IT/corporate service contract breaches, vendor recovery claims, commercial lease disputes, and District appellate matters.',
      localForumConsiderations: [
        'Matters are filed before Pune Civil Judge Courts or designated Commercial Courts depending on subject nature and statutory specified value.',
        'District-level civil appeals and miscellaneous challenges proceed before the District Court in Pune.',
      ],
      documentsLocalNote:
        'Civil suit preparation in Pune examines signed MSAs/vendor contracts, digital/email acceptance trails (with Section 63 BSA / 65B Evidence Act compliance), and limitation chronology.',
      faqQuestion: 'Can commercial contracts from Pune IT or vendor corridors be reviewed before filing suit?',
      faqAnswer:
        'Yes; Adv. Yugandhara Gadage reviews arbitration clauses, exclusive jurisdiction stipulations, and payment ledgers before advising on Pune Civil Court proceedings.',
    },
    mr: {
      seoTitle: 'पुणे शहरातील दिवाणी वाद व दावे | शिरसाठ अँड असोसिएट्स',
      seoDescription:
        'पुणे शहरातील व्यावसायिक करारभंग, आर्थिक वसुली, मनाई हुकूम व दिवाणी अपिलांबाबत अ‍ॅड. युगंधरा गाडगे यांची माहिती.',
      h1: 'पुणे शहरातील दिवाणी वाद व मूळ दावे',
      subtitle:
        'पुणे न्यायालयीन कार्यक्षेत्रातील दिवाणी व व्यावसायिक वादांसाठी अ‍ॅड. युगंधरा गाडगे यांच्या समन्वयाची माहिती.',
      localFocusParagraph:
        'पश्चिम महाराष्ट्रातील प्रमुख व्यावसायिक व औद्योगिक केंद्र असल्याने पुण्यात सेवा करारभंग, पुरवठादार थकबाकी दावे, व्यावसायिक भाडेकरार वाद आणि मनाई हुकूम दावे मोठ्या प्रमाणावर उद्भवतात.',
      localForumConsiderations: [
        'दाव्याच्या रकमेनुसार व व्यावसायिक स्वरूपानुसार पुणे दिवाणी न्यायालय किंवा व्यावसायिक न्यायालयात (Commercial Court) कार्यवाही चालते.',
        'अंतरिम व अंतिम आदेशांवरील दिवाणी अपिले पुणे जिल्हा न्यायालयासमोर चालतात.',
      ],
      documentsLocalNote:
        'पुणे दाव्यांसाठी मूळ सेवा करार, देयके, इलेक्ट्रॉनिक पत्रव्यवहार पुरावे व पूर्वनोटीस नोंदी तपासल्या जातात.',
      faqQuestion: 'पुण्यातील व्यावसायिक करारांत लवाद (Arbitration) कलम असल्यास थेट दिवाणी दावा दाखल होतो का?',
      faqAnswer:
        'करारात वैध लवाद अटी असल्यास दिवाणी न्यायालयाच्या अधिकारक्षेत्रावर परिणाम होऊ शकतो; त्यामुळे कराराची पूर्वतपासणी आवश्यक असते.',
    },
  },
  {
    topicSlug: 'agreements',
    locationSlug: 'pune',
    districtSlug: 'pune',
    indexabilityStatus: 'INDEXABLE',
    verified: true,
    approvedForPublication: true,
    approvedForIndexing: true,
    en: {
      seoTitle: 'Agreements & Contracts Drafting in Pune | Shirsath & Associates',
      seoDescription:
        'Commercial agreements, IT service contracts, partnership deeds, and Leave & Licence drafting in Pune by Adv. Yugandhara Gadage.',
      h1: 'Agreements & Contract Drafting in Pune',
      subtitle:
        'Commercial service contracts, vendor agreements, and Maharashtra tenancy instruments for Pune clients by Adv. Yugandhara Gadage.',
      localFocusParagraph:
        'Pune’s active startup, manufacturing, IT service, and residential leasing ecosystem calls for clearly scoped contracts covering IP deliverables, SLA breach cures, Section 55 leave-and-licence registration, and Maharashtra stamp compliance.',
      localForumConsiderations: [
        'Dispute-resolution and exclusive court jurisdiction clauses in Pune agreements must reflect lawful party residence or place of performance.',
        'Residential and commercial Leave & Licence agreements in Pune utilise Sub-Registrar e-registration with statutory witness/Aadhaar authentication.',
      ],
      documentsLocalNote:
        'Contract vetting in Pune aligns entity incorporation documents (MCA / Partnership registration), scope annexes, and stamp valuation schedules cleanly prior to execution.',
      faqQuestion: 'Who handles agreement drafting and vetting for Pune clients at Shirsath & Associates?',
      faqAnswer:
        'Adv. Yugandhara Gadage handles legal drafting instructions and agreement review across Pune City and Pune District.',
    },
    mr: {
      seoTitle: 'पुणे येथील करार व मसुदा लेखन | शिरसाठ अँड असोसिएट्स',
      seoDescription:
        'पुणे शहरातील व्यावसायिक करार, सेवा करार, भागीदारी व लिव्ह अँड लायसन्स मसुदा लेखनाबाबत अ‍ॅड. युगंधरा गाडगे यांची माहिती.',
      h1: 'पुणे येथील करारनामे व दस्तऐवज मसुदा लेखन',
      subtitle:
        'पुणे व्यावसायिक व नागरी व्यवहारांसाठी अचूक करार मसुदा व अटींच्या तपासणीबाबत अ‍ॅड. युगंधरा गाडगे यांचे मार्गदर्शन.',
      localFocusParagraph:
        'पुण्यातील माहिती-तंत्रज्ञान, उद्योग, स्टार्टअप आणि भाडेतत्त्व गृहनिर्माण क्षेत्रामध्ये सेवा करार, भागीदारी दस्तऐवज व महाराष्ट्र भाडे नियंत्रण कायद्यानुसार लिव्ह अँड लायसन्स करारांची अचूक रचना आवश्यक असते.',
      localForumConsiderations: [
        'करारातील वाद निवारण व न्यायालयीन अधिकारक्षेत्र अटी कायदेशीररीत्या वैध ठेवल्या जातात.',
        'पुण्यातील भाडे करारांसाठी ऑनलाइन ई-नोंदणी व मुद्रांक शुल्क पूर्तता विचारात घेतली जाते.',
      ],
      documentsLocalNote:
        'पुणे करार तपासणीत कंपनी/भागीदारी नोंदणी कागदपत्रे, कामाच्या अटी व देय वेळापत्रक यांची पडताळणी केली जाते.',
      faqQuestion: 'पुण्यातील लिव्ह अँड लायसन्स किंवा व्यावसायिक कराराची तपासणी कोण करतात?',
      faqAnswer:
        'पुणे शहर व संपूर्ण पुणे जिल्ह्यासाठी करार मसुदा व कायदेशीर तपासणीची जबाबदारी अ‍ॅड. युगंधरा गाडगे पाहतात.',
    },
  },
  {
    topicSlug: 'divorce',
    locationSlug: 'pune',
    districtSlug: 'pune',
    indexabilityStatus: 'INDEXABLE',
    verified: true,
    approvedForPublication: true,
    approvedForIndexing: true,
    en: {
      seoTitle: 'Divorce & Family Court in Pune | Shirsath & Associates',
      seoDescription:
        'Mutual consent divorce, contested matrimonial petitions, mediation, and Family Court practice in Pune by Adv. Yugandhara Gadage.',
      h1: 'Matrimonial & Divorce Proceedings in Pune',
      subtitle:
        'Measured Family Court guidance for mutual consent and contested matrimonial petitions in Pune under Adv. Yugandhara Gadage.',
      localFocusParagraph:
        'Matrimonial filings in Pune frequently address dual-career spousal mediation, apartment co-ownership settlements, cross-city residence jurisdiction tests, and structured consent terms presented before the Pune Family Court.',
      localForumConsiderations: [
        'Petitions falling under Pune municipal jurisdiction are filed before the Family Courts at Pune (Shivajinagar), engaging mandatory marriage counsellors and mediation centres.',
        'Proper proof of Pune marriage solemnization or last marital cohabitation prevents jurisdictional objections.',
      ],
      documentsLocalNote:
        'Pune Family Court filings utilise marriage certificate records, Pune residential proofs, notarised mutual consent terms, and child parenting schedules where applicable.',
      faqQuestion: 'Where are matrimonial petitions filed for spouses residing within Pune City?',
      faqAnswer:
        'Matrimonial petitions within Pune urban jurisdiction are heard before the designated Family Courts at Pune, overseen by Adv. Yugandhara Gadage.',
    },
    mr: {
      seoTitle: 'पुणे कौटुंबिक न्यायालय व घटस्फोट माहिती | शिरसाठ अँड असोसिएट्स',
      seoDescription:
        'पुणे कौटुंबिक न्यायालयातील संमतीने घटस्फोट, विवादित वैवाहिक दावे व समुपदेशन प्रक्रियेबाबत अ‍ॅड. युगंधरा गाडगे यांची माहिती.',
      h1: 'पुणे शहरातील वैवाहिक व घटस्फोट प्रक्रिया',
      subtitle:
        'पुणे कौटुंबिक न्यायालयातील वैवाहिक दावे, मध्यस्थी व तडजोड अटींबाबत अ‍ॅड. युगंधरा गाडगे यांचे मार्गदर्शन.',
      localFocusParagraph:
        'पुणे शहरातील वैवाहिक प्रकरणांमध्ये दोन्ही नोकरदार जोडीदारांमधील तडजोड, संयुक्त सदनिकेचा हिस्सा, बालसंगोपन वेळापत्रक व समुपदेशन प्रक्रियेला विशेष महत्त्व असते.',
      localForumConsiderations: [
        'पुणे महानगर कार्यक्षेत्रातील वैवाहिक याचिका पुणे कौटुंबिक न्यायालयात (शिवाजीनगर) दाखल होतात व तेथे मध्यस्थी केंद्रामार्फत समुपदेशन केले जाते.',
        'अधिकारक्षेत्र सिद्ध करण्यासाठी पुण्यातील विवाहाचा किंवा शेवटच्या एकत्र निवासाचा पुरावा आवश्यक असतो.',
      ],
      documentsLocalNote:
        'पुणे याचिकांसाठी विवाह प्रमाणपत्र, पुण्यातील निवासाचा पुरावा व संमती घटस्फोटासाठी लिखित तडजोड मसुदा तपासला जातो.',
      faqQuestion: 'पुण्यातील घटस्फोट याचिकेत समुपदेशन प्रक्रिया अनिवार्य असते का?',
      faqAnswer:
        'कौटुंबिक न्यायालय कायद्यानुसार शक्य तितक्या सामंजस्याने तोडगा काढण्यासाठी समुपदेशन सत्रांची प्रक्रिया पार पाडली जाते.',
    },
  },
  {
    topicSlug: 'recovery-matters',
    locationSlug: 'baramati',
    districtSlug: 'pune',
    indexabilityStatus: 'INDEXABLE',
    verified: true,
    approvedForPublication: true,
    approvedForIndexing: true,
    en: {
      seoTitle: 'Cooperative & Debt Recovery in Baramati | Shirsath & Associates',
      seoDescription:
        'Agricultural credit recovery, cooperative society claims (MCS Act), and Section 138 matters in Baramati by Adv. Yugandhara Gadage.',
      h1: 'Debt & Cooperative Recovery in Baramati, Pune',
      subtitle:
        'Agro-cooperative recovery proceedings, cheque dishonour, and borrower defences in Baramati overseen by Adv. Yugandhara Gadage.',
      localFocusParagraph:
        'In Baramati’s irrigated sugarcane, dairy, and cooperative agro-processing economy, recovery matters prominently involve cooperative bank loans, Section 101 MCS recovery certificates, trader supply dues, and Section 138 cheque claims.',
      localForumConsiderations: [
        'Civil recovery claims and Section 138 cheque dishonour complaints proceed locally before Baramati Civil and JMFC Courts according to jurisdictional limits.',
        'Cooperative society credit claims follow Assistant Registrar / Cooperative Court remedies alongside Pune District forums.',
      ],
      documentsLocalNote:
        'Baramati recovery scrutiny cross-verifies certified cooperative credit statements, agricultural mortgage charges on 7/12 extracts, and statutory demand notices.',
      faqQuestion: 'Who coordinates Baramati banking and recovery matters at Shirsath & Associates?',
      faqAnswer:
        'Adv. Yugandhara Gadage handles banking, negotiable instrument, and civil/cooperative recovery matters across Baramati and Pune District.',
    },
    mr: {
      seoTitle: 'बारामती कर्ज वसुली व सहकारी बँक वाद | शिरसाठ अँड असोसिएट्स',
      seoDescription:
        'पुणे जिल्ह्यातील बारामती येथील सहकारी कर्ज वसुली, कलम १०१/९१ प्रकरणे व धनादेश वादांबाबत अ‍ॅड. युगंधरा गाडगे यांची माहिती.',
      h1: 'बारामती तालुक्यातील कर्ज वसुली व बँकिंग प्रकरणे',
      subtitle:
        'बारामतीमधील सहकारी संस्था कर्ज वसुली, धनादेश अनादर व कायदेशीर बचावाबाबत अ‍ॅड. युगंधरा गाडगे यांचे मार्गदर्शन.',
      localFocusParagraph:
        'बारामतीच्या बागायती कृषी, साखर व दुग्ध सहकारी अर्थव्यवस्थेमध्ये सहकारी बँक कर्ज वसुली दाखले, शेतजमीन तारण बोजा नोंदी, व्यापारी उधारी व कलम १३८ धनादेश प्रकरणे प्रामुख्याने पाहायला मिळतात.',
      localForumConsiderations: [
        'दिवाणी वसुली दावे व कलम १३८ प्रकरणे बारामती येथील दिवाणी व प्रथम वर्ग न्यायदंडाधिकारी न्यायालयात चालतात.',
        'सहकारी पतसंस्था व बँक वसुलीसाठी सहकार निबंधक व सहकार न्यायालयीन प्रक्रिया लागू होते.',
      ],
      documentsLocalNote:
        'बारामती प्रकरणांसाठी सहकारी कर्जाचे प्रमाणित खाते विवरण, सातबारावरील तारण नोंद व वैधानिक नोटीस मुदती तपासल्या जातात.',
      faqQuestion: 'बारामती तालुक्यातील बँकिंग व वसुली प्रकरणे कोणते अधिवक्ता पाहतात?',
      faqAnswer:
        'बारामतीसह संपूर्ण पुणे जिल्ह्यातील बँकिंग व कर्ज वसुली प्रकरणांसाठी अ‍ॅड. युगंधरा गाडगे जबाबदार आहेत.',
    },
  },
  // Nashik District (Adv. Himanshu Sonawane — 6 pairs)
  {
    topicSlug: 'property-disputes',
    locationSlug: 'nashik',
    districtSlug: 'nashik',
    indexabilityStatus: 'INDEXABLE',
    verified: true,
    approvedForPublication: true,
    approvedForIndexing: true,
    en: {
      seoTitle: 'Property Disputes in Nashik | Shirsath & Associates',
      seoDescription:
        'Property title disputes, family partition, housing conveyance, and civil suits in Nashik City overseen by Adv. Himanshu Sonawane.',
      h1: 'Property Disputes in Nashik City',
      subtitle:
        'Urban conveyance, ancestral land partition, and revenue mutation dispute guidance in Nashik by Adv. Himanshu Sonawane.',
      localFocusParagraph:
        'Across rapidly expanding Nashik municipal wards and Panchavati-Satpur-Gangapur, Indira Nagar, and Pathardi residential corridors, property controversies involve urban plot demarcations, MIDC industrial plot lease transfers, ancestral family partitions, inheritance claims among coparceners, housing society conveyance lapses, and challenged Sub-Registrar sale deeds requiring interim Civil Court injunctions against third-party alienation.',
      localForumConsiderations: [
        'Declaratory, partition, possession recovery, and Order 39 civil injunction suits are instituted before Civil Courts at Nashik District Court.',
        'Contested RTS Ferfar revenue appeals and 7/12 or Form 8A entry corrections proceed before Nashik Tahsildar, SDO, and District Collectorate appellate forums.',
      ],
      documentsLocalNote:
        'Nashik City property evaluations verify municipal tax/City Survey Milkat Patrika extracts, NA layouts, historic 7/12 extracts and Form 8A khatas across converted lands, and prior Sub-Registrar Nashik Index II encumbrance entries.',
      faqQuestion: 'Who handles property litigation matters in Nashik City at Shirsath & Associates?',
      faqAnswer:
        'Adv. Himanshu Sonawane oversees all property disputes and civil title matters across Nashik City and all 15 Nashik District locations.',
    },
    mr: {
      seoTitle: 'नाशिक शहरातील मालमत्ता वाद | शिरसाठ अँड असोसिएट्स',
      seoDescription:
        'नाशिक शहरातील मालमत्ता मालकी हक्क, वडिलोपार्जित वाटप, फेरफार व दिवाणी वादांबाबत अ‍ॅड. हिमांशू सोनवणे यांची माहिती.',
      h1: 'नाशिक शहरातील मालमत्ता वाद — माहिती',
      subtitle:
        'नाशिक शहरातील जमीन-प्लॉट हक्क, वाटप दावे व महसुली अपिलांसाठी अ‍ॅड. हिमांशू सोनवणे यांचे मार्गदर्शन.',
      localFocusParagraph:
        'नाशिक महानगर परिसरातील पंचवटी, सातपूर, गंगापूर रोड व इंदिरा नगर भागातील वाढत्या नागरीकरणामुळे प्लॉट मोजणी हद्द वाद, एमआयडीसी भूखंड हस्तांतरण, वडिलोपार्जित मालमत्तेचे वाटप व वारसा हक्क, गृहनिर्माण सोसायटी हस्तांतरण आणि संशयास्पद खरेदीखतांवर परस्पर विक्री रोखण्यासाठी दिवाणी मनाई हुकूम (Injunction) दावे उद्भवतात.',
      localForumConsiderations: [
        'हक्क घोषणा, वाटप, प्रत्यक्ष ताबा व मनाई हुकूम दावे नाशिक येथील दिवाणी न्यायालयात दाखल होतात.',
        'वादग्रस्त फेरफार नोंदी व ७/१२ किंवा ८अ उतारा दुरुस्तीवरील अपिले नाशिक तहसीलदार, उपविभागीय अधिकारी व जिल्हाधिकारी कार्यालयापुढे चालतात.',
      ],
      documentsLocalNote:
        'नाशिक शहरातील प्रकरणांसाठी नगर भूमापन मिळकत पत्रिका उतारे, अकृषिक परवाने, जुने सातबारा व ८अ नोंदी आणि नाशिक निबंधक इंडेक्स २ शोध अहवाल तपासणे आवश्यक असते.',
      faqQuestion: 'नाशिक शहरातील मालमत्ता वादांची जबाबदारी कोणत्या अधिवक्त्यांकडे आहे?',
      faqAnswer:
        'शिरसाठ अँड असोसिएट्सतर्फे नाशिक शहर व नाशिक जिल्ह्यातील सर्व १५ ठिकाणांचे कामकाज अ‍ॅड. हिमांशू सोनवणे पाहतात.',
    },
  },
  {
    topicSlug: 'maintenance',
    locationSlug: 'nashik',
    districtSlug: 'nashik',
    indexabilityStatus: 'INDEXABLE',
    verified: true,
    approvedForPublication: true,
    approvedForIndexing: true,
    en: {
      seoTitle: 'Maintenance & Support Claims in Nashik | Shirsath & Associates',
      seoDescription:
        'Maintenance applications, interim financial support, and Asset-Liability affidavits in Nashik Family Courts by Adv. Himanshu Sonawane.',
      h1: 'Maintenance & Spousal Support in Nashik',
      subtitle:
        'Interim and final maintenance procedure before Nashik Family and Magisterial Courts under Adv. Himanshu Sonawane.',
      localFocusParagraph:
        'Matrimonial maintenance matters in Nashik City address monthly spousal and child educational support under BNSS 144 / Domestic Violence / personal law statutes accompanied by sworn Asset-Liability disclosures.',
      localForumConsiderations: [
        'Matters within Nashik City jurisdiction lie before the Family Court at Nashik or local JMFC Courts depending on the statutory route invoked.',
        'Execution and arrears recovery applications ensure court-ordered monthly compliance.',
      ],
      documentsLocalNote:
        'Nashik maintenance applications require certified salary slips or business/tax statements, child schooling expenses, residential proof, and Asset-Liability affidavits.',
      faqQuestion: 'Which advocate represents maintenance matters in Nashik District?',
      faqAnswer:
        'Adv. Himanshu Sonawane handles matrimonial and maintenance proceedings across Nashik City and all 15 Nashik District talukas.',
    },
    mr: {
      seoTitle: 'नाशिक शहरातील पोटगी व निर्वाह अर्ज | शिरसाठ अँड असोसिएट्स',
      seoDescription:
        'नाशिक कौटुंबिक न्यायालय व न्यायदंडाधिकारी न्यायालयातील पोटगी, अंतरिम निर्वाह व उत्पन्न विवरणपत्र प्रक्रियेबाबत अ‍ॅड. हिमांशू सोनवणे यांची माहिती.',
      h1: 'नाशिक शहरातील पोटगी व निर्वाह भत्ता कार्यवाही',
      subtitle:
        'नाशिक न्यायालयांतील पोटगी अर्ज व उत्पन्न-दायित्व विवरणपत्रांसाठी अ‍ॅड. हिमांशू सोनवणे यांचे मार्गदर्शन.',
      localFocusParagraph:
        'नाशिक शहरामध्ये जोडीदार व अल्पवयीन मुलांच्या शिक्षण व गरजांकरिता अंतरिम व अंतिम मासिक पोटगी अर्ज कौटुंबिक व फौजदारी प्रक्रियेनुसार केले जातात.',
      localForumConsiderations: [
        'नाशिक महानगर हद्दीतील पोटगी प्रकरणे कायदेशीर तरतुदीनुसार नाशिक कौटुंबिक न्यायालय किंवा प्रथम वर्ग न्यायदंडाधिकारी न्यायालयात चालतात.',
        'थकीत पोटगीच्या वसुलीसाठी अंमलबजावणी वसुली अर्ज करता येतात.',
      ],
      documentsLocalNote:
        'नाशिक अर्जासाठी उत्पन्न-खर्च प्रतिज्ञापत्र, पगार/आयकर कागदपत्रे, मुलांच्या शाळेची बिले व विवाहाचा पुरावा आवश्यक असतो.',
      faqQuestion: 'नाशिकमधील पोटगी प्रकरणांचे मार्गदर्शन कोणते अधिवक्ता करतात?',
      faqAnswer:
        'नाशिक शहर व जिल्ह्यातील कौटुंबिक व पोटगी प्रकरणांसाठी अ‍ॅड. हिमांशू सोनवणे जबाबदार आहेत.',
    },
  },
  {
    topicSlug: 'bail',
    locationSlug: 'nashik',
    districtSlug: 'nashik',
    indexabilityStatus: 'INDEXABLE',
    verified: true,
    approvedForPublication: true,
    approvedForIndexing: true,
    en: {
      seoTitle: 'Regular Bail Proceedings in Nashik | Shirsath & Associates',
      seoDescription:
        'Regular bail applications before Nashik JMFC and Sessions Courts, custody review, and surety compliance by Adv. Himanshu Sonawane.',
      h1: 'Regular Bail Proceedings in Nashik City',
      subtitle:
        'Magisterial and Sessions regular bail procedure for Nashik police-station matters overseen by Adv. Himanshu Sonawane.',
      localFocusParagraph:
        'Criminal bail work across Nashik City’s urban police stations calls for rapid verified examination of remand applications, FIR offence classifications, prior bail rejections, and surety compliance before Nashik Courts.',
      localForumConsiderations: [
        'Initial bail petitions upon remand production proceed before Judicial Magistrate First Class Courts at Nashik.',
        'Sessions-triable offences and Sessions bail applications following magisterial rejection lie before the Nashik Sessions Court.',
      ],
      documentsLocalNote:
        'Counsel examines FIR copies from concerned Nashik police stations, remand orders, medical records, and verified local surety solvency certificates.',
      faqQuestion: 'Who handles criminal bail applications across Nashik City at Shirsath & Associates?',
      faqAnswer:
        'Adv. Himanshu Sonawane represents clients in criminal defence and bail applications throughout Nashik District.',
    },
    mr: {
      seoTitle: 'नाशिकमधील नियमित जामीन कार्यवाही | शिरसाठ अँड असोसिएट्स',
      seoDescription:
        'नाशिक न्यायदंडाधिकारी व सत्र न्यायालयासमोरील नियमित जामीन अर्ज व कोठडी तपासणीबाबत अ‍ॅड. हिमांशू सोनवणे यांची माहिती.',
      h1: 'नाशिक शहरातील नियमित जामीन प्रक्रिया',
      subtitle:
        'नाशिक पोलीस ठाण्यांशी संबंधित प्रकरणांत न्यायदंडाधिकारी व सत्र जामीन अर्जासाठी अ‍ॅड. हिमांशू सोनवणे यांचे मार्गदर्शन.',
      localFocusParagraph:
        'नाशिक शहरातील विविध पोलीस ठाण्यांशी संबंधित प्रकरणांत रिमांड नोंदी, गुन्ह्यांचे कलम, कोठडीतील कालावधी व जामीनदार कागदपत्रे तातडीने तपासणे आवश्यक असते.',
      localForumConsiderations: [
        'प्राथमिक नियमित जामीन अर्ज नाशिक येथील प्रथम वर्ग न्यायदंडाधिकारी न्यायालयापुढे सुनावले जातात.',
        'सत्र न्यायालयाच्या गुन्ह्यांत किंवा दंडाधिकाऱ्यांनी अर्ज फेटाळल्यानंतर नाशिक सत्र न्यायालयात अर्ज दाखल होतो.',
      ],
      documentsLocalNote:
        'नाशिक जामीन अर्जासाठी एफआयआर प्रत, रिमांड आदेशाची प्रत व प्रमाणित जामीनदाराचे कागदपत्र तपासले जातात.',
      faqQuestion: 'नाशिक शहरातील जामीन व फौजदारी खटले कोणते अधिवक्ता पाहतात?',
      faqAnswer:
        'संपूर्ण नाशिक जिल्ह्यातील फौजदारी बचाव व जामीन कामकाज अ‍ॅड. हिमांशू सोनवणे पाहतात.',
    },
  },
  {
    topicSlug: 'property-document-review',
    locationSlug: 'sinnar',
    districtSlug: 'nashik',
    indexabilityStatus: 'INDEXABLE',
    verified: true,
    approvedForPublication: true,
    approvedForIndexing: true,
    en: {
      seoTitle: 'Property Document Review in Sinnar | Shirsath & Associates',
      seoDescription:
        'Industrial plot MIDC lease checks, 7/12 Ferfar search, and title due diligence in Sinnar, Nashik by Adv. Himanshu Sonawane.',
      h1: 'Property Document Review in Sinnar, Nashik',
      subtitle:
        'MIDC industrial conveyance checks, agricultural 7/12 searches, and mutation review in Sinnar under Adv. Himanshu Sonawane.',
      localFocusParagraph:
        'Sinnar combines MIDC industrial estates along the Pune–Nashik corridor with fertile agrarian pockets, requiring careful verification of ancestral coparcener inheritance consents, physical possession boundaries, pending Civil Court injunctions, MIDC leasehold transfer clearances, and agricultural Form 7/12 & 8A title histories (noting 7/12 extracts alone do not establish legal ownership).',
      localForumConsiderations: [
        'Sub-Registrar Sinnar index records confirm private conveyances and bank charges across taluka villages.',
        'MIDC lease assignments or NA layout permissions must align with municipal/gram-panchayat approvals before transaction execution.',
      ],
      documentsLocalNote:
        'Sinnar reviews examine MIDC allotment/consent letters (where industrial) or continuous 7/12 + Ferfar + Talathi records (where agricultural or converted).',
      faqQuestion: 'Why verify MIDC transfer consent alongside revenue records in Sinnar?',
      faqAnswer:
        'Industrial parcels in Sinnar MIDC involve leasehold covenants requiring formal corporation transfer permissions in addition to registered instruments.',
    },
    mr: {
      seoTitle: 'सिन्नरमधील मालमत्ता कागदपत्र तपासणी | शिरसाठ अँड असोसिएट्स',
      seoDescription:
        'नाशिक जिल्ह्यातील सिन्नर एमआयडीसी व शेतजमीन खरेदीपूर्वी सातबारा, फेरफार व निबंधक शोध तपासणीबाबत अ‍ॅड. हिमांशू सोनवणे यांची माहिती.',
      h1: 'सिन्नर तालुक्यातील मालमत्ता दस्तऐवज तपासणी',
      subtitle:
        'सिन्नर एमआयडीसी व कृषी-निवासी मालमत्तांच्या टायटल पडताळणीबाबत अ‍ॅड. हिमांशू सोनवणे यांचे मार्गदर्शन.',
      localFocusParagraph:
        'पुणे-नाशिक महामार्गावरील सिन्नर तालुक्यात एमआयडीसी औद्योगिक क्षेत्र आणि शेती पट्टा दोन्ही असल्याने वडिलोपार्जित मालमत्तेतील वारसा हक्क संमती, प्रत्यक्ष ताबा स्थिती, प्रलंबित दिवाणी मनाई हुकूम, औद्योगिक भाडेकरार परवानग्या व शेतजमिनीचे सातबारा-फेरफार (जे स्वतःहून मालकी ठरवत नाहीत) तपासणे गरजेचे असते.',
      localForumConsiderations: [
        'सिन्नर दुय्यम निबंधक कार्यालयातील इंडेक्स २ नोंदींतून मागील व्यवहार व बोजा तपासला जातो.',
        'एमआयडीसी प्लॉट असल्यास महामंडळाच्या हस्तांतरण परवानग्या व शर्ती तपासणे अनिवार्य असते.',
      ],
      documentsLocalNote:
        'सिन्नर तपासणीसाठी सातबारा उतारे, सर्व फेरफार नोंदी, इंडेक्स २ शोध आणि लागू असल्यास एमआयडीसी वाटप पत्र तपासले जाते.',
      faqQuestion: 'सिन्नर एमआयडीसी मालमत्ता व्यवहारांत कोणती विशेष तपासणी केली जाते?',
      faqAnswer:
        'औद्योगिक क्षेत्रातील भूखंडांसाठी भाडेपट्टा अटी, थकबाकी नसल्याचे प्रमाणपत्र व हस्तांतरण परवानगीची कागदपत्रे तपासली जातात.',
    },
  },
  {
    topicSlug: 'legal-notice',
    locationSlug: 'malegaon',
    districtSlug: 'nashik',
    indexabilityStatus: 'INDEXABLE',
    verified: true,
    approvedForPublication: true,
    approvedForIndexing: true,
    en: {
      seoTitle: 'Legal Notice Drafting in Malegaon | Shirsath & Associates',
      seoDescription:
        'Trade supply recovery notices, cheque dishonour Section 138 demand notices, and replies in Malegaon by Adv. Himanshu Sonawane.',
      h1: 'Statutory & Trade Legal Notices in Malegaon',
      subtitle:
        'Structured commercial recovery, Section 138 cheque, and property legal notices for Malegaon under Adv. Himanshu Sonawane.',
      localFocusParagraph:
        'Across Malegaon’s active textile-loom trading, transport, and agrarian markets, timely written demand notices clarify overdue invoice balances, dishonoured trade cheques, and partner settlements before litigation.',
      localForumConsiderations: [
        'Following expiry of statutory notice periods (such as 15 days under Section 138), proceedings lie before competent JMFC or Civil Courts at Malegaon.',
        'Clear proof of dispatch and receipt prevents limitation disputes in trade recovery filings.',
      ],
      documentsLocalNote:
        'Notice preparation in Malegaon reviews GST billing invoices, transport bilty receipts, cheque return memos, and exact debtor trade names.',
      faqQuestion: 'Can commercial invoice and cheque notices for Malegaon businesses be replied to promptly?',
      faqAnswer:
        'Yes; Adv. Himanshu Sonawane handles statutory demand notices, replies, and trade dispute documentation across Malegaon.',
    },
    mr: {
      seoTitle: 'मालेगाव येथील कायदेशीर नोटीस मसुदे | शिरसाठ अँड असोसिएट्स',
      seoDescription:
        'नाशिक जिल्ह्यातील मालेगावमधील व्यावसायिक वसुली, कलम १३८ धनादेश अनादर व मालमत्ता नोटिसांबाबत अ‍ॅड. हिमांशू सोनवणे यांची माहिती.',
      h1: 'मालेगावमधील कायदेशीर नोटिसा व उत्तरांची प्रक्रिया',
      subtitle:
        'मालेगावमधील वस्त्रोद्योग, व्यापार व नागरी प्रकरणांतील कायदेशीर नोटिसांसाठी अ‍ॅड. हिमांशू सोनवणे यांचे मार्गदर्शन.',
      localFocusParagraph:
        'मालेगावच्या मोठ्या वस्त्रोद्योग, हातमाग व कृषी बाजारपेठेत थकीत मालाची बिले, अनादरीत धनादेश व भागीदारी वादांबाबत वेळेत पाठविलेली कायदेशीर नोटीस पुढील प्रक्रियेचा भक्कम आधार ठरते.',
      localForumConsiderations: [
        'नोटीस मुदतीनंतर मालेगाव येथील प्रथम वर्ग न्यायदंडाधिकारी किंवा दिवाणी न्यायालयासमोर पुढील दावे चालवले जातात.',
        'जीएसटी बिले, मालवाहतूक पावत्या व बँक मेमोच्या तारखा अचूक नोंदविल्या जातात.',
      ],
      documentsLocalNote:
        'मालेगाव नोटीस लेखनासाठी बिलांची यादी, मूळ धनादेश व रिटर्न मेमो, आणि प्रतिपक्षाचा अचूक व्यावसायिक पत्ता तपासला जातो.',
      faqQuestion: 'मालेगाव येथील व्यापारी थकबाकी किंवा धनादेश नोटिसीला उत्तर देता येते का?',
      faqAnswer:
        'होय; मालेगावसह संपूर्ण नाशिक जिल्ह्यातील कायदेशीर नोटिसा व त्यांचे लेखी उत्तर अ‍ॅड. हिमांशू सोनवणे तयार करतात.',
    },
  },
  {
    topicSlug: 'loan-documentation',
    locationSlug: 'niphad',
    districtSlug: 'nashik',
    indexabilityStatus: 'INDEXABLE',
    verified: true,
    approvedForPublication: true,
    approvedForIndexing: true,
    en: {
      seoTitle: 'Loan & Security Documentation in Niphad | Shirsath & Associates',
      seoDescription:
        'Agricultural credit mortgage checks, horticultural facility review, and encumbrance release in Niphad by Adv. Himanshu Sonawane.',
      h1: 'Loan & Security Documentation in Niphad, Nashik',
      subtitle:
        'Credit security review, cooperative agricultural charges, and encumbrance discharge in Niphad under Adv. Himanshu Sonawane.',
      localFocusParagraph:
        'Niphad’s irrigated grape, onion, and agro-processing sector relies heavily on seasonal crop credit, cold-storage project finance, and cooperative society mortgages requiring clean 7/12 charge creation and timely release.',
      localForumConsiderations: [
        'Equitable or registered mortgage documentation and agricultural encumbrances are verified across Niphad Sub-Registrar and village Talathi records.',
        'Clear verification of earlier cooperative society charges prevents disbursement delays on new credit facilities.',
      ],
      documentsLocalNote:
        'Niphad facility reviews inspect bank sanction terms, prior 7/12 crop-loan mutations, valuation reports, and formal No-Dues discharge letters.',
      faqQuestion: 'Who reviews agricultural or agro-processing loan documents in Niphad?',
      faqAnswer:
        'Adv. Himanshu Sonawane handles loan and mortgage document scrutiny for matters arising in Niphad and across Nashik District.',
    },
    mr: {
      seoTitle: 'निफाड येथील कर्ज व तारण दस्तऐवज | शिरसाठ अँड असोसिएट्स',
      seoDescription:
        'नाशिक जिल्ह्यातील निफाड तालुक्यातील शेती-बागायती कर्ज करार, गहाण दस्तऐवज व सातबारा बोजा कमी करण्याबाबत अ‍ॅड. हिमांशू सोनवणे यांची माहिती.',
      h1: 'निफाड तालुक्यातील कर्ज व तारण दस्तऐवज तपासणी',
      subtitle:
        'निफाडमधील द्राक्ष-कांदा बागायती व कृषी-प्रक्रिया कर्ज कागदपत्रे व गहाण नोंदीबाबत अ‍ॅड. हिमांशू सोनवणे यांचे मार्गदर्शन.',
      localFocusParagraph:
        'निफाडच्या बागायती व द्राक्ष-शीतगृह प्रकल्पांच्या क्षेत्रात सहकारी व राष्ट्रीयीकृत बँकांचे कर्ज करार, सातबारावरील बोजा नोंदी व कर्जमुक्ती नंतरची बोजा कमी प्रक्रिया महत्त्वाची ठरते.',
      localForumConsiderations: [
        'निफाड दुय्यम निबंधक कार्यालय व तलाठी नोंदींवर जुन्या आणि नवीन तारण बोजा नोंदी तपासल्या जातात.',
        'नवीन प्रकल्प कर्जापूर्वी जुन्या पीक कर्जाचा बोजा उतरला आहे का याची खात्री करणे आवश्यक असते.',
      ],
      documentsLocalNote:
        'निफाड कर्ज तपासणीसाठी बँक मंजुरी पत्र, ताजे सातबारा उतारे व मागील कर्जाची ना-देयक प्रमाणपत्रे पाहिली जातात.',
      faqQuestion: 'निफाडमध्ये जुन्या पीक कर्जाचा बोजा सातबारावरून कसा कमी करावा?',
      faqAnswer:
        'बँकेकडून मिळालेल्या अधिकृत ना-देयक व बोजा मुक्ती पत्रासह संबंधित तलाठी कार्यालयात फेरफार नोंद करून बोजा कमी करावा लागतो.',
    },
  },
  // Dhule & Nandurbar Districts (Adv. Chandan D. Shirsath — 6 pairs)
  {
    topicSlug: 'property-disputes',
    locationSlug: 'dhule',
    districtSlug: 'dhule',
    indexabilityStatus: 'INDEXABLE',
    verified: true,
    approvedForPublication: true,
    approvedForIndexing: true,
    en: {
      seoTitle: 'Property Disputes in Dhule | Shirsath & Associates',
      seoDescription:
        'Property title, MIDC/municipal boundary claims, family partition suits, and RTS appeals in Dhule overseen by Adv. Chandan D. Shirsath.',
      h1: 'Property Disputes in Dhule City',
      subtitle:
        'Civil title suits, ancestral partition, and revenue mutation dispute guidance across Dhule by Adv. Chandan D. Shirsath.',
      localFocusParagraph:
        'Property disputes across Dhule City Wards (Deopur, Sakri Road, Agra Road corridor) and Dhule Taluka span municipal housing parcels, Avdhan MIDC industrial plot assignments, agricultural Khandesh heritage partitions, inheritance devolution among legal heirs, possession encroachment claims needing temporary civil injunctions, and contested revenue Ferfar entries overseen by Adv. Chandan D. Shirsath.',
      localForumConsiderations: [
        'Declaratory, ancestral partition, possession, and injunction suits fall before Civil Judges (Junior/Senior Division) at Dhule District Court, with civil appeals before the District Court in Dhule.',
        'Revenue mutation appeals and Form 8A / 7/12 entry objections under the Maharashtra Land Revenue Code proceed before Dhule Tahsildar, SDO, and District Collectorate.',
      ],
      documentsLocalNote:
        'Dhule reviews inspect City Survey / Municipal Property Cards in Deopur and Agra Road wards alongside historical Khandesh rural 7/12 extracts, Form 8A holdings, and Sub-Registrar Dhule Index II records.',
      faqQuestion: 'Who oversees property disputes in Dhule City and Taluka?',
      faqAnswer:
        'Adv. Chandan D. Shirsath oversees all property, civil, and revenue disputes across Dhule, Nandurbar, and the Khandesh region.',
    },
    mr: {
      seoTitle: 'धुळे शहरातील मालमत्ता वाद | शिरसाठ अँड असोसिएट्स',
      seoDescription:
        'धुळे शहरातील जमीन व घर मालमत्ता वाद, वाटप दावे व फेरफार अपिलांबाबत अ‍ॅड. चंदन डी. शिरसाठ यांची माहिती.',
      h1: 'धुळे शहरातील मालमत्ता वाद — माहिती',
      subtitle:
        'धुळे शहर व तालुक्यातील मालमत्ता हक्क, वाटप व महसूल वादांबाबत अ‍ॅड. चंदन डी. शिरसाठ यांचे मार्गदर्शन.',
      localFocusParagraph:
        'धुळे महानगर परिसरातील देवपूर, साक्री रोड व आग्रा रोड विभाग तसेच धुळे तालुक्यातील मालमत्ता वादांमध्ये नागरी प्लॉट हद्द, अवधान एमआयडीसी भूखंड भाडेपट्टा हक्क, वडिलोपार्जित कुटुंब वाटप व वारसा हक्क, प्रत्यक्ष ताबा संरक्षण व दिवाणी मनाई हुकूम (Injunction) आणि वादग्रस्त सातबारा फेरफार नोंदींचा समावेश होतो; हे कामकाज अ‍ॅड. चंदन डी. शिरसाठ पाहतात.',
      localForumConsiderations: [
        'हक्क घोषणा, वाटप, ताबा व दिवाणी मनाई हुकूम दावे धुळे येथील दिवाणी न्यायालयात व अपिले धुळे जिल्हा न्यायालयात चालतात.',
        'महसुली फेरफार व ७/१२ किंवा ८अ नोंदीवरील अपिले धुळे तहसीलदार, प्रांताधिकारी व जिल्हाधिकारी कार्यालयासमोर सुनावली जातात.',
      ],
      documentsLocalNote:
        'धुळे प्रकरणांत देवपूर व नागरी विभागातील नगर भूमापन उतारे, सातबारा, ८अ खाते व जुने फेरफार तसेच धुळे निबंधक कार्यालयातील इंडेक्स २ प्रती तपासल्या जातात.',
      faqQuestion: 'धुळे शहरातील मालमत्ता वादांसाठी कोणते अधिवक्ता जबाबदार आहेत?',
      faqAnswer:
        'शिरसाठ अँड असोसिएट्सतर्फे धुळे, नंदुरबार व खान्देश विभागातील सर्व मालमत्ता वाद अ‍ॅड. चंदन डी. शिरसाठ पाहतात.',
    },
  },
  {
    topicSlug: 'property-document-review',
    locationSlug: 'sakri',
    districtSlug: 'dhule',
    indexabilityStatus: 'INDEXABLE',
    verified: true,
    approvedForPublication: true,
    approvedForIndexing: true,
    en: {
      seoTitle: 'Land & 7/12 Document Review in Sakri | Shirsath & Associates',
      seoDescription:
        'Agricultural 7/12, Ferfar, and Pimpalner-Sakri Sub-Registrar title review by Adv. Chandan D. Shirsath at Pimpalner Office.',
      h1: 'Land & Property Document Review in Sakri, Dhule',
      subtitle:
        'Home-taluka 7/12 extract, mutation chain, and title verification across Sakri & Pimpalner by Adv. Chandan D. Shirsath.',
      localFocusParagraph:
        'Because Shirsath & Associates’ main office is situated at Pimpalner in Sakri Taluka (Dist. Dhule 424306), agricultural title scrutiny across Sakri circles checks ancestral inheritance shares, continuous possession, absence of civil injunctions, uninterrupted 7/12 & 8A tenure (bearing in mind 7/12 extracts alone do not confer ownership), Class-II conditions, and Fragmentation limits.',
      localForumConsiderations: [
        'Sub-Registrar Sakri / Pimpalner search indices and village Circle/Talathi mutation registers provide direct verification sources.',
        'Revenue corrections or missing heir mutations proceed locally before Sakri Tahsildar offices and Pimpalner/Sakri revenue circles.',
      ],
      documentsLocalNote:
        'Scrutiny checks historical 7/12 extracts, 8A Khata consolidation records, registered partition deeds, and statutory permission conditions prior to land deals.',
      faqQuestion: 'Does Sakri land review cover Pimpalner and adjoining rural revenue circles?',
      faqAnswer:
        'Yes; situated in Pimpalner, Tal. Sakri, Adv. Chandan D. Shirsath reviews title chains across Sakri Taluka subject to furnished and public records.',
    },
    mr: {
      seoTitle: 'साक्री व पिंपळनेर जमीन कागदपत्र तपासणी | शिरसाठ अँड असोसिएट्स',
      seoDescription:
        'साक्री व पिंपळनेर परिसरातील शेतजमीन सातबारा, फेरफार व खरेदीखत तपासणीबाबत अ‍ॅड. चंदन डी. शिरसाठ यांची माहिती.',
      h1: 'साक्री तालुक्यातील शेतजमीन व कागदपत्र तपासणी',
      subtitle:
        'पिंपळनेर मुख्य कार्यालय कार्यक्षेत्रातील साक्री तालुक्याच्या जमीन हक्क तपासणीबाबत अ‍ॅड. चंदन डी. शिरसाठ यांचे मार्गदर्शन.',
      localFocusParagraph:
        'शिरसाठ अँड असोसिएट्सचे मुख्य कार्यालय पिंपळनेर, ता. साक्री (जि. धुळे ४२४३०६) येथे स्थित असल्याने साक्री व पिंपळनेर परिसरातील शेतजमिनींची वडिलोपार्जित वारसा साखळी, प्रत्यक्ष ताबा व प्रलंबित मनाई हुकूम नसल्याची खात्री तसेच सलग सातबारा साखळी व तुकडेबंदी तपासणीस प्राधान्य दिले जाते.',
      localForumConsiderations: [
        'साक्री-पिंपळनेर निबंधक कार्यालयातील इंडेक्स २ व ग्रामस्तरीय फेरफार नोंदी तपासल्या जातात.',
        'वारसा किंवा चुकीच्या नोंदी दुरुस्तीसाठी साक्री तहसीलदार कार्यालयापुढे महसुली कार्यवाही होते.',
      ],
      documentsLocalNote:
        'तपासणीत जुने व नवीन सातबारा, ८अ उतारा, मागील वाटणीपत्रे व कायदेशीर विक्री परवानग्या तपासल्या जातात.',
      faqQuestion: 'पिंपळनेर कार्यालयातून संपूर्ण साक्री तालुक्यातील जमिनींची कागदपत्र तपासणी होते का?',
      faqAnswer:
        'होय; पिंपळनेर, ता. साक्री येथील कार्यालयातून अ‍ॅड. चंदन डी. शिरसाठ संपूर्ण साक्री तालुक्याचे कामकाज पाहतात.',
    },
  },
  {
    topicSlug: 'anticipatory-bail',
    locationSlug: 'dhule',
    districtSlug: 'dhule',
    indexabilityStatus: 'INDEXABLE',
    verified: true,
    approvedForPublication: true,
    approvedForIndexing: true,
    en: {
      seoTitle: 'Anticipatory Bail in Dhule District | Shirsath & Associates',
      seoDescription:
        'Sessions Court anticipatory bail petitions and pre-arrest protection across Dhule District overseen by Adv. Chandan D. Shirsath.',
      h1: 'Anticipatory Bail Considerations in Dhule',
      subtitle:
        'Sessions Court pre-arrest bail jurisdiction and FIR scrutiny for Dhule District matters by Adv. Chandan D. Shirsath.',
      localFocusParagraph:
        'Pre-arrest bail petitions arising from police stations across Dhule City, Sakri, Shirpur, and Shindkheda lie before the Sessions Court at Dhule District Court headquarters.',
      localForumConsiderations: [
        'All Dhule District Sessions anticipatory bail matters (across all 4 talukas) are heard before the Court of Session at Dhule.',
        'Investigating Officer reports and notice compliance (Section 35 BNSS) are examined carefully from record prior to arguments.',
      ],
      documentsLocalNote:
        'Applications compile certified FIR copy (from concerned Dhule District station), police call notices, and factual civil/family background records.',
      faqQuestion: 'Where are anticipatory bail applications heard for Sakri, Shirpur, or Shindkheda FIRs?',
      faqAnswer:
        'Because Magisterial Courts lack jurisdiction to grant pre-arrest bail, all taluka anticipatory bail applications lie before the Dhule Sessions Court.',
    },
    mr: {
      seoTitle: 'धुळे जिल्ह्यातील अटकपूर्व जामीन माहिती | शिरसाठ अँड असोसिएट्स',
      seoDescription:
        'धुळे सत्र न्यायालयातील अटकपूर्व जामीन अर्ज, पोलीस ठाणे कार्यक्षेत्र व अटींबाबत अ‍ॅड. चंदन डी. शिरसाठ यांची माहिती.',
      h1: 'धुळे जिल्ह्यातील अटकपूर्व जामीन कार्यवाही',
      subtitle:
        'धुळे तालुका व जिल्हा पोलीस ठाण्यांतील प्रकरणांसाठी धुळे सत्र न्यायालयातील अटकपूर्व जामीन प्रक्रियेची माहिती.',
      localFocusParagraph:
        'धुळे शहर, साक्री, शिरपूर आणि शिंदखेडा पोलीस ठाण्यांतर्गत दाखल गुन्ह्यांमधील अटकपूर्व जामिनाचे सर्व अर्ज धुळे जिल्हा व सत्र न्यायालयापुढे सुनावले जातात.',
      localForumConsiderations: [
        'तालुका न्यायदंडाधिकाऱ्यांना अटकपूर्व जामिनाचे अधिकार नसल्याने संपूर्ण धुळे जिल्ह्याचे अर्ज धुळे सत्र न्यायालयात चालतात.',
        'तपास अधिकाऱ्याचा अहवाल व पोलीस नोटीस पूर्तता तपासूनच सुनावणी होते.',
      ],
      documentsLocalNote:
        'अर्जासोबत संबंधित एफआयआरची प्रत, पोलीस चौकशी नोटीस व अटकेची गरज नसल्याचे कागदोपत्री पुरावे जोडले जातात.',
      faqQuestion: 'साक्री किंवा शिरपूर येथील गुन्ह्याचा अटकपूर्व जामीन धुळ्यात का करावा लागतो?',
      faqAnswer:
        'फौजदारी प्रक्रिया संहितेनुसार अटकपूर्व जामीन मंजूर करण्याचा अधिकार केवळ जिल्हा व सत्र न्यायालय किंवा उच्च न्यायालयास असतो.',
    },
  },
  {
    topicSlug: 'child-custody',
    locationSlug: 'shirpur',
    districtSlug: 'dhule',
    indexabilityStatus: 'INDEXABLE',
    verified: true,
    approvedForPublication: true,
    approvedForIndexing: true,
    en: {
      seoTitle: 'Child Custody & Guardianship in Shirpur | Shirsath & Associates',
      seoDescription:
        'Child custody jurisdiction, interim visitation rights, and family welfare petitions in Shirpur, Dhule by Adv. Chandan D. Shirsath.',
      h1: 'Child Custody & Visitation in Shirpur, Dhule',
      subtitle:
        'Minor child welfare, Guardians & Wards Act jurisdiction, and visitation guidance for Shirpur families by Adv. Chandan D. Shirsath.',
      localFocusParagraph:
        'For families residing across Shirpur Taluka and the Tapi-NH-52 educational corridor, custody and guardianship considerations turn on documenting the minor’s ordinary residence, uninterrupted schooling, and structured visitation arrangements.',
      localForumConsiderations: [
        'Under the Guardians and Wards Act, standalone custody petitions align with the Dhule District / Family Court jurisdiction covering the minor’s ordinary residence in Shirpur.',
        'Ancillary maintenance or domestic protection remedies proceed cleanly alongside local Shirpur courts.',
      ],
      documentsLocalNote:
        'Review verifies birth certificates, Shirpur school enrollment proof establishing ordinary residence, and prior family correspondence.',
      faqQuestion: 'Can parents residing in Shirpur apply for structured child visitation during pending family proceedings?',
      faqAnswer:
        'Yes; courts regularly evaluate interim parenting and weekend/holiday visitation requests prioritised around the minor’s schooling stability.',
    },
    mr: {
      seoTitle: 'शिरपूर येथील बालक ताबा व भेट अधिकार | शिरसाठ अँड असोसिएट्स',
      seoDescription:
        'धुळे जिल्ह्यातील शिरपूर परिसरातील अल्पवयीन बालक ताबा, शिक्षण व भेट अधिकारांबाबत अ‍ॅड. चंदन डी. शिरसाठ यांची माहिती.',
      h1: 'शिरपूर तालुक्यातील बालक ताबा व भेट अधिकार',
      subtitle:
        'शिरपूर परिसरातील बालक पालकत्व, शाळेचे वास्तव्य व नियमित भेट अधिकाराबाबत अ‍ॅड. चंदन डी. शिरसाठ यांचे मार्गदर्शन.',
      localFocusParagraph:
        'शिरपूर शहर व तालुक्यातील कुटुंबांसाठी बालक ताबा व पालकत्व प्रकरणांत मुलाचे नियमित निवासस्थान, शालेय शिक्षण सातत्य आणि दुसऱ्या पालकाची भेट व्यवस्था या बाबी अत्यंत महत्त्वाच्या ठरतात.',
      localForumConsiderations: [
        'पालक व पाल्य कायद्यानुसार बालक कोठे राहते त्यानुसार धुळे जिल्हा किंवा सक्षम कौटुंबिक न्यायालयात ताबा याचिका चालतात.',
        'पोटगी किंवा संरक्षण विषयक अर्ज कायद्यानुसार शिरपूर येथील स्थानिक न्यायालयात दाखल करता येतात.',
      ],
      documentsLocalNote:
        'शिरपूर प्रकरणांसाठी बालकाचा जन्म दाखला, सध्याच्या शाळेचे प्रमाणपत्र व राहत्या पत्त्याचे पुरावे तपासले जातात.',
      faqQuestion: 'वाद सुरू असताना शिरपूरमधील पालकांना मुलाला भेटण्याचा कायदेशीर हक्क मागता येतो का?',
      faqAnswer:
        'होय; मुलाच्या शाळेच्या व दैनंदिन हिताशी सुसंगत असे अंतरिम भेट अधिकार न्यायालयाकडून मागता येतात.',
    },
  },
  {
    topicSlug: 'criminal-complaints',
    locationSlug: 'nandurbar',
    districtSlug: 'nandurbar',
    indexabilityStatus: 'INDEXABLE',
    verified: true,
    approvedForPublication: true,
    approvedForIndexing: true,
    en: {
      seoTitle: 'Criminal Complaints in Nandurbar | Shirsath & Associates',
      seoDescription:
        'Private criminal complaints, police representation scrutiny, and JMFC/Sessions procedure in Nandurbar by Adv. Chandan D. Shirsath.',
      h1: 'Criminal Complaints & Procedure in Nandurbar',
      subtitle:
        'Magisterial complaint proceedings, sworn verification, and criminal defence in Nandurbar overseen by Adv. Chandan D. Shirsath.',
      localFocusParagraph:
        'In Nandurbar City and District headquarters, criminal complaint practice covers private JMFC complaints, Section 175(3)/156(3) applications supported by prior SP representations, and defending private summons cases.',
      localForumConsiderations: [
        'Written private complaints lie before Judicial Magistrate First Class Courts at Nandurbar according to station limits.',
        'Revisional challenges arising from refusal or issuance of process lie before the Sessions Court in Nandurbar.',
      ],
      documentsLocalNote:
        'Prior police applications, SP tracking receipts, medical reports, and verified affidavits form the documentary threshold before filing in Nandurbar Courts.',
      faqQuestion: 'Who represents criminal matters across Nandurbar District at Shirsath & Associates?',
      faqAnswer:
        'Adv. Chandan D. Shirsath oversees Dhule, Nandurbar, and Khandesh criminal and complaint proceedings cleanly from our central practice.',
    },
    mr: {
      seoTitle: 'नंदुरबारमधील फौजदारी तक्रारी व प्रक्रिया | शिरसाठ अँड असोसिएट्स',
      seoDescription:
        'नंदुरबार न्यायदंडाधिकारी व सत्र न्यायालयातील खाजगी फौजदारी तक्रारी, तपास आदेश व बचावाबाबत अ‍ॅड. चंदन डी. शिरसाठ यांची माहिती.',
      h1: 'नंदुरबारमधील खाजगी फौजदारी तक्रारी व प्रक्रिया',
      subtitle:
        'नंदुरबार जिल्हा कार्यक्षेत्रातील फौजदारी तक्रारी व समन्स प्रक्रियेबाबत अ‍ॅड. चंदन डी. शिरसाठ यांचे मार्गदर्शन.',
      localFocusParagraph:
        'नंदुरबार शहर व जिल्हा मुख्यालयात पोलीस दखल घेत नसलेल्या प्रकरणांत खाजगी तक्रारी, वरिष्ठ पोलीस अधिकाऱ्यांना दिलेल्या अर्जानंतरच्या चौकशी मागण्या व समन्स प्रकरणांतील बचाव प्रक्रिया चालते.',
      localForumConsiderations: [
        'पोलीस ठाणे क्षेत्रानुसार खाजगी तक्रारी नंदुरबार येथील प्रथम वर्ग न्यायदंडाधिकारी न्यायालयात दाखल होतात.',
        'प्रक्रिया आदेश किंवा अर्ज नामंजुरीवरील पुनरीक्षण अर्ज नंदुरबार सत्र न्यायालयात चालतात.',
      ],
      documentsLocalNote:
        'तक्रारीपूर्वी पोलीस ठाणे व पोलीस अधीक्षकांना दिलेले लेखी अर्ज, टपाल पावत्या व वैद्यकीय/कागदोपत्री पुरावे तपासले जातात.',
      faqQuestion: 'नंदुरबार जिल्ह्यातील फौजदारी कामकाज कोणते अधिवक्ता पाहतात?',
      faqAnswer:
        'शिरसाठ अँड असोसिएट्सतर्फे नंदुरबार व धुळे जिल्ह्यांचे सर्व फौजदारी कामकाज अ‍ॅड. चंदन डी. शिरसाठ पाहतात.',
    },
  },
  {
    topicSlug: 'injunction',
    locationSlug: 'shahada',
    districtSlug: 'nandurbar',
    indexabilityStatus: 'INDEXABLE',
    verified: true,
    approvedForPublication: true,
    approvedForIndexing: true,
    en: {
      seoTitle: 'Civil Injunctions in Shahada | Shirsath & Associates',
      seoDescription:
        'Civil temporary injunctions, farm boundary restraint suits, and possession protection in Shahada, Nandurbar by Adv. Chandan D. Shirsath.',
      h1: 'Civil Injunctions & Possession Protection in Shahada',
      subtitle:
        'Temporary and permanent civil restraint suits for farmland boundaries and pathways in Shahada by Adv. Chandan D. Shirsath.',
      localFocusParagraph:
        'Across Shahada’s irrigated Gomai-Tapi agricultural belts, civil injunction applications frequently concern farm bund (bandhara) boundaries, agricultural cart-road easement access, and protection of peaceful crop cultivation.',
      localForumConsiderations: [
        'Urgent Order 39 CPC injunction applications accompany civil suits instituted before the Civil Court at Shahada.',
        'Supporting crop cultivation records (Pik Pahani) and Mamlatdar Courts Act access orders inform interim possession scrutiny.',
      ],
      documentsLocalNote:
        'Shahada injunction review correlates recent 7/12 crop entries, government TILR measurement maps, and prior village revenue boundary panchnamas.',
      faqQuestion: 'Who handles agricultural injunction and pathway civil suits in Shahada?',
      faqAnswer:
        'Adv. Chandan D. Shirsath oversees civil suits and injunction proceedings across Shahada and all Nandurbar District talukas.',
    },
    mr: {
      seoTitle: 'शहादा येथील मनाई हुकूम व ताबा संरक्षण | शिरसाठ अँड असोसिएट्स',
      seoDescription:
        'नंदुरबार जिल्ह्यातील शहादा तालुक्यातील शेतजमीन हद्द, रस्ता अडथळा व मनाई हुकूम दाव्यांबाबत अ‍ॅड. चंदन डी. शिरसाठ यांची माहिती.',
      h1: 'शहादा तालुक्यातील दिवाणी मनाई हुकूम व ताबा संरक्षण',
      subtitle:
        'शहादा परिसरातील शेतजमीन बांध, शेतरस्ता अडथळा व ताबा संरक्षणासाठी अ‍ॅड. चंदन डी. शिरसाठ यांचे मार्गदर्शन.',
      localFocusParagraph:
        'शहादा तालुक्यातील गोमाई-तापी नदीकाठच्या सुपीक शेती भागात शेताचे बांध उकरून अतिक्रमण करणे, शेतरस्ता अडविणे किंवा पिकाच्या हंगामात ताब्यास बाधा आणणे अशा प्रकरणांत तातडीच्या मनाई हुकुमाची आवश्यकता भासते.',
      localForumConsiderations: [
        'तात्पुरत्या मनाई हुकुमाचे अर्ज (ऑर्डर ३९) शहादा येथील दिवाणी न्यायालयात मूळ दाव्यासह दाखल होतात.',
        'पीक पाहणी नोंदी व मामलेदार न्यायालय कायद्यातील शेतरस्ता आदेशांचाही कागदपत्रांत विचार केला जातो.',
      ],
      documentsLocalNote:
        'शहादा प्रकरणांसाठी अद्ययावत सातबारा पीक पाहणी, शासकीय मोजणी नकाशा व पूर्वीचे पंचनामे तपासले जातात.',
      faqQuestion: 'शहादा तालुक्यातील शेतजमीन मनाई हुकूम दावे कोण पाहतात?',
      faqAnswer:
        'शहादा व नंदुरबार जिल्ह्यातील सर्व दिवाणी दावे अ‍ॅड. चंदन डी. शिरसाठ यांच्या मार्गदर्शनाखाली पाहिले जातात.',
    },
  },
  // Dhule District Expanded Guides (Adv. Chandan D. Shirsath — +3 pairs)
  {
    topicSlug: 'property-mutation-and-land-records',
    locationSlug: 'dhule',
    districtSlug: 'dhule',
    indexabilityStatus: 'INDEXABLE',
    verified: true,
    approvedForPublication: true,
    approvedForIndexing: true,
    en: {
      seoTitle: 'Property Mutation & 7/12 in Dhule | Shirsath & Associates',
      seoDescription:
        'Dhule agricultural 7/12 extracts, Ferfar objections, Section 247 RTS appeals, and land record scrutiny overseen by Adv. Chandan D. Shirsath.',
      h1: 'Property Mutation (Ferfar) & 7/12 Records in Dhule',
      subtitle:
        'Revenue mutation entries, Talathi Ferfar objections, and Sub-Divisional Officer RTS appeals across Dhule Taluka under Adv. Chandan D. Shirsath.',
      localFocusParagraph:
        'Across Dhule City’s municipal wards and outlying Khandesh agricultural circles like Songir, Kusumba, and Laling, revenue controversies often centre on delayed ancestral inheritance mutations, physical possession disputes needing Civil Court injunctions, fragmented survey numbers on 7/12 extracts, and un-notified Ferfar entries challenged before revenue officers.',
      localForumConsiderations: [
        'Initial Ferfar notices and mutation entry objections are scrutinized by Dhule Circle Officers and the Tahsildar office.',
        'Statutory RTS revenue appeals under Section 247 MLRC lie before the Dhule Sub-Divisional Officer (Prant Adhikari), while core title declaration suits belong in Dhule Civil Courts.',
      ],
      documentsLocalNote:
        'Dhule revenue audits cross-check certified Ferfar registers from 1950 onwards, current 7/12 and 8A extracts, Dhule City Survey property cards, and succession deeds.',
      faqQuestion: 'Who handles 7/12 Ferfar objections and SDO RTS appeals in Dhule?',
      faqAnswer:
        'Adv. Chandan D. Shirsath handles revenue record scrutiny, Tahsildar mutation objections, SDO RTS appeals, and connected Civil Court title suits across Dhule District.',
    },
    mr: {
      seoTitle: 'धुळे सातबारा व फेरफार नोंद मार्गदर्शन | शिरसाठ अँड असोसिएट्स',
      seoDescription:
        'धुळे शहरातील व तालुक्यातील सातबारा (७/१२), फेरफार हरकती, तहसीलदार सुनावणी व प्रांतअधिकारी RTS अपिलांबाबत अ‍ॅड. चंदन डी. शिरसाठ यांची माहिती.',
      h1: 'धुळे तालुका व शहरातील फेरफार नोंद व सातबारा अभिलेख',
      subtitle:
        'धुळे परिसरातील महसुली फेरफार हरकती, सातबारा दुरुस्ती व प्रांतअधिकारी RTS अपिलांसाठी अ‍ॅड. चंदन डी. शिरसाठ यांचे मार्गदर्शन.',
      localFocusParagraph:
        'धुळे शहरातील नगर भूमापन हद्द तसेच सोनगीर, कुसुंबा व लळिंग परिसरातील शेतजमिनींमध्ये वडिलोपार्जित वारसा नोंद उशीर, प्रत्यक्ष ताबा वादावरील दिवाणी मनाई हुकूम, नोटीस न देता झालेले फेरफार आणि सातबारा क्षेत्रफळ तफावतीमुळे महसूल हरकती मोठ्या प्रमाणावर उद्भवतात.',
      localForumConsiderations: [
        'फेरफार नोंद हरकती व कलम १५५ दुरुस्ती अर्ज धुळे मंडळ अधिकारी व तहसीलदार कार्यालयापुढे चालतात.',
        'महसूल संहिता कलम २४७ अन्वये अपिले धुळे उपविभागीय अधिकारी (प्रांतअधिकारी) यांच्याकडे, तर मालकी हक्क दावे धुळे दिवाणी न्यायालयात दाखल होतात.',
      ],
      documentsLocalNote:
        'धुळे येथील तपासणीत जुने-नवे फेरफार उतारे, अद्ययावत सातबारा व ८अ, नगर भूमापन मिळकत पत्रिका व नोंदणीकृत दस्त तपासले जातात.',
      faqQuestion: 'धुळे जिल्ह्यातील सातबारा फेरफार हरकती व प्रांतअधिकारी अपिले कोण पाहतात?',
      faqAnswer:
        'शिरसाठ अँड असोसिएट्सतर्फे धुळे जिल्ह्यातील सर्व महसूल व जमीन अभिलेख कामकाज अ‍ॅड. चंदन डी. शिरसाठ पाहतात.',
    },
  },
  {
    topicSlug: 'banking-disputes',
    locationSlug: 'dhule',
    districtSlug: 'dhule',
    indexabilityStatus: 'INDEXABLE',
    verified: true,
    approvedForPublication: true,
    approvedForIndexing: true,
    en: {
      seoTitle: 'Cheque Dishonour Sec 138 in Dhule | Shirsath & Associates',
      seoDescription:
        'Section 138 NI Act cheque bounce notices, collecting-bank jurisdiction, and credit society recovery matters in Dhule by Adv. Chandan D. Shirsath.',
      h1: 'Section 138 Cheque Dishonour & Banking Matters in Dhule',
      subtitle:
        'Trade, agricultural mandi, and bank cheque dishonour complaints and trial defence before Dhule Magistrate Courts under Adv. Chandan D. Shirsath.',
      localFocusParagraph:
        'Dhule’s regional agricultural commodity trade, ginning-pressing enterprises, and cooperative credit institutions routinely encounter commercial cheque dishonour disputes requiring rigid compliance with 30-day statutory demand notices and 15-day drawer cure timelines.',
      localForumConsiderations: [
        'Where the complainant maintains their collecting bank account in Dhule City, Section 138 NI Act complaints lie before Judicial Magistrate First Class Courts in Dhule.',
        'Cooperative bank recovery disputes under MCS Act Sections 91 and 101 proceed separately before Cooperative forums in Dhule.',
      ],
      documentsLocalNote:
        'Dhule NI Act review inspects original dishonoured cheques, clearing bank memos, consignment invoices, and registered-post notice acknowledgment receipts.',
      faqQuestion: 'Which Magistrate Court entertains Section 138 cheque bounce complaints in Dhule?',
      faqAnswer:
        'Under Section 142(2) NI Act, the JMFC Court in Dhule holds jurisdiction where the complainant’s payee collecting bank branch is situated within Dhule.',
    },
    mr: {
      seoTitle: 'धुळे येथील चेक बाउन्स कलम १३८ प्रक्रिया | शिरसाठ अँड असोसिएट्स',
      seoDescription:
        'धुळे शहरातील कृषी बाजारपेठ, व्यापारी धनादेश अनादर कलम १३८ नोटिसा, न्यायदंडाधिकारी तक्रार व बँकिंग वादांबाबत अ‍ॅड. चंदन डी. शिरसाठ यांची माहिती.',
      h1: 'धुळे येथे कलम १३८ धनादेश अनादर व बँकिंग प्रकरणे',
      subtitle:
        'धुळे न्यायालयांमधील धनादेश अनादर तक्रारी, बचाव व सहकारी बँक वादांबाबत अ‍ॅड. चंदन डी. शिरसाठ यांचे मार्गदर्शन.',
      localFocusParagraph:
        'धुळे बाजार समितीतील कृषी माल खरेदी-विक्री, कापूस व कापड व्यापार आणि स्थानिक सहकारी बँकांच्या व्यवहारांत चेक बाउन्स झाल्यास ३० दिवसांची नोटीस व १५ दिवसांची मुदत पाळून कलम १३८ प्रक्रिया राबविली जाते.',
      localForumConsiderations: [
        'तक्रारदाराची धनादेश जमा करण्याची बँक शाखा धुळे शहरात असल्यास धुळे प्रथम वर्ग न्यायदंडाधिकारी न्यायालयात कलम १३८ तक्रार दाखल होते.',
        'सहकारी पतसंस्था व बँकांची कर्ज वसुली प्रकरणे धुळे येथील सहकार मंच व सहायक निबंधकांपुढे स्वतंत्रपणे चालतात.',
      ],
      documentsLocalNote:
        'धुळे तपासणीसाठी मूळ चेक, बँकेचा रिटर्न मेमो, व्यवहार बिले आणि टपाल पोच पावती तपासली जाते.',
      faqQuestion: 'धुळ्यात कलम १३८ चेक बाउन्स खटले कोणत्या न्यायालयात चालतात?',
      faqAnswer:
        'तक्रारदाराची बँक शाखा धुळे कार्यक्षेत्रात असल्यास धुळे प्रथम वर्ग न्यायदंडाधिकारी न्यायालयात कलम १३८ नुसार खटला दाखल होतो.',
    },
  },
  {
    topicSlug: 'divorce',
    locationSlug: 'dhule',
    districtSlug: 'dhule',
    indexabilityStatus: 'INDEXABLE',
    verified: true,
    approvedForPublication: true,
    approvedForIndexing: true,
    en: {
      seoTitle: 'Divorce & Family Proceedings in Dhule | Shirsath & Associates',
      seoDescription:
        'Mutual consent divorce, contested matrimonial petitions, maintenance, and mediation settlement guidance in Dhule by Adv. Chandan D. Shirsath.',
      h1: 'Divorce & Matrimonial Proceedings in Dhule',
      subtitle:
        'Structured guidance on Section 13B mutual divorce, contested petitions, and mediated settlements in Dhule under Adv. Chandan D. Shirsath.',
      localFocusParagraph:
        'Matrimonial proceedings arising within Dhule District span Section 13B Hindu Marriage Act mutual consent petitions, contested dissolution pleas, restitution of conjugal rights, and coordinated permanent alimony or stridhan return terms.',
      localForumConsiderations: [
        'Matrimonial petitions in Dhule proceed before the Family Court or Civil Judge Senior Division Courts empowered with matrimonial jurisdiction in Dhule.',
        'District Mediation Centre sessions routinely assist parties examining voluntary mutual settlement terms prior to evidence.',
      ],
      documentsLocalNote:
        'Dhule matrimonial case preparation compiles marriage certificate/nikahnama, proof of Dhule marriage solemnization or last joint residence, and sworn income-asset disclosures.',
      faqQuestion: 'Can couples residing across Sakri and Dhule settle mutually under Section 13B in Dhule?',
      faqAnswer:
        'Where matrimonial territorial jurisdiction falls within Dhule District, verified mutual consent petitions follow statutory cooling-off rules before the competent Dhule Family/Civil Court.',
    },
    mr: {
      seoTitle: 'धुळे येथील घटस्फोट व वैवाहिक प्रकरणे | शिरसाठ अँड असोसिएट्स',
      h1: 'धुळे जिल्हा न्यायालयातील घटस्फोट व वैवाहिक कार्यवाही',
      seoDescription:
        'धुळे जिल्ह्यातील परस्पर संमतीने घटस्फोट, वादग्रस्त वैवाहिक दावे, मध्यस्थी व पोटगी प्रक्रियेबाबत अ‍ॅड. चंदन डी. शिरसाठ यांचे मार्गदर्शन.',
      subtitle:
        'धुळे कुटुंब व दिवाणी वरिष्ठ स्तर न्यायालयातील वैवाहिक दावे व तडजोड प्रक्रियेबाबत अ‍ॅड. चंदन डी. शिरसाठ यांची माहिती.',
      localFocusParagraph:
        'धुळे जिल्ह्यात वैवाहिक प्रकरणांमध्ये परस्पर संमतीने घटस्फोट (कलम १३ब), विवाह हक्क प्रस्थापना, वादग्रस्त घटस्फोट अर्ज तसेच मध्यस्थीतून एकरकमी पोटगी व स्त्रीधन परतावा करार पाहिले जातात.',
      localForumConsiderations: [
        'धुळे जिल्ह्यातील वैवाहिक याचिका धुळे येथील कुटुंब न्यायालय किंवा सक्षम दिवाणी न्यायाधीश वरिष्ठ स्तर न्यायालयात दाखल होतात.',
        'जिल्हा मध्यस्थी केंद्रामार्फत दोन्ही पक्षकारांना शांततेने तडजोड अटी निश्चित करण्याची संधी उपलब्ध असते.',
      ],
      documentsLocalNote:
        'धुळे याचिकेपूर्वी विवाह प्रमाणपत्र, शेवटचे एकत्र वास्तव्य दर्शविणारा पत्ता पुरावा व उत्पन्न-संपत्ती शपथपत्र तपासले जाते.',
      faqQuestion: 'धुळे व साक्री परिसरातील दांपत्य संमतीने घटस्फोट अर्ज धुळ्यात दाखल करू शकतात का?',
      faqAnswer:
        'विवाह किंवा वास्तव्यानुसार प्रादेशिक अधिकारक्षेत्र धुळे जिल्ह्यात येत असल्यास सक्षम धुळे न्यायालयात कलम १३ब अंतर्गत संमतीने घटस्फोट अर्ज चालतो.',
    },
  },
  // Nandurbar District Expanded Guide (Adv. Chandan D. Shirsath — +1 pair)
  {
    topicSlug: 'bail',
    locationSlug: 'nandurbar',
    districtSlug: 'nandurbar',
    indexabilityStatus: 'INDEXABLE',
    verified: true,
    approvedForPublication: true,
    approvedForIndexing: true,
    en: {
      seoTitle: 'Regular Bail & Remand in Nandurbar | Shirsath & Associates',
      seoDescription:
        'Regular bail applications before JMFC and Sessions Courts in Nandurbar, remand scrutiny, and surety documentation by Adv. Chandan D. Shirsath.',
      h1: 'Regular Bail & Sessions Petitions in Nandurbar',
      subtitle:
        'Post-arrest bail representation, remand objection scrutiny, and Sessions bail petitions across Nandurbar under Adv. Chandan D. Shirsath.',
      localFocusParagraph:
        'In Nandurbar District headquarters and adjoining police jurisdictions including Upnagar, Nandurbar City, and taluka stations, timely bail advocacy evaluates remand grounds, forensic/medical status, and parity immediately after production.',
      localForumConsiderations: [
        'Bailable and magistrate-triable bail applications come before Nandurbar Judicial Magistrate First Class Courts during remand or judicial custody.',
        'Non-bailable Sessions-triable offences proceed before the District & Sessions Court at Nandurbar.',
      ],
      documentsLocalNote:
        'Nandurbar bail verification assembles FIR copy, arrest memo, magistrate remand orders, and solvent local surety records.',
      faqQuestion: 'Who handles regular bail and Sessions criminal advocacy in Nandurbar?',
      faqAnswer:
        'Adv. Chandan D. Shirsath oversees JMFC and Sessions criminal bail matters across Nandurbar City, Shahada, Taloda, Navapur, Akkalkuwa, and Akrani.',
    },
    mr: {
      seoTitle: 'नंदुरबार येथे नियमित जामीन व रिमांड | शिरसाठ अँड असोसिएट्स',
      seoDescription:
        'नंदुरबार जिल्हा व न्यायदंडाधिकारी न्यायालयांतील नियमित जामीन अर्ज, रिमांड सुनावणी व जामीनदार कागदपत्रांबाबत अ‍ॅड. चंदन डी. शिरसाठ यांची माहिती.',
      h1: 'नंदुरबार येथील नियमित जामीन व सत्र न्यायालय अर्ज',
      subtitle:
        'नंदुरबार शहर व जिल्हा न्यायालयांमधील नियमित जामीन व कोठडी सुनावणीसाठी अ‍ॅड. चंदन डी. शिरसाठ यांचे विधी कार्यक्षेत्र.',
      localFocusParagraph:
        'नंदुरबार शहर, उपनगर व तालुका पोलीस ठाण्यांतील अटक प्रकरणांत पहिल्या रिमांडपासून तपासाची प्रगती, वैद्यकीय नोंदी व सह-आरोपींना मिळालेला जामीन तपासून योग्य जामीन अर्ज दाखल केले जातात.',
      localForumConsiderations: [
        'दंडाधिकारी अधिकारक्षेत्रातील गुन्ह्यांत नंदुरबार प्रथम वर्ग न्यायदंडाधिकाऱ्यांसमोर जामीन अर्ज चालतात.',
        'सत्र न्यायालयाच्या अधिकारक्षेत्रातील गंभीर कलमांत नंदुरबार जिल्हा व सत्र न्यायालयापुढे जामीन सुनावणी होते.',
      ],
      documentsLocalNote:
        'नंदुरबार जामीन अर्जासाठी एफआयआर, अटक मेमो, रिमांड आदेश आणि सक्षम जामीनदाराची मालमत्ता कागदपत्रे लागतात.',
      faqQuestion: 'नंदुरबार जिल्ह्यातील जामीन व फौजदारी सुनावण्या कोणते अधिवक्ता पाहतात?',
      faqAnswer:
        'नंदुरबार जिल्हा व जिल्ह्यातील सर्व सहा तालुक्यांचे फौजदारी कामकाज अ‍ॅड. चंदन डी. शिरसाठ पाहतात.',
    },
  },
  // Nashik District Expanded Guides (Adv. Himanshu Sonawane — +5 pairs)
  {
    topicSlug: 'property-mutation-and-land-records',
    locationSlug: 'nashik',
    districtSlug: 'nashik',
    indexabilityStatus: 'INDEXABLE',
    verified: true,
    approvedForPublication: true,
    approvedForIndexing: true,
    en: {
      seoTitle: 'Property Mutation & 7/12 in Nashik | Shirsath & Associates',
      seoDescription:
        'Nashik City Property Card, 7/12 extract Ferfar objections, Fragmentation compliance, and SDO RTS appeals handled by Adv. Himanshu Sonawane.',
      h1: 'Property Mutation (Ferfar) & 7/12 Records in Nashik',
      subtitle:
        'Revenue mutation proceedings, City Survey Property Card updates, and SDO RTS appeals across Nashik under Adv. Himanshu Sonawane.',
      localFocusParagraph:
        'Across Nashik City’s developing Gangapur, Makhmalabad, and Pathardi belts and adjoining rural talukas, rapid urbanization triggers dual scrutiny of ancestral partition claims, physical possession stability, Civil Court injunctions, agricultural 7/12 Ferfar transitions, Non-Agricultural (NA) orders, and Municipal City Survey cards.',
      localForumConsiderations: [
        'Rural village 7/12 Ferfar objections proceed before Nashik Circle Officers and Tahsildar offices, while urban plots engage Nashik City Survey.',
        'MLRC Section 247 RTS appeals come before Nashik Sub-Divisional Officers and the Additional Collector.',
      ],
      documentsLocalNote:
        'Nashik revenue review inspects historical Ferfar chains, NA conversion orders, TILR Pot-Hissa maps, and Index II registration extracts.',
      faqQuestion: 'How are Fragmentation Act objections handled during Nashik 7/12 mutation?',
      faqAnswer:
        'Adv. Himanshu Sonawane examines recorded subdivision areas, Maharashtra Prevention of Fragmentation exemptions, and revenue orders before representing parties in Nashik RTS proceedings.',
    },
    mr: {
      seoTitle: 'नाशिक सातबारा व फेरफार नोंद मार्गदर्शन | शिरसाठ अँड असोसिएट्स',
      seoDescription:
        'नाशिक शहरातील मिळकत पत्रिका, गंगापूर-पाथर्डी परिसरातील सातबारा फेरफार हरकती व प्रांतअधिकारी RTS अपिलांबाबत अ‍ॅड. हिमांशू सोनवणे यांची माहिती.',
      h1: 'नाशिक शहर व तालुक्यातील फेरफार व सातबारा अभिलेख',
      subtitle:
        'नाशिक येथील महसुली फेरफार हरकती, एनए नोंदी व प्रांतअधिकारी RTS अपिलांसाठी अ‍ॅड. हिमांशू सोनवणे यांचे मार्गदर्शन.',
      localFocusParagraph:
        'नाशिक शहरातील गंगापूर, मखमलाबाद, पाथर्डी व नाशिक रोड परिघात वेगाने होणाऱ्या शहरीकरणामुळे वडिलोपार्जित वाटप, प्रत्यक्ष ताबा विवाद व दिवाणी मनाई हुकूम तसेच शेतजमीन सातबारावरून मिळकत पत्रिका व अकृषिक नोंदींतील फेरफारावर हरकती मोठ्या प्रमाणात येतात.',
      localForumConsiderations: [
        'नाशिक मंडळ अधिकारी व तहसीलदारांकडे ७/१२ फेरफार हरकती, तर शहरी हद्दीत नगर भूमापन कार्यालयात फेरफार नोंद चालते.',
        'कलम २४७ मधील महसूल अपिले नाशिक उपविभागीय अधिकारी (प्रांतअधिकारी) व अपर जिल्हाधिकाऱ्यांकडे सुनावली जातात.',
      ],
      documentsLocalNote:
        'नाशिक तपासणीत जुने फेरफार, अकृषिक (NA) आदेश, पोट-हिस्सा मोजणी नकाशा व दुय्यम निबंधक इंडेक्स २ तपासले जातात.',
      faqQuestion: 'नाशिकमधील सातबारा फेरफार व तुकडेबंदी आक्षेप प्रकरणे कोण पाहतात?',
      faqAnswer:
        'नाशिक शहर व जिल्ह्यातील मालमत्ता व महसूल अभिलेख कामकाज अ‍ॅड. हिमांशू सोनवणे पाहतात.',
    },
  },
  {
    topicSlug: 'banking-disputes',
    locationSlug: 'nashik',
    districtSlug: 'nashik',
    indexabilityStatus: 'INDEXABLE',
    verified: true,
    approvedForPublication: true,
    approvedForIndexing: true,
    en: {
      seoTitle: 'Cheque Dishonour Sec 138 in Nashik | Shirsath & Associates',
      seoDescription:
        'Nashik Satpur-Ambad MIDC commercial Section 138 NI Act cheque bounce complaints, notices, and JMFC defence by Adv. Himanshu Sonawane.',
      h1: 'Section 138 Cheque Dishonour & Banking Disputes in Nashik',
      subtitle:
        'Industrial supplier, grape/onion trade, and cooperative bank Section 138 NI Act litigation in Nashik Courts under Adv. Himanshu Sonawane.',
      localFocusParagraph:
        'With Nashik’s Satpur and Ambad MIDC industrial estates alongside Lasalgaon/Pimpalgaon agricultural trade corridors connected to Nashik banks, commercial vendor payments frequently give rise to strict Section 138 statutory notices and JMFC complaints.',
      localForumConsiderations: [
        'Section 138 complaints tied to Nashik payee bank branches are filed before dedicated JMFC Special NI Act Courts in Nashik.',
        'Statutory compounding and Lok Adalat referrals enable structured payment schedules during trial pendency.',
      ],
      documentsLocalNote:
        'Nashik NI Act verification checks commercial purchase orders, GST tax invoices, ledger balances, cheque return memos, and 30-day postal service records.',
      faqQuestion: 'Who represents industrial vendors and drawees in Nashik Section 138 cheque bounce cases?',
      faqAnswer:
        'Adv. Himanshu Sonawane manages Section 138 NI Act statutory notices, complaints, and defence trials across Nashik District.',
    },
    mr: {
      seoTitle: 'नाशिक येथे चेक बाउन्स कलम १३८ प्रक्रिया | शिरसाठ अँड असोसिएट्स',
      seoDescription:
        'नाशिक सातपूर-अंबड एमआयडीसी व कृषी व्यापार क्षेत्रातील कलम १३८ चेक बाउन्स नोटीस व न्यायदंडाधिकारी खटल्यांबाबत अ‍ॅड. हिमांशू सोनवणे यांची माहिती.',
      h1: 'नाशिक येथील कलम १३८ चेक बाउन्स व बँकिंग वाद',
      subtitle:
        'नाशिक औद्योगिक व व्यावसायिक व्यवहारांतील धनादेश अनादर खटल्यांबाबत अ‍ॅड. हिमांशू सोनवणे यांचे मार्गदर्शन.',
      localFocusParagraph:
        'नाशिकमधील सातपूर व अंबड एमआयडीसी उद्योग तसेच जिल्ह्यातील कांदा व द्राक्ष व्यापाराशी संबंधित बँक व्यवहारांत चेक अनादर झाल्यास जीएसटी बिले व ३० दिवसांच्या नोटीस मुदतीची काटेकोर तपासणी आवश्यक असते.',
      localForumConsiderations: [
        'नाशिकमधील बँक शाखेशी संबंधित तक्रारी नाशिक येथील विशेष कलम १३८ प्रथम वर्ग न्यायदंडाधिकारी न्यायालयात चालतात.',
        'लोकअदालत व कलम १४७ तडजोडीद्वारे प्रलंबित खटले निकाली काढण्याचे पर्याय उपलब्ध असतात.',
      ],
      documentsLocalNote:
        'नाशिक प्रकरणांत खरेदी आदेश, जीएसटी बिले, मूळ अनादरीत चेक, बँक मेमो व टपाल पोच तपासली जाते.',
      faqQuestion: 'नाशिक एमआयडीसी किंवा व्यापार क्षेत्रातील चेक बाउन्स खटले कोण पाहतात?',
      faqAnswer:
        'नाशिक जिल्ह्यातील कलम १३८ धनादेश अनादर व बँकिंग वाद अ‍ॅड. हिमांशू सोनवणे पाहतात.',
    },
  },
  {
    topicSlug: 'anticipatory-bail',
    locationSlug: 'nashik',
    districtSlug: 'nashik',
    indexabilityStatus: 'INDEXABLE',
    verified: true,
    approvedForPublication: true,
    approvedForIndexing: true,
    en: {
      seoTitle: 'Anticipatory Bail in Nashik | Shirsath & Associates',
      seoDescription:
        'Pre-arrest anticipatory bail petitions under Section 482 BNSS before Nashik Sessions Court and police notice guidance by Adv. Himanshu Sonawane.',
      h1: 'Anticipatory Bail Considerations in Nashik',
      subtitle:
        'Sessions Court pre-arrest bail applications and civil-dispute protection in Nashik District coordinated by Adv. Himanshu Sonawane.',
      localFocusParagraph:
        'In Nashik City and surrounding police jurisdictions such as Panchavati, Sarkarwada, Ambad, and Nashik Road, pre-arrest bail scrutiny frequently arises from property agreement disputes, partnership breakdowns, or matrimonial FIR allegations.',
      localForumConsiderations: [
        'Anticipatory bail applications under Section 482 BNSS are instituted before the Court of Session in Nashik.',
        'Where custodial interrogation is unnecessary and cooperation with notice is established, interim protection pending notice may be sought.',
      ],
      documentsLocalNote:
        'Nashik pre-arrest bail review compiles FIR/complaint details, business contracts or financial transfer logs refuting criminal intent, and local address records.',
      faqQuestion: 'Which court hears anticipatory bail applications for Nashik police station FIRs?',
      faqAnswer:
        'The District & Sessions Court at Nashik exercises original Sessions jurisdiction over anticipatory bail petitions across Nashik District police stations.',
    },
    mr: {
      seoTitle: 'नाशिक येथे अटकपूर्व जामीन अर्ज | शिरसाठ अँड असोसिएट्स',
      seoDescription:
        'नाशिक जिल्हा व सत्र न्यायालयासमोर कलम ४८२ BNSS अन्वये अटकपूर्व जामीन (ABA) अर्जाबाबत अ‍ॅड. हिमांशू सोनवणे यांची माहिती.',
      h1: 'नाशिक जिल्हा सत्र न्यायालयातील अटकपूर्व जामीन प्रक्रिया',
      subtitle:
        'नाशिक पोलीस ठाणे हद्दीतील प्रकरणांमध्ये अटकपूर्व जामीन संरक्षणाबाबत अ‍ॅड. हिमांशू सोनवणे यांचे मार्गदर्शन.',
      localFocusParagraph:
        'नाशिकमधील पंचवटी, सरकारवाडा, अंबड व नाशिक रोड पोलीस ठाणे क्षेत्रात मालमत्ता करार वाद, व्यावसायिक भागीदारी किंवा कौटुंबिक तक्रारीतून दाखल गुन्ह्यांत अटकपूर्व जामीन अर्जाची आवश्यकता उद्भवते.',
      localForumConsiderations: [
        'अटकपूर्व जामीन अर्ज नाशिक जिल्हा व सत्र न्यायालयापुढे दाखल होतात.',
        'व्यवहार दिवाणी स्वरूपाचा असून पोलीस कोठडीची गरज नसल्याचे कागदपत्रांवरून दर्शविले जाते.',
      ],
      documentsLocalNote:
        'नाशिक प्रकरणासाठी एफआयआर प्रत, व्यवहाराचे बँक पुरावे, पूर्वीचे करार व ओळख कागदपत्रे तपासली जातात.',
      faqQuestion: 'नाशिक शहर व जिल्ह्यातील अटकपूर्व जामीन अर्ज कोठे चालतात?',
      faqAnswer:
        'नाशिक जिल्हा व सत्र न्यायालयात अटकपूर्व जामीन अर्जावर सुनावणी होते व अ‍ॅड. हिमांशू सोनवणे हे कामकाज पाहतात.',
    },
  },
  {
    topicSlug: 'specific-performance',
    locationSlug: 'nashik',
    districtSlug: 'nashik',
    indexabilityStatus: 'INDEXABLE',
    verified: true,
    approvedForPublication: true,
    approvedForIndexing: true,
    en: {
      seoTitle: 'Specific Performance Suits in Nashik | Shirsath & Associates',
      seoDescription:
        'Civil suits for enforcing Agreements to Sell (Sathe-Khat), balance price readiness, and restraining third-party sales in Nashik by Adv. Himanshu Sonawane.',
      h1: 'Specific Performance of Sale Agreements in Nashik',
      subtitle:
        'Enforcement of Sathe-Khat property agreements and injunctive preservation suits in Nashik Civil Courts under Adv. Himanshu Sonawane.',
      localFocusParagraph:
        'Across Nashik’s expanding residential corridors and agricultural land belts, price appreciation often sparks seller refusal to finalize registered Sale Deeds under an earlier Sathe-Khat, prompting specific performance suits paired with urgent injunctions.',
      localForumConsiderations: [
        'Suits valuing higher land considerations proceed before the Civil Judge Senior Division Courts in Nashik.',
        'Interim Order 39 applications seek immediate restraint against double-sale or encumbrance creation during trial.',
      ],
      documentsLocalNote:
        'Nashik enforcement claims audit registered or stamped Sathe-Khat agreements, earnest-money bank records, balance-funds readiness, and Sub-Registrar attendance notices.',
      faqQuestion: 'How do courts prevent resale during a Nashik specific performance trial?',
      faqAnswer:
        'Courts examine Order 39 CPC temporary injunction pleas alongside lis pendens notice registration to restrict third-party transfers pending final judgment.',
    },
    mr: {
      seoTitle: 'नाशिक येथे साठेखत करार पूर्तता दावे | शिरसाठ अँड असोसिएट्स',
      seoDescription:
        'नाशिक दिवाणी न्यायालयात साठेखत अंमलबजावणी, करार पूर्तता (Specific Performance) दावा व तात्पुरत्या मनाई हुकुमाबाबत अ‍ॅड. हिमांशू सोनवणे यांची माहिती.',
      h1: 'नाशिक येथील साठेखत अंमलबजावणी व करार पूर्तता दावे',
      subtitle:
        'नाशिक दिवाणी न्यायाधीश वरिष्ठ स्तर न्यायालयातील साठेखत व खरेदीखत पूर्तता दाव्यांबाबत अ‍ॅड. हिमांशू सोनवणे यांचे मार्गदर्शन.',
      localFocusParagraph:
        'नाशिकमधील वाढत्या जमिनीच्या किमतींमुळे साठेखत व इसार रक्कम स्वीकारल्यानंतर विक्रेत्याने खरेदीखत करण्यास टाळाटाळ केल्यास करार पूर्ततेसह तृतीय पक्ष विक्री रोखण्याचे दिवाणी दावे दाखल केले जातात.',
      localForumConsiderations: [
        'जमिनीच्या मूल्यानुसार दावे नाशिक येथील दिवाणी न्यायाधीश (वरिष्ठ स्तर) न्यायालयात चालतात.',
        'खटला प्रलंबित असताना मालमत्ता दुसऱ्यास विकू नये म्हणून तात्पुरत्या मनाई हुकुमाचा अर्ज व लिस पेंडन्स नोंद केली जाते.',
      ],
      documentsLocalNote:
        'नाशिक दाव्यापूर्वी साठेखत दस्त, बँक पेमेंट पुरावे, शिल्लक रक्कम देण्याची क्षमता व दुय्यम निबंधक नोटीस तपासली जाते.',
      faqQuestion: 'नाशिकमध्ये साठेखतानुसार खरेदीखत मिळविण्यासाठी कोणती कार्यवाही करतात?',
      faqAnswer:
        'नाशिक दिवाणी न्यायालयात विशिष्ट अनुतोष अधिनियमांतर्गत करार पूर्तता दावा दाखल करता येतो; अ‍ॅड. हिमांशू सोनवणे नाशिक कार्यक्षेत्र पाहतात.',
    },
  },
  {
    topicSlug: 'domestic-violence-protection',
    locationSlug: 'nashik',
    districtSlug: 'nashik',
    indexabilityStatus: 'INDEXABLE',
    verified: true,
    approvedForPublication: true,
    approvedForIndexing: true,
    en: {
      seoTitle: 'Domestic Violence Act Relief in Nashik | Shirsath & Associates',
      seoDescription:
        'PWDVA 2005 protection applications, residence orders, interim maintenance, and Sessions appeals before Nashik Courts by Adv. Himanshu Sonawane.',
      h1: 'Domestic Violence Act Protection Proceedings in Nashik',
      subtitle:
        'Magisterial PWDVA protection and shared-household applications and respondent defence in Nashik Courts under Adv. Himanshu Sonawane.',
      localFocusParagraph:
        'In Nashik City and neighbouring suburbs such as Gangapur Road, Indira Nagar, Panchavati, and Nashik Road, PWDVA domestic violence applications routinely run concurrently alongside matrimonial petitions at the Nashik Road Family Court complex, requiring disciplined coordination of residence claims under Section 17/19, interim monetary support under Section 20, and non-harassment protection before Judicial Magistrates.',
      localForumConsiderations: [
        'Section 12 PWDVA protection, monetary relief, and shared-household applications are instituted before Nashik Judicial Magistrate First Class Courts exercising residence or cause jurisdiction.',
        'Section 29 statutory appeals challenging ex parte, interim, or final PWDVA Magistrate orders lie before the Nashik Sessions Court within 30 days from service.',
        'Coordinate parallel financial disclosures carefully where divorce or BNSS Section 144 maintenance petitions are simultaneously pending before Nashik Family Courts.',
      ],
      documentsLocalNote:
        'Nashik PWDVA submissions require marriage proof, local household utility/lease or society records proving Nashik residence, Protection Officer Domestic Incident Reports (if recorded), and complete sworn Affidavits of Assets and Liabilities with Nashik bank statements.',
      faqQuestion: 'Who handles PWDVA domestic violence relief and defence matters in Nashik?',
      faqAnswer:
        'Adv. Himanshu Sonawane oversees PWDVA Magistrate applications, sworn financial pleadings, and Section 29 Sessions appeals across Nashik District.',
    },
    mr: {
      seoTitle: 'नाशिक कौटुंबिक हिंसाचार कायदा प्रकरणे | शिरसाठ अँड असोसिएट्स',
      seoDescription:
        'नाशिक न्यायदंडाधिकारी न्यायालयातील कौटुंबिक हिंसाचार कायदा (PWDVA) संरक्षण, निवास आदेश व कलम २९ अपिलांबाबत अ‍ॅड. हिमांशू सोनवणे यांची माहिती.',
      h1: 'नाशिक येथील कौटुंबिक हिंसाचार संरक्षण कार्यवाही (PWDVA)',
      subtitle:
        'नाशिक न्यायदंडाधिकारी व सत्र न्यायालयांतील PWDVA अर्ज व कायदेशीर बचावाबाबत अ‍ॅड. हिमांशू सोनवणे यांचे मार्गदर्शन.',
      localFocusParagraph:
        'नाशिक शहर व नाशिक रोड येथील कौटुंबिक न्यायालयातील दाव्यांसोबतच अनेक प्रकरणांत महिलांच्या संरक्षण व राहत्या घराच्या हक्कासाठी न्यायदंडाधिकाऱ्यांसमोर PWDVA अर्ज दाखल असतात.',
      localForumConsiderations: [
        'कलम १२ अन्वये संरक्षण, निवास व आर्थिक मदतीचे अर्ज नाशिक प्रथम वर्ग न्यायदंडाधिकारी न्यायालयात चालतात.',
        'दंडाधिकाऱ्यांच्या आदेशाविरुद्ध कलम २९ अंतर्गत नाशिक सत्र न्यायालयात ३० दिवसांत अपील करता येते.',
      ],
      documentsLocalNote:
        'नाशिक प्रकरणांसाठी विवाह पुरावा, राहत्या घराचा दस्त, उत्पन्न-संपत्ती शपथपत्र व समांतर कौटुंबिक दाव्यांच्या प्रती तपासल्या जातात.',
      faqQuestion: 'नाशिकमधील कौटुंबिक हिंसाचार (PWDVA) व निवास आदेश प्रकरणे कोण पाहतात?',
      faqAnswer:
        'नाशिक शहर व जिल्ह्यातील कौटुंबिक व PWDVA कामकाज अ‍ॅड. हिमांशू सोनवणे पाहतात.',
    },
  },
  // Pune District Expanded Guides (Adv. Yugandhara Gadage — +5 pairs)
  {
    topicSlug: 'property-mutation-and-land-records',
    locationSlug: 'pune',
    districtSlug: 'pune',
    indexabilityStatus: 'INDEXABLE',
    verified: true,
    approvedForPublication: true,
    approvedForIndexing: true,
    en: {
      seoTitle: 'Property Mutation & 7/12 in Pune | Shirsath & Associates',
      seoDescription:
        'Pune Municipal Property Card (Milkat Patrika), Haveli/Mulshi 7/12 Ferfar objections, and SDO RTS appeals overseen by Adv. Yugandhara Gadage.',
      h1: 'Property Mutation (Ferfar) & Land Records in Pune',
      subtitle:
        'City Survey Property Card updates, NA mutation checks, and Sub-Divisional Officer RTS appeals across Pune under Adv. Yugandhara Gadage.',
      localFocusParagraph:
        'Across Pune’s municipal wards (Kothrud, Baner, Hadapsar, Viman Nagar) and fringe revenue zones, ancestral estate devolution, peaceful possession verification, Civil Court injunction bars, and updating City Survey Property Cards (Milkat Patrika) after apartment redevelopments require strict correlation between Index II deeds and revenue Ferfar logs.',
      localForumConsiderations: [
        'Urban property-card mutations are handled by Pune City Survey officers, while agricultural belt mutations proceed via Pune/Haveli Circle & Tahsildar offices.',
        'Contested Section 247 RTS revenue appeals lie before Pune Sub-Divisional Officers alongside District Civil Courts for title adjudication.',
      ],
      documentsLocalNote:
        'Pune checks inspect current Milkat Patrika / Property Card extracts, Form 7/12, approved layout permissions, and society share transfers.',
      faqQuestion: 'Who oversees Pune Property Card and 7/12 Ferfar record disputes?',
      faqAnswer:
        'Adv. Yugandhara Gadage oversees City Survey mutation reviews, Tahsildar Ferfar objections, and SDO RTS appeals across Pune City and District.',
    },
    mr: {
      seoTitle: 'पुणे मिळकत पत्रिका व सातबारा फेरफार | शिरसाठ अँड असोसिएट्स',
      seoDescription:
        'पुणे शहरातील नगर भूमापन मिळकत पत्रिका (Property Card), सातबारा फेरफार हरकती व प्रांतअधिकारी RTS अपिलांबाबत अ‍ॅड. युगंधरा गाडगे यांची माहिती.',
      h1: 'पुणे शहरातील मिळकत पत्रिका, सातबारा व फेरफार नोंदी',
      subtitle:
        'पुणे महानगर क्षेत्रातील मिळकत पत्रिका, अकृषिक फेरफार व महसूल अपिलांसाठी अ‍ॅड. युगंधरा गाडगे यांचे मार्गदर्शन.',
      localFocusParagraph:
        'पुण्यातील कोथरूड, बाणेर, हडपसर व उपनगरांमध्ये पुनर्विकास, वडिलोपार्जित वाटप, प्रत्यक्ष ताबा संरक्षण व दिवाणी मनाई हुकूम प्रकरणे तसेच फ्लॅट खरेदीनंतर नगर भूमापन मिळकत पत्रिका (Property Card) आणि इंडेक्स २ नोंदी सुसंगत ठेवणे अत्यावश्यक असते.',
      localForumConsiderations: [
        'शहरी हद्दीतील फेरफार पुणे नगर भूमापन कार्यालयात, तर महसूल पट्ट्यातील नोंदी मंडळ अधिकारी व तहसीलदारांमार्फत होतात.',
        'वादग्रस्त फेरफारांवर पुणे उपविभागीय अधिकाऱ्यांकडे कलम २४७ RTS अपील किंवा दिवाणी न्यायालयात दाद मागता येते.',
      ],
      documentsLocalNote:
        'पुणे पडताळणीत मिळकत पत्रिका उतारा, ७/१२ उतारा, मंजूर लेआऊट आदेश व नोंदणीकृत इंडेक्स २ प्रत तपासली जाते.',
      faqQuestion: 'पुण्यातील मिळकत पत्रिका व सातबारा फेरफार हरकती कोण पाहतात?',
      faqAnswer:
        'पुणे शहर व संपूर्ण पुणे जिल्ह्यातील मालमत्ता व महसूल अभिलेख प्रकरणे अ‍ॅड. युगंधरा गाडगे पाहतात.',
    },
  },
  {
    topicSlug: 'banking-disputes',
    locationSlug: 'pune',
    districtSlug: 'pune',
    indexabilityStatus: 'INDEXABLE',
    verified: true,
    approvedForPublication: true,
    approvedForIndexing: true,
    en: {
      seoTitle: 'Cheque Dishonour Sec 138 in Pune | Shirsath & Associates',
      seoDescription:
        'Section 138 NI Act commercial cheque bounce filings, corporate service payment defaults, and Shivajinagar JMFC defence by Adv. Yugandhara Gadage.',
      h1: 'Section 138 Cheque Dishonour & Banking Matters in Pune',
      subtitle:
        'IT/SaaS vendor defaults, real-estate cheque bounce claims, and Section 138 JMFC litigation in Pune under Adv. Yugandhara Gadage.',
      localFocusParagraph:
        'Pune’s technology vendors, real-estate contractors, and cooperative urban banks generate significant Section 138 NI Act filings requiring verification of electronic agreements, board authorization resolutions, and bank jurisdiction at Pune branches.',
      localForumConsiderations: [
        'Section 138 complaints connected to payee banks in Pune City proceed before Special NI Act JMFC Courts at Shivajinagar, Pune.',
        'Section 143A interim deposit arguments and Section 147 compounding petitions follow statutory rules.',
      ],
      documentsLocalNote:
        'Pune NI Act scrutiny audits corporate board resolutions, master service agreements, cheque dishonour memos, and tracked postal demand notices.',
      faqQuestion: 'Can an authorized company representative institute a Section 138 complaint in Pune?',
      faqAnswer:
        'Yes; supported by a valid Board Resolution or Power of Attorney demonstrating personal or record knowledge of the transaction before the Pune JMFC Court.',
    },
    mr: {
      seoTitle: 'पुणे येथे चेक बाउन्स कलम १३८ प्रक्रिया | शिरसाठ अँड असोसिएट्स',
      seoDescription:
        'पुण्यातील व्यावसायिक व बांधकाम क्षेत्रातील कलम १३८ चेक बाउन्स नोटीस व शिवाजीनगर न्यायालयातील कामकाजाबाबत अ‍ॅड. युगंधरा गाडगे यांची माहिती.',
      h1: 'पुणे येथील कलम १३८ चेक बाउन्स व बँकिंग प्रकरणे',
      subtitle:
        'पुणे शिवाजीनगर न्यायदंडाधिकारी न्यायालयांमधील कलम १३८ धनादेश अनादर खटल्यांबाबत अ‍ॅड. युगंधरा गाडगे यांचे मार्गदर्शन.',
      localFocusParagraph:
        'पुण्यातील आयटी सेवा पुरवठादार, बांधकाम ठेकेदार व नागरी सहकारी बँकांमधील चेक बाउन्स प्रकरणांत कंपनी अधिकारपत्र (Board Resolution), सेवा करार व ३० दिवसांच्या नोटीसची पूर्तता महत्त्वाची असते.',
      localForumConsiderations: [
        'पुण्यातील बँक शाखेत चेक जमा असल्यास शिवाजीनगर येथील विशेष कलम १३८ न्यायदंडाधिकारी न्यायालयात तक्रार दाखल होते.',
        'सुनावणी दरम्यान कलम १४३अ तात्पुरती रक्कम जमा व कलम १४७ तडजोड अर्ज विचारात घेतले जातात.',
      ],
      documentsLocalNote:
        'पुणे प्रकरणापूर्वी कंपनी ठराव/मुखत्यारपत्र, सेवा करार, बँक मेमो व टपाल पोच तपासली जाते.',
      faqQuestion: 'पुण्यामध्ये कंपनीच्या वतीने कलम १३८ चेक बाउन्स तक्रार दाखल करता येते का?',
      faqAnswer:
        'होय; वैध कंपनी ठराव किंवा मुखत्यारपत्र व व्यवहाराच्या पुराव्यांसह शिवाजीनगर, पुणे न्यायालयात तक्रार दाखल होते; अ‍ॅड. युगंधरा गाडगे पुणे कार्यक्षेत्र पाहतात.',
    },
  },
  {
    topicSlug: 'anticipatory-bail',
    locationSlug: 'pune',
    districtSlug: 'pune',
    indexabilityStatus: 'INDEXABLE',
    verified: true,
    approvedForPublication: true,
    approvedForIndexing: true,
    en: {
      seoTitle: 'Anticipatory Bail in Pune | Shirsath & Associates',
      seoDescription:
        'Pre-arrest anticipatory bail petitions before Shivajinagar Sessions Court Pune, Section 35 BNSS notice guidance, and defence by Adv. Yugandhara Gadage.',
      h1: 'Anticipatory Bail Proceedings in Pune City',
      subtitle:
        'Sessions Court Section 482 BNSS pre-arrest bail petitions across Pune City police jurisdictions overseen by Adv. Yugandhara Gadage.',
      localFocusParagraph:
        'Across Pune City police station jurisdictions including Deccan, Kothrud, Shivajinagar, Hadapsar, and Hinjewadi peripheries, commercial IT/builder controversies and matrimonial allegations frequently necessitate prompt anticipatory bail protection.',
      localForumConsiderations: [
        'Pre-arrest bail petitions under Section 482 BNSS proceed before the District & Sessions Court at Shivajinagar, Pune.',
        'Applicants demonstrate fixed Pune residential/employment ties, absence of recovery requirements, and willingness to assist investigation.',
      ],
      documentsLocalNote:
        'Pune ABA preparation organizes FIR extracts, email/bank logs negating cheating or breach-of-trust ingredients, and Section 35 BNSS police notices.',
      faqQuestion: 'Where are anticipatory bail applications filed for Pune City police station FIRs?',
      faqAnswer:
        'Competent anticipatory bail petitions for Pune City police jurisdictions are instituted before the Court of Session at Shivajinagar, Pune under Adv. Yugandhara Gadage.',
    },
    mr: {
      seoTitle: 'पुणे येथे अटकपूर्व जामीन (ABA) अर्ज | शिरसाठ अँड असोसिएट्स',
      seoDescription:
        'पुणे शिवाजीनगर सत्र न्यायालयातील कलम ४८२ BNSS अटकपूर्व जामीन व पोलीस चौकशी नोटीस मार्गदर्शनाबाबत अ‍ॅड. युगंधरा गाडगे यांची माहिती.',
      h1: 'पुणे शिवाजीनगर सत्र न्यायालयातील अटकपूर्व जामीन',
      subtitle:
        'पुणे शहरातील विविध पोलीस ठाण्यांतील प्रकरणांमध्ये अटकपूर्व जामीन अर्जाबाबत अ‍ॅड. युगंधरा गाडगे यांचे मार्गदर्शन.',
      localFocusParagraph:
        'पुण्यातील डेक्कन, कोथरूड, शिवाजीनगर, हडपसर व आयटी पट्ट्यातील व्यावसायिक व वैवाहिक वादांतून दाखल गुन्ह्यांत तातडीच्या अटकपूर्व जामीन अर्जाद्वारे कायदेशीर संरक्षण तपासले जाते.',
      localForumConsiderations: [
        'पुणे शहर व परिसरातील अटकपूर्व जामीन अर्ज शिवाजीनगर येथील जिल्हा व सत्र न्यायालयात सुनावले जातात.',
        'तपास सहकार्य, कायम पत्ता व कागदोपत्री व्यवहार सिद्ध करणारे पुरावे न्यायालयापुढे सादर केले जातात.',
      ],
      documentsLocalNote:
        'पुणे अर्जासाठी एफआयआर प्रत, ईमेल-बँक नोंदी व पोलीस BNSS कलम ३५ नोटीस तपासली जाते.',
      faqQuestion: 'पुणे शहरातील गुन्ह्यांसाठी अटकपूर्व जामीन अर्ज कोठे दाखल होतो?',
      faqAnswer:
        'शिवाजीनगर येथील पुणे जिल्हा व सत्र न्यायालयात अटकपूर्व जामीन अर्ज चालतो; अ‍ॅड. युगंधरा गाडगे पुणे कार्यक्षेत्र पाहतात.',
    },
  },
  {
    topicSlug: 'specific-performance',
    locationSlug: 'pune',
    districtSlug: 'pune',
    indexabilityStatus: 'INDEXABLE',
    verified: true,
    approvedForPublication: true,
    approvedForIndexing: true,
    en: {
      seoTitle: 'Specific Performance Suits in Pune | Shirsath & Associates',
      seoDescription:
        'Pune Civil Court suits enforcing registered/unregistered Sathe-Khat or flat booking agreements and temporary injunctions by Adv. Yugandhara Gadage.',
      h1: 'Specific Performance & Flat Agreement Suits in Pune',
      subtitle:
        'Enforcing property Agreements to Sell and builder/developer obligations before Pune Civil Courts under Adv. Yugandhara Gadage.',
      localFocusParagraph:
        'High-value real-estate contracts across Pune City frequently generate disputes when sellers or developers delay executing final Sale Deeds after collecting earnest money under MOUs, allotment letters, or registered Sathe-Khat deeds.',
      localForumConsiderations: [
        'Original specific performance and declaration suits proceed before Pune Civil Judge Senior Division Courts at Shivajinagar.',
        'Urgent injunction relief accompanies litigation to halt third-party resale or allotment cancellation.',
      ],
      documentsLocalNote:
        'Pune files evaluate executed Sathe-Khat / MOU instruments, RTGS bank payment trails, RERA/sanction correspondence, and performance notices.',
      faqQuestion: 'Who coordinates property Specific Performance litigation in Pune at the firm?',
      faqAnswer:
        'Adv. Yugandhara Gadage handles Agreement to Sell enforcement and Civil Court specific-performance suits across Pune City and Pune District.',
    },
    mr: {
      seoTitle: 'पुणे येथे करार पूर्तता व साठेखत दावे | शिरसाठ अँड असोसिएट्स',
      seoDescription:
        'पुणे दिवाणी न्यायालयात फ्लॅट करार, साठेखत अंमलबजावणी व तात्पुरता मनाई हुकूम (Order 39) दाव्यांबाबत अ‍ॅड. युगंधरा गाडगे यांची माहिती.',
      h1: 'पुणे दिवाणी न्यायालयातील करार पूर्तता व साठेखत दावे',
      subtitle:
        'पुणे शहरातील जमीन साठेखत व फ्लॅट करार अंमलबजावणी दाव्यांबाबत अ‍ॅड. युगंधरा गाडगे यांचे मार्गदर्शन.',
      localFocusParagraph:
        'पुणे शहरात मालमत्ता व बांधकाम क्षेत्रात साठेखत किंवा एमओयूनुसार इसार रक्कम स्वीकारूनही अंतिम नोंदणी न केल्यास शिवाजीनगर दिवाणी न्यायालयात करार पूर्ततेचा दावा व मनाई हुकूम अर्ज दाखल केला जातो.',
      localForumConsiderations: [
        'मूळ करार पूर्तता दावे पुणे येथील दिवाणी न्यायाधीश वरिष्ठ स्तर (शिवाजीनगर) न्यायालयात चालतात.',
        'अंतिम निकालापर्यंत तिसऱ्या व्यक्तीस विक्री होऊ नये म्हणून मनाई हुकुमाची मागणी केली जाते.',
      ],
      documentsLocalNote:
        'पुणे प्रकरणांसाठी नोंदणीकृत/मुद्रांकित साठेखत, बँक आरटीजीएस नोंदी व पूर्वीच्या नोटिसा तपासल्या जातात.',
      faqQuestion: 'पुण्यातील जमीन किंवा फ्लॅट करार पूर्तता दावे कोण पाहतात?',
      faqAnswer:
        'पुणे शहर व जिल्ह्यातील सर्व दिवाणी व करार पूर्तता दावे अ‍ॅड. युगंधरा गाडगे पाहतात.',
    },
  },
  {
    topicSlug: 'domestic-violence-protection',
    locationSlug: 'pune',
    districtSlug: 'pune',
    indexabilityStatus: 'INDEXABLE',
    verified: true,
    approvedForPublication: true,
    approvedForIndexing: true,
    en: {
      seoTitle: 'Domestic Violence Act Relief in Pune | Shirsath & Associates',
      seoDescription:
        'PWDVA protection, apartment shared-household residence orders, and interim financial applications in Pune JMFC Courts by Adv. Yugandhara Gadage.',
      h1: 'Domestic Violence Act Protection & Residence in Pune',
      subtitle:
        'JMFC PWDVA 2005 protection and shared-household residence applications and defence in Pune Courts under Adv. Yugandhara Gadage.',
      localFocusParagraph:
        'Across Pune’s metropolitan belts—including Kothrud, Shivajinagar, Baner, Hadapsar, Viman Nagar, and Pimpri-Chinchwad residential complexes—PWDVA controversies frequently examine whether mortgaged apartments, corporate-leased homes, or joint family properties constitute a "shared household" alongside dual-income salary parity, child schooling expenses, and overlapping Family Court litigation.',
      localForumConsiderations: [
        'Applications under Section 12 PWDVA proceed before Judicial Magistrate First Class Courts situated across Pune (Shivajinagar, Cantonment, Pimpri, and Khadki jurisdiction).',
        'Sessions appeals under Section 29 challenge disputed interim monetary, custody, or shared-residence eviction directives before Shivajinagar Sessions Courts.',
        'Where matrimonial dissolution or maintenance suits are pending before Pune Family Court at Bharati Vidyapeeth/Shivajinagar, income-expenditure disclosures are harmonized strictly.',
      ],
      documentsLocalNote:
        'Pune PWDVA files assemble municipal marriage registration extracts, registered flat leave-and-license agreements or cooperative housing society share records, employer Form 16/salary slips, and verified income-expenditure affidavits.',
      faqQuestion: 'How do Pune courts treat dual-income cases in PWDVA interim monetary applications?',
      faqAnswer:
        'Courts examine sworn Affidavits of Assets and Liabilities of both spouses (Rajnesh v. Neha guidelines), childcare burdens, and shared-residence expenses.',
    },
    mr: {
      seoTitle: 'पुणे कौटुंबिक हिंसाचार कायदा संरक्षण | शिरसाठ अँड असोसिएट्स',
      seoDescription:
        'पुणे न्यायदंडाधिकारी न्यायालयांतील कौटुंबिक हिंसाचार कायदा (PWDVA) संरक्षण, फ्लॅट निवास आदेश व आर्थिक मदत अर्जांबाबत अ‍ॅड. युगंधरा गाडगे यांची माहिती.',
      h1: 'पुणे येथील कौटुंबिक हिंसाचार संरक्षण व निवास कार्यवाही',
      subtitle:
        'पुणे न्यायदंडाधिकारी न्यायालयांतील PWDVA अर्ज व उत्पन्न शपथपत्र समन्वयाबाबत अ‍ॅड. युगंधरा गाडगे यांचे मार्गदर्शन.',
      localFocusParagraph:
        'पुण्यातील महानगरीय कुटुंबांमध्ये भाड्याच्या किंवा कर्जावरील फ्लॅटमधील राहत्या घराचा हक्क, दोन्ही जोडीदारांचे उत्पन्न व मुलांच्या खर्चाची तपासणी PWDVA अंतर्गत प्रामुख्याने केली जाते.',
      localForumConsiderations: [
        'कलम १२ अन्वये अर्ज पुणे महानगर क्षेत्रातील प्रथम वर्ग न्यायदंडाधिकारी न्यायालयांमध्ये चालतात.',
        'आदेशाविरुद्ध कलम २९ अन्वये पुणे सत्र न्यायालयात ३० दिवसांत अपील दाखल करता येते.',
      ],
      documentsLocalNote:
        'पुणे प्रकरणांत विवाह नोंदणी, फ्लॅट भाडेकरार किंवा सोसायटी नोंदी व दोन्ही बाजूंची उत्पन्न शपथपत्रे तपासली जातात.',
      faqQuestion: 'पुण्यातील कौटुंबिक हिंसाचार कायदा (PWDVA) प्रकरणांत दोन्ही बाजूंचे उत्पन्न कसे तपासले जाते?',
      faqAnswer:
        'सर्वोच्च न्यायालयाच्या निर्देशांनुसार दोन्ही पक्षकारांच्या प्रमाणित उत्पन्न व खर्चाच्या शपथपत्रांच्या आधारे न्यायालय निर्णय घेते; अ‍ॅड. युगंधरा गाडगे पुणे कार्यक्षेत्र पाहतात.',
    },
  },
];
