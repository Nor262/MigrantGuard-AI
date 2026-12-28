# Name and address masking, 2000 OpenPII validation rows

Synthetic general text (Ai4Privacy, CC BY 4.0). Share of items fully hidden; thresholds were not tuned here.

## vi (500 rows)

| System | Names | Address | Phone, email, ID numbers | All PII | Masked characters that were PII |
|---|---|---|---|---|---|
| rules | 0.0% | 0.0% | 73.2% | 22.5% | 99.8% |
| nym-small int8 | 72.9% | 80.4% | 96.2% | 78.6% | 96.4% |
| rules + nym-small int8 | 72.9% | 80.4% | 99.4% | 79.6% | 96.4% |
| gliner_multi_pii | 98.7% | 86.3% | 86.2% | 89.3% | 91.1% |
| rules + gliner_multi_pii | 98.7% | 86.3% | 94.8% | 91.9% | 91.3% |
| app | 97.9% | 58.1% | 56.4% | 56.5% | 92.6% |
| rules + app | 97.9% | 58.1% | 87.3% | 66.0% | 93.9% |

## id (500 rows)

| System | Names | Address | Phone, email, ID numbers | All PII | Masked characters that were PII |
|---|---|---|---|---|---|
| rules | 0.0% | 0.0% | 79.2% | 22.9% | 99.6% |
| nym-small int8 | 80.9% | 92.5% | 96.1% | 82.5% | 95.9% |
| rules + nym-small int8 | 80.9% | 92.5% | 99.6% | 83.5% | 95.8% |
| gliner_multi_pii | 99.7% | 93.7% | 83.2% | 90.1% | 90.4% |
| rules + gliner_multi_pii | 99.7% | 93.7% | 92.4% | 92.8% | 90.7% |
| app | 99.7% | 73.2% | 62.7% | 61.3% | 92.4% |
| rules + app | 99.7% | 73.2% | 90.1% | 69.2% | 93.3% |

## tl (500 rows)

| System | Names | Address | Phone, email, ID numbers | All PII | Masked characters that were PII |
|---|---|---|---|---|---|
| rules | 0.0% | 0.0% | 78.7% | 23.7% | 99.8% |
| nym-small int8 | 91.4% | 90.3% | 96.5% | 82.6% | 97.4% |
| rules + nym-small int8 | 91.4% | 90.3% | 99.4% | 83.5% | 97.3% |
| gliner_multi_pii | 99.1% | 88.0% | 72.2% | 85.3% | 92.2% |
| rules + gliner_multi_pii | 99.1% | 88.0% | 88.3% | 90.1% | 92.7% |
| app | 98.5% | 73.2% | 58.5% | 60.9% | 94.4% |
| rules + app | 98.5% | 73.2% | 85.5% | 69.0% | 95.1% |

## en (500 rows)

| System | Names | Address | Phone, email, ID numbers | All PII | Masked characters that were PII |
|---|---|---|---|---|---|
| rules | 0.0% | 1.4% | 78.6% | 22.4% | 99.2% |
| nym-small int8 | 93.4% | 94.7% | 96.0% | 85.7% | 97.5% |
| rules + nym-small int8 | 93.4% | 94.9% | 98.0% | 86.4% | 97.3% |
| gliner_multi_pii | 99.2% | 92.0% | 73.1% | 88.2% | 90.0% |
| rules + gliner_multi_pii | 99.2% | 92.1% | 90.0% | 93.0% | 90.5% |
| app | 98.8% | 77.3% | 57.3% | 62.0% | 92.0% |
| rules + app | 98.8% | 78.0% | 86.2% | 70.3% | 92.9% |

## all (2000 rows)

| System | Names | Address | Phone, email, ID numbers | All PII | Masked characters that were PII |
|---|---|---|---|---|---|
| rules | 0.0% | 0.4% | 77.4% | 22.9% | 99.6% |
| nym-small int8 | 84.9% | 89.6% | 96.2% | 82.4% | 96.8% |
| rules + nym-small int8 | 84.9% | 89.6% | 99.1% | 83.3% | 96.7% |
| gliner_multi_pii | 99.2% | 90.1% | 78.6% | 88.2% | 90.9% |
| rules + gliner_multi_pii | 99.2% | 90.1% | 91.4% | 91.9% | 91.3% |
| app | 98.7% | 70.6% | 58.8% | 60.2% | 92.8% |
| rules + app | 98.7% | 70.8% | 87.2% | 68.7% | 93.8% |

CPU time per row: nym-small int8 64 ms, gliner_multi_pii 295 ms, app 281 ms
