# Rule-based PII masking on OpenPII 1.5M (validation)

Rule: `redactPiiBeforeLlm` in apps/web/lib/ai/guardrails.ts. Data: synthetic general-purpose text from Ai4Privacy (CC BY 4.0), not labour documents.

| Language | Rows | PII items | Fully hidden | Removals that touched PII |
|---|---|---|---|---|
| vi | 5259 | 40563 | 20.7% | 100.0% |
| id | 5429 | 40895 | 22.9% | 99.9% |
| tl | 5134 | 39856 | 22.5% | 99.9% |
| en | 40909 | 311481 | 22.6% | 99.8% |

| Label | Items | Fully hidden |
|---|---|---|
| GIVENNAME | 53064 | 0.0% |
| DATE | 50847 | 0.0% |
| SURNAME | 43510 | 0.0% |
| EMAIL | 31616 | 94.4% |
| CITY | 29776 | 0.1% |
| TITLE | 28798 | 0.0% |
| TELEPHONENUM | 23495 | 94.3% |
| STREET | 21056 | 0.0% |
| AGE | 20873 | 0.0% |
| BUILDINGNUM | 20239 | 0.1% |
| ZIPCODE | 17894 | 5.1% |
| IDCARDNUM | 14690 | 14.9% |
| CREDITCARDNUMBER | 13366 | 99.7% |
| GENDER | 11821 | 0.0% |
| DRIVERLICENSENUM | 11682 | 5.7% |
| TAXNUM | 10992 | 90.5% |
| SOCIALNUM | 9300 | 99.9% |
| PASSPORTNUM | 8816 | 99.8% |
| SEX | 8803 | 0.0% |
| TIME | 2026 | 0.0% |
| ORGANISATION | 28 | 0.0% |
| URL | 24 | 0.0% |
| AMOUNT | 24 | 0.0% |
| COUNTRY | 15 | 0.0% |
| CURRENCY | 11 | 0.0% |
| USERNAME | 11 | 0.0% |
| BANKNAME | 7 | 0.0% |
| ACCOUNTNUM | 3 | 33.3% |
| PASSWORD | 3 | 0.0% |
| WEIGHT | 2 | 0.0% |
| JOBTITLE | 1 | 0.0% |
| HEIGHT | 1 | 0.0% |
| IPV4 | 1 | 100.0% |
