import { PrismaClient } from '@prisma/client';
import * as XLSX from 'xlsx';
import path from 'path';

const prisma = new PrismaClient();

const CD = [
  {id:'algeria',f:'🇩🇿',n:'Algeria',conv:'B',phys:false,side:'R',v3:true,city:50,hw:120,cont:'Africa',st:'ok',img:'https://images.unsplash.com/photo-1539375665275-f9de415ef9ac?w=400&q=80',note:'IDP strongly recommended. Police checkpoints common on Algerian highways.'},
  {id:'angola',f:'🇦🇴',n:'Angola',conv:'G',phys:false,side:'R',v3:true,city:60,hw:100,cont:'Africa',st:'ok',img:'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?w=400&q=80',note:'IDP required for car rental. Road conditions vary by region.'},
  {id:'egypt',f:'🇪🇬',n:'Egypt',conv:'B',phys:false,side:'R',v3:true,city:60,hw:100,cont:'Africa',st:'ok',img:'https://images.unsplash.com/photo-1572252009286-268acec5a0af?w=400&q=80',note:'IDP required for foreign drivers. Cairo traffic is extremely heavy.'},
  {id:'kenya',f:'🇰🇪',n:'Kenya',conv:'G',phys:false,side:'L',v3:true,city:50,hw:100,cont:'Africa',st:'ok',img:'https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?w=400&q=80',note:'IDP required. Drives on the left. Nairobi traffic heavy.'},
  {id:'morocco',f:'🇲🇦',n:'Morocco',conv:'B',phys:false,side:'R',v3:true,city:60,hw:120,cont:'Africa',st:'ok',img:'https://images.unsplash.com/photo-1539020140153-e479b8c22e70?w=400&q=80',note:'IDP strongly recommended. Police controls frequent on highways.'},
  {id:'namibia',f:'🇳🇦',n:'Namibia',conv:'G',phys:false,side:'L',v3:true,city:60,hw:120,cont:'Africa',st:'ok',img:'https://images.unsplash.com/photo-1509030450996-dd1a26dda07a?w=400&q=80',note:'IDP required. Drives on the left. Gravel roads common in national parks.'},
  {id:'nigeria',f:'🇳🇬',n:'Nigeria',conv:'G',phys:false,side:'R',v3:true,city:50,hw:100,cont:'Africa',st:'ok',img:'https://images.unsplash.com/photo-1598618285062-4ecc91c0f695?w=400&q=80',note:'IDP required. Lagos and Abuja traffic very heavy.'},
  {id:'south-africa',f:'🇿🇦',n:'South Africa',conv:'B',phys:false,side:'L',v3:true,city:60,hw:120,cont:'Africa',st:'ok',img:'https://images.unsplash.com/photo-1580060839134-75a5edca2e99?w=400&q=80',note:'IDP required for foreign license holders. Drives on the left.'},
  {id:'tanzania',f:'🇹🇿',n:'Tanzania',conv:'G',phys:false,side:'L',v3:true,city:50,hw:100,cont:'Africa',st:'ok',img:'https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?w=400&q=80',note:'IDP required. Drives on the left. Safari parks require valid documentation.'},
  {id:'ghana',f:'🇬🇭',n:'Ghana',conv:'G',phys:false,side:'R',v3:true,city:50,hw:100,cont:'Africa',st:'ok',img:'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?w=400&q=80',note:'IDP required for car rental. Police checkpoints common.'},
  {id:'ethiopia',f:'🇪🇹',n:'Ethiopia',conv:'G',phys:false,side:'R',v3:true,city:50,hw:100,cont:'Africa',st:'ok',img:'https://images.unsplash.com/photo-1580746738099-b2d1b3a73328?w=400&q=80',note:'IDP recommended. Addis Ababa traffic challenging.'},
  {id:'rwanda',f:'🇷🇼',n:'Rwanda',conv:'G',phys:false,side:'R',v3:true,city:40,hw:80,cont:'Africa',st:'ok',img:'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?w=400&q=80',note:'IDP required. Exceptionally clean roads and strict traffic enforcement.'},
  {id:'mozambique',f:'🇲🇿',n:'Mozambique',conv:'G',phys:false,side:'L',v3:true,city:60,hw:100,cont:'Africa',st:'ok',img:'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?w=400&q=80',note:'IDP required. Drives on the left.'},
  {id:'zambia',f:'🇿🇲',n:'Zambia',conv:'G',phys:false,side:'L',v3:true,city:50,hw:100,cont:'Africa',st:'ok',img:'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?w=400&q=80',note:'IDP required. Drives on the left.'},
  {id:'zimbabwe',f:'🇿🇼',n:'Zimbabwe',conv:'G',phys:false,side:'L',v3:true,city:60,hw:120,cont:'Africa',st:'ok',img:'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?w=400&q=80',note:'IDP required. Drives on the left. Victoria Falls region popular.'},
  {id:'uganda',f:'🇺🇬',n:'Uganda',conv:'G',phys:false,side:'L',v3:true,city:50,hw:100,cont:'Africa',st:'ok',img:'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?w=400&q=80',note:'IDP required. Drives on the left. Kampala traffic very heavy.'},
  {id:'senegal',f:'🇸🇳',n:'Senegal',conv:'G',phys:false,side:'R',v3:true,city:50,hw:90,cont:'Africa',st:'ok',img:'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?w=400&q=80',note:'IDP required. Police checks common. Dakar traffic is very heavy.'},
  {id:'cameroon',f:'🇨🇲',n:'Cameroon',conv:'G',phys:false,side:'R',v3:true,city:60,hw:90,cont:'Africa',st:'ok',img:'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?w=400&q=80',note:'IDP required. Gendarmerie checkpoints common.'},
  {id:'mauritius',f:'🇲🇺',n:'Mauritius',conv:'G',phys:false,side:'L',v3:true,city:50,hw:80,cont:'Africa',st:'ok',img:'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&q=80',note:'IDP required. Drives on the left. Well maintained roads.'},
  {id:'madagascar',f:'🇲🇬',n:'Madagascar',conv:'G',phys:false,side:'R',v3:true,city:50,hw:80,cont:'Africa',st:'ok',img:'https://images.unsplash.com/photo-1560249615-a3bae0a9d8ff?w=400&q=80',note:'IDP required. Road quality varies significantly.'},
  {id:'usa',f:'🇺🇸',n:'USA',conv:'G',phys:false,side:'R',v3:true,city:50,hw:105,cont:'Americas',st:'ok',img:'https://images.unsplash.com/photo-1501594907352-04cda38ebc29?w=400&q=80',note:'IDP strongly recommended. Most major car rental companies require it.'},
  {id:'canada',f:'🇨🇦',n:'Canada',conv:'B',phys:false,side:'R',v3:true,city:50,hw:100,cont:'Americas',st:'ok',img:'https://images.unsplash.com/photo-1503614472-8c93d56e92ce?w=400&q=80',note:'IDP strongly recommended. Most major rental companies require it.'},
  {id:'mexico',f:'🇲🇽',n:'Mexico',conv:'G',phys:false,side:'R',v3:true,city:50,hw:110,cont:'Americas',st:'ok',img:'https://images.unsplash.com/photo-1534430480872-3498386e7856?w=400&q=80',note:'IDP strongly recommended. Car rental companies require IDP.'},
  {id:'brazil',f:'🇧🇷',n:'Brazil',conv:'B',phys:false,side:'R',v3:true,city:60,hw:110,cont:'Americas',st:'ok',img:'https://images.unsplash.com/photo-1483729558449-99ef09a8c325?w=400&q=80',note:'IDP strongly recommended. São Paulo and Rio traffic notorious.'},
  {id:'argentina',f:'🇦🇷',n:'Argentina',conv:'B',phys:false,side:'R',v3:true,city:60,hw:130,cont:'Americas',st:'ok',img:'https://images.unsplash.com/photo-1589909202802-8f4aab6ba4b9?w=400&q=80',note:'IDP strongly recommended. Extensive road network in South America.'},
  {id:'chile',f:'🇨🇱',n:'Chile',conv:'G',phys:false,side:'R',v3:true,city:60,hw:120,cont:'Americas',st:'ok',img:'https://images.unsplash.com/photo-1501854140801-50d01698950b?w=400&q=80',note:'IDP strongly recommended. Excellent road infrastructure.'},
  {id:'colombia',f:'🇨🇴',n:'Colombia',conv:'G',phys:false,side:'R',v3:true,city:60,hw:100,cont:'Americas',st:'ok',img:'https://images.unsplash.com/photo-1583266922481-3ce3de8e6a4f?w=400&q=80',note:'IDP required for car rental. Bogotá and Medellín traffic heavy.'},
  {id:'peru',f:'🇵🇪',n:'Peru',conv:'G',phys:false,side:'R',v3:true,city:50,hw:100,cont:'Americas',st:'ok',img:'https://images.unsplash.com/photo-1526392060635-9d6019884377?w=400&q=80',note:'IDP required. Mountain roads (Andes) are challenging. Lima traffic is notorious.'},
  {id:'costa-rica',f:'🇨🇷',n:'Costa Rica',conv:'G',phys:false,side:'R',v3:true,city:60,hw:100,cont:'Americas',st:'ok',img:'https://images.unsplash.com/photo-1570616969692-cd7f0e87eef4?w=400&q=80',note:'IDP required. 4WD recommended for rural areas.'},
  {id:'cuba',f:'🇨🇺',n:'Cuba',conv:'B',phys:false,side:'R',v3:true,city:50,hw:90,cont:'Americas',st:'ok',img:'https://images.unsplash.com/photo-1500302339770-8b17d3a7b6ab?w=400&q=80',note:'IDP required. Car rental in Cuba requires IDP.'},
  {id:'jamaica',f:'🇯🇲',n:'Jamaica',conv:'G',phys:false,side:'L',v3:true,city:50,hw:80,cont:'Americas',st:'ok',img:'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=400&q=80',note:'IDP required. Drives on the left.'},
  {id:'thailand',f:'🇹🇭',n:'Thailand',conv:'G',phys:true,side:'L',v3:false,city:60,hw:110,cont:'Asia',st:'ok',img:'https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=400&q=80',note:'Physical IDP mandatory. Digital not accepted. 1-year validity only.'},
  {id:'uae',f:'🇦🇪',n:'UAE / Dubai',conv:'G',phys:true,side:'R',v3:false,city:60,hw:120,cont:'Asia',st:'ok',img:'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=400&q=80',note:'Physical IDP mandatory. Digital not accepted. 1-year validity only.'},
  {id:'indonesia',f:'🇮🇩',n:'Bali / Indonesia',conv:'G',phys:true,side:'L',v3:false,city:50,hw:80,cont:'Asia',st:'ok',img:'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=400&q=80',note:'Physical IDP mandatory. Digital not accepted.'},
  {id:'malaysia',f:'🇲🇾',n:'Malaysia',conv:'G',phys:false,side:'L',v3:true,city:60,hw:110,cont:'Asia',st:'ok',img:'https://images.unsplash.com/photo-1596422846543-75c6fc197f07?w=400&q=80',note:'IDP required. Drives on the left. Excellent road network.'},
  {id:'singapore',f:'🇸🇬',n:'Singapore',conv:'G',phys:false,side:'L',v3:true,city:50,hw:90,cont:'Asia',st:'ok',img:'https://images.unsplash.com/photo-1525625293386-3f8f99389edd?w=400&q=80',note:'IDP required. Drives on the left. Strict traffic enforcement.'},
  {id:'philippines',f:'🇵🇭',n:'Philippines',conv:'G',phys:false,side:'R',v3:true,city:50,hw:100,cont:'Asia',st:'ok',img:'https://images.unsplash.com/photo-1518509562904-e7ef99cdcc86?w=400&q=80',note:'IDP required. Manila traffic is very heavy.'},
  {id:'vietnam',f:'🇻🇳',n:'Vietnam',conv:'G',phys:false,side:'R',v3:true,city:50,hw:100,cont:'Asia',st:'lim',img:'https://images.unsplash.com/photo-1557750255-c76072a7aad1?w=400&q=80',note:'Vietnam requires the 1968 Vienna Convention IDP. Verify acceptance with rental provider.'},
  {id:'cambodia',f:'🇰🇭',n:'Cambodia',conv:'G',phys:false,side:'R',v3:true,city:60,hw:90,cont:'Asia',st:'ok',img:'https://images.unsplash.com/photo-1508009603885-50cf7c6a3ea3?w=400&q=80',note:'IDP required. Police checkpoints common especially at provincial borders.'},
  {id:'japan',f:'🇯🇵',n:'Japan',conv:'G',phys:false,side:'L',v3:false,city:40,hw:100,cont:'Asia',st:'no',img:'https://images.unsplash.com/photo-1492571350019-22de08371fd3?w=400&q=80',note:'Japan does NOT accept standard international IDP. You need a JAF translation of your domestic license.'},
  {id:'china',f:'🇨🇳',n:'China',conv:'G',phys:false,side:'R',v3:false,city:50,hw:120,cont:'Asia',st:'no',img:'https://images.unsplash.com/photo-1508804185872-d7badad00f7d?w=400&q=80',note:'China does not recognize foreign IDPs. Foreign drivers must obtain a temporary Chinese driving license.'},
  {id:'south-korea',f:'🇰🇷',n:'South Korea',conv:'G',phys:false,side:'R',v3:false,city:50,hw:100,cont:'Asia',st:'no',img:'https://images.unsplash.com/photo-1517154421773-0529f29ea451?w=400&q=80',note:'South Korea does NOT accept standard international IDP. Contact a Korean rental company for the correct process.'},
  {id:'india',f:'🇮🇳',n:'India',conv:'B',phys:false,side:'L',v3:true,city:50,hw:100,cont:'Asia',st:'ok',img:'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=400&q=80',note:'India is a signatory to both Geneva and Vienna IDP conventions. An IDP issued in India is valid for driving in 150+ countries worldwide.'},
  {id:'sri-lanka',f:'🇱🇰',n:'Sri Lanka',conv:'G',phys:false,side:'L',v3:true,city:50,hw:100,cont:'Asia',st:'ok',img:'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?w=400&q=80',note:'IDP required. Drives on the left. Scenic coastal and hill country road trips.'},
  {id:'saudi-arabia',f:'🇸🇦',n:'Saudi Arabia',conv:'G',phys:false,side:'R',v3:true,city:60,hw:120,cont:'Asia',st:'ok',img:'https://images.unsplash.com/photo-1519451241324-20b4ea2c4220?w=400&q=80',note:'IDP required. Physical copy essential.'},
  {id:'qatar',f:'🇶🇦',n:'Qatar',conv:'G',phys:false,side:'R',v3:true,city:80,hw:120,cont:'Asia',st:'ok',img:'https://images.unsplash.com/photo-1580744787611-2567c0c23e1a?w=400&q=80',note:'IDP required for rental. Doha has modern infrastructure.'},
  {id:'kuwait',f:'🇰🇼',n:'Kuwait',conv:'G',phys:false,side:'R',v3:true,city:80,hw:120,cont:'Asia',st:'ok',img:'https://images.unsplash.com/photo-1563241527-3004b7be0ffd?w=400&q=80',note:'IDP required for rental. Kuwait City has modern road infrastructure.'},
  {id:'oman',f:'🇴🇲',n:'Oman',conv:'G',phys:false,side:'R',v3:true,city:60,hw:120,cont:'Asia',st:'ok',img:'https://images.unsplash.com/photo-1578895101408-1a36b834405b?w=400&q=80',note:'IDP strongly recommended. Excellent roads. Wadi and desert roads spectacular.'},
  {id:'jordan',f:'🇯🇴',n:'Jordan',conv:'G',phys:false,side:'R',v3:true,city:50,hw:100,cont:'Asia',st:'ok',img:'https://images.unsplash.com/photo-1548813831-6b00faa7a6d0?w=400&q=80',note:'IDP strongly recommended. Rental companies require it. Dead Sea highway spectacular.'},
  {id:'israel',f:'🇮🇱',n:'Israel',conv:'G',phys:false,side:'R',v3:true,city:50,hw:100,cont:'Asia',st:'ok',img:'https://images.unsplash.com/photo-1549985349-1cd0c1d2a4e7?w=400&q=80',note:'IDP required for non-EU licenses. Well-maintained road network.'},
  {id:'pakistan',f:'🇵🇰',n:'Pakistan',conv:'G',phys:false,side:'L',v3:true,city:50,hw:120,cont:'Asia',st:'ok',img:'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?w=400&q=80',note:'IDP required. Drives on the left. Karakoram Highway is one of the world\'s highest roads.'},
  {id:'taiwan',f:'🇹🇼',n:'Taiwan',conv:'G',phys:true,side:'R',v3:false,city:50,hw:110,cont:'Asia',st:'ok',img:'https://images.unsplash.com/photo-1555952494-efd681c7e3f9?w=400&q=80',note:'Physical IDP only. 1-year validity only accepted. Taiwan has excellent roads.'},
  {id:'spain',f:'🇪🇸',n:'Spain',conv:'B',phys:true,side:'R',v3:false,city:50,hw:120,cont:'Europe',st:'ok',img:'https://images.unsplash.com/photo-1543783207-ec64e4d95325?w=400&q=80',note:'Physical IDP mandatory. Digital not accepted. 1-year validity only.'},
  {id:'france',f:'🇫🇷',n:'France',conv:'B',phys:false,side:'R',v3:true,city:50,hw:130,cont:'Europe',st:'ok',img:'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=400&q=80',note:'IDP recommended. Rental companies ask for it.'},
  {id:'germany',f:'🇩🇪',n:'Germany',conv:'B',phys:false,side:'R',v3:true,city:50,hw:999,cont:'Europe',st:'ok',img:'https://images.unsplash.com/photo-1467269204594-9661b134dd2b?w=400&q=80',note:'IDP recommended. Some Autobahn sections have no speed limit.'},
  {id:'italy',f:'🇮🇹',n:'Italy',conv:'B',phys:false,side:'R',v3:true,city:50,hw:130,cont:'Europe',st:'ok',img:'https://images.unsplash.com/photo-1515542622106-78bda8ba0e5b?w=400&q=80',note:'IDP recommended. ZTL zones in historic city centres.'},
  {id:'uk',f:'🇬🇧',n:'United Kingdom',conv:'G',phys:false,side:'L',v3:true,city:48,hw:112,cont:'Europe',st:'ok',img:'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=400&q=80',note:'IDP recommended post-Brexit. Drives on the left.'},
  {id:'greece',f:'🇬🇷',n:'Greece',conv:'B',phys:false,side:'R',v3:true,city:50,hw:130,cont:'Europe',st:'ok',img:'https://images.unsplash.com/photo-1533104816931-20fa691ff6ca?w=400&q=80',note:'IDP recommended. Rental on islands requires IDP.'},
  {id:'netherlands',f:'🇳🇱',n:'Netherlands',conv:'B',phys:false,side:'R',v3:true,city:50,hw:100,cont:'Europe',st:'ok',img:'https://images.unsplash.com/photo-1512470876302-972faa2aa9a4?w=400&q=80',note:'IDP recommended. Speed cameras very common throughout.'},
  {id:'portugal',f:'🇵🇹',n:'Portugal',conv:'B',phys:false,side:'R',v3:true,city:50,hw:120,cont:'Europe',st:'ok',img:'https://images.unsplash.com/photo-1555881400-74d7acaacd8b?w=400&q=80',note:'IDP recommended. Via Verde electronic tolls on motorways.'},
  {id:'switzerland',f:'🇨🇭',n:'Switzerland',conv:'B',phys:false,side:'R',v3:true,city:50,hw:120,cont:'Europe',st:'ok',img:'https://images.unsplash.com/photo-1491555103944-7c647fd857e6?w=400&q=80',note:'IDP recommended. Motorway vignette CHF 40 required.'},
  {id:'austria',f:'🇦🇹',n:'Austria',conv:'B',phys:false,side:'R',v3:true,city:50,hw:130,cont:'Europe',st:'ok',img:'https://images.unsplash.com/photo-1516550893923-42d28e5677af?w=400&q=80',note:'IDP recommended. Motorway vignette required. Alpine roads spectacular.'},
  {id:'norway',f:'🇳🇴',n:'Norway',conv:'B',phys:false,side:'R',v3:true,city:50,hw:100,cont:'Europe',st:'ok',img:'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=400&q=80',note:'IDP recommended. Fjord roads spectacular.'},
  {id:'sweden',f:'🇸🇪',n:'Sweden',conv:'B',phys:false,side:'R',v3:true,city:50,hw:110,cont:'Europe',st:'ok',img:'https://images.unsplash.com/photo-1509356843151-3e7d96241e11?w=400&q=80',note:'IDP recommended. Speed cameras common.'},
  {id:'denmark',f:'🇩🇰',n:'Denmark',conv:'B',phys:false,side:'R',v3:true,city:50,hw:130,cont:'Europe',st:'ok',img:'https://images.unsplash.com/photo-1513622470522-26c3c8a854bc?w=400&q=80',note:'IDP recommended. Well-maintained roads.'},
  {id:'finland',f:'🇫🇮',n:'Finland',conv:'B',phys:false,side:'R',v3:true,city:50,hw:120,cont:'Europe',st:'ok',img:'https://images.unsplash.com/photo-1504870712357-65ea720bf122?w=400&q=80',note:'IDP recommended. Winter tyres mandatory in winter.'},
  {id:'ireland',f:'🇮🇪',n:'Ireland',conv:'B',phys:false,side:'L',v3:true,city:50,hw:120,cont:'Europe',st:'ok',img:'https://images.unsplash.com/photo-1549918864-48ac978761a4?w=400&q=80',note:'IDP recommended. Drives on the left. Wild Atlantic Way is spectacular.'},
  {id:'poland',f:'🇵🇱',n:'Poland',conv:'V',phys:false,side:'R',v3:true,city:50,hw:140,cont:'Europe',st:'ok',img:'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?w=400&q=80',note:'IDP recommended. Vienna Convention. Motorway network expanding.'},
  {id:'czech-rep',f:'🇨🇿',n:'Czech Republic',conv:'V',phys:false,side:'R',v3:true,city:50,hw:130,cont:'Europe',st:'ok',img:'https://images.unsplash.com/photo-1562642453-1f8f9c0e3e12?w=400&q=80',note:'IDP recommended. Vienna Convention. Vignette required for motorways.'},
  {id:'hungary',f:'🇭🇺',n:'Hungary',conv:'V',phys:false,side:'R',v3:true,city:50,hw:130,cont:'Europe',st:'ok',img:'https://images.unsplash.com/photo-1548516173-3cabfa4607e9?w=400&q=80',note:'IDP recommended. Vienna Convention. Vignette required for motorways.'},
  {id:'romania',f:'🇷🇴',n:'Romania',conv:'V',phys:false,side:'R',v3:true,city:50,hw:130,cont:'Europe',st:'ok',img:'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?w=400&q=80',note:'IDP recommended. Vienna Convention. Transfăgărășan is one of the world\'s best roads.'},
  {id:'turkey',f:'🇹🇷',n:'Turkey',conv:'B',phys:false,side:'R',v3:true,city:50,hw:120,cont:'Europe',st:'ok',img:'https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?w=400&q=80',note:'IDP strongly recommended. Major rental companies require IDP.'},
  {id:'croatia',f:'🇭🇷',n:'Croatia',conv:'B',phys:false,side:'R',v3:true,city:50,hw:130,cont:'Europe',st:'ok',img:'https://images.unsplash.com/photo-1555990538-1de7c7ec7bc1?w=400&q=80',note:'IDP recommended. Toll roads on most highways.'},
  {id:'georgia',f:'🇬🇪',n:'Georgia',conv:'V',phys:false,side:'R',v3:true,city:60,hw:110,cont:'Europe',st:'ok',img:'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=400&q=80',note:'IDP required. Vienna Convention. Mountain roads spectacular.'},
  {id:'iceland',f:'🇮🇸',n:'Iceland',conv:'G',phys:false,side:'R',v3:true,city:50,hw:90,cont:'Europe',st:'ok',img:'https://images.unsplash.com/photo-1476610182048-b716b8518aae?w=400&q=80',note:'IDP required for non-European licenses. Ring Road is world-famous.'},
  {id:'belgium',f:'🇧🇪',n:'Belgium',conv:'B',phys:false,side:'R',v3:true,city:50,hw:120,cont:'Europe',st:'ok',img:'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=400&q=80',note:'IDP recommended. LEZ zones in Brussels and Antwerp.'},
  {id:'albania',f:'🇦🇱',n:'Albania',conv:'B',phys:false,side:'R',v3:true,city:40,hw:110,cont:'Europe',st:'ok',img:'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?w=400&q=80',note:'IDP required. Road quality improving.'},
  {id:'serbia',f:'🇷🇸',n:'Serbia',conv:'B',phys:false,side:'R',v3:true,city:60,hw:130,cont:'Europe',st:'ok',img:'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?w=400&q=80',note:'IDP recommended. Improving road infrastructure.'},
  {id:'ukraine',f:'🇺🇦',n:'Ukraine',conv:'V',phys:false,side:'R',v3:true,city:60,hw:130,cont:'Europe',st:'lim',img:'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?w=400&q=80',note:'IDP formally recognized. Check current travel advisories before any driving in Ukraine.'},
  {id:'russia',f:'🇷🇺',n:'Russia',conv:'B',phys:false,side:'R',v3:true,city:60,hw:110,cont:'Europe',st:'lim',img:'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?w=400&q=80',note:'IDP formally recognized but check current travel advisories and border restrictions.'},
  {id:'australia',f:'🇦🇺',n:'Australia',conv:'G',phys:false,side:'L',v3:true,city:50,hw:110,cont:'Oceania',st:'ok',img:'https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?w=400&q=80',note:'IDP required for non-English licenses. Drives on the left. Great Ocean Road world-class.'},
  {id:'new-zealand',f:'🇳🇿',n:'New Zealand',conv:'G',phys:false,side:'L',v3:true,city:50,hw:100,cont:'Oceania',st:'ok',img:'https://images.unsplash.com/photo-1469521669194-babb45599def?w=400&q=80',note:'IDP required for non-English foreign licenses. Drives on the left.'},
  {id:'fiji',f:'🇫🇯',n:'Fiji',conv:'G',phys:false,side:'L',v3:true,city:50,hw:80,cont:'Oceania',st:'ok',img:'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?w=400&q=80',note:'IDP required. Drives on the left. Coral Coast drive popular.'},
  {id:'papua-ng',f:'🇵🇬',n:'Papua New Guinea',conv:'G',phys:false,side:'L',v3:true,city:50,hw:80,cont:'Oceania',st:'ok',img:'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?w=400&q=80',note:'IDP required. Drives on the left. Roads challenging outside cities.'},
  {id:'belize',f:'🇧🇿',n:'Belize',conv:'G',phys:false,side:'R',v3:true,city:50,hw:90,cont:'Americas',st:'ok',img:'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=400&q=80',note:'IDP required for foreign drivers in Belize.'},
  {id:'faroe-islands',f:'🇫🇴',n:'Faroe Islands',conv:'V',phys:false,side:'R',v3:true,city:50,hw:80,cont:'Europe',st:'ok',img:'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=400&q=80',note:'IDP recommended along with your national driving license.'},
  {id:'french-polynesia',f:'🇵🇫',n:'French Polynesia',conv:'V',phys:false,side:'R',v3:true,city:50,hw:80,cont:'Oceania',st:'ok',img:'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&q=80',note:'IDP recommended for driving in Tahiti and Moorea.'},
  {id:'gambia',f:'🇬🇲',n:'Gambia',conv:'G',phys:false,side:'R',v3:true,city:50,hw:80,cont:'Africa',st:'ok',img:'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?w=400&q=80',note:'IDP required for driving in Gambia.'},
  {id:'kosovo',f:'🇽🇰',n:'Kosovo',conv:'V',phys:false,side:'R',v3:true,city:50,hw:80,cont:'Europe',st:'ok',img:'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?w=400&q=80',note:'IDP recommended for foreign license holders.'},
  {id:'macau',f:'🇲🇴',n:'Macau',conv:'G',phys:false,side:'L',v3:true,city:50,hw:80,cont:'Asia',st:'ok',img:'https://images.unsplash.com/photo-1508804185872-d7badad00f7d?w=400&q=80',note:'IDP required for foreign license holders in Macau.'},
  {id:'mauritania',f:'🇲🇷',n:'Mauritania',conv:'G',phys:false,side:'R',v3:true,city:50,hw:80,cont:'Africa',st:'ok',img:'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?w=400&q=80',note:'IDP required for driving in Mauritania.'},
  {id:'nepal',f:'🇳🇵',n:'Nepal',conv:'G',phys:false,side:'L',v3:true,city:50,hw:80,cont:'Asia',st:'ok',img:'https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=400&q=80',note:'IDP required for foreign drivers in Nepal.'},
  {id:'suriname',f:'🇸🇷',n:'Suriname',conv:'G',phys:false,side:'L',v3:true,city:50,hw:80,cont:'Americas',st:'ok',img:'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?w=400&q=80',note:'IDP required for driving in Suriname.'}
];

async function main() {
  console.log('Seeding countries...');
  const reqsData = require('../scratch/country-requirements.json');
  const entries = Object.entries(reqsData);
  
  const nameToCd = new Map(CD.map(item => [item.n.toLowerCase(), item]));

  function getSlug(name: string): string {
    const overrides: Record<string, string> = {
      'united arab emirates': 'uae',
      'indonesia': 'indonesia',
      'united kingdom': 'uk',
      'czech republic': 'czech-rep',
      'papua new guinea': 'papua-ng',
      'usa': 'usa',
      'russia': 'russia'
    };
    const lower = name.toLowerCase().trim();
    if (overrides[lower]) return overrides[lower];
    return lower.replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  }

  function getFlagEmoji(name: string): string {
    const cdItem = nameToCd.get(name.toLowerCase());
    if (cdItem) return cdItem.f;
    
    const customFlags: Record<string, string> = {
      "afghanistan": "🇦🇫", "andorra": "🇦🇩", "antigua and barbuda": "🇦🇬", "armenia": "🇦🇲",
      "azerbaijan": "🇦🇿", "bahamas": "🇧🇸", "bahrain": "🇧🇭", "bangladesh": "🇧🇩",
      "barbados": "🇧🇧", "belarus": "🇧🇾", "belize": "🇧🇿", "benin": "🇧🇯", "bhutan": "🇧🇹",
      "bolivia": "🇧🇴", "bosnia and herzegovina": "🇧🇦", "botswana": "🇧🇼",
      "brunei darussalam": "🇧🇳", "bulgaria": "🇧🇬", "burkina faso": "🇧🇫", "burundi": "🇧🇮",
      "cabo verde": "🇨🇻", "central african republic": "🇨🇫", "chad": "🇹🇩",
      "comoros": "🇰🇲", "congo": "🇨🇬", "democratic republic of the congo": "🇨🇩",
      "djibouti": "🇩🇯", "dominican republic": "🇩🇴", "ecuador": "🇪🇨", "el salvador": "🇸🇻",
      "equatorial guinea": "🇬🇶", "eritrea": "🇪🇷", "eswatini": "🇸🇿", "faroe islands": "🇫🇴",
      "french polynesia": "🇵🇫", "gabon": "🇬🇦", "gambia": "🇬🇲", "guinea": "🇬🇳",
      "guinea-bissau": "🇬🇼", "hong kong": "🇭🇰", "kiribati": "🇰🇮", "kosovo": "🇽🇰",
      "libya": "🇱🇾", "macau": "🇲🇴", "maldives": "🇲🇻", "marshall islands": "🇲🇭", "mauritania": "🇲🇷",
      "micronesia": "🇫🇲", "nauru": "🇳🇷", "nepal": "🇳🇵", "nicaragua": "🇳🇮", "north korea": "🇰🇵",
      "palau": "🇵🇼", "panama": "🇵🇦", "samoa": "🇼🇸", "sao tome and principe": "🇸🇹",
      "solomon islands": "🇸🇧", "somalia": "🇸🇴", "south sudan": "🇸🇸", "sudan": "🇸🇩",
      "suriname": "🇸🇷", "timor-leste": "🇹🇱", "tonga": "🇹🇴", "tuvalu": "🇹🇻",
      "vanuatu": "🇻🇺", "yemen": "🇾🇪"
    };
    const lower = name.toLowerCase().trim();
    if (customFlags[lower]) return customFlags[lower];
    return "🌐";
  }

  for (const [name, data]: [string, any] of entries) {
    const slug = getSlug(name);
    const isPhysical = !data.digital_accepted;
    const maxVal = data.validity_years && data.validity_years.length > 0
      ? Math.max(...data.validity_years)
      : 3;

    const cdItem = nameToCd.get(name.toLowerCase());
    const drivingSide = cdItem?.side === 'L' ? 'LEFT' : 'RIGHT';
    const continent = cdItem?.cont || 'Unknown';
    const flag = getFlagEmoji(name);

    let dbStatus = 'ACCEPTED';
    if (!data.idp_valid) {
      dbStatus = 'NOT_ACCEPTED';
      if (data.category === 'NON_MEMBER') {
        dbStatus = 'ACCEPTED';
      }
    }
    if (data.category === 'NO_IDP') {
      dbStatus = 'NOT_ACCEPTED';
    }

    const payload = {
      name,
      flag,
      requiresPhysical: isPhysical,
      maxValidity: maxVal,
      status: dbStatus,
      isActive: true,
      
      idpValid: data.idp_valid,
      category: data.category,
      validityYears: JSON.stringify(data.validity_years),
      format: data.format,
      physicalAccepted: data.physical_accepted,
      digitalAccepted: data.digital_accepted,
      alertColor: data.alert_color,
      websiteTitle: data.website_title,
      websiteMessage: data.website_message,
      dualConventionLine: data.dual_convention_line,
      showChat: data.show_chat,
    };

    await prisma.country.upsert({
      where: { slug },
      update: payload,
      create: {
        slug,
        continent,
        convention: data.convention,
        drivingSide,
        seoTitle: `International Driving Permit for ${name} | DIA`,
        seoDescription: `Apply for an International Driving Permit in ${name}. Complete foreign driver information, road rules, speed limits, and requirements.`,
        ...payload,
      },
    });
  }


  console.log('Seeding Settings...');
  const settings = [
    { key: 'company_name', value: 'Driving International Association' },
    { key: 'whatsapp_number', value: '+66934531077' },
    { key: 'support_email', value: 'info@drivinginternationalassociation.com' },
    { key: 'support_hours', value: 'Mon–Fri 9AM–9PM, Sat 10AM–6PM, Sun 10AM–4PM ICT' },
    { key: 'announcement_bar_text', value: '⚡ Fast IDP delivery — Digital within 2–4 hours' },
    { key: 'money_back_guarantee_text', value: '100% money-back if not accepted anywhere worldwide' },
    { key: 'site_currency_fallback', value: 'USD' }
  ];

  for (const s of settings) {
    await prisma.setting.upsert({
      where: { key: s.key },
      update: { value: s.value },
      create: { key: s.key, value: s.value },
    });
  }

  console.log('Seeding SeoMeta...');
  const seoPages = ['home', 'about', 'contact', 'pricing', 'countries', 'faq', 'blog', 'apply'];
  for (const page of seoPages) {
    await prisma.seoMeta.upsert({
      where: { pageKey: page },
      update: {},
      create: {
        pageKey: page,
        title: `Driving International Association | ${page.charAt(0).toUpperCase() + page.slice(1)}`,
        description: `Get your International Driving Permit (IDP) online with Driving International Association. Quick registration, digital & physical NFC Smart Kit, 100% acceptance guarantee.`,
        ogTitle: `Driving International Association | ${page.charAt(0).toUpperCase() + page.slice(1)}`,
        ogDescription: `Apply for an International Driving Permit (IDP) online. Digital and physical kits available.`,
        twitterCard: 'summary_large_image',
        structuredData: JSON.stringify({}),
      },
    });
  }

  console.log('Seeding Translation (en)...');
  const translations = [
    { key: 'nav_home', value: 'Home' },
    { key: 'nav_about', value: 'About Us' },
    { key: 'nav_pricing', value: 'Pricing' },
    { key: 'nav_countries', value: 'Countries' },
    { key: 'nav_faq', value: 'FAQ' },
    { key: 'nav_blog', value: 'Blog' },
    { key: 'nav_contact', value: 'Contact' },
    { key: 'nav_apply', value: 'Apply Now' }
  ];

  for (const t of translations) {
    await prisma.translation.upsert({
      where: { language_key: { language: 'en', key: t.key } },
      update: { value: t.value },
      create: { language: 'en', key: t.key, value: t.value },
    });
  }

  console.log('Seeding Admin User...');
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@drivinginternationalassociation.com';
  await prisma.user.upsert({
    where: { email: adminEmail },
    update: { role: 'ADMIN' },
    create: {
      clerkId: `admin_placeholder_${adminEmail.split('@')[0]}`,
      email: adminEmail,
      name: 'Super Admin',
      role: 'ADMIN',
    },
  });

  console.log('Seeding default FAQs...');
  const faqs = [
    { question: 'What is an International Driving Permit (IDP)?', answer: 'An International Driving Permit is a legal translation of your domestic driver’s license. It is recognized in over 150 countries and translates your license into multiple languages to help local authorities and car rental companies understand your driving credentials.', category: 'General', order: 0 },
    { question: 'What is the difference between a Digital IDP and the NFC Smart Kit?', answer: 'The Digital IDP is a digital PDF version of your translation sent to your email in 2 hours, suitable for countries accepting digital copies. The NFC Smart Kit includes both the Digital IDP and a physical high-quality translation card with an embedded NFC chip and QR code, plus a physical booklet shipped to your address.', category: 'Products', order: 1 },
    { question: 'How long does it take to process my application?', answer: 'Digital IDP applications are processed and sent to your email within 2 to 4 hours. NFC Smart Kits are printed and dispatched within 24 hours, and shipping times depend on your destination (usually 3–7 business days).', category: 'General', order: 2 },
    { question: 'Is my IDP valid in Japan?', answer: 'Japan is a signatory to the 1949 Geneva Convention but does NOT accept standard online international translation documents. Foreign drivers usually need a certified translation by the Japan Automobile Federation (JAF). Standard IDPs are generally not accepted in Japan, China, or South Korea.', category: 'Rules', order: 3 },
    { question: 'What is your money-back guarantee policy?', answer: 'We offer a 100% money-back guarantee. If your IDP is rejected by a car rental agency or local law enforcement anywhere in the world, simply contact support with proof of rejection and we will issue a full refund immediately.', category: 'Pricing', order: 4 },
  ];

  for (const f of faqs) {
    const existing = await prisma.fAQ.findFirst({
      where: { question: f.question },
    });
    if (!existing) {
      await prisma.fAQ.create({ data: f });
    }
  }

  console.log('Seeding complete.');

  await seedDestinationPages();
}

async function seedDestinationPages() {
  const filePath = path.join(process.cwd(), 'reference', 'content', 'DIA Master AllPages 575.xlsx');
  
  let workbook: XLSX.WorkBook;
  try {
    workbook = XLSX.readFile(filePath);
  } catch {
    console.warn('⚠️  Excel file not found at', filePath, '— skipping destination page seed.');
    return;
  }

  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  const rows = XLSX.utils.sheet_to_json(sheet) as Record<string, string>[];

  // Process all rows with a valid URL slug starting with '/'
  const validRows = rows.filter(row =>
    row['Page URL Slug'] &&
    String(row['Page URL Slug']).startsWith('/')
  );

  console.log(`Seeding ${validRows.length} destination pages...`);

  for (const row of validRows) {
    const urlPath = String(row['Page URL Slug']).trim();        // "/idp-indonesia-bali"
    const slug = urlPath.replace('/', '');                       // "idp-indonesia-bali"
    const pageType = String(row['Page Type'] ?? '').trim() === 'Hub' ? 'HUB' : 'CITY';

    // Parse internal links — match patterns like /idp-xxx-yyy
    const linkText = String(row['Internal Link Logic'] ?? '');
    const linkMatches = linkText.match(/\/idp-[a-z-]+/g) ?? [];
    const internalLinks = JSON.stringify([...new Set(linkMatches)]);

    // Column names with special characters
    const metaTitle = String(row['Meta Title (≤60 chars)'] ?? row['Meta Title'] ?? '').trim();
    const metaDescription = String(row['Meta Description (≤160 chars)'] ?? row['Meta Description'] ?? '').trim();

    await prisma.destinationPage.upsert({
      where: { slug },
      create: {
        slug,
        urlPath,
        pageType,
        region: String(row['Region'] ?? 'Southeast Asia').trim(),
        country: String(row['Country'] ?? '').trim(),
        cityName: String(row['City / Hub Name'] ?? '').trim(),
        metaTitle,
        metaDescription,
        h1: String(row['H1 Heading'] ?? '').trim(),
        bodyContent: String(row['Main Content Body'] ?? '').trim(),
        insiderTip: String(row['Local Insider Tip'] ?? '').trim(),
        internalLinks,
        disclaimer: String(row['Disclaimer / Compliance Note'] ?? '').trim(),
        isActive: true,
      },
      update: {
        metaTitle,
        metaDescription,
        h1: String(row['H1 Heading'] ?? '').trim(),
        bodyContent: String(row['Main Content Body'] ?? '').trim(),
        insiderTip: String(row['Local Insider Tip'] ?? '').trim(),
        internalLinks,
        isActive: true,
      },
    });

    console.log(`  ✓ ${urlPath}`);
  }

  console.log('✅ Destination pages seeded successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
