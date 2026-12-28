# CIN and LLPIN validation research

Reviewed 28 December 2026. These rules describe the [browser decoder](architecture.md). A valid format does not establish registration, current status or ownership. Examples below test decoding, including historical numbers.

## Read a CIN from left to right

The [2024–25 Annual Survey of Industries manual, §3.3.3](https://mahaces.maharashtra.gov.in/files/survey/ASI%20Manual%202024-25.pdf#page=25) describes six fields in 21 characters. Positions below start at 1.

| Position | Example | Check | Meaning |
| --- | --- | --- | --- |
| 1 | L | L or U | Listed or unlisted, respectively |
| 2–6 | 17110 | Five ASCII digits | Industry code. Check width without requiring a current NIC match |
| 7–8 | MH | Two ASCII letters, then look up code | Maharashtra |
| 9–12 | 1973 | Four ASCII digits | Incorporation year |
| 13–15 | PLC | Three ASCII letters, then look up code | Public limited company |
| 16–21 | 019786 | Six ASCII digits | Registrar’s number. Preserve leading zeroes |

The full example is `L17110MH1973PLC019786`. Derive listing status only from the first character. An unlisted public company is possible. Do not infer a current registered address from an old CIN. [FileSure documents changes to identifiers](https://www.filesure.in/api-platform/data).

## Company types

The ASI manual lists the first eleven codes below. [MCA’s OPC guide](https://mca.gov.in/content/dam/mca/pdf/mca-services/company-e-filing/incorporation-change-services/Incorporating%20a%20One%20Person%20Company%20OPC%20in%20India.pdf#page=2) and [OPC records](https://www.zaubacorp.com/companies-list/companytype-OPC/p-40-company.html) support the additional OPC category.

| Code | Suggested label |
| --- | --- |
| PLC | Public limited company |
| PTC | Private limited company |
| GOI | Union government company |
| SGC | State government company |
| NPL | Not-for-profit company |
| FTC | Private limited company with foreign parent |
| FLC | Public limited company with foreign parent |
| GAP | Public guarantee or association company |
| GAT | Private guarantee or association company |
| ULL | Public company with unlimited liability |
| ULT | Private company with unlimited liability |
| OPC | One-person company |

**FLC caution.** The [FIU reporting manual](https://fiuindia.gov.in/pdfs/quicklinks/User_Manual_Reports_FINGate_Portal.pdf#page=70) gives a financial-leasing interpretation. The newer ASI classification and [Tenneco’s public record](https://www.zaubacorp.com/TENNECO-CLEAN-AIR-INDIA-LIMITED-L29308TN2018FLC126510) support the foreign-company interpretation. Prefer the latter as a code label. Do not claim to have verified the current parent.

## State and territory codes

The tables cover [India’s 28 states and 8 union territories](https://www.eci.gov.in/faq/1/6?hl=en-US) with 43 distinct codes observed in published company records. Each link points to a ZaubaCorp record or directory listing. Directory pages change, so the CIN itself is included for cross-checking. These examples establish usage. They do not establish a complete official MCA allowlist or current registration.

### States

| State or union territory | Observed codes | Example CINs in code order, linked to records |
| --- | --- | --- |
| Andhra Pradesh | AP | [`U22110AP2012PTC082846`](https://www.zaubacorp.com/companies-list/state-ANDHRA%20PRADESH/companytype-PTC/status-Active-company.html) |
| Arunachal Pradesh | AR | [`U22121AR1990PTC003492`](https://www.zaubacorp.com/companies-list/state-ARUNACHAL%20PRADESH/companytype-PTC/status-Active-company.html) |
| Assam | AS | [`U22120AS2011PTC010719`](https://www.zaubacorp.com/companies-list/nic-listed-/state-ASSAM/companytype-PTC/listed-Unlisted/status-Active-company.html) |
| Bihar | BR | [`U22130BR2011PTC017014`](https://www.zaubacorp.com/companies-list/state-BIHAR/companytype-PTC/status-Active-company.html) |
| Chhattisgarh | CT | [`U45201CT2010PTC021633`](https://www.zaubacorp.com/companies-list/state-CHATTISGARH/companytype-PTC/status-Active/roc-ROC%20Chhattisgarh-company.html) |
| Goa | GA | [`U22110GA1991PTC001179`](https://www.zaubacorp.com/companies-list/state-GOA-company.html) |
| Gujarat | GJ | [`U22109GJ1994PTC021211`](https://www.zaubacorp.com/companies-list/state-GUJARAT/companytype-PTC/status-Active-company.html) |
| Haryana | HR | [`U22110HR1996PTC033427`](https://www.zaubacorp.com/companies-list/state-HARYANA-company.html) |
| Himachal Pradesh | HP | [`U22201HP2025PTC012105`](https://www.zaubacorp.com/companies-list/state-HIMACHAL%20PRADESH/companytype-PTC/status-Active-company.html) |
| Jharkhand | JH | [`U22200JH2013PTC001298`](https://www.zaubacorp.com/companies-list/state-JHARKHAND/companytype-PTC/status-Active/paidupcapital-C-company.html) |
| Karnataka | KA | [`U22119KA2025PTC201785`](https://www.zaubacorp.com/companies-list/state-KARNATAKA/companytype-PTC/status-Active-company.html) |
| Kerala | KL | [`U22110KL2011PTC097305`](https://www.zaubacorp.com/companies-list/state-KERALA-company.html) |
| Madhya Pradesh | MP | [`U22100MP2013PTC031211`](https://www.zaubacorp.com/companies-list/state-MADHYA%20PRADESH/companytype-PTC/status-Active-company.html) |
| Maharashtra | MH, PN, ME | [`U19121MH2017PTC291927`](https://www.zaubacorp.com/companies-list/state-MAHARASHTRA/companytype-PTC/status-Active/roc-RoC-Mumbai-company.html) · [`U33200PN2023OPC224469`](https://www.zaubacorp.com/companies-list/city-PUNE/state-MAHARASHTRA/pincode-411015/companytype-OPC/age-B/roc-ROC%20Pune-company.html) · [`U22193ME2026PTC474591`](https://www.zaubacorp.com/RYDME-PRIVATE-LIMITED-U22193ME2026PTC474591) |
| Manipur | MN | [`U22190MN2016PTC013470`](https://www.zaubacorp.com/companies-list/state-MANIPUR/companytype-PTC/status-Active-company.html) |
| Meghalaya | ML | [`U20232ML2013PTC008540`](https://www.zaubacorp.com/companies-list/state-MEGHALAYA-company.html) |
| Mizoram | MZ | [`U20219MZ2010PTC008259`](https://www.zaubacorp.com/companies-list/state-MIZORAM-company.html) |
| Nagaland | NL | [`U22300NL2011PTC008307`](https://www.zaubacorp.com/companies-list/state-NAGALAND-company.html) |
| Odisha | OR, OD | [`U24139OR2016PTC025264`](https://www.zaubacorp.com/companies-list/city-BHUBANESHWAR/state-ORISSA/companytype-PTC/status-Active-company.html) · [`U22208OD2025PTC050155`](https://www.zaubacorp.com/companies-list/state-ORISSA/pincode-754001/companytype-PTC/status-Active-company.html) |
| Punjab | PB | [`U22100PB2014PTC038601`](https://www.zaubacorp.com/companies-list/state-PUNJAB/companytype-PTC/status-Active-company.html) |
| Rajasthan | RJ | [`U22100RJ2013PTC041582`](https://www.zaubacorp.com/companies-list/state-RAJASTHAN-company.html) |
| Sikkim | SK | [`U74140SK1999PTC013301`](https://www.zaubacorp.com/companies-list/state-SIKKIM/companytype-PTC/status-Active-company.html) |
| Tamil Nadu | TN, TZ | [`U22100TN2018PTC124303`](https://www.zaubacorp.com/companies-list/state-TAMIL%20NADU/companytype-PTC/status-Active-company.html) · [`U22110TZ2008PTC014748`](https://www.zaubacorp.com/companies-list/city-COIMBATORE/state-TAMIL%20NADU/pincode-641005/companytype-PTC/status-Active/roc-ROC%20Coimbatore-company.html) |
| Telangana | TG, TS | [`U22100TG1980PTC002865`](https://www.zaubacorp.com/companies-list/state-TELANGANA/companytype-PTC/status-Active-company.html) · [`U22111TS2025PTC205829`](https://www.zaubacorp.com/companies-list/state-TELANGANA/companytype-PTC/listed-Unlisted/age-A/roc-ROC%20Hyderabad-company.html) |
| Tripura | TR | [`U20299TR2021PTC013869`](https://www.zaubacorp.com/companies-list/state-TRIPURA/companytype-PTC/status-Active-company.html) |
| Uttar Pradesh | UP | [`U22100UP1989PTC011313`](https://www.zaubacorp.com/companies-list/state-UTTAR%20PRADESH/companytype-PTC/listed-Unlisted/status-Active-company.html) |
| Uttarakhand | UR, UT | [`U22100UR2011PTC000006`](https://www.zaubacorp.com/companies-list/state-UTTARAKHAND/companytype-PTC/listed-Unlisted/status-Active-company.html) · [`U23912UT2024PTC017051`](https://www.zaubacorp.com/companies-list/city-DEHRADUN/state-UTTARAKHAND/pincode-248007/companytype-PTC/status-Active-company.html) |
| West Bengal | WB | [`U22100WB2012PTC184311`](https://www.zaubacorp.com/companies-list/state-WEST%20BENGAL/companytype-PTC/status-Active-company.html) |

### Union territories

| State or union territory | Observed codes | Example CINs in code order, linked to records |
| --- | --- | --- |
| Andaman and Nicobar Islands | AN | [`U05001AN1994PTC000047`](https://www.zaubacorp.com/companies-list/city-ANDAMAN/state-ANDAMAN%20%26%20NICOBAR-company.html) |
| Chandigarh | CH | [`U22121CH1981PTC004773`](https://www.zaubacorp.com/companies-list/state-CHANDIGARH/companytype-PTC/listed-Unlisted/status-Active-company.html) |
| Dadra and Nagar Haveli and Daman and Diu | DN, DD | [`U22191DN2026PTC005882`](https://www.zaubacorp.com/companies-list/nic-company-type-LLP/state-DADRA%20%26%20NAGAR%20HAVELI/pincode-396230/companytype-PTC/listed-Unlisted/age-A/paidupcapital-A-company.html) · [`U22202DD2024PTC010046`](https://www.zaubacorp.com/companies-list/city-DAMAN/state-DAMAN%20AND%20DIU/pincode-396210/paidupcapital-A/roc-ROC%20Goa-company.html) |
| Delhi | DL | [`U22110DL1951PTC001989`](https://www.zaubacorp.com/companies-list/state-DELHI-company.html) |
| Jammu and Kashmir | JK | [`U24233JK2009PTC003094`](https://www.zaubacorp.com/companies-list/nic-2423/state-JAMMU%20%26%20KASHMIR/listed-Unlisted/status-Active-company.html) |
| Ladakh | LH | [`U01100LH2021PTC011281`](https://www.zaubacorp.com/companies-list/state-LADAKH/companytype-PTC/listed-Unlisted/status-Active-company.html) |
| Lakshadweep | LD | [`U15549LD2022PTC024326`](https://www.zaubacorp.com/companies-list/state-LAKSHADWEEP/companytype-PTC-company.html) |
| Puducherry | PY | [`U20220PY2012PTC002691`](https://www.zaubacorp.com/companies-list/state-PONDICHERRY/companytype-PTC/status-Active-company.html) |

### Handling alternate codes

- Show the state or territory alongside the original code. PN occurs in Pune records and TZ in Coimbatore records. ME appears in a 2026 Maharashtra record. Do not infer a specific city, changeover date or current address from the code alone.
- DN and DD both map to [Dadra and Nagar Haveli and Daman and Diu](https://ddd.gov.in/introduction/). Preserve the distinction between the two codes.
- Accept both OR and OD for Odisha, as seen in [one exchange filing](https://nsearchives.nseindia.com/corporate/UTKALIPOSME_23092026221433_NSEintimation-23092026.pdf#page=1). State formation dates are unreliable year limits. [A Telangana filing](https://bhagyanagarindia.com/wp-content/uploads/2025/11/Annual-Return-2025.pdf#page=1) contains `TG1985`.
- Unverified alternatives such as CG, UK and LA stay outside the mapping pending CIN evidence. Report **Needs review** for unfamiliar two-letter codes. Do not guess their meaning from vehicle or ISO codes.

## LLPIN

Require three ASCII letters, one ordinary hyphen at position 4 and four ASCII digits, e.g. `AAA-1234`. [FileSure’s Deloitte report](https://www.filesure.in/samples/reports/deloitte.pdf#page=1) gives a real example, `AAB-8737`. The [format reference](https://datagalactica.com/blog/llpin-number-format-check-india) explains why state and year require a registry lookup. Show “LLP” for entity, “Not encoded” for state and year, and “Not applicable” for company type and listing.

## Error policy and acceptance tests

If a line starts with multiple recognisable identifiers separated by spaces, commas or semicolons, ask for one per line. Oversized LLPINs get a serial-length error. Invisible characters in numeric CIN fields are identified by Unicode value.

1. Split Windows, Unix and old Mac line endings. Keep original line numbers, duplicates and input text. Ignore blank lines. Trim edges and uppercase ASCII letters only. Never silently repair internal whitespace, punctuation or lookalike characters.
2. Check the entire line. Recognise LLPIN candidates before assuming that an initial L or U means CIN. For a wrong-length CIN report expected and actual length first to avoid misleading shifted-field errors. For a 21-character CIN report all independent field errors.
3. Reject malformed fields, year 0000 and future years. Use the current year in India. No authoritative lower cutoff was established. Flag unusually early years (before 1850) for review as a heuristic. Do not reject a numeric field solely because it contains leading zeroes.
4. Apply [decision 006](decisions.md) in priority order. **Invalid** means a definite error, such as a digit in the state field. **Needs review** means no definite error but at least one unresolved issue, such as an unknown two-letter state or three-letter company type. **Valid** means all supported checks passed. Preserve all issues and independently decoded fields.

| Input | Expected result |
| --- | --- |
| [L99999MH1863PLC000002](https://bbtcl.com/our-locations/) | Listed public company, Maharashtra, 1863, preserve 000002 |
| U33200PN2023OPC224469 | Unlisted one-person company, Maharashtra, 2023 |
| U62013MH2023PTC411571 | Unlisted private limited company, Maharashtra, 2023 |
| `  aaa-0123  ` | Valid LLPIN after trimming and case normalisation |
| LAA-0123 | Valid LLPIN despite starting with L |
| AAA1234 or AAA–1234 | Missing or incorrect hyphen at position 4 |
| AA1-12O4 | Explain both the non-letter prefix character and the letter O in the digits |
| X17110MH19O3PLC019786 | Invalid listing flag and non-digit in year |
| L17110MH1973PLC01978 | Expected 21 characters, received 20 |
| U17110ZZ2020XYZ000001 | Needs review — unknown state ZZ and company type XYZ |
| U17110Z12020XYZ000001 | Invalid — digit in state field. Also flag unknown type XYZ |
| U22110TZ2008PTC014748 | Valid — Tamil Nadu, unlisted private limited company, 2008 |
| Empty or whitespace only | No rows, no errors, clear any stale results |
| 10,000 mixed lines or one very long line | Preserve counts and order, bound previews and keep controls responsive |
