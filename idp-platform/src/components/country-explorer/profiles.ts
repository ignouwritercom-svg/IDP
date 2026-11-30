export type Source = { label: string; url: string };
export type CountryProfile = { key: string; slug: string; name: string; code: string; region: string; drivingSide: string; issuingBodies: string[]; authorityNote: string; issuedFormats: string[] | null; acceptedFormats: string[] | null; conventions: string[]; conventionNote: string; nonResidents: boolean | null; withoutLocalLicence: boolean | null; reviewedAt: string; visitorNote: string; sources: Source[]; roadSource?: Source; image?: string };
export const COUNTRY_PROFILES: CountryProfile[] = [
  {
    "key": "albania",
    "slug": "idp-albania-complete-guide",
    "name": "Albania",
    "code": "AL",
    "region": "Europe",
    "drivingSide": "Right",
    "issuingBodies": [
      "General Directorate of Road Transport Services (DPSHTRR)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1949",
      "1968"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1949",
      "1968"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": []
  },
  {
    "key": "andorra",
    "slug": "idp-andorra-complete-guide",
    "name": "Andorra",
    "code": "AD",
    "region": "Europe",
    "drivingSide": "Right",
    "issuingBodies": [
      "Automòbil Club d’Andorra (ACA)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1949",
      "1968"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1949",
      "1968"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": [],
    "roadSource": {
      "label": "RAC: driving-side reference",
      "url": "https://www.rac.co.uk/drive/travel/advice/driving-on-the-left-or-right-across-the-world/"
    }
  },
  {
    "key": "argentina",
    "slug": "idp-argentina-complete-guide",
    "name": "Argentina",
    "code": "AR",
    "region": "Americas",
    "drivingSide": "Right",
    "issuingBodies": [
      "Automóvil Club Argentino (ACA)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1949"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1926",
      "1949"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": []
  },
  {
    "key": "armenia",
    "slug": "idp-armenia-complete-guide",
    "name": "Armenia",
    "code": "AM",
    "region": "Europe",
    "drivingSide": "Right",
    "issuingBodies": [
      "Road Police of the Police of the Republic of Armenia"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1968"
    ],
    "acceptedFormats": [
      "1968"
    ],
    "conventions": [
      "1968"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": [],
    "roadSource": {
      "label": "RAC: driving-side reference",
      "url": "https://www.rac.co.uk/drive/travel/advice/driving-on-the-left-or-right-across-the-world/"
    }
  },
  {
    "key": "australia",
    "slug": "idp-australia-complete-guide",
    "name": "Australia",
    "code": "AU",
    "region": "Oceania",
    "drivingSide": "Left",
    "issuingBodies": [
      "Australian Automobile Association (AAA) motoring clubs"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1949"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1949"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": []
  },
  {
    "key": "austria",
    "slug": "idp-austria-complete-guide",
    "name": "Austria",
    "code": "AT",
    "region": "Europe",
    "drivingSide": "Right",
    "issuingBodies": [
      "ARBÖ",
      "ÖAMTC",
      "VCÖ"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1949",
      "1968"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1926",
      "1949",
      "1968"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": []
  },
  {
    "key": "azerbaijan",
    "slug": "idp-azerbaijan-complete-guide",
    "name": "Azerbaijan",
    "code": "AZ",
    "region": "Europe",
    "drivingSide": "Right",
    "issuingBodies": [
      "State Traffic Police (Baş Dövlət Yol Polisi, DYP)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1968"
    ],
    "acceptedFormats": [
      "1968"
    ],
    "conventions": [
      "1968"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": [],
    "roadSource": {
      "label": "RAC: driving-side reference",
      "url": "https://www.rac.co.uk/drive/travel/advice/driving-on-the-left-or-right-across-the-world/"
    }
  },
  {
    "key": "bahrain",
    "slug": "idp-bahrain-complete-guide",
    "name": "Bahrain",
    "code": "BH",
    "region": "Middle East",
    "drivingSide": "Right",
    "issuingBodies": [
      "General Directorate of Traffic (Ministry of Interior)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1949",
      "1968"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1949",
      "1968"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": [],
    "roadSource": {
      "label": "RAC: driving-side reference",
      "url": "https://www.rac.co.uk/drive/travel/advice/driving-on-the-left-or-right-across-the-world/"
    }
  },
  {
    "key": "bangladesh",
    "slug": "idp-bangladesh-complete-guide",
    "name": "Bangladesh",
    "code": "BD",
    "region": "Asia",
    "drivingSide": "Left",
    "issuingBodies": [
      "Automobile Association of Bangladesh (AAB)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1949"
    ],
    "acceptedFormats": [
      "1949"
    ],
    "conventions": [
      "1949"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": [],
    "roadSource": {
      "label": "RAC: driving-side reference",
      "url": "https://www.rac.co.uk/drive/travel/advice/driving-on-the-left-or-right-across-the-world/"
    }
  },
  {
    "key": "belarus",
    "slug": "idp-belarus-complete-guide",
    "name": "Belarus",
    "code": "BY",
    "region": "Europe",
    "drivingSide": "Right",
    "issuingBodies": [
      "Government (Ministry of Internal Affairs, MVD)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1968"
    ],
    "acceptedFormats": [
      "1968"
    ],
    "conventions": [
      "1968"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": [],
    "roadSource": {
      "label": "RAC: driving-side reference",
      "url": "https://www.rac.co.uk/drive/travel/advice/driving-on-the-left-or-right-across-the-world/"
    }
  },
  {
    "key": "belgium",
    "slug": "idp-belgium-complete-guide",
    "name": "Belgium",
    "code": "BE",
    "region": "Europe",
    "drivingSide": "Right",
    "issuingBodies": [
      "Local Municipal Administration (Commune/Gemeente)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1968"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1926",
      "1949",
      "1968"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": []
  },
  {
    "key": "bosnia-and-herzegovina",
    "slug": "idp-bosnia-and-herzegovina-complete-guide",
    "name": "Bosnia and Herzegovina",
    "code": "BA",
    "region": "Europe",
    "drivingSide": "Right",
    "issuingBodies": [
      "BIHAMK",
      "AMSuBiH",
      "AMS RS"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1968"
    ],
    "acceptedFormats": [
      "1968"
    ],
    "conventions": [
      "1968"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": [],
    "roadSource": {
      "label": "RAC: driving-side reference",
      "url": "https://www.rac.co.uk/drive/travel/advice/driving-on-the-left-or-right-across-the-world/"
    }
  },
  {
    "key": "brazil",
    "slug": "idp-brazil-complete-guide",
    "name": "Brazil",
    "code": "BR",
    "region": "Americas",
    "drivingSide": "Right",
    "issuingBodies": [
      "Federal Executive Road-Traffic Authority (SENATRAN)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1968"
    ],
    "acceptedFormats": [
      "1968"
    ],
    "conventions": [
      "1968"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": []
  },
  {
    "key": "brunei",
    "slug": "idp-brunei-complete-guide",
    "name": "Brunei",
    "code": "BN",
    "region": "Asia",
    "drivingSide": "Left",
    "issuingBodies": [
      "Jabatan Pengangkutan Darat (JPD) — Land Transport Department, MTIC"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1949"
    ],
    "acceptedFormats": [
      "1949"
    ],
    "conventions": [
      "1949"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": [],
    "roadSource": {
      "label": "RAC: driving-side reference",
      "url": "https://www.rac.co.uk/drive/travel/advice/driving-on-the-left-or-right-across-the-world/"
    }
  },
  {
    "key": "bulgaria",
    "slug": "idp-bulgaria-complete-guide",
    "name": "Bulgaria",
    "code": "BG",
    "region": "Europe",
    "drivingSide": "Right",
    "issuingBodies": [
      "Union of Bulgarian Motorists (СБА)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1968"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1949",
      "1968"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": [],
    "roadSource": {
      "label": "RAC: driving-side reference",
      "url": "https://www.rac.co.uk/drive/travel/advice/driving-on-the-left-or-right-across-the-world/"
    }
  },
  {
    "key": "cambodia",
    "slug": "idp-cambodia-complete-guide",
    "name": "Cambodia",
    "code": "KH",
    "region": "Asia",
    "drivingSide": "Right",
    "issuingBodies": [
      "Ministry of Public Works and Transport (MPWT)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1949"
    ],
    "acceptedFormats": [
      "1949"
    ],
    "conventions": [
      "1949"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": []
  },
  {
    "key": "canada",
    "slug": "idp-canada-complete-guide",
    "name": "Canada",
    "code": "CA",
    "region": "Americas",
    "drivingSide": "Right",
    "issuingBodies": [
      "Canadian Automobile Association (CAA)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1949"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1949"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": []
  },
  {
    "key": "chile",
    "slug": "idp-chile-complete-guide",
    "name": "Chile",
    "code": "CL",
    "region": "Americas",
    "drivingSide": "Right",
    "issuingBodies": [
      "Automóvil Club de Chile (ACCHI)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1949"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1926",
      "1949",
      "1968"
    ],
    "conventionNote": "Signature and ratification differ; see the detailed country guide.",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": []
  },
  {
    "key": "china",
    "slug": "idp-china-complete-guide",
    "name": "China",
    "code": "CN",
    "region": "Asia",
    "drivingSide": "Right",
    "issuingBodies": [],
    "authorityNote": "No convention IDP issuing body is listed in the reviewed reference.",
    "issuedFormats": [],
    "acceptedFormats": [],
    "conventions": [],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "China requires a Chinese driving licence. An IDP alone does not establish driving entitlement.",
    "sources": [
      {
        "label": "GOV.UK: driving in China",
        "url": "https://www.gov.uk/foreign-travel-advice/china/safety-and-security"
      }
    ]
  },
  {
    "key": "colombia",
    "slug": "idp-colombia-complete-guide",
    "name": "Colombia",
    "code": "CO",
    "region": "Americas",
    "drivingSide": "Right",
    "issuingBodies": [
      "Automóvil Club de Colombia (ACC)"
    ],
    "authorityNote": "",
    "issuedFormats": [],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": []
  },
  {
    "key": "costa-rica",
    "slug": "idp-costa-rica-complete-guide",
    "name": "Costa Rica",
    "code": "CR",
    "region": "Americas",
    "drivingSide": "Right",
    "issuingBodies": [
      "Automóvil Club de Costa Rica (ACCR)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1949",
      "1968"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1926",
      "1968"
    ],
    "conventionNote": "Signature and ratification differ; see the detailed country guide.",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": []
  },
  {
    "key": "croatia",
    "slug": "idp-croatia-complete-guide",
    "name": "Croatia",
    "code": "HR",
    "region": "Europe",
    "drivingSide": "Right",
    "issuingBodies": [
      "Hrvatski autoklub (HAK)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1949",
      "1968"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1949",
      "1968"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": []
  },
  {
    "key": "cyprus",
    "slug": "idp-cyprus-complete-guide",
    "name": "Cyprus",
    "code": "CY",
    "region": "Europe",
    "drivingSide": "Left",
    "issuingBodies": [
      "Department of Road Transport, Ministry of Transport, Communications & Works"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1949"
    ],
    "acceptedFormats": [
      "1949"
    ],
    "conventions": [
      "1949"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": [],
    "roadSource": {
      "label": "RAC: driving-side reference",
      "url": "https://www.rac.co.uk/drive/travel/advice/driving-on-the-left-or-right-across-the-world/"
    }
  },
  {
    "key": "czech-republic",
    "slug": "idp-czech-republic-complete-guide",
    "name": "Czechia",
    "code": "CZ",
    "region": "Europe",
    "drivingSide": "Right",
    "issuingBodies": [
      "Municipal Authorities with Extended Competence (ORP)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1949",
      "1968"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1949",
      "1968"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": [],
    "roadSource": {
      "label": "RAC: driving-side reference",
      "url": "https://www.rac.co.uk/drive/travel/advice/driving-on-the-left-or-right-across-the-world/"
    }
  },
  {
    "key": "denmark",
    "slug": "idp-denmark-complete-guide",
    "name": "Denmark",
    "code": "DK",
    "region": "Europe",
    "drivingSide": "Right",
    "issuingBodies": [
      "Municipal Borgerservice (local citizen service centres)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1949",
      "1968"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1926",
      "1949",
      "1968"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": []
  },
  {
    "key": "dominican-republic",
    "slug": "idp-dominican-republic-complete-guide",
    "name": "Dominican Republic",
    "code": "DO",
    "region": "Americas",
    "drivingSide": "Right",
    "issuingBodies": [
      "Automóvil Club Dominicano (ACD)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1949",
      "1968"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1949"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": [],
    "roadSource": {
      "label": "RAC: driving-side reference",
      "url": "https://www.rac.co.uk/drive/travel/advice/driving-on-the-left-or-right-across-the-world/"
    }
  },
  {
    "key": "ecuador",
    "slug": "idp-ecuador-complete-guide",
    "name": "Ecuador",
    "code": "EC",
    "region": "Americas",
    "drivingSide": "Right",
    "issuingBodies": [
      "Agencia Nacional de Tránsito (ANT)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1949"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1949"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": [],
    "roadSource": {
      "label": "RAC: driving-side reference",
      "url": "https://www.rac.co.uk/drive/travel/advice/driving-on-the-left-or-right-across-the-world/"
    }
  },
  {
    "key": "egypt",
    "slug": "idp-egypt-complete-guide",
    "name": "Egypt",
    "code": "EG",
    "region": "Africa",
    "drivingSide": "Right",
    "issuingBodies": [
      "Automobile & Touring Club of Egypt (ATCE)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1968"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1949",
      "1968"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": []
  },
  {
    "key": "estonia",
    "slug": "idp-estonia-complete-guide",
    "name": "Estonia",
    "code": "EE",
    "region": "Europe",
    "drivingSide": "Right",
    "issuingBodies": [
      "Estonian Transport Administration (Transpordiamet)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1949",
      "1968"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1949",
      "1968"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": [
      {
        "label": "Transpordiamet: international driving permit",
        "url": "https://www.transpordiamet.ee/en/international-driving-permit"
      }
    ],
    "roadSource": {
      "label": "RAC: driving-side reference",
      "url": "https://www.rac.co.uk/drive/travel/advice/driving-on-the-left-or-right-across-the-world/"
    }
  },
  {
    "key": "faroe-islands",
    "slug": "idp-faroe-islands-complete-guide",
    "name": "Faroe Islands",
    "code": "FO",
    "region": "Europe",
    "drivingSide": "Right",
    "issuingBodies": [],
    "authorityNote": "Local licensing contact: Akstovan. This is not a confirmed IDP issuing-body listing.",
    "issuedFormats": null,
    "acceptedFormats": null,
    "conventions": [],
    "conventionNote": "",
    "nonResidents": null,
    "withoutLocalLicence": null,
    "reviewedAt": "2026-11-28",
    "visitorNote": "Akstovan is the local driving-licence authority. IDP issuing details need confirmation; EU and Nordic licence rules differ from other visitors.",
    "sources": [
      {
        "label": "Nordic cooperation: Faroese licensing authority",
        "url": "https://www.norden.org/en/info-norden/driving-licence-faroe-islands"
      }
    ]
  },
  {
    "key": "finland",
    "slug": "idp-finland-complete-guide",
    "name": "Finland",
    "code": "FI",
    "region": "Europe",
    "drivingSide": "Right",
    "issuingBodies": [
      "Autoliitto (Finnish Automobile and Touring Club)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1949",
      "1968"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1949",
      "1968"
    ],
    "conventionNote": "",
    "nonResidents": true,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": []
  },
  {
    "key": "france",
    "slug": "idp-france-complete-guide",
    "name": "France",
    "code": "FR",
    "region": "Europe",
    "drivingSide": "Right",
    "issuingBodies": [
      "France Titres (ANTS), Ministry of the Interior"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1968"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1926",
      "1949",
      "1968"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": [
      {
        "label": "Service Public: French-licence IDP applications",
        "url": "https://www.service-public.gouv.fr/particuliers/vosdroits/R50828"
      },
      {
        "label": "Service Public: short-stay foreign licences",
        "url": "https://www.service-public.gouv.fr/particuliers/vosdroits/F1459?lang=en"
      }
    ]
  },
  {
    "key": "georgia",
    "slug": "idp-georgia-complete-guide",
    "name": "Georgia",
    "code": "GE",
    "region": "Europe",
    "drivingSide": "Right",
    "issuingBodies": [
      "LEPL Service Agency of the Ministry of Internal Affairs of Georgia"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1949",
      "1968"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1949",
      "1968"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": []
  },
  {
    "key": "germany",
    "slug": "idp-germany-complete-guide",
    "name": "Germany",
    "code": "DE",
    "region": "Europe",
    "drivingSide": "Right",
    "issuingBodies": [
      "Local Driver’s Licensing Authorities (Fahrerlaubnisbehörde)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1926",
      "1968"
    ],
    "acceptedFormats": [
      "1926",
      "1949",
      "1968"
    ],
    "conventions": [
      "1926",
      "1968"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": true,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": []
  },
  {
    "key": "greece",
    "slug": "idp-greece-complete-guide",
    "name": "Greece",
    "code": "GR",
    "region": "Europe",
    "drivingSide": "Right",
    "issuingBodies": [
      "Hellenic Automobile and Touring Club (ΕΛΠΑ)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1949",
      "1968"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1949",
      "1968"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": []
  },
  {
    "key": "hong-kong",
    "slug": "idp-hong-kong-complete-guide",
    "name": "Hong Kong",
    "code": "HK",
    "region": "Asia",
    "drivingSide": "Left",
    "issuingBodies": [
      "Transport Department (TD)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1949"
    ],
    "acceptedFormats": [
      "1949"
    ],
    "conventions": [
      "1949"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": [
      {
        "label": "Hong Kong: IDP application guidance",
        "url": "https://www.1823.gov.hk/en/faq/how-to-apply-for-an-international-driving-permit-idp"
      }
    ],
    "roadSource": {
      "label": "Hong Kong Transport Department: road rules",
      "url": "https://www.td.gov.hk/en/road_safety/road_users_code/index/chapter_5_for_all_drivers/on_the_road_/index.html"
    }
  },
  {
    "key": "hungary",
    "slug": "idp-hungary-complete-guide",
    "name": "Hungary",
    "code": "HU",
    "region": "Europe",
    "drivingSide": "Right",
    "issuingBodies": [
      "District Offices’ “Kormányablak” and the Central Document Office / KEKKH"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1949",
      "1968"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1949",
      "1968"
    ],
    "conventionNote": "",
    "nonResidents": true,
    "withoutLocalLicence": true,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": []
  },
  {
    "key": "iceland",
    "slug": "idp-iceland-complete-guide",
    "name": "Iceland",
    "code": "IS",
    "region": "Europe",
    "drivingSide": "Right",
    "issuingBodies": [
      "Sýslumenn (District Commissioners)",
      "FÍB (Icelandic Automobile Association)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1949"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1949"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": []
  },
  {
    "key": "india",
    "slug": "idp-india-complete-guide",
    "name": "India",
    "code": "IN",
    "region": "Asia",
    "drivingSide": "Left",
    "issuingBodies": [
      "Regional / State Transport Offices (RTO / DTO)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1949"
    ],
    "acceptedFormats": [
      "1949"
    ],
    "conventions": [
      "1949"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": [
      {
        "label": "Parivahan: Indian-licence IDPs",
        "url": "https://mparivahan.parivahan.gov.in/mstatic/english/dl-info-international.html"
      }
    ]
  },
  {
    "key": "indonesia",
    "slug": "idp-indonesia-complete-guide",
    "name": "Indonesia",
    "code": "ID",
    "region": "Asia",
    "drivingSide": "Left",
    "issuingBodies": [
      "Korlantas Polri (Indonesian National Police Traffic Corps)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1968"
    ],
    "acceptedFormats": [
      "1968"
    ],
    "conventions": [
      "1968"
    ],
    "conventionNote": "Signature and ratification differ; see the detailed country guide.",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": [
      {
        "label": "Korlantas Polri: local IDP applications",
        "url": "https://siminternasional.korlantas.polri.go.id/"
      }
    ],
    "image": "/images/indonesia-guide.jpg"
  },
  {
    "key": "iran",
    "slug": "idp-iran-complete-guide",
    "name": "Iran",
    "code": "IR",
    "region": "Middle East",
    "drivingSide": "Right",
    "issuingBodies": [
      "Touring & Automobile Club of the Islamic Republic of Iran (TACI)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1949",
      "1968"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1968"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": [],
    "roadSource": {
      "label": "RAC: driving-side reference",
      "url": "https://www.rac.co.uk/drive/travel/advice/driving-on-the-left-or-right-across-the-world/"
    }
  },
  {
    "key": "iraq",
    "slug": "idp-iraq-complete-guide",
    "name": "Iraq",
    "code": "IQ",
    "region": "Middle East",
    "drivingSide": "Right",
    "issuingBodies": [
      "General Directorate of Traffic (Ministry of Interior)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1968"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1926",
      "1968"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": [],
    "roadSource": {
      "label": "RAC: driving-side reference",
      "url": "https://www.rac.co.uk/drive/travel/advice/driving-on-the-left-or-right-across-the-world/"
    }
  },
  {
    "key": "ireland",
    "slug": "idp-ireland-complete-guide",
    "name": "Ireland",
    "code": "IE",
    "region": "Europe",
    "drivingSide": "Left",
    "issuingBodies": [
      "AA Ireland (Automobile Association)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1926",
      "1949"
    ],
    "acceptedFormats": [
      "1926",
      "1949"
    ],
    "conventions": [
      "1926",
      "1949"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": true,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": []
  },
  {
    "key": "israel",
    "slug": "idp-israel-complete-guide",
    "name": "Israel",
    "code": "IL",
    "region": "Asia",
    "drivingSide": "Right",
    "issuingBodies": [
      "Ministry of Transport and Road Safety + A&T Club of Israel – MEMSI"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1968"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1949",
      "1968"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": []
  },
  {
    "key": "italy",
    "slug": "idp-italy-complete-guide",
    "name": "Italy",
    "code": "IT",
    "region": "Europe",
    "drivingSide": "Right",
    "issuingBodies": [
      "Motorizzazione Civile (Ministry of Infrastructure and Transport)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1949",
      "1968"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1949",
      "1968"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": []
  },
  {
    "key": "japan",
    "slug": "idp-japan-complete-guide",
    "name": "Japan",
    "code": "JP",
    "region": "Asia",
    "drivingSide": "Left",
    "issuingBodies": [
      "Prefectural Public Safety Commissions via Driver’s License / Testing Center"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1949"
    ],
    "acceptedFormats": [
      "1949"
    ],
    "conventions": [
      "1926",
      "1949"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "Japan requires a qualifying 1949-format IDP in its original paper form. A digital copy is not a substitute. Separate rules apply to designated foreign licences with a Japanese translation.",
    "sources": [
      {
        "label": "Tokyo Police: local IDP applications",
        "url": "https://www.keishicho.metro.tokyo.lg.jp/menkyo/menkyo/kokugai/kokugai01.html"
      },
      {
        "label": "Japan NPA: paper IDPs and vehicle categories",
        "url": "https://www.npa.go.jp/english/bureau/traffic/English20240112.pdf"
      }
    ],
    "image": "/images/japan-guide.jpg"
  },
  {
    "key": "jordan",
    "slug": "idp-jordan-complete-guide",
    "name": "Jordan",
    "code": "JO",
    "region": "Asia",
    "drivingSide": "Right",
    "issuingBodies": [
      "Royal Automobile Club of Jordan (RACJ)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1949"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1949"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": true,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": []
  },
  {
    "key": "kazakhstan",
    "slug": "idp-kazakhstan-complete-guide",
    "name": "Kazakhstan",
    "code": "KZ",
    "region": "Asia",
    "drivingSide": "Right",
    "issuingBodies": [],
    "authorityNote": "No convention IDP issuing body is listed in the reviewed reference.",
    "issuedFormats": [],
    "acceptedFormats": [
      "1968"
    ],
    "conventions": [
      "1968"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": [],
    "roadSource": {
      "label": "RAC: driving-side reference",
      "url": "https://www.rac.co.uk/drive/travel/advice/driving-on-the-left-or-right-across-the-world/"
    }
  },
  {
    "key": "kosovo",
    "slug": "idp-kosovo-complete-guide",
    "name": "Kosovo",
    "code": "XK",
    "region": "Europe",
    "drivingSide": "Right",
    "issuingBodies": [
      "Agency for Civil Registry (Agjencia për Regjistrim Civil, ARC)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1968"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": []
  },
  {
    "key": "kuwait",
    "slug": "idp-kuwait-complete-guide",
    "name": "Kuwait",
    "code": "KW",
    "region": "Asia",
    "drivingSide": "Right",
    "issuingBodies": [
      "Kuwait International Automobile Club (KIAC)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1968"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": []
  },
  {
    "key": "kyrgyzstan",
    "slug": "idp-kyrgyzstan-complete-guide",
    "name": "Kyrgyzstan",
    "code": "KG",
    "region": "Asia",
    "drivingSide": "Right",
    "issuingBodies": [
      "State Agency for Registration of Vehicles and Drivers"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1968"
    ],
    "acceptedFormats": [
      "1968"
    ],
    "conventions": [
      "1968"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": [],
    "roadSource": {
      "label": "RAC: driving-side reference",
      "url": "https://www.rac.co.uk/drive/travel/advice/driving-on-the-left-or-right-across-the-world/"
    }
  },
  {
    "key": "laos",
    "slug": "idp-laos-complete-guide",
    "name": "Laos",
    "code": "LA",
    "region": "Asia",
    "drivingSide": "Right",
    "issuingBodies": [
      "Department of Transport, Ministry of Public Works and Transport (MPWT)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1949"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1949"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": [],
    "roadSource": {
      "label": "RAC: driving-side reference",
      "url": "https://www.rac.co.uk/drive/travel/advice/driving-on-the-left-or-right-across-the-world/"
    }
  },
  {
    "key": "latvia",
    "slug": "idp-latvia-complete-guide",
    "name": "Latvia",
    "code": "LV",
    "region": "Europe",
    "drivingSide": "Right",
    "issuingBodies": [
      "CSDD (the state Road Traffic Safety Directorate)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1968"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1968"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": [],
    "roadSource": {
      "label": "RAC: driving-side reference",
      "url": "https://www.rac.co.uk/drive/travel/advice/driving-on-the-left-or-right-across-the-world/"
    }
  },
  {
    "key": "lebanon",
    "slug": "idp-lebanon-complete-guide",
    "name": "Lebanon",
    "code": "LB",
    "region": "Middle East",
    "drivingSide": "Right",
    "issuingBodies": [
      "Automobile et Touring Club du Liban (ATCL)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1949"
    ],
    "acceptedFormats": [
      "1949"
    ],
    "conventions": [
      "1949"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": true,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": [],
    "roadSource": {
      "label": "RAC: driving-side reference",
      "url": "https://www.rac.co.uk/drive/travel/advice/driving-on-the-left-or-right-across-the-world/"
    }
  },
  {
    "key": "liechtenstein",
    "slug": "idp-liechtenstein-complete-guide",
    "name": "Liechtenstein",
    "code": "LI",
    "region": "Europe",
    "drivingSide": "Right",
    "issuingBodies": [
      "Amt für Strassenverkehr (ASV; National Road Office)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1968"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1949",
      "1968"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": [],
    "roadSource": {
      "label": "RAC: driving-side reference",
      "url": "https://www.rac.co.uk/drive/travel/advice/driving-on-the-left-or-right-across-the-world/"
    }
  },
  {
    "key": "lithuania",
    "slug": "idp-lithuania-complete-guide",
    "name": "Lithuania",
    "code": "LT",
    "region": "Europe",
    "drivingSide": "Right",
    "issuingBodies": [
      "\"Regitra” State Enterprise (under the Ministry of Transport / Interior)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1949",
      "1968"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1968",
      "1949"
    ],
    "conventionNote": "Signature and ratification differ; see the detailed country guide.",
    "nonResidents": false,
    "withoutLocalLicence": true,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": [],
    "roadSource": {
      "label": "RAC: driving-side reference",
      "url": "https://www.rac.co.uk/drive/travel/advice/driving-on-the-left-or-right-across-the-world/"
    }
  },
  {
    "key": "luxembourg",
    "slug": "idp-luxembourg-complete-guide",
    "name": "Luxembourg",
    "code": "LU",
    "region": "Europe",
    "drivingSide": "Right",
    "issuingBodies": [
      "Automobile Club du Luxembourg (ACL)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1949",
      "1968"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1949",
      "1968"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": true,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": [],
    "roadSource": {
      "label": "RAC: driving-side reference",
      "url": "https://www.rac.co.uk/drive/travel/advice/driving-on-the-left-or-right-across-the-world/"
    }
  },
  {
    "key": "macau",
    "slug": "idp-macau-complete-guide",
    "name": "Macau",
    "code": "MO",
    "region": "Asia",
    "drivingSide": "Left",
    "issuingBodies": [
      "Macao Special Administrative Region Government Transport Bureau"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1949"
    ],
    "acceptedFormats": [
      "1949"
    ],
    "conventions": [
      "1949"
    ],
    "conventionNote": "",
    "nonResidents": true,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": []
  },
  {
    "key": "malaysia",
    "slug": "idp-malaysia-complete-guide",
    "name": "Malaysia",
    "code": "MY",
    "region": "Asia",
    "drivingSide": "Left",
    "issuingBodies": [
      "Jabatan Pengangkutan Jalan (JPJ)",
      "Persatuan Automobil Malaysia (AAM)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1949"
    ],
    "acceptedFormats": [
      "1949"
    ],
    "conventions": [
      "1949"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": []
  },
  {
    "key": "malta",
    "slug": "idp-malta-complete-guide",
    "name": "Malta",
    "code": "MT",
    "region": "Europe",
    "drivingSide": "Left",
    "issuingBodies": [
      "Transport Malta (Land Transport Directorate)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1949"
    ],
    "acceptedFormats": [
      "1949"
    ],
    "conventions": [
      "1949"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": true,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": [],
    "roadSource": {
      "label": "RAC: driving-side reference",
      "url": "https://www.rac.co.uk/drive/travel/advice/driving-on-the-left-or-right-across-the-world/"
    }
  },
  {
    "key": "mexico",
    "slug": "idp-mexico-complete-guide",
    "name": "Mexico",
    "code": "MX",
    "region": "Americas",
    "drivingSide": "Right",
    "issuingBodies": [
      "ANA Automóvil Club A.C. (Asociación Nacional Automovilística)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1949",
      "1968"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1968"
    ],
    "conventionNote": "Signature and ratification differ; see the detailed country guide.",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": []
  },
  {
    "key": "moldova",
    "slug": "idp-moldova-complete-guide",
    "name": "Moldova",
    "code": "MD",
    "region": "Europe",
    "drivingSide": "Right",
    "issuingBodies": [
      "Public Services Agency (ASP)",
      "Automobil Club din Moldova (ACM)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1968"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1968"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": [],
    "roadSource": {
      "label": "RAC: driving-side reference",
      "url": "https://www.rac.co.uk/drive/travel/advice/driving-on-the-left-or-right-across-the-world/"
    }
  },
  {
    "key": "monaco",
    "slug": "idp-monaco-complete-guide",
    "name": "Monaco",
    "code": "MC",
    "region": "Europe",
    "drivingSide": "Right",
    "issuingBodies": [
      "Service des Titres de Circulation (STC)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1968"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1968"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": [],
    "roadSource": {
      "label": "RAC: driving-side reference",
      "url": "https://www.rac.co.uk/drive/travel/advice/driving-on-the-left-or-right-across-the-world/"
    }
  },
  {
    "key": "mongolia",
    "slug": "idp-mongolia-complete-guide",
    "name": "Mongolia",
    "code": "MN",
    "region": "Asia",
    "drivingSide": "Right",
    "issuingBodies": [
      "The General Police Department’s Permit & Service Center"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1968"
    ],
    "acceptedFormats": [
      "1968"
    ],
    "conventions": [
      "1968"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": [],
    "roadSource": {
      "label": "RAC: driving-side reference",
      "url": "https://www.rac.co.uk/drive/travel/advice/driving-on-the-left-or-right-across-the-world/"
    }
  },
  {
    "key": "montenegro",
    "slug": "idp-montenegro-complete-guide",
    "name": "Montenegro",
    "code": "ME",
    "region": "Europe",
    "drivingSide": "Right",
    "issuingBodies": [
      "Ministry of Interior (Ministarstvo unutrašnjih poslova – MUP)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1968"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1968"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": [],
    "roadSource": {
      "label": "RAC: driving-side reference",
      "url": "https://www.rac.co.uk/drive/travel/advice/driving-on-the-left-or-right-across-the-world/"
    }
  },
  {
    "key": "morocco",
    "slug": "idp-morocco-complete-guide",
    "name": "Morocco",
    "code": "MA",
    "region": "Africa",
    "drivingSide": "Right",
    "issuingBodies": [
      "Touring Club du Maroc (TCM)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1968"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1949",
      "1968"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": []
  },
  {
    "key": "myanmar",
    "slug": "idp-myanmar-complete-guide",
    "name": "Myanmar",
    "code": "MM",
    "region": "Asia",
    "drivingSide": "Right",
    "issuingBodies": [
      "Road Transport Administration Department (RTAD)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1968"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1968"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": [],
    "roadSource": {
      "label": "RAC: driving-side reference",
      "url": "https://www.rac.co.uk/drive/travel/advice/driving-on-the-left-or-right-across-the-world/"
    }
  },
  {
    "key": "nepal",
    "slug": "idp-nepal-complete-guide",
    "name": "Nepal",
    "code": "NP",
    "region": "Asia",
    "drivingSide": "Left",
    "issuingBodies": [],
    "authorityNote": "A current IDP issuing body has not been confirmed in the reviewed reference.",
    "issuedFormats": [
      "1949"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": [
      {
        "label": "Nepal Police: driving-licence guidance",
        "url": "https://www.nepalpolice.gov.np/ne/public-services/general-police-services/11"
      }
    ]
  },
  {
    "key": "netherlands",
    "slug": "idp-netherlands-complete-guide",
    "name": "Netherlands",
    "code": "NL",
    "region": "Europe",
    "drivingSide": "Right",
    "issuingBodies": [
      "Royal Dutch Touring Club (ANWB)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1926",
      "1949",
      "1968"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1949",
      "1968"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": true,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": [
      {
        "label": "NetherlandsWorldwide: Dutch-licence IDPs",
        "url": "https://www.netherlandsworldwide.nl/driving-licence-abroad/international-driving-licence"
      }
    ]
  },
  {
    "key": "new-zealand",
    "slug": "idp-new-zealand-complete-guide",
    "name": "New Zealand",
    "code": "NZ",
    "region": "Oceania",
    "drivingSide": "Left",
    "issuingBodies": [
      "New Zealand Automobile Association (AA)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1949"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1949"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": []
  },
  {
    "key": "north-korea",
    "slug": "idp-north-korea-complete-guide",
    "name": "North Korea",
    "code": "KP",
    "region": "Asia",
    "drivingSide": "Right",
    "issuingBodies": [],
    "authorityNote": "No convention IDP issuing body is listed in the reviewed reference.",
    "issuedFormats": [],
    "acceptedFormats": [],
    "conventions": [],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": [],
    "roadSource": {
      "label": "RAC: driving-side reference",
      "url": "https://www.rac.co.uk/drive/travel/advice/driving-on-the-left-or-right-across-the-world/"
    }
  },
  {
    "key": "north-macedonia",
    "slug": "idp-north-macedonia-complete-guide",
    "name": "North Macedonia",
    "code": "MK",
    "region": "Europe",
    "drivingSide": "Right",
    "issuingBodies": [
      "Auto-Moto Sojuz na Makedonija (AMSM)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1968"
    ],
    "acceptedFormats": [
      "1968"
    ],
    "conventions": [
      "1968"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": [],
    "roadSource": {
      "label": "RAC: driving-side reference",
      "url": "https://www.rac.co.uk/drive/travel/advice/driving-on-the-left-or-right-across-the-world/"
    }
  },
  {
    "key": "norway",
    "slug": "idp-norway-complete-guide",
    "name": "Norway",
    "code": "NO",
    "region": "Europe",
    "drivingSide": "Right",
    "issuingBodies": [
      "NAF – Norges Automobilforbund",
      "KNA – Kongelig Norsk Automobilklub",
      "MA – Rusfri Trafikk"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1949",
      "1968"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1926",
      "1949",
      "1968"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": true,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": []
  },
  {
    "key": "oman",
    "slug": "idp-oman-complete-guide",
    "name": "Oman",
    "code": "OM",
    "region": "Asia",
    "drivingSide": "Right",
    "issuingBodies": [
      "Oman Automobile Association (OAA)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1968"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1968"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": []
  },
  {
    "key": "pakistan",
    "slug": "idp-pakistan-complete-guide",
    "name": "Pakistan",
    "code": "PK",
    "region": "Asia",
    "drivingSide": "Left",
    "issuingBodies": [
      "Provincial/Territorial Traffic-Licensing Authorities (police/licensing branches)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1968"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1968"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": []
  },
  {
    "key": "palestine",
    "slug": "idp-palestine-complete-guide",
    "name": "Palestine (State of)",
    "code": "PS",
    "region": "Middle East",
    "drivingSide": "Right",
    "issuingBodies": [
      "Palestinian Automobile Club"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1968"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1968"
    ],
    "conventionNote": "",
    "nonResidents": true,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": [],
    "roadSource": {
      "label": "RAC: driving-side reference",
      "url": "https://www.rac.co.uk/drive/travel/advice/driving-on-the-left-or-right-across-the-world/"
    }
  },
  {
    "key": "panama",
    "slug": "idp-panama-complete-guide",
    "name": "Panama",
    "code": "PA",
    "region": "Americas",
    "drivingSide": "Right",
    "issuingBodies": [
      "Asociación Automovilística de Touring y Deportes de Panamá (ASAI)",
      "Automóvil Club de Panamá"
    ],
    "authorityNote": "",
    "issuedFormats": [],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": [],
    "roadSource": {
      "label": "RAC: driving-side reference",
      "url": "https://www.rac.co.uk/drive/travel/advice/driving-on-the-left-or-right-across-the-world/"
    }
  },
  {
    "key": "peru",
    "slug": "idp-peru-complete-guide",
    "name": "Peru",
    "code": "PE",
    "region": "Americas",
    "drivingSide": "Right",
    "issuingBodies": [
      "Touring y Automóvil Club del Perú (TACP)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1949"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1949"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": []
  },
  {
    "key": "philippines",
    "slug": "idp-philippines-complete-guide",
    "name": "Philippines",
    "code": "PH",
    "region": "Asia",
    "drivingSide": "Right",
    "issuingBodies": [
      "Automobile Association Philippines (AAP)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1949",
      "1968"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1949",
      "1968"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": [
      {
        "label": "AAP: Philippine International Driving Permit",
        "url": "https://www.aap.org.ph/services/international-driving-permit/"
      }
    ]
  },
  {
    "key": "poland",
    "slug": "idp-poland-complete-guide",
    "name": "Poland",
    "code": "PL",
    "region": "Europe",
    "drivingSide": "Right",
    "issuingBodies": [
      "County Authorities (the starosta — i.e., county office / city with county rights)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1949",
      "1968"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1926",
      "1968"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": []
  },
  {
    "key": "portugal",
    "slug": "idp-portugal-complete-guide",
    "name": "Portugal",
    "code": "PT",
    "region": "Europe",
    "drivingSide": "Right",
    "issuingBodies": [
      "IMT (Instituto da Mobilidade e dos Transportes)",
      "Automóvel Club de Portugal (ACP)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1949",
      "1968"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1949",
      "1968"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": true,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": []
  },
  {
    "key": "qatar",
    "slug": "idp-qatar-complete-guide",
    "name": "Qatar",
    "code": "QA",
    "region": "Asia",
    "drivingSide": "Right",
    "issuingBodies": [
      "Qatar Automobile & Touring Club (QATC)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1968"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1968"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": []
  },
  {
    "key": "romania",
    "slug": "idp-romania-complete-guide",
    "name": "Romania",
    "code": "RO",
    "region": "Europe",
    "drivingSide": "Right",
    "issuingBodies": [
      "DGPCI, MAI + Automobil Clubul Român (ACR)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1949",
      "1968"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1949",
      "1968"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": []
  },
  {
    "key": "russia",
    "slug": "idp-russia-complete-guide",
    "name": "Russia",
    "code": "RU",
    "region": "Europe",
    "drivingSide": "Right",
    "issuingBodies": [
      "Ministry of Internal Affairs (МВД) via the State Traffic Safety Inspectorate (ГИБДД)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1968"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1949",
      "1968"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": []
  },
  {
    "key": "san-marino",
    "slug": "idp-san-marino-complete-guide",
    "name": "San Marino",
    "code": "SM",
    "region": "Europe",
    "drivingSide": "Right",
    "issuingBodies": [
      "Ufficio Registro Automobili e Trasporti under the Department of Economy & Finance"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1949",
      "1968"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1949",
      "1968"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": [],
    "roadSource": {
      "label": "RAC: driving-side reference",
      "url": "https://www.rac.co.uk/drive/travel/advice/driving-on-the-left-or-right-across-the-world/"
    }
  },
  {
    "key": "saudi-arabia",
    "slug": "idp-saudi-arabia-complete-guide",
    "name": "Saudi Arabia",
    "code": "SA",
    "region": "Asia",
    "drivingSide": "Right",
    "issuingBodies": [
      "Saudi Automobile & Touring Association",
      "Middle East Automobile & Tourism Club"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1968"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1968"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": []
  },
  {
    "key": "serbia",
    "slug": "idp-serbia-complete-guide",
    "name": "Serbia",
    "code": "RS",
    "region": "Europe",
    "drivingSide": "Right",
    "issuingBodies": [
      "Auto-Moto Association of Serbia (AMSS)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1968"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1949",
      "1968"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": []
  },
  {
    "key": "singapore",
    "slug": "idp-singapore-complete-guide",
    "name": "Singapore",
    "code": "SG",
    "region": "Asia",
    "drivingSide": "Left",
    "issuingBodies": [
      "Automobile Association of Singapore (AA Singapore)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1949"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1949"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": []
  },
  {
    "key": "slovakia",
    "slug": "idp-slovakia-complete-guide",
    "name": "Slovakia",
    "code": "SK",
    "region": "Europe",
    "drivingSide": "Right",
    "issuingBodies": [
      "District Police Directorate under the Ministry of Interior"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1949",
      "1968"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1949",
      "1968"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": [],
    "roadSource": {
      "label": "RAC: driving-side reference",
      "url": "https://www.rac.co.uk/drive/travel/advice/driving-on-the-left-or-right-across-the-world/"
    }
  },
  {
    "key": "slovenia",
    "slug": "idp-slovenia-complete-guide",
    "name": "Slovenia",
    "code": "SI",
    "region": "Europe",
    "drivingSide": "Right",
    "issuingBodies": [
      "Automobile and Motorcycle Association of Slovenia (AMZS)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1949",
      "1968"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1949",
      "1968"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": [],
    "roadSource": {
      "label": "RAC: driving-side reference",
      "url": "https://www.rac.co.uk/drive/travel/advice/driving-on-the-left-or-right-across-the-world/"
    }
  },
  {
    "key": "south-africa",
    "slug": "idp-south-africa-complete-guide",
    "name": "South Africa",
    "code": "ZA",
    "region": "Africa",
    "drivingSide": "Left",
    "issuingBodies": [
      "Automobile Association of South Africa (AASA / AA South Africa)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1949",
      "1968"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1949",
      "1968"
    ],
    "conventionNote": "",
    "nonResidents": true,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": []
  },
  {
    "key": "south-korea",
    "slug": "idp-south-korea-complete-guide",
    "name": "South Korea",
    "code": "KR",
    "region": "Asia",
    "drivingSide": "Right",
    "issuingBodies": [
      "Korea Road Traffic Authority (KoROAD)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1949"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1949",
      "1968"
    ],
    "conventionNote": "Signature and ratification differ; see the detailed country guide.",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": []
  },
  {
    "key": "spain",
    "slug": "idp-spain-complete-guide",
    "name": "Spain",
    "code": "ES",
    "region": "Europe",
    "drivingSide": "Right",
    "issuingBodies": [
      "Dirección General de Tráfico (DGT)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1949"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1926",
      "1949",
      "1968"
    ],
    "conventionNote": "Signature and ratification differ; see the detailed country guide.",
    "nonResidents": false,
    "withoutLocalLicence": true,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": []
  },
  {
    "key": "sri-lanka",
    "slug": "idp-sri-lanka-complete-guide",
    "name": "Sri Lanka",
    "code": "LK",
    "region": "Asia",
    "drivingSide": "Left",
    "issuingBodies": [
      "Automobile Association of Ceylon (AAC)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1968"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1949"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": []
  },
  {
    "key": "sweden",
    "slug": "idp-sweden-complete-guide",
    "name": "Sweden",
    "code": "SE",
    "region": "Europe",
    "drivingSide": "Right",
    "issuingBodies": [
      "Kungliga Automobil Klubben (KAK)",
      "Riksförbundet M Sverige (M)",
      "Motorförarnas Helnykterhetsförbund (MHF)",
      "Caravan Club (CC)",
      "OK Förlag (OK)",
      "Sveriges MotorCyklister (SMC)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1949",
      "1968"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1949",
      "1968"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": []
  },
  {
    "key": "switzerland",
    "slug": "idp-switzerland-complete-guide",
    "name": "Switzerland",
    "code": "CH",
    "region": "Europe",
    "drivingSide": "Right",
    "issuingBodies": [
      "Cantonal Road Traffic Offices",
      "ACS",
      "TCS"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1968"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1968",
      "1949"
    ],
    "conventionNote": "Signature and ratification differ; see the detailed country guide.",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": []
  },
  {
    "key": "syria",
    "slug": "idp-syria-complete-guide",
    "name": "Syrian Arab Republic",
    "code": "SY",
    "region": "Middle East",
    "drivingSide": "Right",
    "issuingBodies": [
      "Syrian Automobile Club (SAC)",
      "Syrian Automobile and Touring Club"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1949"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1949"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": [],
    "roadSource": {
      "label": "RAC: driving-side reference",
      "url": "https://www.rac.co.uk/drive/travel/advice/driving-on-the-left-or-right-across-the-world/"
    }
  },
  {
    "key": "taiwan",
    "slug": "idp-taiwan-complete-guide",
    "name": "Taiwan",
    "code": "TW",
    "region": "Asia",
    "drivingSide": "Right",
    "issuingBodies": [
      "Local Motor Vehicle Offices / branch offices, Highway Bureau"
    ],
    "authorityNote": "",
    "issuedFormats": null,
    "acceptedFormats": null,
    "conventions": [],
    "conventionNote": "",
    "nonResidents": null,
    "withoutLocalLicence": null,
    "reviewedAt": "2026-11-28",
    "visitorNote": "Recognition is subject to reciprocity and length of stay. Visitors staying more than 30 days should check IDP registration with the Motor Vehicle Office.",
    "sources": [
      {
        "label": "Taiwan Highway Bureau: local IDP applications",
        "url": "https://www.thb.gov.tw/en/cp.aspx?n=631"
      },
      {
        "label": "Taipei Motor Vehicles Office: visiting with an IDP",
        "url": "https://tpcmv.thb.gov.tw/en/cp.aspx?n=10288"
      }
    ]
  },
  {
    "key": "tajikistan",
    "slug": "idp-tajikistan-complete-guide",
    "name": "Tajikistan",
    "code": "TJ",
    "region": "Asia",
    "drivingSide": "Right",
    "issuingBodies": [
      "State Traffic Police (ГАИ) under the Ministry of Internal Affairs (MVD)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1968"
    ],
    "acceptedFormats": [
      "1968"
    ],
    "conventions": [
      "1968"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": [],
    "roadSource": {
      "label": "RAC: driving-side reference",
      "url": "https://www.rac.co.uk/drive/travel/advice/driving-on-the-left-or-right-across-the-world/"
    }
  },
  {
    "key": "thailand",
    "slug": "idp-thailand-complete-guide",
    "name": "Thailand",
    "code": "TH",
    "region": "Asia",
    "drivingSide": "Left",
    "issuingBodies": [
      "Department of Land Transport (DLT), Ministry of Transport"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1949",
      "1968"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1949",
      "1968"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": [
      {
        "label": "Thailand DLT: foreign-vehicle driving documents",
        "url": "https://fvp.dlt.go.th/Manual2"
      }
    ],
    "image": "/images/thailand-guide.jpg"
  },
  {
    "key": "timor-leste",
    "slug": "idp-timor-leste-complete-guide",
    "name": "Timor-Leste",
    "code": "TL",
    "region": "Asia",
    "drivingSide": "Left",
    "issuingBodies": [],
    "authorityNote": "A current IDP issuing body has not been confirmed in the reviewed reference.",
    "issuedFormats": null,
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": [],
    "roadSource": {
      "label": "RAC: driving-side reference",
      "url": "https://www.rac.co.uk/drive/travel/advice/driving-on-the-left-or-right-across-the-world/"
    }
  },
  {
    "key": "tunisia",
    "slug": "idp-tunisia-complete-guide",
    "name": "Tunisia",
    "code": "TN",
    "region": "Africa",
    "drivingSide": "Right",
    "issuingBodies": [
      "National Automobile Club de Tunisie",
      "Association Touring Club de Tunisie"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1968"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1968"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": true,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": [],
    "roadSource": {
      "label": "RAC: driving-side reference",
      "url": "https://www.rac.co.uk/drive/travel/advice/driving-on-the-left-or-right-across-the-world/"
    }
  },
  {
    "key": "turkey",
    "slug": "idp-turkey-complete-guide",
    "name": "Turkey",
    "code": "TR",
    "region": "Europe",
    "drivingSide": "Right",
    "issuingBodies": [
      "Türkiye Turing ve Otomobil Kurumu (Türkiye Turing ve Otomobil Kurumu – “TURİNG”)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1949",
      "1968"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1949",
      "1968"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": []
  },
  {
    "key": "turkmenistan",
    "slug": "idp-turkmenistan-complete-guide",
    "name": "Turkmenistan",
    "code": "TM",
    "region": "Asia",
    "drivingSide": "Right",
    "issuingBodies": [],
    "authorityNote": "No convention IDP issuing body is listed in the reviewed reference.",
    "issuedFormats": [],
    "acceptedFormats": [
      "1968"
    ],
    "conventions": [
      "1968"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": [],
    "roadSource": {
      "label": "RAC: driving-side reference",
      "url": "https://www.rac.co.uk/drive/travel/advice/driving-on-the-left-or-right-across-the-world/"
    }
  },
  {
    "key": "uae",
    "slug": "idp-uae-complete-guide",
    "name": "United Arab Emirates",
    "code": "AE",
    "region": "Asia",
    "drivingSide": "Right",
    "issuingBodies": [
      "Automobile & Touring Club of the UAE (ATCUAE)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1949",
      "1968"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1949",
      "1968"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": [],
    "image": "/images/uae-guide.jpg"
  },
  {
    "key": "uk",
    "slug": "idp-uk-complete-guide",
    "name": "United Kingdom",
    "code": "GB",
    "region": "Europe",
    "drivingSide": "Left",
    "issuingBodies": [
      "Driver and Vehicle Licensing Agency (DVLA), through participating PayPoint retailers"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1926",
      "1949",
      "1968"
    ],
    "acceptedFormats": [
      "1926",
      "1949",
      "1968"
    ],
    "conventions": [
      "1926",
      "1949",
      "1968"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": [
      {
        "label": "GOV.UK: UK-licence IDPs",
        "url": "https://www.gov.uk/driving-abroad/get-an-idp"
      }
    ]
  },
  {
    "key": "ukraine",
    "slug": "idp-ukraine-complete-guide",
    "name": "Ukraine",
    "code": "UA",
    "region": "Europe",
    "drivingSide": "Right",
    "issuingBodies": [
      "Territorial Service Centers of the Ministry of Internal Affairs (МВС)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1968"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1968"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": []
  },
  {
    "key": "usa",
    "slug": "idp-usa-complete-guide",
    "name": "United States",
    "code": "US",
    "region": "Americas",
    "drivingSide": "Right",
    "issuingBodies": [
      "American Automobile Association (AAA)",
      "American Automobile Touring Alliance (AATA)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1949"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1949"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": [
      {
        "label": "USAGov: U.S.-licence IDPs",
        "url": "https://www.usa.gov/international-drivers-license"
      }
    ]
  },
  {
    "key": "uzbekistan",
    "slug": "idp-uzbekistan-complete-guide",
    "name": "Uzbekistan",
    "code": "UZ",
    "region": "Asia",
    "drivingSide": "Right",
    "issuingBodies": [],
    "authorityNote": "A current IDP issuing body has not been confirmed in the reviewed reference.",
    "issuedFormats": [
      "1968"
    ],
    "acceptedFormats": [
      "1968"
    ],
    "conventions": [
      "1968"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": true,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": [
      {
        "label": "Uzbekistan: foreign driving licences",
        "url": "https://gov.uz/ru/advice/616/document/2507"
      }
    ],
    "roadSource": {
      "label": "RAC: driving-side reference",
      "url": "https://www.rac.co.uk/drive/travel/advice/driving-on-the-left-or-right-across-the-world/"
    }
  },
  {
    "key": "vatican-city",
    "slug": "idp-vatican-city-complete-guide",
    "name": "Vatican City",
    "code": "VA",
    "region": "Europe",
    "drivingSide": "Confirm locally",
    "issuingBodies": [
      "Registro Veicoli Vaticani under the Governatorato (by the Secretary-General)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1968"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1968"
    ],
    "conventionNote": "Signature and ratification differ; see the detailed country guide.",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": []
  },
  {
    "key": "venezuela",
    "slug": "idp-venezuela-complete-guide",
    "name": "Venezuela",
    "code": "VE",
    "region": "Americas",
    "drivingSide": "Right",
    "issuingBodies": [
      "Touring y Automóvil Club de Venezuela (TACV)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1949"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1949",
      "1968"
    ],
    "conventionNote": "Signature and ratification differ; see the detailed country guide.",
    "nonResidents": false,
    "withoutLocalLicence": false,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": [],
    "roadSource": {
      "label": "RAC: driving-side reference",
      "url": "https://www.rac.co.uk/drive/travel/advice/driving-on-the-left-or-right-across-the-world/"
    }
  },
  {
    "key": "vietnam",
    "slug": "idp-vietnam-complete-guide",
    "name": "Vietnam",
    "code": "VN",
    "region": "Asia",
    "drivingSide": "Right",
    "issuingBodies": [
      "Vietnam Road Administration",
      "Provincial Departments of Transport"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1968"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [
      "1949",
      "1968"
    ],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": true,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": []
  },
  {
    "key": "yemen",
    "slug": "idp-yemen-complete-guide",
    "name": "Yemen",
    "code": "YE",
    "region": "Middle East",
    "drivingSide": "Right",
    "issuingBodies": [
      "Yemen Club for Touring & Automobile (YCTA)"
    ],
    "authorityNote": "",
    "issuedFormats": [
      "1949"
    ],
    "acceptedFormats": [
      "1949",
      "1968"
    ],
    "conventions": [],
    "conventionNote": "",
    "nonResidents": false,
    "withoutLocalLicence": true,
    "reviewedAt": "2026-11-28",
    "visitorNote": "",
    "sources": [],
    "roadSource": {
      "label": "RAC: driving-side reference",
      "url": "https://www.rac.co.uk/drive/travel/advice/driving-on-the-left-or-right-across-the-world/"
    }
  }
];
export function getCountryProfile(value: string): CountryProfile | undefined {
  const raw=value.trim().toLowerCase().replace(/^\//,'').replace(/^idp-/,'').replace(/-complete-guide$/,'').replace(/-international-driving-permit$/,'').replace(/\s+/g,'-');
  const aliases:Record<string,string>={'united-states':'usa','united-states-of-america':'usa','united-kingdom':'uk','united-arab-emirates':'uae','viet-nam':'vietnam','korea-republic-of':'south-korea','republic-of-korea':'south-korea','hong-kong-sar':'hong-kong','macao':'macau','czechia':'czech-republic','russian-federation':'russia'};
  const key=aliases[raw]||raw;
  return COUNTRY_PROFILES.find(p=>p.key===key||p.slug===value||p.name.toLowerCase()===value.toLowerCase());
}
export function formatYears(values: string[] | null) { return values===null?'Confirm locally':values.length?values.join(' + '):'Not issued / recognised'; }
export function authorityName(profile: CountryProfile) { return profile.issuingBodies.length?profile.issuingBodies.join(' / '):profile.authorityNote; }
export function eligibleLabel(value: boolean | null) { return value===true?'Yes':value===false?'No':'Confirm locally'; }
export type CountryPlan = { saved: string[]; compare: string[]; checklists: Record<string,string[]> };
export const EMPTY_PLAN: CountryPlan = { saved: [], compare: [], checklists: {} };
export function readCountryPlan(value: unknown): CountryPlan {
  if(!value||typeof value!=='object')return EMPTY_PLAN;
  const v=value as Record<string,unknown>; const keys=new Set(COUNTRY_PROFILES.map(p=>p.key));
  const valid=(x:unknown,max:number)=>Array.isArray(x)?Array.from(new Set(x.filter((s):s is string=>typeof s==='string'&&keys.has(s)))).slice(0,max):[];
  const checklists:Record<string,string[]>={};
  if(v.checklists&&typeof v.checklists==='object'&&!Array.isArray(v.checklists))for(const [key,items]of Object.entries(v.checklists)){if(keys.has(key)&&Array.isArray(items))checklists[key]=Array.from(new Set(items.filter((x):x is string=>typeof x==='string'&&['licence','permit','vehicle','rental','insurance'].includes(x))));}
  return {saved:valid(v.saved,200),compare:valid(v.compare,3),checklists};
}
